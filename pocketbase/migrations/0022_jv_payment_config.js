/// <reference path="../../node_modules/@skip-cloud/types/index.d.ts" />

/// Migração 0022 — Parte 2B: coleção privada `jv_payment_config` (singleton)
/// para a integração Revolut Merchant API. SEM Stripe.
///
/// Regras: TODAS restritas a super_admin (nem visitantes, nem financeiro,
/// nem docente leem ou gravam). A singleton tem um único registro semeado
/// de forma idempotente com os padrões:
///   activeMode = 'sandbox' (simulação interna sem cobrança real)
///   environmentMode = 'test' (Revolut Sandbox)
///   métodos desativados (nenhum método novo até alguém os ativar)
///
/// A secret key e o webhook secret são campos `hidden`: o PocketBase só os
/// devolve a super_admin (e depois de guardados o painel só mostra máscara).
migrate(
  (app) => {
    // Criação idempotente: se a coleção já existe, apenas reafirma regras.
    let col = null
    try {
      col = app.findCollectionByNameOrId('jv_payment_config')
    } catch (_) {
      col = null
    }

    if (!col) {
      col = new Collection({
        name: 'jv_payment_config',
        type: 'base',
        listRule: "@request.auth.role = 'super_admin'",
        viewRule: "@request.auth.role = 'super_admin'",
        createRule: "@request.auth.role = 'super_admin'",
        updateRule: "@request.auth.role = 'super_admin'",
        deleteRule: "@request.auth.role = 'super_admin'",
        fields: [
          {
            name: 'activeMode',
            type: 'select',
            values: ['sandbox', 'revolut'],
            maxSelect: 1,
            required: true,
          },
          {
            name: 'environmentMode',
            type: 'select',
            values: ['test', 'live'],
            maxSelect: 1,
            required: true,
          },
          {
            name: 'revolutPublicKey',
            type: 'text',
            max: 300,
          },
          {
            name: 'revolutSecretKey',
            type: 'text',
            max: 300,
            hidden: true,
          },
          {
            name: 'revolutWebhookSecret',
            type: 'text',
            max: 300,
            hidden: true,
          },
          {
            name: 'revolutPayEnabled',
            type: 'bool',
          },
          {
            name: 'cardPaymentEnabled',
            type: 'bool',
          },
          {
            name: 'created',
            type: 'autodate',
            onCreate: true,
            onUpdate: false,
          },
          {
            name: 'updated',
            type: 'autodate',
            onCreate: true,
            onUpdate: true,
          },
        ],
      })
      app.save(col)
    }

    // ── Seed idempotente do registro singleton ─────────────────────────────
    const rows = app.findRecordsByFilter('jv_payment_config', '', '-created', 1, 0)
    if (rows.length === 0) {
      const rec = new Record(col)
      rec.set('activeMode', 'sandbox')
      rec.set('environmentMode', 'test')
      rec.set('revolutPublicKey', '')
      rec.set('revolutSecretKey', '')
      rec.set('revolutWebhookSecret', '')
      rec.set('revolutPayEnabled', false)
      rec.set('cardPaymentEnabled', false)
      app.save(rec)
    }
  },
  (app) => {
    try {
      const col = app.findCollectionByNameOrId('jv_payment_config')
      app.delete(col)
    } catch (_) {
      // coleção já inexistente — nada a reverter
    }
  },
)
