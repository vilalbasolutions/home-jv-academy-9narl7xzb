import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertTriangle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { onSessionKicked } from '@/lib/session'

/**
 * Banner global exibido quando esta sessão é derrubada por um novo login
 * (sessão única anti-rateio). Avisa o aluno e encerra a navegação protegida.
 */
export function SessionKickedBanner() {
  const [message, setMessage] = useState<string | null>(null)
  const navigate = useNavigate()

  useEffect(() => {
    onSessionKicked((msg) => setMessage(msg))
    return () => onSessionKicked(null)
  }, [])

  if (!message) return null

  return (
    <div
      role="alert"
      className="fixed inset-x-0 top-0 z-[120] flex items-center justify-center gap-3 bg-[#452C26] px-4 py-3 text-sm text-[#FAF8F5] shadow-lg"
    >
      <AlertTriangle className="h-4 w-4 shrink-0 text-[#D4933B]" aria-hidden="true" />
      <span className="text-center">{message}</span>
      <Button
        type="button"
        size="sm"
        onClick={() => navigate('/area-do-aluno')}
        className="ml-2 shrink-0 rounded-lg bg-[#D4933B] px-3 py-1.5 text-xs font-bold text-[#452C26] hover:bg-[#E5AF61]"
      >
        Entrar novamente
      </Button>
    </div>
  )
}
