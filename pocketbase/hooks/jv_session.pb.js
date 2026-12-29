/// <reference path="../../node_modules/@skip-cloud/types/index.d.ts" />

// ─── Sessão única anti-rateio ───────────────────────────────────────────────
// Cada login grava um session_token novo no perfil do usuário; o cliente guarda
// o token que recebeu no login e o envia em cada request (header X-JV-Session).
// Hooks de onRecordAuthRequest recusam requests com token antigo (outro
// dispositivo derrubou esta sessão).
//
// Toda a lógica vive DENTRO do callback onRecordAuthRequest.

onRecordAuthRequest((e) => {
  const auth = e.auth
  if (!auth) {
    e.next()
    return
  }

  const headerToken = e.requestInfo().headers['x-jv-session'] || ''
  const storedToken = auth.getString('session_token') || ''

  if (headerToken && storedToken && headerToken !== storedToken) {
    // Sessão iniciada noutro dispositivo: recusa este request
    throw new UnauthorizedError('Sessão encerrada: início de sessão noutro dispositivo.')
  }

  // Novo login (sem header ou sem token guardado) → grava token novo
  if (!headerToken || !storedToken) {
    const novo = $security.randomString(32)
    auth.set('session_token', novo)
    $app.save(auth)
    e.response.header().set('X-JV-Session', novo)
  }

  e.next()
}, 'users')
