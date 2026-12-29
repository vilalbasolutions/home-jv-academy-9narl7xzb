import { useEffect, useRef, useState } from 'react'
import { KeyRound, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { setFirstAccessPassword } from '@/services/jvFirstAccessService'

const MIN_LENGTH = 8

/**
 * Tela "Registar Nova Senha": exibida logo após o login quando a conta tem
 * troca obrigatória de senha. Só ao concluir é que o painel abre (onDone).
 */
export function FirstPasswordChange({ email, onDone }: { email: string; onDone: () => void }) {
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const firstRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    firstRef.current?.focus()
  }, [])

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (busy) return
    if (password.length < MIN_LENGTH) {
      setError(`A nova senha deve ter pelo menos ${MIN_LENGTH} caracteres.`)
      return
    }
    if (password !== confirm) {
      setError('As senhas não coincidem. Verifique e tente novamente.')
      return
    }
    setBusy(true)
    setError(null)
    try {
      await setFirstAccessPassword(email, password)
      onDone()
    } catch (err) {
      setError(
        err instanceof Error && err.message
          ? err.message
          : 'Não foi possível registar a nova senha. Tente novamente.',
      )
      setBusy(false)
    }
  }

  return (
    <main
      id="main"
      tabIndex={-1}
      className="relative flex min-h-dvh flex-1 items-center justify-center overflow-hidden bg-[#452C26] px-4 py-14"
    >
      <div className="relative z-10 w-full max-w-md space-y-6 rounded-3xl border border-[#D4933B]/40 bg-[#F5EFE6] p-8 shadow-[0_16px_48px_rgba(0,0,0,0.35)] sm:p-10">
        <div className="space-y-2 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#D4933B]/50 bg-[#D4933B]/20">
            <KeyRound className="h-7 w-7 text-[#452C26]" aria-hidden="true" />
          </div>
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#D4933B]">
            Primeiro acesso
          </p>
          <h1 className="jv-admin-brand text-2xl font-bold text-[#452C26] sm:text-3xl">
            Registar Nova Senha
          </h1>
          <p className="text-sm text-[#452C26]/75">
            Por segurança, defina uma senha pessoal para a conta {email} antes de entrar no painel.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="first-password-new" className="text-xs font-semibold text-[#452C26]">
              Nova senha (mínimo {MIN_LENGTH} caracteres)
            </Label>
            <Input
              id="first-password-new"
              ref={firstRef}
              type="password"
              required
              minLength={MIN_LENGTH}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="rounded-xl border-[#452C26]/20 bg-white text-[#452C26] focus-visible:ring-[#1E6F50]"
            />
          </div>
          <div className="space-y-1.5">
            <Label
              htmlFor="first-password-confirm"
              className="text-xs font-semibold text-[#452C26]"
            >
              Confirmar nova senha
            </Label>
            <Input
              id="first-password-confirm"
              type="password"
              required
              minLength={MIN_LENGTH}
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className="rounded-xl border-[#452C26]/20 bg-white text-[#452C26] focus-visible:ring-[#1E6F50]"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-lg border border-red-400/50 bg-red-50 px-3 py-2 text-xs font-medium text-red-800"
            >
              {error}
            </p>
          )}

          <Button
            type="submit"
            disabled={busy}
            className="h-12 w-full rounded-xl bg-[#1E6F50] font-bold text-white shadow-md hover:bg-[#185B42]"
          >
            {busy ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
                A registar nova senha…
              </>
            ) : (
              'Registar senha e entrar'
            )}
          </Button>
        </form>
      </div>
    </main>
  )
}
