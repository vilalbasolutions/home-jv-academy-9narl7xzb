/**
 * Detecção de domínio / ambiente para o roteamento inteligente da JV - Academy.
 *
 * A app é uma SPA única servida pelo mesmo host para dois destinos:
 *  - jvacademy.pt / www.jvacademy.pt  → plataforma pública (sem menção ao painel);
 *  - controle.jvacademy.pt            → painel administrativo (login + /admin/*);
 *  - goskip.app (e localhost)         → preview/desenvolvimento: AMBOS os modos
 *    ativos, /controle funciona e /admin não é redirecionada.
 */

/** Hostname do painel administrativo em produção. */
export const ADMIN_HOST = 'controle.jvacademy.pt'

/** Hostnames da plataforma pública em produção. */
export const PUBLIC_HOSTS = ['jvacademy.pt', 'www.jvacademy.pt'] as const

/** Hostnames considerados ambiente de preview/desenvolvimento. */
const PREVIEW_HOST_SUFFIXES = ['goskip.app', 'localhost', '127.0.0.1'] as const

/** Cargos autorizados a entrar no painel administrativo. */
export const ADMIN_ROLES = ['super_admin', 'docente', 'financeiro'] as const

export type AdminRole = (typeof ADMIN_ROLES)[number]

/** Aviso exato exibido quando um aluno tenta entrar pelo subdomínio admin. */
export const STUDENT_BLOCKED_MESSAGE =
  'Acesso restrito à equipa de gestão. Utilize jvacademy.pt para aceder às suas aulas.'

/** hostname atual do browser (seguro para ambientes sem window). */
export function currentHostname(): string {
  try {
    return window.location.hostname.toLowerCase()
  } catch {
    return ''
  }
}

/** true quando estamos num ambiente de preview/desenvolvimento (goskip.app, localhost). */
export function isPreviewHost(hostname = currentHostname()): boolean {
  return PREVIEW_HOST_SUFFIXES.some(
    (suffix) => hostname === suffix || hostname.endsWith(`.${suffix}`),
  )
}

/** true quando o hostname é o subdomínio administrativo (controle.jvacademy.pt). */
export function isAdminHost(hostname = currentHostname()): boolean {
  return hostname === ADMIN_HOST
}

/** true quando o hostname é o domínio público de produção (jvacademy.pt / www). */
export function isPublicHost(hostname = currentHostname()): boolean {
  return (PUBLIC_HOSTS as readonly string[]).includes(hostname)
}

/**
 * Modo de execução atual:
 *  - 'admin'   → subdomínio administrativo: mostrar apenas login admin + painel;
 *  - 'public'  → domínio público: bloquear /admin e /controle (redirecionar para Home);
 *  - 'preview' → goskip.app/localhost: ambos os comportamentos (rota /controle ativa,
 *                /admin não é redirecionada).
 */
export type DomainMode = 'admin' | 'public' | 'preview'

export function domainMode(hostname = currentHostname()): DomainMode {
  if (isAdminHost(hostname)) return 'admin'
  if (isPreviewHost(hostname)) return 'preview'
  if (isPublicHost(hostname)) return 'public'
  // Domínio desconhecido: comporta-se como preview (não bloqueia nada).
  return 'preview'
}

/** true quando /admin e /controle devem redirecionar para a Home (domínio público de produção). */
export function shouldBlockAdmin(hostname = currentHostname()): boolean {
  return domainMode(hostname) === 'public'
}

/** true quando o cargo tem acesso ao painel administrativo. */
export function isAdminRole(role: string): role is AdminRole {
  return (ADMIN_ROLES as readonly string[]).includes(role)
}

/**
 * URL absoluto do site público, usado pelo botão "Abrir Site Público" no painel.
 * Em produção abre jvacademy.pt; em preview/dev abre a própria origem (raiz "/").
 */
export function publicSiteUrl(): string {
  if (isPublicHost() || isPreviewHost()) return `${window.location.origin}/`
  return 'https://jvacademy.pt/'
}
