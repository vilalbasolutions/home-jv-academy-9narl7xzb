import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import pb from '@/lib/pocketbase/client'
import { ReferralCapture, getStoredReferral, clearStoredReferral } from '@/lib/referralCapture'
import { bindReferral } from '@/services/jvReferralService'

/**
 * Captura global do código de indicação (?ref=CODIGO) em TODAS as páginas —
 * montado uma única vez no App. A lib guarda o código por 30 dias no
 * localStorage e limpa a URL com history.replaceState (sem recarregar).
 * Assim que o aluno entra numa sessão válida pela 1ª vez (cadastro ou login),
 * o vínculo indicador→indicado é enviado ao backend (referral-bind), que
 * aplica a trava antifraude (código próprio/e-mail igual são rejeitados).
 */
export function ReferralBindWatcher() {
  const location = useLocation()

  useEffect(() => {
    let active = true
    const stored = getStoredReferral()
    if (!stored?.code || !pb.authStore.isValid) return
    ;(async () => {
      try {
        const res = await bindReferral(stored.code)
        if (active && res.bound) {
          // Vínculo aceito — código consumido (evita reenviar a cada visita).
          clearStoredReferral()
        }
        // unknown_code / self_referral: mantém guardado — se o aluno entrar
        // com outra conta (ex.: cadastro novo) o vínculo ainda pode valer.
      } catch {
        // Erro de rede: mantém guardado para tentar novamente depois.
      }
    })()
    return () => {
      active = false
    }
  }, [location.pathname])

  return <ReferralCapture />
}
