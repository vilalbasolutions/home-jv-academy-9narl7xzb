/// <reference path="../../node_modules/@skip-cloud/types/index.d.ts" />

/// Migração 0028 — correção do bug "o sistema não me deixa salvar as alterações"
/// em /admin/configuracoes (Públicos & Categorias e Regras de Pontos).
///
/// Causa raiz (comprovada nos logs de requests):
///   PATCH /api/collections/audiences/records/… → 403 "Only superusers can
///   perform this action." A migração 0009 deixou createRule/updateRule/
///   deleteRule das coleções `audiences` e `jv_courses` como `null`
///   (superusers do sistema), mas o painel admin grava DIRECTAMENTE pela API
///   de registros com o token do cargo `super_admin` (users.role).
///
/// Correção: alinhar as regras de escrita ao padrão já usado por jv_settings —
/// leitura pública conforme o estado publicado; escrita apenas para
/// @request.auth.role = "super_admin". Idempotente em replays.
///
/// NOTA: em uma coleção base PocketBase sem `type: "view"`, `@request.auth`
/// existe sempre que a requisição vem autenticada — a regra é avaliada apenas
/// quando há um auth record, e sem token o valor é vazio (nega).

migrate(
  (app) => {
    const SUPER_ADMIN_RULE = '@request.auth.id != "" && @request.auth.role = "super_admin"'

    const applyRules = (name, listRule, viewRule) => {
      let col = null
      try {
        col = app.findCollectionByNameOrId(name)
      } catch (_) {
        return
      }
      col.listRule = listRule
      col.viewRule = viewRule
      col.createRule = SUPER_ADMIN_RULE
      col.updateRule = SUPER_ADMIN_RULE
      col.deleteRule = SUPER_ADMIN_RULE
      app.save(col)
      console.log('[0028] regras aplicadas em ' + name)
    }

    // audiences: escrita no /admin (AudiencesManager) — leitura pública vê
    // apenas os ativos; o super_admin vê TODOS (inclusive inativos, para o
    // toggle "ocultar" não tornar o registro invisível na própria lista).
    applyRules(
      'audiences',
      'ativo = true || @request.auth.role = "super_admin"',
      'ativo = true || @request.auth.role = "super_admin"',
    )

    // jv_courses: o editor de cursos grava por aqui também (PATCH 403 no log) e
    // lista rascunhos (publicado = false) — mesmo padrão de leitura.
    applyRules(
      'jv_courses',
      'publicado = true || @request.auth.role = "super_admin"',
      'publicado = true || @request.auth.role = "super_admin"',
    )
  },
  (app) => {
    // Reverter ao estado pré-0028 (null = só superusers do sistema).
    const revert = (name) => {
      let col = null
      try {
        col = app.findCollectionByNameOrId(name)
      } catch (_) {
        return
      }
      col.listRule = null
      col.viewRule = null
      col.createRule = null
      col.updateRule = null
      col.deleteRule = null
      app.save(col)
    }
    revert('audiences')
    revert('jv_courses')
  },
)
