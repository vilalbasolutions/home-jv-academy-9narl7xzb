/// <reference path="../../node_modules/@skip-cloud/types/index.d.ts" />

/// Migração 0015 — Campo `role` na coleção users.
///
/// Pré-requisito das regras de jv_orders (0014) e jv_financial_entries (0011):
/// ambas usam `@request.auth.role`, e a coluna não existia no esquema live.
/// Valores: 'super_admin' e 'financeiro' têm acesso administrativo; vazio
/// (= sem cargo) é aluno comum e NÃO vê nada de administrativo.
///
/// Idempotente: só adiciona o campo se ele ainda não existir.
migrate(
  (app) => {
    const col = app.findCollectionByNameOrId('users')
    if (!col.fields.getByName('role')) {
      col.fields.add(
        new SelectField({
          name: 'role',
          maxSelect: 1,
          values: ['super_admin', 'financeiro'],
        }),
      )
      app.save(col)
    }
  },
  (app) => {
    const col = app.findCollectionByNameOrId('users')
    if (col.fields.getByName('role')) {
      col.fields.removeByName('role')
      app.save(col)
    }
  },
)
