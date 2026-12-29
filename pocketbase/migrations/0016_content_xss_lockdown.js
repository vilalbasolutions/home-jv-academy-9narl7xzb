/// <reference path="../../node_modules/@skip-cloud/types/index.d.ts" />

/// Migração 0016 — Correção 3/4 (blindagem anti-XSS e cargos):
///
/// 1. free_contents: leitura pública; escrita (create/update/delete) só para
///    autenticados com role "super_admin" ou "docente".
/// 2. content_comments: leitura pública e criação pública (comentário de
///    visitante continua a funcionar — sanitizado no hook); update/delete só
///    super_admin/docente.
/// 3. users: o campo role passa a incluir "docente" e "aluno"; a updateRule
///    passa a exigir que o campo role NÃO seja alterado por quem não é
///    super_admin (@request.body.role:changed = false). Quem edita o próprio
///    perfil mantém o role atual; super_admin pode alterar.
///
/// A sanitização do conteúdo rico/artigos vive no hook (jv_content_security.pb.js).
migrate(
  (app) => {
    // ── free_contents ──────────────────────────────────────────────────────
    const contents = app.findCollectionByNameOrId('free_contents')
    contents.listRule = ''
    contents.viewRule = ''
    contents.createRule =
      '@request.auth.id != "" && (@request.auth.role = "super_admin" || @request.auth.role = "docente")'
    contents.updateRule =
      '@request.auth.id != "" && (@request.auth.role = "super_admin" || @request.auth.role = "docente")'
    contents.deleteRule =
      '@request.auth.id != "" && (@request.auth.role = "super_admin" || @request.auth.role = "docente")'
    app.save(contents)

    // ── content_comments ───────────────────────────────────────────────────
    const comments = app.findCollectionByNameOrId('content_comments')
    comments.listRule = ''
    comments.viewRule = ''
    comments.createRule = '@request.auth.id != "" || @request.auth.id = ""'
    comments.updateRule =
      '@request.auth.id != "" && (@request.auth.role = "super_admin" || @request.auth.role = "docente")'
    comments.deleteRule =
      '@request.auth.id != "" && (@request.auth.role = "super_admin" || @request.auth.role = "docente")'
    app.save(comments)

    // ── users: role docente/aluno + role imutável para não super_admin ─────
    const users = app.findCollectionByNameOrId('users')
    const roleField = users.fields.getByName('role')
    if (roleField) {
      roleField.values = ['super_admin', 'financeiro', 'docente', 'aluno']
      app.save(users)
    }
    // updateRule: dono do perfil mantém edit; o campo role só muda se o
    // utilizador autenticado for super_admin (ou se não tocar no campo).
    users.updateRule =
      '(id = @request.auth.id && @request.body.role:changed = false) || (@request.auth.role = "super_admin")'
    app.save(users)
  },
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

    const users = app.findCollectionByNameOrId('users')
    const roleField = users.fields.getByName('role')
    if (roleField) {
      roleField.values = ['super_admin', 'financeiro']
      app.save(users)
    }
    users.updateRule = 'id = @request.auth.id'
    app.save(users)
  },
)
