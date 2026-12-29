/// <reference path="../../node_modules/@skip-cloud/types/index.d.ts" />

// ─── Sistema de Pontos JV (migração 0006 + hooks) ───────────────────────────
// Bónus de cadastro (+20) e rotas de crédito/resgate. Toda a lógica vive
// DENTRO dos callbacks — sem funções globais compartilhadas.

// ── Regras de pontos configuráveis em jv_settings (fallback = padrão) ──────
// Lidas SEMPRE dentro de cada callback (JSVM não compartilha declarações
// globais entre callbacks). Campo vazio/zero ⇒ valor padrão vigente:
// +20 cadastro · +30 conclusão · +20 avaliação · +100 indicação.
// O leitor é re-declarado em cada callback que precisa dele (limitação do
// JSVM do PocketBase nesta versão do Skip Cloud).

onRecordAfterCreateSuccess((e) => {
  try {
    const jvPointsRules = (app) => {
      const rules = {
        bonusSignupPoints: 20,
        bonusCourseCompletePoints: 30,
        bonusReviewPoints: 20,
        bonusReferralPoints: 100,
      }
      try {
        const settings = app.findFirstRecordByFilter('jv_settings', "id != ''")
        if (settings.getFloat('bonusSignupPoints') > 0)
          rules.bonusSignupPoints = settings.getFloat('bonusSignupPoints')
        if (settings.getFloat('bonusCourseCompletePoints') > 0)
          rules.bonusCourseCompletePoints = settings.getFloat('bonusCourseCompletePoints')
        if (settings.getFloat('bonusReviewPoints') > 0)
          rules.bonusReviewPoints = settings.getFloat('bonusReviewPoints')
        if (settings.getFloat('bonusReferralPoints') > 0)
          rules.bonusReferralPoints = settings.getFloat('bonusReferralPoints')
      } catch (_) {}
      return rules
    }
    // Bónus de cadastro quando a conta de pontos é criada pela 1ª vez
    const userId = e.record.getString('user')
    const bonusSignup = jvPointsRules($app).bonusSignupPoints
    let acc = null
    try {
      acc = $app.findFirstRecordByFilter('jv_accounts', 'user = {:uid}', { uid: userId })
    } catch (_) {}
    if (acc) {
      acc.set('balance', acc.getInt('balance') + bonusSignup)
      acc.set('total_earned', acc.getInt('total_earned') + bonusSignup)
      $app.save(acc)
      const col = $app.findCollectionByNameOrId('jv_points_ledger')
      const entry = new Record(col)
      entry.set('user', userId)
      entry.set('points', bonusSignup)
      entry.set('reason', 'signup')
      entry.set('description', 'Bónus de boas-vindas (+' + bonusSignup + ' Pontos JV)')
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

    const jvPointsRules = (app) => {
      const rules = {
        bonusSignupPoints: 20,
        bonusCourseCompletePoints: 30,
        bonusReviewPoints: 20,
        bonusReferralPoints: 100,
      }
      try {
        const settings = app.findFirstRecordByFilter('jv_settings', "id != ''")
        if (settings.getFloat('bonusSignupPoints') > 0)
          rules.bonusSignupPoints = settings.getFloat('bonusSignupPoints')
        if (settings.getFloat('bonusCourseCompletePoints') > 0)
          rules.bonusCourseCompletePoints = settings.getFloat('bonusCourseCompletePoints')
        if (settings.getFloat('bonusReviewPoints') > 0)
          rules.bonusReviewPoints = settings.getFloat('bonusReviewPoints')
        if (settings.getFloat('bonusReferralPoints') > 0)
          rules.bonusReferralPoints = settings.getFloat('bonusReferralPoints')
      } catch (_) {}
      return rules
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

      // +100 de indicação: creditado ao indicador apenas na 1ª compra do indicado.
      // Antifraude: bloqueia auto-indicação por e-mail IGUAL ou NIF IGUAL entre
      // comprador e indicador (o crédito é avaliado uma única vez — a flag
      // referral_credited fica true mesmo quando o crédito é bloqueado).
      const acc = accountOf($app, userId)
      const refEmail = (acc.getString('referred_by') || '').trim().toLowerCase()
      if (refEmail && !acc.getBool('referral_credited')) {
        const buyerEmail = String(body.email || auth.getString('email') || '')
          .trim()
          .toLowerCase()
        const buyerNif = String(body.nif || '').trim()

        // Antifraude 1: mesmo e-mail entre indicador e indicado
        let fraud = buyerEmail !== '' && buyerEmail === refEmail

        // Antifraude 2: mesmo NIF entre comprador e indicador
        // (NIF aparece nos pedidos anteriores do próprio indicador)
        if (!fraud && buyerNif !== '') {
          try {
            const referrer = $app.findFirstRecordByFilter('users', 'email = {:email}', {
              email: refEmail,
            })
            const refOrders = $app.findRecordsByFilter(
              'jv_orders',
              'user = {:uid} && customer_nif != ""',
              '-created',
              20,
              0,
              { uid: referrer.id },
            )
            for (let i = 0; i < refOrders.length; i++) {
              if (refOrders[i].getString('customer_nif').trim() === buyerNif) {
                fraud = true
                break
              }
            }
          } catch (_) {}
        }

        // Marca a indicação como avaliada (idempotente — nunca creditar 2x)
        acc.set('referral_credited', true)
        acc.set('referral_credited_at', new Date().toISOString())
        if (buyerNif !== '') {
          acc.set('referral_nif', buyerNif)
        }
        $app.save(acc)

        if (fraud) {
          console.log(
            'Indicação bloqueada por antifraude (e-mail/NIF igual): ' +
              refEmail +
              ' → ' +
              buyerEmail,
          )
        } else {
          try {
            const referrer = $app.findFirstRecordByFilter('users', 'email = {:email}', {
              email: refEmail,
            })
            addPoints(
              $app,
              referrer.id,
              jvPointsRules($app).bonusReferralPoints,
              'referral',
              'Indicação confirmada: 1ª compra do(a) indicado(a)',
            )
          } catch (_) {
            console.log('Indicador não encontrado: ' + refEmail)
          }
        }
      }
    } else if (kind === 'course_complete') {
      const slug = String(body.courseSlug || '')
      const bonusComplete = jvPointsRules($app).bonusCourseCompletePoints
      const dup = $app.countRecords(
        'jv_points_ledger',
        'user = {:uid} && reason = "course_complete" && description ~ {:slug}',
        { uid: userId, slug: slug },
      )
      if (dup === 0) {
        addPoints(
          $app,
          userId,
          bonusComplete,
          'course_complete',
          `Curso ${slug} concluído 100% (+${bonusComplete} pts)`,
        )
      }
    } else if (kind === 'review') {
      const slug = String(body.courseSlug || '')
      const bonusReview = jvPointsRules($app).bonusReviewPoints
      const dup = $app.countRecords(
        'jv_points_ledger',
        'user = {:uid} && reason = "review" && description ~ {:slug}',
        { uid: userId, slug: slug },
      )
      if (dup === 0) {
        addPoints(
          $app,
          userId,
          bonusReview,
          'review',
          `Avaliação do curso ${slug} (+${bonusReview} pts)`,
        )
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
