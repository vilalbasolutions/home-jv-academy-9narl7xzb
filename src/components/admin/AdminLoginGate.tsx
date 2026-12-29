import { useEffect, useRef, useState } from 'react'
import { Lock, Loader2, ShieldCheck, ExternalLink } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuth } from '@/hooks/use-auth'
import pb from '@/lib/pocketbase/client'
import { getAuthRole } from '@/services/jvFinancialService'
import { needsPasswordChange } from '@/services/jvFirstAccessService'
import { FirstPasswordChange } from '@/components/admin/FirstPasswordChange'
import { ADMIN_ROLES, STUDENT_BLOCKED_MESSAGE, isAdminRole, publicSiteUrl } from '@/lib/adminDomain'

/**
 * Tela exclusiva de Login Administrativo do subdomínio controle.jvacademy.pt
 * (e da rota /controle em preview/desenvolvimento).
 *
 * Nunca exibe a página de vendas: fundo Castanho-Café #452C26 com detalhes
 * dourados #D4933B. Autentica contra o PocketBase (use-auth) e valida o cargo:
 * apenas super_admin, docente e financeiro entram; o cargo "aluno" é bloqueado
 * com o aviso exato da especificação.
 */

const BLOCKED_MESSAGE = STUDENT_BLOCKED_MESSAGE

export function AdminLoginGate({ onAuthed }: { onAuthed: (userId?: string) => void }) {
  const { login, user, loading: authLoading } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  // E-mail da conta que precisa registar a senha pessoal (primeiro acesso).
  const [firstAccessEmail, setFirstAccessEmail] = useState<string | null>(null)
  const emailRef = useRef<HTMLInputElement>(null)

  // Foco acessível no primeiro campo ao abrir a tela.
  useEffect(() => {
    emailRef.current?.focus()
  }, [])

  // Já autenticado: valida o cargo e a troca obrigatória de senha.
  useEffect(() => {
    if (authLoading || !user) return
    const role = getAuthRole()
    if (!isAdminRole(role)) {
      setError(BLOCKED_MESSAGE)
      return
    }
    if (needsPasswordChange()) {
      setFirstAccessEmail(user.email)
      return
    }
    onAuthed()
  }, [authLoading, user, onAuthed, firstAccessEmail])

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setError(null)
    try {
      const authed = await login(email.trim(), password)
      const role = getAuthRole()
      if (!isAdminRole(role)) {
        setError(BLOCKED_MESSAGE)
        // Encerra a sessão criada: o cargo não tem acesso ao painel.
        pb.authStore.clear()
        return
      }
      // Senha inicial: mostra "Registar Nova Senha" antes de entrar no painel.
      if (needsPasswordChange()) {
        setFirstAccessEmail(authed.email)
        return
      }
      onAuthed(authed.id)
    } catch (err) {
      setError(
        err instanceof Error && err.message
          ? err.message
          : 'Não foi possível entrar. Verifique os dados e tente novamente.',
      )
    } finally {
      setBusy(false)
    }
  }

  const siteUrl = publicSiteUrl()

  if (firstAccessEmail) {
    return <FirstPasswordChange email={firstAccessEmail} onDone={() => setFirstAccessEmail(null)} />
  }

  return (
    <main
      id="main"
      tabIndex={-1}
      className="relative flex min-h-dvh flex-1 items-center justify-center overflow-hidden bg-[#452C26] px-4 py-14"
    >
      {/* Textura geométrica dourada discreta nas laterais (identidade da Home) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-40 select-none opacity-[0.14] sm:w-56"
        style={{
          backgroundImage:
            'repeating-linear-gradient(90deg, #D4933B 0px, #D4933B 1px, transparent 1px, transparent 28px), repeating-linear-gradient(135deg, #D4933B 0px, #D4933B 1px, transparent 1px, transparent 56px)',
          maskImage: 'linear-gradient(to right, black 30%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to right, black 30%, transparent 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-40 select-none opacity-[0.14] sm:w-56"
        style={{
          backgroundImage:
            'repeating-linear-gradient(90deg, #D4933B 0px, #D4933B 1px, transparent 1px, transparent 28px), repeating-linear-gradient(45deg, #D4933B 0px, #D4933B 1px, transparent 1px, transparent 56px)',
          maskImage: 'linear-gradient(to left, black 30%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to left, black 30%, transparent 100%)',
        }}
      />

      <div className="relative z-10 w-full max-w-md space-y-6 rounded-3xl border border-[#D4933B]/30 bg-[#36221E]/90 p-8 shadow-[0_16px_48px_rgba(0,0,0,0.35)] backdrop-blur-sm sm:p-10">
        <div className="space-y-2 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#D4933B]/40 bg-[#D4933B]/15">
            <Lock className="h-7 w-7 text-[#D4933B]" aria-hidden="true" />
          </div>
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#D4933B]">
            Acesso Restrito
          </p>
          <h1 className="jv-admin-brand text-2xl font-bold text-[#FAF8F5] sm:text-3xl">
            Acesso Restrito • Controle JV - Academy
          </h1>
          <p className="text-sm text-[#FAF8F5]/75">
            Área exclusiva da equipa de gestão (Super Admin, Docente e Financeiro).
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate={false}>
          <div className="space-y-1.5">
            <Label htmlFor="admin-email" className="text-xs font-semibold text-[#EFE3D3]">
              E-mail institucional
            </Label>
            <Input
              id="admin-email"
              ref={emailRef}
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="equipa@jvacademy.pt"
              className="rounded-xl border-[#D4933B]/40 bg-[#452C26]/60 text-[#FAF8F5] placeholder:text-[#FAF8F5]/40 focus-visible:ring-[#D4933B]"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="admin-password" className="text-xs font-semibold text-[#EFE3D3]">
              Senha
            </Label>
            <Input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="rounded-xl border-[#D4933B]/40 bg-[#452C26]/60 text-[#FAF8F5] placeholder:text-[#FAF8F5]/40 focus-visible:ring-[#D4933B]"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-lg border border-red-300/50 bg-red-900/40 px-3 py-2 text-xs font-medium text-red-200"
            >
              {error}
            </p>
          )}

          <Button
            type="submit"
            disabled={busy}
            className="h-12 w-full rounded-xl bg-[#D4933B] font-bold text-[#1E120F] shadow-md hover:bg-[#BE7F2F] hover:text-[#100907]"
          >
            {busy ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
                A validar credenciais…
              </>
            ) : (
              'Entrar no Controle'
            )}
          </Button>
        </form>

        <div className="flex flex-col gap-2 border-t border-[#D4933B]/20 pt-4 text-center">
          <p className="flex items-center justify-center gap-1.5 text-xs text-[#FAF8F5]/60">
            <ShieldCheck className="h-3.5 w-3.5 text-[#D4933B]" aria-hidden="true" />
            Sessão única monitorizada — uso exclusivo da equipe JV - Academy.
          </p>
          <a
            href={siteUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-[#D4933B] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4933B] rounded"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            Abrir Site Público (jvacademy.pt)
          </a>
        </div>
      </div>
    </main>
  )
}

// Reexport para uso no roteamento/gate de cargos.
export { ADMIN_ROLES }
