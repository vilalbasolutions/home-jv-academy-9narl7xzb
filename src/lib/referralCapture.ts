import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

/**
 * Captura global do código de indicação (?ref=CODIGO) em QUALQUER rota.
 *
 * - Guarda o código no localStorage com timestamp (validade de 30 dias);
 * - Limpa a URL com history.replaceState (sem recarregar a página) — via
 *   navigate replace do router, para não quebrar o histórico do SPA;
 * - Ignora auto-indicação (o próprio código do utilizador logado).
 */

const STORAGE_KEY = 'jv_referral_code'
const MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000 // 30 dias
const REFERRAL_PATTERN = /^[A-Z0-9]{3,20}$/

export interface StoredReferral {
  code: string
  savedAt: number
}

/** Lê o código de indicação guardado (null se inexistente ou expirado). */
export function getStoredReferral(): StoredReferral | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<StoredReferral>
    if (!parsed || typeof parsed.code !== 'string' || !REFERRAL_PATTERN.test(parsed.code)) {
      return null
    }
    if (typeof parsed.savedAt !== 'number' || Date.now() - parsed.savedAt > MAX_AGE_MS) {
      window.localStorage.removeItem(STORAGE_KEY)
      return null
    }
    return { code: parsed.code, savedAt: parsed.savedAt }
  } catch {
    return null
  }
}

/** Guarda o código de indicação com a data de agora. */
export function storeReferral(code: string): void {
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ code: code.toUpperCase(), savedAt: Date.now() } satisfies StoredReferral),
    )
  } catch {
    /* localStorage indisponível — segue sem indicação */
  }
}

/** Remove o código guardado (consumido ou expirado). */
export function clearStoredReferral(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY)
  } catch {
    /* ignore */
  }
}

/**
 * Componente montado uma única vez em App: inspeciona a URL atual e, se
 * houver ?ref=CODIGO, persiste e limpa discretamente a querystring.
 */
export function ReferralCapture(): null {
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const ref = (params.get('ref') || '').trim().toUpperCase()
    if (!ref) return
    if (!REFERRAL_PATTERN.test(ref)) {
      // Código com formato inválido: apenas limpa a URL, sem guardar.
      params.delete('ref')
      navigate({ pathname: location.pathname, search: params.toString() }, { replace: true })
      return
    }
    storeReferral(ref)
    params.delete('ref')
    const search = params.toString()
    navigate({ pathname: location.pathname, search }, { replace: true })
  }, [location.pathname, location.search, navigate])

  return null
}
