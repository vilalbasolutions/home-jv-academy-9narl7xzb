/// <reference path="../../node_modules/@skip-cloud/types/index.d.ts" />
migrate(
  (app) => {
    const col = new Collection({
      name: 'jv_financial_entries',
      type: 'base',
      // Acesso RESTRICTO: apenas perfis com role 'super_admin' ou 'financeiro'.
      // A role vive no perfil (users.role) — nunca regras públicas ("" ) e nunca
      // null (que deixaria a coleção visível só a superusers do painel).
      listRule:
        "@request.auth.id != '' && (@request.auth.role = 'super_admin' || @request.auth.role = 'financeiro')",
      viewRule:
        "@request.auth.id != '' && (@request.auth.role = 'super_admin' || @request.auth.role = 'financeiro')",
      createRule:
        "@request.auth.id != '' && (@request.auth.role = 'super_admin' || @request.auth.role = 'financeiro')",
      updateRule:
        "@request.auth.id != '' && (@request.auth.role = 'super_admin' || @request.auth.role = 'financeiro')",
      deleteRule:
        "@request.auth.id != '' && (@request.auth.role = 'super_admin' || @request.auth.role = 'financeiro')",
      fields: [
        {
          name: 'type',
          type: 'select',
          required: true,
          values: ['income', 'expense'],
          maxSelect: 1,
        },
        { name: 'description', type: 'text', required: true, max: 300 },
        {
          name: 'category',
          type: 'select',
          required: true,
          values: ['Infraestrutura', 'Marketing', 'Impostos', 'Equipa', 'Mentoria', 'Outros'],
          maxSelect: 1,
        },
        { name: 'amount', type: 'number', required: false, min: 0 },
        { name: 'dueDate', type: 'date', required: true },
        {
          name: 'recurrence',
          type: 'select',
          required: true,
          values: ['once', 'monthly'],
          maxSelect: 1,
        },
        {
          name: 'status',
          type: 'select',
          required: true,
          values: ['paid', 'pending'],
          maxSelect: 1,
        },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: [
        'CREATE INDEX idx_jv_fin_type_status ON jv_financial_entries (type, status, dueDate)',
      ],
    })
    app.save(col)
  },
  (app) => {
    try {
      app.delete(app.findCollectionByNameOrId('jv_financial_entries'))
    } catch (_) {}
  },
)
