/// <reference path="../../node_modules/@skip-cloud/types/index.d.ts" />
migrate(
  (app) => {
    // Pedidos pagos no checkout: entram como "Pendente de Faturação Manual"
    // no /admin e servem de registro de cursos comprados na Área do Aluno.
    const orders = new Collection({
      name: 'jv_orders',
      type: 'base',
      // Etapa atual do projeto: leitura/escrita abertas (o painel /admin não usa login de superuser)
      listRule: '',
      viewRule: '',
      createRule: '',
      updateRule: '',
      deleteRule: null,
      fields: [
        {
          name: 'user',
          type: 'relation',
          required: false,
          collectionId: '_pb_users_auth_',
          maxSelect: 1,
        },
        { name: 'course_slug', type: 'text', required: true, max: 120 },
        { name: 'course_title', type: 'text', required: true, max: 200 },
        { name: 'amount_eur', type: 'number', min: 0 },
        { name: 'points_used', type: 'number', min: 0, onlyInt: true },
        { name: 'points_earned', type: 'number', min: 0, onlyInt: true },
        {
          name: 'status',
          type: 'select',
          required: true,
          values: ['pendente_faturacao', 'fatura_emitida'],
          maxSelect: 1,
        },
        { name: 'customer_name', type: 'text', max: 200 },
        { name: 'customer_nif', type: 'text', max: 20 },
        { name: 'customer_address', type: 'text', max: 300 },
        { name: 'payment_method', type: 'text', max: 60 },
        { name: 'invoice_number', type: 'text', max: 60 },
        { name: 'invoiced_at', type: 'date' },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: [
        'CREATE INDEX idx_jv_orders_user ON jv_orders (user, created DESC)',
        'CREATE INDEX idx_jv_orders_status ON jv_orders (status)',
      ],
    })
    app.save(orders)
  },
  (app) => {
    try {
      app.delete(app.findCollectionByNameOrId('jv_orders'))
    } catch (_) {}
  },
)
