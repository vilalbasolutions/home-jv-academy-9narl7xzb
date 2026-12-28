/// <reference path="../pb_data/types.d.ts" />

/**
 * Regras de acesso das coleções públicas da Etapa 3.
 * Etapa sem login: leitura pública e escrita aberta ("" = sem restrição),
 * conforme especificado. Quando o login chegar, basta apertar create/update/delete.
 */
migrate(
  (app) => {
    const contents = app.findCollectionByNameOrId('free_contents')
    contents.listRule = ''
    contents.viewRule = ''
    contents.createRule = ''
    contents.updateRule = ''
    contents.deleteRule = ''
    app.save(contents)

    const comments = app.findCollectionByNameOrId('content_comments')
    comments.listRule = ''
    comments.viewRule = ''
    comments.createRule = ''
    comments.updateRule = ''
    comments.deleteRule = ''
    app.save(comments)
  },
  (app) => {
    const contents = app.findCollectionByNameOrId('free_contents')
    contents.createRule = null
    contents.updateRule = null
    contents.deleteRule = null
    app.save(contents)

    const comments = app.findCollectionByNameOrId('content_comments')
    comments.createRule = null
    comments.updateRule = null
    comments.deleteRule = null
    app.save(comments)
  },
)
