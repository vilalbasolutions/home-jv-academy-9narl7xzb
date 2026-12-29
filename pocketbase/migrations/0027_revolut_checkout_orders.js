/// <reference path="../../node_modules/@skip-cloud/types/index.d.ts" />

/// Migração 0027 — Checkout Revolut Merchant API (Parte 3).
///
/// jv_orders: adiciona os valores 'pending_payment' e 'paid' ao select de
/// status (o modo sandbox continua a usar os valores antigos
/// pendente_faturacao/fatura_emitida) e os campos da integração:
///   - revolut_order_id → id devolvido pela Revolut Merchant API
///   - checkout_token   → token público do Hosted Checkout Page
///   - checkout_url     → URL segura hospedada da Revolut
/// O modo 'sandbox' (simulação interna) não é alterado.

migrate(
  (app) => {
    const orders = app.findCollectionByNameOrId('jv_orders')

    const statusField = orders.fields.getByName('status')
    if (statusField) {
      const values = statusField.values || []
      if (values.indexOf('pending_payment') < 0) values.push('pending_payment')
      if (values.indexOf('paid') < 0) values.push('paid')
      statusField.values = values
    }
    const hasField = (name) => !!orders.fields.getByName(name)

    if (!hasField('revolut_order_id')) {
      orders.fields.add(new TextField({ name: 'revolut_order_id', max: 100 }))
    }
    if (!hasField('checkout_token')) {
      orders.fields.add(new TextField({ name: 'checkout_token', max: 300 }))
    }
    if (!hasField('checkout_url')) {
      orders.fields.add(new URLField({ name: 'checkout_url' }))
    }
    app.save(orders)
  },
  (app) => {
    try {
      const orders = app.findCollectionByNameOrId('jv_orders')
      const f = orders.fields.getByName('status')
      if (f) {
        f.setValues((f.values || []).filter((v) => v !== 'pending_payment' && v !== 'paid'))
      }
      ;['revolut_order_id', 'checkout_token', 'checkout_url'].forEach((name) => {
        if (orders.fields.getByName(name)) orders.fields.removeByName(name)
      })
      app.save(orders)
    } catch (_) {
      // coleção já inexistente — nada a reverter
    }
  },
)
