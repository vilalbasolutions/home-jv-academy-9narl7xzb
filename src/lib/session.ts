import pb from '@/lib/pocketbase/client'

/**
 * Sessão única anti-rateio (lado cliente).
 *
 * O servidor (pocketbase/hooks/jv_session.pb.js) grava um `session_token` novo
 * a cada login e recusa requests cujo header `X-JV-Session` seja antigo —
 * ou seja, quando outro dispositivo assumiu a sessão. Aqui:
 *  - guardamos o token recebido no login/signup (resposta ou header);
 *  - enviamos o token em TODA chamada ao backend (via beforeSend do pb);
 *  - quando o servidor responde "sessão encerrada" (401 com essa mensagem),
 *    limpamos o authStore e notamos a app (callback de derrubada).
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

let installed = false

/**
 * Instala (uma única vez) o header X-JV-Session em toda request e o detector
 * de derrubada em toda resposta 401 do servidor.
 */
export function installSingleSession(): void {
  if (installed) return
  installed = true

  pb.beforeSend = function (req, options) {
    const token = getStoredSessionToken()
    if (token) {
      options.headers = options.headers ?? {}
      options.headers['X-JV-Session'] = token
    }
    return req
  }

  pb.afterSend = function (_res, data) {
    // O hook devolve o token novo no corpo (data?.session_token) ou no header
    const headerToken =
      typeof _res !== 'undefined' && _res?.headers?.get
        ? _res.headers.get('X-JV-Session') || ''
        : ''
    const bodyToken =
      data && typeof data === 'object' && 'session_token' in (data as Record<string, unknown>)
        ? String((data as Record<string, unknown>).session_token ?? '')
        : ''
    const token = bodyToken || headerToken
    if (token) storeSessionToken(token)
    return data
  }
}
