/// <reference path="../../node_modules/@skip-cloud/types/index.d.ts" />
migrate(
  (app) => {
    // Conta de pontos por utilizador (saldo em Pontos JV)
    const accounts = new Collection({
      name: 'jv_accounts',
      type: 'base',
      listRule: '@request.auth.id != "" && user = @request.auth.id',
      viewRule: '@request.auth.id != "" && user = @request.auth.id',
      createRule: '@request.auth.id != "" && user = @request.auth.id',
      updateRule:
        '@request.auth.id != "" && user = @request.auth.id && @request.body.user:changed = false',
      deleteRule: null,
      fields: [
        {
          name: 'user',
          type: 'relation',
          required: true,
          collectionId: '_pb_users_auth_',
          maxSelect: 1,
        },
        { name: 'balance', type: 'number', min: 0 },
        { name: 'total_earned', type: 'number', min: 0 },
        { name: 'total_redeemed', type: 'number', min: 0 },
        // email do indicador — +100 creditado no indicador na 1ª compra do indicado
        { name: 'referred_by', type: 'text' },
        { name: 'referral_credited', type: 'bool' },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: ['CREATE UNIQUE INDEX idx_jv_accounts_user ON jv_accounts (user)'],
    })
    app.save(accounts)

    // Histórico (ledger) de movimentos de pontos
    const ledger = new Collection({
      name: 'jv_points_ledger',
      type: 'base',
      listRule: '@request.auth.id != "" && user = @request.auth.id',
      viewRule: '@request.auth.id != "" && user = @request.auth.id',
      createRule: null,
      updateRule: null,
      deleteRule: null,
      fields: [
        {
          name: 'user',
          type: 'relation',
          required: true,
          collectionId: '_pb_users_auth_',
          maxSelect: 1,
          cascadeDelete: true,
        },
        { name: 'points', type: 'number' },
        {
          name: 'reason',
          type: 'select',
          values: [
            'signup',
            'purchase',
            'course_complete',
            'review',
            'referral',
            'redeem',
            'adjust',
          ],
          maxSelect: 1,
        },
        { name: 'description', type: 'text', max: 300 },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: ['CREATE INDEX idx_jv_ledger_user ON jv_points_ledger (user, created DESC)'],
    })
    app.save(ledger)

    // +20 de bónus de cadastro: criado pelo hook onRecordCreate (não aqui)
  },
  (app) => {
    try {
      app.delete(app.findCollectionByNameOrId('jv_points_ledger'))
    } catch (_) {}
    try {
      app.delete(app.findCollectionByNameOrId('jv_accounts'))
    } catch (_) {}
  },
)
