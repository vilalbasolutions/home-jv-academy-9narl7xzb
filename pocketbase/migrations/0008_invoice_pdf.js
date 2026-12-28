/// <reference path="../../node_modules/@types/pocketbase__jsvm/index.d.ts" />
migrate(
  (app) => {
    // Campo do PDF da fatura emitida pela secretaria: o painel /admin faz upload
    // e a Área do Aluno passa a oferecer o download na aba "Minhas Faturas".
    const col = app.findCollectionByNameOrId('jv_orders')
    if (!col.fields.getByName('invoice_pdf')) {
      col.fields.add(
        new FileField({
          name: 'invoice_pdf',
          maxSelect: 1,
          maxSize: 10485760, // 10 MB
          mimeTypes: ['application/pdf'],
        }),
      )
    }
    app.save(col)
  },
  (app) => {
    const col = app.findCollectionByNameOrId('jv_orders')
    if (col.fields.getByName('invoice_pdf')) {
      col.fields.removeByName('invoice_pdf')
      app.save(col)
    }
  },
)
