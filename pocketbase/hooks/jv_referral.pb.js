/// <reference path="../../node_modules/@skip-cloud/types/index.d.ts" />

// ─── Código único de indicação por aluno ────────────────────────────────────
// Expõe GET /backend/v1/jv/referral-code: devolve (e persiste na 1ª chamada)
// o código exclusivo de indicação do aluno logado, usado na Página de
// Confirmação de Compra para montar o link jvacademy.pt/?ref=CODIGO.
//
// Toda a lógica vive DENTRO do callback (limitação do JSVM do PocketBase).

routerAdd(
  'GET',
  '/backend/v1/jv/referral-code',
  (e) => {
    const auth = e.auth
    if (!auth) {
      throw new UnauthorizedError('Sessão necessária.')
    }

    const codeFor = (app, uid) => {
      let acc = null
      try {
        acc = app.findFirstRecordByFilter('jv_accounts', 'user = {:uid}', { uid: uid })
      } catch (_) {
        const col = app.findCollectionByNameOrId('jv_accounts')
        acc = new Record(col)
        acc.set('user', uid)
        acc.set('balance', 0)
        acc.set('total_earned', 0)
        acc.set('total_redeemed', 0)
        acc.set('referral_credited', false)
        app.save(acc)
      }

      const existing = acc.getString('referral_code')
      if (existing) {
        return { code: existing, created: false }
      }

      const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
      let code = ''
      do {
        code = ''
        for (let i = 0; i < 8; i++) {
          code += alphabet.charAt(Math.floor(Math.random() * alphabet.length))
        }
      } while (app.countRecords('jv_accounts', 'referral_code = {:code}', { code: code }) > 0)

      acc.set('referral_code', code)
      app.save(acc)
      return { code: code, created: true }
    }

    const result = codeFor($app, auth.id)
    return e.json(200, result)
  },
  $apis.requireAuth(),
)
