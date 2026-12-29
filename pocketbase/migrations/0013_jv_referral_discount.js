/// Migração 0013 — Programa de Indicações (Member Get Member).
//
// 1) jv_orders ganha discount_eur (cupão de boas-vindas −5 €) e
//    referral_code (código usado na compra, para auditoria);
// 2) jv_accounts ganha referral_credited_at (data do crédito +100) e
//    referral_nif (NIF do indicado — trava antifraude por NIF);
// 3) A trava de auto-indicação por e-mail já vive no hook de crédito
//    (jv_points.pb.js), que compara referred_by (e-mail) com o e-mail
//    do comprador — sem campo novo aqui.
//
migrate(
  (app) => {
    // ── jv_orders: cupão de boas-vindas e código de indicação ──────────────
    const orders = app.findCollectionByNameOrId('jv_orders')
    if (!orders.fields.getByName('discount_eur')) {
      orders.fields.add(new NumberField({ name: 'discount_eur', min: 0 }))
    }
    if (!orders.fields.getByName('referral_code')) {
      orders.fields.add(new TextField({ name: 'referral_code', max: 20 }))
    }
    app.save(orders)

    // ── jv_accounts: data do crédito + NIF do indicado (antifraude) ────────
    const accounts = app.findCollectionByNameOrId('jv_accounts')
    if (!accounts.fields.getByName('referral_credited_at')) {
      accounts.fields.add(new DateField({ name: 'referral_credited_at' }))
    }
    if (!accounts.fields.getByName('referral_nif')) {
      accounts.fields.add(new TextField({ name: 'referral_nif', max: 20 }))
    }
    app.save(accounts)
  },
  (app) => {
    const orders = app.findCollectionByNameOrId('jv_orders')
    for (const f of ['discount_eur', 'referral_code']) {
      if (orders.fields.getByName(f)) orders.fields.removeByName(f)
    }
    app.save(orders)

    const accounts = app.findCollectionByNameOrId('jv_accounts')
    for (const f of ['referral_credited_at', 'referral_nif']) {
      if (accounts.fields.getByName(f)) accounts.fields.removeByName(f)
    }
    app.save(accounts)
  },
)
