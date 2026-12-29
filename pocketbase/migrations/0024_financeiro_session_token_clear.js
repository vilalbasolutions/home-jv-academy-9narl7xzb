/// <reference path="../../node_modules/@skip-cloud/types/index.d.ts" />

/// Migração 0024 — Complemento do fix do login: limpa session_token.
///
/// A migração 0023 repõe a senha inicial da conta financeiro enquanto a troca
/// de primeiro acesso estiver pendente. Esta migração garante o mesmo efeito
/// MAS limpa também o session_token (caso em que o 0023 correu antes sem
/// tocar na sessão): um token antigo gravado no perfil obrigaria o hook de
/// sessão única a trocar o token a cada login sem o header, o que confunde o
/// cliente. Sem token guardado, o hook grava um novo de forma limpa.
///
/// Idempotente e seguro: só age enquanto requires_password_change = true.

migrate(
  (app) => {
    const EMAIL = 'financeiro@jvadvocacia.pt'
    let record = null
    try {
      record = app.findAuthRecordByEmail('users', EMAIL)
    } catch (_) {
      console.log('jv-login-fix-0024: conta financeiro não encontrada — nada feito')
      return
    }

    if (!record.getBool('requires_password_change')) {
      console.log('jv-login-fix-0024: troca de senha já concluída — nada feito')
      return
    }

    const initial = $os.getenv('JV_FINANCEIRO_INITIAL_PASSWORD') || ''
    if (initial && initial.length >= 8) {
      record.setPassword(initial)
      console.log('jv-login-fix-0024: senha inicial reencaixada a partir do segredo')
    }
    record.set('session_token', '')
    record.set('requires_password_change', true)
    app.save(record)
    console.log('jv-login-fix-0024: session_token limpo; flag de primeiro acesso mantida')
  },
  (app) => {
    // down: nada a desfazer — o hash anterior não é recuperável.
  },
)
