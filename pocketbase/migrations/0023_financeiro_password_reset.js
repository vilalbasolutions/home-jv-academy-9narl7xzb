/// <reference path="../../node_modules/@skip-cloud/types/index.d.ts" />

/// Migração 0023 — Repõe a senha inicial da conta financeiro (fix do login).
///
/// O segredo JV_FINANCEIRO_INITIAL_PASSWORD tinha sido removido do ambiente,
/// pelo que a migração 0019 deixou de conseguir repor a senha e o login em
/// /controle passou a falhar com "Failed to authenticate." (400) — a senha
/// armazenada não correspondia à inicial provisória. O segredo foi reposto
/// (set_env) e esta migração reencaixa a senha inicial na conta ENQUANTO a
/// troca de primeiro acesso estiver pendente (requires_password_change =
/// true). Quando a flag já estiver limpa, é um no-op: a senha pessoal do
/// utilizador é preservada.
///
/// Idempotente: sem o segredo, não faz nada (só regista em log).

migrate(
  (app) => {
    const EMAIL = 'financeiro@jvadvocacia.pt'
    const initial = $os.getenv('JV_FINANCEIRO_INITIAL_PASSWORD') || ''
    if (!initial || initial.length < 8) {
      console.log('jv-login-fix: segredo JV_FINANCEIRO_INITIAL_PASSWORD ausente — nada feito')
      return
    }

    let record = null
    try {
      record = app.findAuthRecordByEmail('users', EMAIL)
    } catch (_) {
      console.log('jv-login-fix: conta financeiro não encontrada — nada feito')
      return
    }

    if (!record.getBool('requires_password_change')) {
      console.log('jv-login-fix: troca de senha já concluída — senha pessoal preservada')
      return
    }

    record.setPassword(initial)
    record.set('requires_password_change', true)
    record.set('session_token', '')
    app.save(record)
    console.log(
      'jv-login-fix: senha inicial reposta (troca de primeiro acesso pendente), session_token limpo',
    )
  },
  (app) => {
    // down: nada a desfazer — o hash anterior não é recuperável.
  },
)
