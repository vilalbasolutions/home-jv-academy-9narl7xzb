/// <reference path="../../node_modules/@skip-cloud/types/index.d.ts" />

/// Migração 0026 — Reposição DEFINITIVA da senha provisória da conta financeiro.
///
/// Contexto: as migrações 0023/0024 dependiam do segredo
/// JV_FINANCEIRO_INITIAL_PASSWORD, que já não existe na instância
/// (confirmado via list_secrets) — pelo que o setPassword nunca chegou a
/// correr e o login em /controle continua a falhar com 400
/// "Failed to authenticate." Esta migração NÃO depende de segredo nenhum:
/// grava o valor literal 12345678 (senha provisória conhecida pelo
/// utilizador) diretamente no campo password do registo, que o PocketBase
/// faz hash automaticamente em app.save() de uma auth collection.
///
/// Segurança:
///  - IDEMPOTENTE: correr duas vezes produz o mesmo resultado.
///  - SÓ atua enquanto requires_password_change = true — se o utilizador já
///    registou a sua senha definitiva, esta migração é um no-op e NUNCA a
///    sobrescreve.
///  - Mantém requires_password_change = true (a troca no primeiro acesso
///    continua obrigatória em /controle → ecrã "Registar Nova Senha").
///  - Limpa session_token para o hook de sessão única (jv_session.pb.js)
///    gerar um token novo de forma limpa no próximo login.

migrate(
  (app) => {
    const EMAIL = 'financeiro@jvadvocacia.pt'
    const PROVISIONAL = '12345678'

    let record = null
    try {
      record = app.findAuthRecordByEmail('users', EMAIL)
    } catch (_) {
      console.log('jv-login-fix-0026: conta financeiro não encontrada — nada feito')
      return
    }

    if (!record.getBool('requires_password_change')) {
      console.log(
        'jv-login-fix-0026: troca de senha já concluída — senha pessoal preservada (no-op)',
      )
      return
    }

    record.setPassword(PROVISIONAL)
    record.set('requires_password_change', true)
    record.set('session_token', '')
    app.save(record)
    console.log(
      'jv-login-fix-0026: senha provisória 12345678 reposta; flag de 1º acesso mantida; session_token limpo',
    )
  },
  (app) => {
    // down: nada a desfazer — o hash anterior não é recuperável.
  },
)
