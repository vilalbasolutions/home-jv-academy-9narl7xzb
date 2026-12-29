import pb from '@/lib/pocketbase/client'

/**
 * Sessão única anti-rateio (lado cliente).
 *
 * O servidor (pocketbase/hooks/jv_session.pb.js) grava um `session_token` novo
 * a cada login e recusa requests cujo header `X-JV-Session` seja antigo —
 * ou seja, quando outro dispositivo assumiu a sessão. Aqui:
 *  - guardamos o token recebido no login/signup (header X-JV-Session da resposta);
 *  - enviamos o token em TODA chamada ao backend (via beforeSend do pb);
 *  - quando o servidor recusa a sessão antiga (401 com a mensagem do hook),
 *    limpamos o authStore e avisamos a app (callback de derrubada).
 */

const SESSION_KEY = 'jv_session_token'

export function getStoredSessionToken(): string {
  try {
    return localStorage.getItem(SESSION_KEY) || ''
  } catch {
    return ''
  }
}

export function storeSessionToken(token: string): void {
  try {
    if (token) localStorage.setItem(SESSION_KEY, token)
  } catch {
    /* storage indisponível — segue sem sessão única */
  }
}

export function clearSessionToken(): void {
  try {
    localStorage.removeItem(SESSION_KEY)
  } catch {
    /* noop */
  }
}

/** Mensagem exata que o hook do servidor devolve ao recusar uma sessão antiga. */
export const SESSION_KICKED_MESSAGE = 'Sessão encerrada: início de sessão noutro dispositivo.'

type KickedListener = (message: string) => void
let kickedListener: KickedListener | null = null

/** Registra o callback chamado quando esta sessão é derrubada por outro dispositivo. */
export function onSessionKicked(listener: KickedListener | null): void {
  kickedListener = listener
}

function handleKicked(): void {
  clearSessionToken()
  pb.authStore.clear()
  kickedListener?.(SESSION_KICKED_MESSAGE)
}

const KICKED_SNIPPET = 'início de sessão noutro dispositivo'

let installed = false

/**
 * Instala (uma única vez) o header X-JV-Session em toda request, captura o
 * token novo do login e detecta a derrubada da sessão (401 do hook).
 */
export function installSingleSession(): void {
  if (installed) return
  installed = true

  // SDK ~0.26.x: beforeSend DEVE devolver { url, options }.
  pb.beforeSend = function (url, options) {
    const token = getStoredSessionToken()
    if (token) {
      options.headers = options.headers ?? {}
      if (!options.headers['X-JV-Session']) options.headers['X-JV-Session'] = token
    }
    return { url, options }
  }

  pb.afterSend = function (response, data) {
    // O hook devolve o token novo no header X-JV-Session (e opcionalmente no corpo).
    let headerToken = ''
    try {
      headerToken = response?.headers?.get?.('X-JV-Session') || ''
    } catch {
      headerToken = ''
    }
    const bodyToken =
      data && typeof data === 'object' && 'session_token' in (data as Record<string, unknown>)
        ? String((data as Record<string, unknown>).session_token ?? '')
        : ''
    const token = headerToken || bodyToken
    if (token) {
      storeSessionToken(token)
    } else if (response?.status === 401) {
      // Sessão recusada pelo hook (header X-JV-Session errado)?
      let message = ''
      try {
        message =
          typeof data === 'string'
            ? data
            : String((data as { message?: string } | null)?.message ?? '')
      } catch {
        message = ''
      }
      if (getStoredSessionToken() && message.includes(KICKED_SNIPPET)) handleKicked()
    }
    return data
  }
}
