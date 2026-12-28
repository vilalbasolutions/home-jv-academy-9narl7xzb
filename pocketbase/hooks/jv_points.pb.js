/// <reference path="../../node_modules/@skip-cloud/types/index.d.ts" />

// ─── Sistema de Pontos JV (migração 0006 + hooks) ───────────────────────────
// Bónus de cadastro (+20) e rotas de crédito/resgate. Toda a lógica vive
// DENTRO dos callbacks — sem funções globais compartilhadas.

onRecordAfterCreateSuccess((e) => {
  try {
    // +20 de bónus de cadastro quando a conta de pontos é criada pela 1ª vez
    const userId = e.record.getString('user')
    let acc = null
    try {
      acc = $app.findFirstRecordByFilter('jv_accounts', 'user = {:uid}', { uid: userId })
    } catch (_) {}
    if (acc) {
      acc.set('balance', acc.getInt('balance') + 20)
      acc.set('total_earned', acc.getInt('total_earned') + 20)
      $app.save(acc)
      const col = $app.findCollectionByNameOrId('jv_points_ledger')
      const entry = new Record(col)
      entry.set('user', userId)
      entry.set('points', 20)
      entry.set('reason', 'signup')
      entry.set('description', 'Bónus de boas-vindas (+20 Pontos JV)')
      $app.save(entry)
    }
  } finally {
    e.next()
  }
}, 'jv_accounts')

routerAdd(
  'POST',
  '/backend/v1/jv/credit',
  (e) => {
    const auth = e.auth
    if (!auth) {
      throw new BadRequestError('Sessão necessária.')
    }
    const body = e.requestInfo().body || {}
    const kind = body.kind || ''
    const userId = auth.id

    // ── helpers locais (dentro do callback) ───────────────────────────────
    const accountOf = (app, uid) => {
      try {
        return app.findFirstRecordByFilter('jv_accounts', 'user = {:uid}', { uid: uid })
      } catch (_) {
        const col = app.findCollectionByNameOrId('jv_accounts')
        const rec = new Record(col)
        rec.set('user', uid)
        rec.set('balance', 0)
        rec.set('total_earned', 0)
        rec.set('total_redeemed', 0)
        rec.set('referral_credited', false)
        app.save(rec)
        return rec
      }
    }

    const addPoints = (app, uid, points, reason, description) => {
      const acc = accountOf(app, uid)
      acc.set('balance', acc.getInt('balance') + points)
      acc.set('total_earned', acc.getInt('total_earned') + Math.max(0, points))
      acc.set('total_redeemed', acc.getInt('total_redeemed') + Math.max(0, -points))
      app.save(acc)
      const col = app.findCollectionByNameOrId('jv_points_ledger')
      const entry = new Record(col)
      entry.set('user', uid)
      entry.set('points', points)
      entry.set('reason', reason)
      entry.set('description', description)
      app.save(entry)
      return acc
    }

    if (kind === 'purchase') {
      const paidEur = Number(body.paidEur) || 0
      const slug = String(body.courseSlug || '')
      const points = Math.round(paidEur) // 1 € pago = 1 Ponto JV
      if (points > 0) {
        addPoints(
          $app,
          userId,
          points,
          'purchase',
          `Compra do curso ${slug} (${paidEur.toFixed(2)} € → +${points} pts)`,
        )
      }

      // +100 de indicação: creditado ao indicador apenas na 1ª compra do indicado
      const acc = accountOf($app, userId)
      if (acc.getString('referred_by') && !acc.getBool('referral_credited')) {
        acc.set('referral_credited', true)
        $app.save(acc)
        const referrerEmail = acc.getString('referred_by')
        try {
          const referrer = $app.findFirstRecordByFilter('users', 'email = {:email}', {
            email: referrerEmail,
          })
          addPoints(
            $app,
            referrer.id,
            100,
            'referral',
            'Indicação confirmada: 1ª compra do(a) indicado(a)',
          )
        } catch (_) {
          console.log('Indicador não encontrado: ' + referrerEmail)
        }
      }
    } else if (kind === 'course_complete') {
      const slug = String(body.courseSlug || '')
      const dup = $app.countRecords(
        'jv_points_ledger',
        'user = {:uid} && reason = "course_complete" && description ~ {:slug}',
        { uid: userId, slug: slug },
      )
      if (dup === 0) {
        addPoints($app, userId, 30, 'course_complete', `Curso ${slug} concluído 100% (+30 pts)`)
      }
    } else if (kind === 'review') {
      const slug = String(body.courseSlug || '')
      const dup = $app.countRecords(
        'jv_points_ledger',
        'user = {:uid} && reason = "review" && description ~ {:slug}',
        { uid: userId, slug: slug },
      )
      if (dup === 0) {
        addPoints($app, userId, 20, 'review', `Avaliação do curso ${slug} (+20 pts)`)
      }
    } else {
      throw new BadRequestError('Tipo de crédito desconhecido.')
    }

    return e.json(200, { ok: true })
  },
  $apis.requireAuth(),
)

routerAdd(
  'POST',
  '/backend/v1/jv/redeem',
  (e) => {
    const auth = e.auth
    if (!auth) {
      throw new BadRequestError('Sessão necessária.')
    }
    const body = e.requestInfo().body || {}
    const points = Math.round(Number(body.points) || 0)
    const description = String(body.description || 'Resgate de Pontos JV')
    if (points <= 0) {
      throw new BadRequestError('Quantidade de pontos inválida.')
    }

    let acc = null
    try {
      acc = $app.findFirstRecordByFilter('jv_accounts', 'user = {:uid}', { uid: auth.id })
    } catch (_) {}
    if (!acc || acc.getInt('balance') < points) {
      throw new BadRequestError('Saldo de Pontos JV insuficiente.')
    }

    acc.set('balance', acc.getInt('balance') - points)
    acc.set('total_redeemed', acc.getInt('total_redeemed') + points)
    $app.save(acc)

    const col = $app.findCollectionByNameOrId('jv_points_ledger')
    const entry = new Record(col)
    entry.set('user', auth.id)
    entry.set('points', -points)
    entry.set('reason', 'redeem')
    entry.set('description', description)
    $app.save(entry)

    return e.json(200, { balance: acc.getInt('balance') })
  },
  $apis.requireAuth(),
)
