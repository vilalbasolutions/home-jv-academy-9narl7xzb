/// <reference path="../../node_modules/@skip-cloud/types/index.d.ts" />

/// ─── CORREÇÃO 4 — Primeiro super_admin + role imutável ────────────────────
///
/// a) onRecordCreateRequest de users: se NÃO existir nenhum utilizador com
///    role = "super_admin" na base, o primeiro registado recebe
///    role = "super_admin"; caso contrário, recebe role = "aluno".
///    (Sobrepõe qualquer role enviado pelo cliente no signup.)
///
/// b) onRecordUpdateRequest de users: quem não é super_admin não pode
///    alterar o campo role — o valor enviado pelo cliente é descartado e o
///    role original é preservado. O updateRule da migração 0016 também
///    bloqueia no nível de regra; este hook é a garantia em segunda camada.
///
/// Toda a lógica vive DENTRO dos callbacks (limitação do JSVM).

onRecordCreateRequest((e) => {
  try {
    const existingSuperAdmin = $app.countRecords('users', 'role = "super_admin"')

    if (existingSuperAdmin === 0) {
      e.record.set('role', 'super_admin')
      console.log(
        '[jv_user_role] Primeiro utilizador registado — role=super_admin atribuído a ' +
          (e.record.getString('email') || 'novo utilizador'),
      )
    } else {
      // Nunca aceitar role enviado pelo cliente no cadastro
      e.record.set('role', 'aluno')
    }
  } catch (err) {
    // Falha ao contar → falha segura: aluno, nunca super_admin
    console.log('[jv_user_role] Erro ao contar super_admins: ' + err)
    e.record.set('role', 'aluno')
  }
  e.next()
}, 'users')

onRecordUpdateRequest((e) => {
  try {
    const auth = e.requestInfo().auth
    const callerRole = auth ? String(auth.getString('role') || '') : ''

    if (callerRole !== 'super_admin') {
      // Preserva o role ORIGINAL (o valor enviado pelo cliente é ignorado)
      const originalRole = e.record.original().getString('role') || 'aluno'
      if (e.record.getString('role') !== originalRole) {
        e.record.set('role', originalRole)
        console.log(
          '[jv_user_role] Tentativa de alterar role bloqueada (caller: ' +
            (auth ? auth.id : 'anónimo') +
            ')',
        )
      }
    }
  } catch (err) {
    console.log('[jv_user_role] Erro no update: ' + err)
    // Falha segura: mantém o role original
    try {
      e.record.set('role', e.record.original().getString('role') || 'aluno')
    } catch (_) {}
  }
  e.next()
}, 'users')
