/// <reference path="../../node_modules/@skip-cloud/types/index.d.ts" />

// ─── Programa de Indicações (Member Get Member) ─────────────────────────────
// Rotas expostas (todas exigem sessão de aluno autenticado):
//  - GET  /backend/v1/jv/referral-code  → código exclusivo do aluno logado
//    (gerado e persistido na 1ª chamada — idempotente) para o link
//    jvacademy.pt/?ref=CODIGO;
//  - POST /backend/v1/jv/referral-bind  → grava referred_by (e-mail do
//    indicador, resolvido a partir do código ?ref= capturado) na conta do
//    novo aluno, bloqueando auto-indicação (código próprio ou e-mail igual);
//  - GET  /backend/v1/jv/referrals      → estado das indicações feitas pelo
//    aluno logado: { code, link, invites, totalPoints, credited/awaiting }.
//
// Toda a lógica vive DENTRO dos callbacks (limitação do JSVM do PocketBase).

routerAdd(
  'GET',
  '/backend/v1/jv/referral-code',
  (e) => {
    const auth = e.auth
    if (!auth) {
      throw new UnauthorizedError('Sessão necessária.')
    }

    const BASE_URL = 'https://jvacademy.pt/'

    // Conta de pontos do aluno, criada na 1ª chamada se ainda não existir.
    let acc = null
    try {
      acc = $app.findFirstRecordByFilter('jv_accounts', 'user = {:uid}', { uid: auth.id })
    } catch (_) {
      const col = $app.findCollectionByNameOrId('jv_accounts')
      acc = new Record(col)
      acc.set('user', auth.id)
      acc.set('balance', 0)
      acc.set('total_earned', 0)
      acc.set('total_redeemed', 0)
      acc.set('referral_credited', false)
      $app.save(acc)
    }

    const existing = acc.getString('referral_code')
    if (existing) {
      return e.json(200, {
        code: existing,
        link: BASE_URL + '?ref=' + existing,
        created: false,
      })
    }

    // Código único de 8 caracteres (sem caracteres ambíguos 0/O/1/I).
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
    let code = ''
    do {
      code = ''
      for (let i = 0; i < 8; i++) {
        code += alphabet.charAt(Math.floor(Math.random() * alphabet.length))
      }
    } while ($app.countRecords('jv_accounts', 'referral_code = {:code}', { code: code }) > 0)

    acc.set('referral_code', code)
    $app.save(acc)
    return e.json(200, {
      code: code,
      link: BASE_URL + '?ref=' + code,
      created: true,
    })
  },
  $apis.requireAuth(),
)

routerAdd(
  'POST',
  '/backend/v1/jv/referral-bind',
  (e) => {
    const auth = e.auth
    if (!auth) {
      throw new UnauthorizedError('Sessão necessária.')
    }
    const body = e.requestInfo().body || {}
    const code = String(body.code || '')
      .trim()
      .toUpperCase()
    if (!code) {
      throw new BadRequestError('Código de indicação em falta.')
    }

    const authEmail = (auth.getString('email') || '').trim().toLowerCase()

    // Conta de pontos do aluno logado (criada na 1ª chamada se necessário).
    let acc = null
    try {
      acc = $app.findFirstRecordByFilter('jv_accounts', 'user = {:uid}', { uid: auth.id })
    } catch (_) {
      const col = $app.findCollectionByNameOrId('jv_accounts')
      acc = new Record(col)
      acc.set('user', auth.id)
      acc.set('balance', 0)
      acc.set('total_earned', 0)
      acc.set('total_redeemed', 0)
      acc.set('referral_credited', false)
      $app.save(acc)
    }

    // Idempotente: uma conta só pode ser vinculada a UM indicador.
    if ((acc.getString('referred_by') || '') !== '') {
      return e.json(200, { ok: true, bound: false, reason: 'already_bound' })
    }

    // Indicador = dono do código informado. Auto-indicação (código próprio ou
    // e-mail igual ao do aluno logado) é rejeitada sem gravar nada.
    let referrerAcc = null
    try {
      referrerAcc = $app.findFirstRecordByFilter('jv_accounts', 'referral_code = {:code}', {
        code: code,
      })
    } catch (_) {}
    if (!referrerAcc) {
      return e.json(200, { ok: true, bound: false, reason: 'unknown_code' })
    }
    if (referrerAcc.getString('user') === auth.id) {
      return e.json(200, { ok: true, bound: false, reason: 'self_referral' })
    }
    let referrerEmail = ''
    try {
      const referrer = $app.findRecordById('users', referrerAcc.getString('user'))
      referrerEmail = (referrer.getString('email') || '').trim().toLowerCase()
    } catch (_) {}
    if (!referrerEmail || referrerEmail === authEmail) {
      return e.json(200, { ok: true, bound: false, reason: 'self_referral' })
    }

    acc.set('referred_by', referrerEmail)
    $app.save(acc)
    return e.json(200, { ok: true, bound: true, referrerEmail: referrerEmail })
  },
  $apis.requireAuth(),
)

routerAdd(
  'GET',
  '/backend/v1/jv/referrals',
  (e) => {
    const auth = e.auth
    if (!auth) {
      throw new UnauthorizedError('Sessão necessária.')
    }

    const BASE_URL = 'https://jvacademy.pt/'
    const authEmail = (auth.getString('email') || '').trim().toLowerCase()

    // Conta de pontos do aluno (sem criar — estado é só leitura).
    let acc = null
    try {
      acc = $app.findFirstRecordByFilter('jv_accounts', 'user = {:uid}', { uid: auth.id })
    } catch (_) {}

    const code = acc ? acc.getString('referral_code') : ''
    const invites = []
    if (code) {
      // Contas apontando para o e-mail deste aluno = convites feitos por ele.
      const referred = $app.findRecordsByFilter(
        'jv_accounts',
        'referred_by = {:email} && user != {:uid}',
        '-created',
        100,
        0,
        { email: authEmail, uid: auth.id },
      )
      for (let i = 0; i < referred.length; i++) {
        const rec = referred[i]
        // E-mail do convidado vem mascarado (RGPD): apenas 2 caracteres locais.
        let emailMasked = ''
        try {
          const guest = $app.findRecordById('users', rec.getString('user'))
          const raw = (guest.getString('email') || '').trim()
          const at = raw.indexOf('@')
          if (at > 0) {
            const local = raw.slice(0, at)
            const shown = Math.min(2, local.length)
            emailMasked = local.slice(0, shown) + '***' + raw.slice(at)
          } else {
            emailMasked = raw ? 'aluno convidado' : ''
          }
        } catch (_) {}
        const credited = rec.getBool('referral_credited')
        invites.push({
          email: emailMasked,
          status: credited ? 'creditado' : 'aguardando',
          creditedAt: credited ? rec.getString('referral_credited_at') : '',
          points: credited ? 100 : 0,
          createdAt: rec.getString('created'),
        })
      }
    }

    let totalPoints = 0
    let creditedCount = 0
    let awaitingCount = 0
    for (let i = 0; i < invites.length; i++) {
      totalPoints += invites[i].points
      if (invites[i].status === 'creditado') creditedCount++
      else awaitingCount++
    }

    return e.json(200, {
      code: code,
      link: code ? BASE_URL + '?ref=' + code : '',
      invites: invites,
      totalPoints: totalPoints,
      creditedCount: creditedCount,
      awaitingCount: awaitingCount,
    })
  },
  $apis.requireAuth(),
)
