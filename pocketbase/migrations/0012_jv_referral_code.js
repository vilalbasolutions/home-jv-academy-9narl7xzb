/// Migração 0012 — Campo `referral_code` em jv_accounts.
///
//  Cada aluno tem um código único e persistente de indicação, usado na
//  Página de Confirmação de Compra (/checkout/confirmacao) para montar o
//  link exclusivo jvacademy.pt/?ref=CODIGO. O código é gerado pelo hook
//  /backend/v1/jv/referral-code apenas na 1ª chamada (idempotente) e depois
//  reutilizado para sempre.
//
migrate(
  (app) => {
    const col = app.findCollectionByNameOrId('jv_accounts')

    if (!col.fields.getByName('referral_code')) {
      col.fields.add(new TextField({ name: 'referral_code' }))
    }

    // Idempotência com bases antigas: códigos em falta são preenchidos
    // (8 caracteres maiúsculos/numéricos, colisão regenerada).
    const accounts = app.findRecordsByFilter('jv_accounts', '', '', 0, 0)
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
    accounts.forEach((acc) => {
      if (acc.getString('referral_code')) return
      let code = ''
      do {
        code = ''
        for (let i = 0; i < 8; i++) {
          code += alphabet.charAt(Math.floor(Math.random() * alphabet.length))
        }
      } while (app.countRecords('jv_accounts', 'referral_code = {:code}', { code: code }) > 0)
      acc.set('referral_code', code)
      app.save(acc)
    })

    app.save(col)

    // Único por código (só indexa códigos preenchidos — coluna opcional).
    col.addIndex('idx_jv_accounts_ref_code', true, 'referral_code', '')
    app.save(col)
  },
  (app) => {
    const col = app.findCollectionByNameOrId('jv_accounts')
    col.removeIndex('idx_jv_accounts_ref_code')
    if (col.fields.getByName('referral_code')) {
      col.fields.removeByName('referral_code')
    }
    app.save(col)
  },
)
