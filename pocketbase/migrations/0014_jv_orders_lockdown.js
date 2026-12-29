/// <reference path="../../node_modules/@skip-cloud/types/index.d.ts" />

/// Migração 0014 — Fecho das regras de acesso da coleção jv_orders (RGPD).
///
///  - listRule/viewRule: apenas o dono do pedido OU cargo autorizado
///    (super_admin / financeiro) — o campo de relação do utilizador chama-se
///    `user` (confirmado no esquema live).
///  - createRule/updateRule/deleteRule: null (gravação apenas via hooks
///    server-side, que não passam pelas regras de API).
///  - O campo de ficheiro `invoice_pdf` passa a Protected: a descarga do PDF
///    passa a exigir file token autenticado; a validação de pertença reusa a
///    viewRule do registo (dono OU super_admin/financeiro).
///
///  Idempotente: só grava quando alguma regra/propriedade divergir do alvo.
migrate(
  (app) => {
    const OWNER_OR_FINANCE =
      '@request.auth.id != "" && (user = @request.auth.id || @request.auth.role = "super_admin" || @request.auth.role = "financeiro")'

    const col = app.findCollectionByNameOrId('jv_orders')

    let changed = false
    if (col.listRule !== OWNER_OR_FINANCE) {
      col.listRule = OWNER_OR_FINANCE
      changed = true
    }
    if (col.viewRule !== OWNER_OR_FINANCE) {
      col.viewRule = OWNER_OR_FINANCE
      changed = true
    }
    if (col.createRule !== null) {
      col.createRule = null
      changed = true
    }
    if (col.updateRule !== null) {
      col.updateRule = null
      changed = true
    }
    if (col.deleteRule !== null) {
      col.deleteRule = null
      changed = true
    }
    if (changed) app.save(col)

    // PDF da fatura como ficheiro protegido (descarga exige file token).
    const fileField = col.fields.getByName('invoice_pdf')
    if (fileField && !fileField.protected) {
      fileField.protected = true
      app.save(col)
    }
  },
  (app) => {
    // Reverse: devolve as regras originais da 0007 (abertas) e desprotege o PDF.
    const col = app.findCollectionByNameOrId('jv_orders')
    col.listRule = ''
    col.viewRule = ''
    col.createRule = ''
    col.updateRule = ''
    col.deleteRule = null
    const fileField = col.fields.getByName('invoice_pdf')
    if (fileField) fileField.protected = false
    app.save(col)
  },
)
