/// <reference path="../../node_modules/@skip-cloud/types/index.d.ts" />

/// Migração 0019 — Garante a senha inicial 12345678 na conta financeiro.
///
/// Redefine a senha da conta financeiro@jvadvocacia.pt para o valor do segredo
/// JV_FINANCEIRO_INITIAL_PASSWORD (redefinido para "12345678" neste fix) e
/// mantém requires_password_change = true, para que a troca obrigatória no
/// primeiro acesso continue valendo.
///
/// Idempotente e seguro contra replay: só toca na senha enquanto a conta
/// estiver com a troca de primeiro acesso PENDENTE. Quando a flag já foi
/// limpa (o utilizador registou a senha pessoal), não faz nada.

migrate(
  (app) => {
    const users = app.findCollectionByNameOrId('users')
    if (!users.fields.getByName('requires_password_change')) {
      users.fields.add(new BoolField({ name: 'requires_password_change' }))
      app.save(users)
    }

    const EMAIL = 'financeiro@jvadvocacia.pt'
    const initial = $os.getenv('JV_FINANCEIRO_INITIAL_PASSWORD') || ''
    if (!initial || initial.length < 8) {
      console.log('jv-financeiro-first-access: segredo ausente ou curto — nada feito')
      return
    }

    let record = null
    try {
      record = app.findAuthRecordByEmail('users', EMAIL)
    } catch (_) {}

    if (!record) {
      // Conta ainda não existe: cria com a senha do segredo e a flag ligada.
      record = new Record(users)
      record.setEmail(EMAIL)
      record.setPassword(initial)
      record.setVerified(true)
      record.set('name', 'Financeiro JV')
      record.set('role', 'financeiro')
      record.set('requires_password_change', true)
      app.save(record)
      console.log('jv-financeiro-first-access: conta criada com a senha do segredo')
      return
    }

    // Troca de primeiro acesso ainda pendente? Então a senha vigente é a
    // inicial — redefina-a para o valor do segredo (corrige o caso em que a
    // conta nasceu com outra senha ou o segredo mudou).
    if (!record.getBool('requires_password_change')) {
      console.log('jv-financeiro-first-access: troca já concluída — senha pessoal preservada')
      return
    }

    record.setPassword(initial)
    record.set('requires_password_change', true)
    app.save(record)
    console.log('jv-financeiro-first-access: senha inicial redefinida a partir do segredo')
  },
  (app) => {
    // down: nada a desfazer — o hash da senha anterior não pode ser
    // recuperado; a criação da conta é revertida por 0018.down.
  },
)
