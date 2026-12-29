/// <reference path="../../node_modules/@skip-cloud/types/index.d.ts" />

// ─── Troca obrigatória de senha no primeiro acesso ──────────────────────────
// Rota: POST /backend/v1/jv/first-access-password (sessão obrigatória)
//  Body: { password, passwordConfirm }
// Só funciona quando a conta tem requires_password_change = true: grava a nova
// senha e limpa a flag. Toda a lógica vive DENTRO do callback (JSVM isolada).

routerAdd(
  'POST',
  '/backend/v1/jv/first-access-password',
  (e) => {
    const auth = e.auth
    if (!auth) {
      throw new UnauthorizedError('Sessão necessária.')
    }
    if (!auth.getBool('requires_password_change')) {
      throw new BadRequestError('Não há troca de senha pendente nesta conta.')
    }

    const body = e.requestInfo().body || {}
    const password = String(body.password || '')
    const confirm = String(body.passwordConfirm || '')
    if (password.length < 8) {
      throw new BadRequestError('A nova senha deve ter pelo menos 8 caracteres.')
    }
    if (password !== confirm) {
      throw new BadRequestError('As senhas não coincidem.')
    }

    auth.setPassword(password)
    auth.set('requires_password_change', false)
    $app.save(auth)
    return e.json(200, { ok: true })
  },
  $apis.requireAuth(),
)
