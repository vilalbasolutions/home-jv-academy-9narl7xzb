/// <reference path="../../node_modules/@skip-cloud/types/index.d.ts" />

/// Migração 0018 — Conta do financeiro com troca de senha no primeiro acesso.
///
/// - Adiciona o campo `requires_password_change` (bool) na coleção users.
/// - Cria (se ainda não existir) a conta financeiro@jvadvocacia.pt com cargo
///   'financeiro' e a flag de troca obrigatória ligada.
/// - A senha inicial vem do segredo JV_FINANCEIRO_INITIAL_PASSWORD (nunca fica
///   escrita no código). Sem o segredo, usa uma senha aleatória.
///
/// Idempotente: no-op para o utilizador se já existir.
migrate(
  (app) => {
    const users = app.findCollectionByNameOrId('users')
    if (!users.fields.getByName('requires_password_change')) {
      users.fields.add(new BoolField({ name: 'requires_password_change' }))
      app.save(users)
    }

    const EMAIL = 'financeiro@jvadvocacia.pt'
    try {
      app.findAuthRecordByEmail('users', EMAIL)
      return
    } catch (_) {}

    const initial = $os.getenv('JV_FINANCEIRO_INITIAL_PASSWORD') || $security.randomString(32)
    const record = new Record(users)
    record.setEmail(EMAIL)
    record.setPassword(initial)
    record.setVerified(true)
    record.set('name', 'Financeiro JV')
    record.set('role', 'financeiro')
    record.set('requires_password_change', true)
    app.save(record)
  },
  (app) => {
    try {
      app.delete(app.findAuthRecordByEmail('users', 'financeiro@jvadvocacia.pt'))
    } catch (_) {}
    const users = app.findCollectionByNameOrId('users')
    if (users.fields.getByName('requires_password_change')) {
      users.fields.removeByName('requires_password_change')
      app.save(users)
    }
  },
)
