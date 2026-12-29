import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Header } from '@/components/Header'
import { FooterTrustBar } from '@/components/FooterTrustBar'
import { useNavigate } from 'react-router-dom'
import pb from '@/lib/pocketbase/client'
import { PlayCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuth } from '@/hooks/use-auth'
import {
  getJvAccount,
  listLedger,
  REASON_LABELS,
  type JvAccount,
  type JvLedgerEntry,
} from '@/services/jvPointsService'
import { listOrdersByUser, invoicePdfUrl, type JvOrder } from '@/services/jvOrdersService'
import { COURSES_DATA, type Course } from '@/data/courses'
import { formatEur, formatPoints, pointsToEur, rulesFromSettings } from '@/lib/jvPoints'
import { usePlatformSettings } from '@/hooks/use-platform-settings'
import {
  Coins,
  GraduationCap,
  Loader2,
  LogOut,
  Receipt,
  ShoppingCart,
  Sparkles,
  TrendingUp,
  FileDown,
  Users,
  Copy,
  Check,
  Gift,
  X,
} from 'lucide-react'
import {
  getReferralState,
  bindReferral,
  formatReferralDate,
  type ReferralState,
} from '@/services/jvReferralService'
import { getStoredReferral, clearStoredReferral } from '@/lib/referralCapture'

/* ─── Utilitários ──────────────────────────────────────────────────────── */

const formatDateTime = (value: string): string => {
  if (!value) return '—'
  const date = new Date(value.includes(' ') ? value.replace(' ', 'T') + 'Z' : value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat('pt-PT', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

const fileUrl = (record: JvOrder): string | null => invoicePdfUrl(record)

/** Acesso liberado = pedido registrado (pagamento confirmado no checkout). */
const ownedCourses = (orders: JvOrder[]): Course[] =>
  COURSES_DATA.filter((course) => orders.some((order) => order.course_slug === course.slug))

/* ─── Login / Cadastro elegante ────────────────────────────────────────── */

const AuthGate: React.FC<{ onAuthed: () => void }> = ({ onAuthed }) => {
  const { login, signup } = useAuth()
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [refCode, setRefCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const firstFieldRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    firstFieldRef.current?.focus()
  }, [mode])

  // Código de indicação capturado via ?ref= preenche o campo automaticamente.
  useEffect(() => {
    if (mode === 'signup') {
      const stored = getStoredReferral()
      if (stored?.code) setRefCode(stored.code)
    }
  }, [mode])

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setError(null)
    try {
      if (mode === 'login') await login(email.trim(), password)
      else {
        await signup(email.trim(), password, name.trim() || email.trim().split('@')[0])
        // Vínculo com o indicador (o campo pode ter sido digitado manualmente).
        const code = (refCode || getStoredReferral()?.code || '').trim()
        if (code) {
          try {
            await bindReferral(code)
            clearStoredReferral()
          } catch {
            /* vínculo não impede o cadastro — antifraude no backend rejeita inválidos */
          }
        }
      }
      onAuthed()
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

  return (
    <main
      id="main"
      tabIndex={-1}
      className="flex-1 bg-[#FAF8F5] flex items-center justify-center px-4 py-16"
    >
      <div className="w-full max-w-md bg-white rounded-3xl border border-[#D4933B]/30 shadow-[0_8px_32px_rgba(69,44,38,0.12)] p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="mx-auto w-12 h-12 rounded-2xl bg-[#D4933B]/15 border border-[#D4933B]/40 flex items-center justify-center">
            <GraduationCap className="w-6 h-6 text-[#D4933B]" aria-hidden="true" />
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#452C26]">
            Área do Aluno
          </h1>
          <p className="text-sm text-[#2D3748]">
            {mode === 'login'
              ? 'Entre para ver seu saldo de Pontos JV, cursos e faturas.'
              : 'Crie sua conta e ganhe +20 Pontos JV de boas-vindas.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate={false}>
          {mode === 'signup' && (
            <div className="space-y-1.5">
              <Label htmlFor="auth-name" className="text-xs font-semibold text-[#452C26]">
                Nome completo
              </Label>
              <Input
                id="auth-name"
                ref={firstFieldRef}
                type="text"
                required
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Seu nome"
                className="rounded-xl border-[#D4933B]/40 focus-visible:ring-[#D4933B]"
              />
            </div>
          )}
          <div className="space-y-1.5">
            <Label htmlFor="auth-email" className="text-xs font-semibold text-[#452C26]">
              E-mail
            </Label>
            <Input
              id="auth-email"
              ref={mode === 'login' ? firstFieldRef : undefined}
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seu.email@exemplo.com"
              className="rounded-xl border-[#D4933B]/40 focus-visible:ring-[#D4933B]"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="auth-password" className="text-xs font-semibold text-[#452C26]">
              Senha
            </Label>
            <Input
              id="auth-password"
              type="password"
              required
              minLength={8}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="rounded-xl border-[#D4933B]/40 focus-visible:ring-[#D4933B]"
            />
          </div>
          {mode === 'signup' && (
            <div className="space-y-1.5">
              <Label htmlFor="auth-ref" className="text-xs font-semibold text-[#452C26]">
                Código de Indicação (opcional)
              </Label>
              <Input
                id="auth-ref"
                type="text"
                autoComplete="off"
                value={refCode}
                onChange={(e) => setRefCode(e.target.value.toUpperCase())}
                placeholder="Ex.: AB2CD3EF"
                className="rounded-xl border-[#D4933B]/40 focus-visible:ring-[#D4933B]"
              />
              <p className="text-[11px] text-[#2D3748]/70">
                Foi convidado por um amigo? Informe o código dele aqui.
              </p>
            </div>
          )}

          {error && (
            <p
              role="alert"
              className="text-xs font-medium text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2"
            >
              {error}
            </p>
          )}

          <Button
            type="submit"
            disabled={busy}
            className="w-full h-12 bg-[#1E6F50] hover:bg-[#175A42] text-white font-bold rounded-xl shadow-md"
          >
            {busy ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
                {mode === 'login' ? 'Entrando…' : 'Criando conta…'}
              </>
            ) : mode === 'login' ? (
              'Entrar'
            ) : (
              'Criar conta e entrar'
            )}
          </Button>
        </form>

        <p className="text-center text-sm text-[#2D3748]">
          {mode === 'login' ? (
            <>
              Ainda não tem conta?{' '}
              <button
                type="button"
                onClick={() => setMode('signup')}
                className="font-semibold text-[#1E6F50] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4933B] rounded"
              >
                Cadastre-se
              </button>
            </>
          ) : (
            <>
              Já é aluno?{' '}
              <button
                type="button"
                onClick={() => setMode('login')}
                className="font-semibold text-[#1E6F50] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4933B] rounded"
              >
                Entrar
              </button>
            </>
          )}
        </p>
        <p className="text-center text-xs text-[#2D3748]/70">
          <Link to="/" className="hover:text-[#D4933B] underline-offset-2 hover:underline">
            Voltar ao início
          </Link>
        </p>
      </div>
    </main>
  )
}

/* ─── Cartão de estatística ────────────────────────────────────────────── */

const StatCard: React.FC<{
  icon: React.ElementType
  label: string
  value: string
  hint?: string
  accent?: boolean
}> = ({ icon: Icon, label, value, hint, accent }) => (
  <div
    className={
      accent
        ? 'bg-[#452C26] text-white rounded-2xl border border-[#D4933B]/40 p-5 shadow-md'
        : 'bg-white rounded-2xl border border-[#D4933B]/40 p-5 shadow-sm'
    }
  >
    <div className="flex items-center gap-2.5">
      <Icon
        className={`w-5 h-5 ${accent ? 'text-[#D4933B]' : 'text-[#D4933B]'}`}
        aria-hidden="true"
      />
      <p
        className={`text-[11px] font-bold uppercase tracking-wider ${
          accent ? 'text-[#E5AF61]' : 'text-[#2D3748]/75'
        }`}
      >
        {label}
      </p>
    </div>
    <p
      className={`mt-2 font-serif font-bold text-2xl sm:text-3xl ${
        accent ? 'text-[#D4933B]' : 'text-[#452C26]'
      }`}
    >
      {value}
    </p>
    {hint && (
      <p className={`mt-1 text-xs ${accent ? 'text-white/80' : 'text-[#2D3748]/75'}`}>{hint}</p>
    )}
  </div>
)

/* ─── Aba: Meus Cursos ─────────────────────────────────────────────────── */

const MyCoursesTab: React.FC<{ orders: JvOrder[] }> = ({ orders }) => {
  const courses = useMemo(() => ownedCourses(orders), [orders])
  const navigate = useNavigate()
  const [enrolledSlugs, setEnrolledSlugs] = useState<string[]>([])
  const [entrarSlug, setEntrarSlug] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    pb.collection('jv_enrollments')
      .getFullList({ filter: 'status = "ativa"' })
      .then((res) => {
        if (active) setEnrolledSlugs(res.map((r) => String(r.curso_slug ?? '')))
      })
      .catch(() => {
        if (active) setEnrolledSlugs([])
      })
    return () => {
      active = false
    }
  }, [])

  const abrirSala = async (slug: string) => {
    setEntrarSlug(slug)
    try {
      // Garante a matrícula ativa (idempotente) antes de abrir a sala
      await pb.send('/backend/v1/enrollments/ensure', { method: 'POST', body: { slug } })
    } catch {
      /* sem pedido pago — a sala mostrará acesso negado */
    }
    navigate(`/curso/${slug}/aula`)
  }

  if (courses.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-[#D4933B]/50 bg-white p-10 text-center space-y-3">
        <ShoppingCart className="w-10 h-10 mx-auto text-[#D4933B]" aria-hidden="true" />
        <h3 className="font-serif font-bold text-lg text-[#452C26]">Nenhum curso comprado ainda</h3>
        <p className="text-sm text-[#2D3748]">
          Ao finalizar uma matrícula no checkout, o curso aparece aqui automaticamente.
        </p>
        <Button
          asChild
          className="bg-[#1E6F50] hover:bg-[#175A42] text-white font-semibold rounded-xl"
        >
          <Link to="/cursos">Ver formações</Link>
        </Button>
      </div>
    )
  }

  return (
    <ul className="grid grid-cols-1 md:grid-cols-2 gap-5">
      {courses.map((course) => (
        <li
          key={course.slug}
          className="bg-white rounded-2xl border border-[#D4933B]/40 shadow-sm p-5 flex gap-4 items-start"
        >
          <div className="w-20 h-20 shrink-0 rounded-xl bg-gradient-to-b from-[#FAF8F5] to-[#F0E6D8] border border-[#F0E6D8] flex items-center justify-center text-2xl">
            🎓
          </div>
          <div className="min-w-0 space-y-1.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#D4933B]">
              {course.tag}
            </p>
            <h3 className="font-serif font-bold text-base text-[#452C26] leading-snug">
              {course.title}
            </h3>
            <p className="text-xs text-[#2D3748]/80">
              {course.hours}h · {course.modules.length} módulos
            </p>
            <span className="inline-flex items-center rounded-full bg-[#1E6F50]/10 border border-[#1E6F50]/30 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#1E6F50]">
              Acesso liberado
            </span>
            {enrolledSlugs.includes(course.slug) && (
              <Button
                type="button"
                onClick={() => abrirSala(course.slug)}
                disabled={entrarSlug === course.slug}
                className="mt-2 bg-[#1E6F50] hover:bg-[#175A42] text-white font-semibold rounded-xl h-9 px-4 w-full sm:w-auto"
              >
                <PlayCircle className="mr-2 h-4 w-4" aria-hidden="true" />
                {entrarSlug === course.slug ? 'Abrindo…' : 'Entrar na sala de aula'}
              </Button>
            )}
          </div>
        </li>
      ))}
    </ul>
  )
}

/* ─── Aba: Minhas Faturas ──────────────────────────────────────────────── */

const InvoicesTab: React.FC<{ orders: JvOrder[] }> = ({ orders }) => {
  if (orders.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-[#D4933B]/50 bg-white p-10 text-center space-y-3">
        <Receipt className="w-10 h-10 mx-auto text-[#D4933B]" aria-hidden="true" />
        <h3 className="font-serif font-bold text-lg text-[#452C26]">Nenhuma fatura por aqui</h3>
        <p className="text-sm text-[#2D3748]">
          Após a sua primeira compra, os pedidos e as faturas emitidas aparecem nesta lista.
        </p>
      </div>
    )
  }

  return (
    <ul className="space-y-4">
      {orders.map((order) => {
        const url = fileUrl(order)
        return (
          <li
            key={order.id}
            className="bg-white rounded-2xl border border-[#D4933B]/40 shadow-sm p-5 flex flex-col sm:flex-row sm:items-center gap-4"
          >
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-semibold text-[#452C26] text-sm">{order.course_title}</p>
                {order.status === 'fatura_emitida' ? (
                  <span className="inline-flex items-center rounded-full bg-[#1E6F50]/10 border border-[#1E6F50]/30 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#1E6F50]">
                    Fatura emitida
                  </span>
                ) : (
                  <span className="inline-flex items-center rounded-full bg-[#D4933B]/15 border border-[#D4933B]/40 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#8a5a18]">
                    Fatura em processamento
                  </span>
                )}
              </div>
              <p className="text-xs text-[#2D3748]/80">
                {formatDateTime(order.created)} · {formatEur(order.amount_eur)} ·{' '}
                {order.payment_method || '—'}
                {order.invoice_number ? ` · N.º ${order.invoice_number}` : ''}
              </p>
            </div>
            {order.status === 'fatura_emitida' && url ? (
              <Button
                asChild
                className="bg-[#1E6F50] hover:bg-[#175A42] text-white font-semibold rounded-xl shrink-0"
              >
                <a href={url} target="_blank" rel="noreferrer" download>
                  <FileDown className="mr-2 h-4 w-4" aria-hidden="true" />
                  Baixar fatura (PDF)
                </a>
              </Button>
            ) : (
              <p className="text-xs text-[#2D3748]/70 shrink-0 sm:w-44">
                O PDF ficará disponível aqui assim que a secretaria emitir a fatura.
              </p>
            )}
          </li>
        )
      })}
    </ul>
  )
}

/* ─── Aba: Histórico de Pontos ─────────────────────────────────────────── */

const LedgerTab: React.FC<{ entries: JvLedgerEntry[] }> = ({ entries }) => {
  if (entries.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-[#D4933B]/50 bg-white p-10 text-center space-y-3">
        <Coins className="w-10 h-10 mx-auto text-[#D4933B]" aria-hidden="true" />
        <h3 className="font-serif font-bold text-lg text-[#452C26]">Sem movimentações ainda</h3>
        <p className="text-sm text-[#2D3748]">
          Seus ganhos e resgates de Pontos JV aparecem aqui em ordem cronológica.
        </p>
      </div>
    )
  }

  return (
    <ul className="bg-white rounded-2xl border border-[#D4933B]/40 shadow-sm divide-y divide-[#F0E6D8] overflow-hidden">
      {entries.map((entry) => (
        <li key={entry.id} className="flex items-center gap-4 px-5 py-4">
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-[#452C26]">
              {REASON_LABELS[entry.reason] ?? entry.reason}
            </p>
            <p className="text-xs text-[#2D3748]/80 truncate">
              {entry.description || '—'} · {formatDateTime(entry.created)}
            </p>
          </div>
          <span
            className={`font-bold text-sm shrink-0 ${
              entry.points >= 0 ? 'text-[#1E6F50]' : 'text-red-600'
            }`}
          >
            {entry.points >= 0 ? '+' : '−'}
            {formatPoints(Math.abs(entry.points))}
          </span>
        </li>
      ))}
    </ul>
  )
}

/* ─── Aba: Indicações (Member Get Member) ─────────────────────────────── */

const ReferralsTab: React.FC = () => {
  const [state, setState] = useState<ReferralState | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    let active = true
    setLoading(true)
    getReferralState()
      .then((res) => {
        if (active) setState(res)
      })
      .catch(() => {
        if (active) setError('Não foi possível carregar suas indicações agora.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const copyLink = async () => {
    if (!state?.link) return
    try {
      await navigator.clipboard.writeText(state.link)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // clipboard indisponível — o link continua visível para cópia manual
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-7 w-7 animate-spin text-[#D4933B]" aria-label="Carregando" />
      </div>
    )
  }

  if (error || !state) {
    return (
      <div className="rounded-2xl border border-dashed border-[#D4933B]/50 bg-white p-10 text-center space-y-3">
        <Users className="w-10 h-10 mx-auto text-[#D4933B]" aria-hidden="true" />
        <h3 className="font-serif font-bold text-lg text-[#452C26]">
          {error ?? 'Indicações indisponíveis'}
        </h3>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Link exclusivo */}
      <section
        aria-labelledby="ref-link-title"
        className="rounded-2xl border border-[#D4933B]/40 bg-white p-6 shadow-sm space-y-4"
      >
        <div className="flex items-center gap-2.5">
          <Gift className="w-5 h-5 text-[#D4933B]" aria-hidden="true" />
          <h3 id="ref-link-title" className="font-serif font-bold text-lg text-[#452C26]">
            Convide amigos e ganhe +100 Pontos JV
          </h3>
        </div>
        <p className="text-sm text-[#2D3748]">
          Partilhe o seu link exclusivo. Quando o seu indicado concluir a{' '}
          <strong>primeira compra</strong>, você recebe{' '}
          <strong className="text-[#1E6F50]">+100 Pontos JV</strong> (equivalente a €5) — e ele
          ganha <strong>−5 €</strong> no primeiro pedido.
        </p>
        <div className="flex flex-col sm:flex-row gap-2">
          <Input
            readOnly
            value={state.link || 'A gerar o seu link…'}
            aria-label="Seu link exclusivo de indicação"
            className="flex-1 rounded-xl border-[#D4933B]/40 bg-[#FAF8F5] font-mono text-xs sm:text-sm"
          />
          <Button
            type="button"
            onClick={copyLink}
            disabled={!state.link}
            className="bg-[#1E6F50] hover:bg-[#175A42] text-white font-semibold rounded-xl shrink-0"
          >
            {copied ? (
              <>
                <Check className="mr-2 h-4 w-4" aria-hidden="true" />
                Copiado!
              </>
            ) : (
              <>
                <Copy className="mr-2 h-4 w-4" aria-hidden="true" />
                Copiar link
              </>
            )}
          </Button>
        </div>
      </section>

      {/* Estado dos convites */}
      <section
        aria-labelledby="ref-invites-title"
        className="rounded-2xl border border-[#D4933B]/40 bg-white p-6 shadow-sm space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 id="ref-invites-title" className="font-serif font-bold text-lg text-[#452C26]">
            Suas indicações
          </h3>
          <div className="flex gap-2 text-[11px] font-bold">
            <span className="inline-flex items-center rounded-full bg-[#1E6F50]/10 border border-[#1E6F50]/30 px-2.5 py-1 text-[#1E6F50]">
              {state.creditedCount} creditado(s) · +{formatPoints(state.totalPoints)} pts
            </span>
            <span className="inline-flex items-center rounded-full bg-[#D4933B]/15 border border-[#D4933B]/40 px-2.5 py-1 text-[#8a5a18]">
              {state.awaitingCount} aguardando
            </span>
          </div>
        </div>

        {state.invites.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#D4933B]/40 bg-[#FAF8F5] p-8 text-center space-y-2">
            <Users className="w-8 h-8 mx-auto text-[#D4933B]/70" aria-hidden="true" />
            <p className="text-sm font-semibold text-[#452C26]">Nenhuma indicação ainda</p>
            <p className="text-xs text-[#2D3748]/80">
              Partilhe o link acima — cada amigo que comprar aparece aqui com o estado do bónus.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-[#F0E6D8]">
            {state.invites.map((invite, idx) => (
              <li key={`${invite.email}-${idx}`} className="flex items-center gap-4 py-3.5">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-[#452C26] truncate">
                    {invite.email || 'Aluno convidado'}
                  </p>
                  <p className="text-xs text-[#2D3748]/80">
                    Convidado em {formatReferralDate(invite.createdAt)}
                    {invite.status === 'creditado' && invite.creditedAt
                      ? ` · crédito em ${formatReferralDate(invite.creditedAt)}`
                      : ''}
                  </p>
                </div>
                {invite.status === 'creditado' ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1E6F50]/10 border border-[#1E6F50]/30 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#1E6F50] shrink-0">
                    <Check className="h-3 w-3" aria-hidden="true" />
                    Creditado (+100 pts)
                  </span>
                ) : (
                  <span className="inline-flex items-center rounded-full bg-[#D4933B]/15 border border-[#D4933B]/40 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#8a5a18] shrink-0">
                    Aguardando 1ª compra
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

/* ─── Página ───────────────────────────────────────────────────────────── */

type TabId = 'cursos' | 'faturas' | 'pontos' | 'indicacoes'

const TABS: { id: TabId; label: string; icon: React.ElementType }[] = [
  { id: 'cursos', label: 'Meus Cursos', icon: GraduationCap },
  { id: 'faturas', label: 'Minhas Faturas', icon: Receipt },
  { id: 'pontos', label: 'Histórico de Pontos', icon: TrendingUp },
  { id: 'indicacoes', label: 'Indicações', icon: Users },
]

export function StudentAreaPage() {
  const { user, loading: authLoading, logout } = useAuth()
  const [account, setAccount] = useState<JvAccount | null>(null)
  const [ledger, setLedger] = useState<JvLedgerEntry[]>([])
  const [orders, setOrders] = useState<JvOrder[]>([])
  const [dataLoading, setDataLoading] = useState(false)
  const [tab, setTab] = useState<TabId>('cursos')
  const [loadError, setLoadError] = useState<string | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const platformSettings = usePlatformSettings()

  const load = useCallback(async () => {
    if (!user) return
    setDataLoading(true)
    setLoadError(null)
    try {
      const acc = await getJvAccount(user.id)
      setAccount(acc)
      const [ledgerEntries, userOrders] = await Promise.all([
        listLedger(user.id, 50),
        listOrdersByUser(user.id),
      ])
      setLedger(ledgerEntries)
      setOrders(userOrders)
    } catch (_) {
      setLoadError('Não foi possível carregar seus dados agora. Tente novamente em instantes.')
    } finally {
      setDataLoading(false)
    }
  }, [user])

  useEffect(() => {
    load()
  }, [load, refreshKey])

  if (authLoading) {
    return (
      <div className="min-h-dvh bg-[#FAF8F5] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#D4933B]" aria-label="Carregando" />
      </div>
    )
  }

  if (!user) return <AuthGate onAuthed={() => setRefreshKey((k) => k + 1)} />

  const balance = account?.balance ?? 0
  const rules = rulesFromSettings(platformSettings)
  const pointsRules = rules

  return (
    <div className="min-h-dvh bg-[#FAF8F5] flex flex-col">
      <Header />
      <main
        id="main"
        tabIndex={-1}
        className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14"
      >
        {/* Cabeçalho com saudação */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1
              ref={headingRef}
              tabIndex={-1}
              className="font-serif text-3xl sm:text-4xl font-bold text-[#452C26]"
            >
              Olá, {(user.name || user.email).split(' ')[0]}
            </h1>
            <p className="mt-1 text-sm text-[#2D3748]">
              Bem-vindo(a) à sua Área do Aluno JV - Academy.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              logout()
              setAccount(null)
              setLedger([])
              setOrders([])
            }}
            className="border-[#452C26] text-[#452C26] hover:bg-[#452C26]/5 font-semibold rounded-xl shrink-0"
          >
            <LogOut className="mr-2 h-4 w-4" aria-hidden="true" />
            Sair
          </Button>
        </div>

        {loadError && (
          <div className="mb-6 flex items-center justify-between gap-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <span>{loadError}</span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setRefreshKey((k) => k + 1)}
              className="border-red-300 text-red-700 hover:bg-red-100"
            >
              Recarregar
            </Button>
          </div>
        )}

        {/* Cartões de resumo */}
        <section
          aria-label="Resumo dos Pontos JV"
          className="grid grid-cols-1 sm:grid-cols-3 gap-5"
        >
          <StatCard
            accent
            icon={Coins}
            label="Saldo de Pontos JV"
            value={formatPoints(balance)}
            hint={`Equivalente a ${formatEur(pointsToEur(balance, pointsRules))} · ${rules.pointsPer100PtsEur} pts = ${formatEur(rules.pointsPer100PtsEur)}`}
          />
          <StatCard
            icon={Sparkles}
            label="Total ganho"
            value={formatPoints(account?.total_earned ?? 0)}
            hint="Em todo o tempo de conta"
          />
          <StatCard
            icon={Coins}
            label="Total resgatado"
            value={formatPoints(account?.total_redeemed ?? 0)}
            hint="Descontos aplicados no checkout"
          />
        </section>

        {/* Abas */}
        <div
          role="tablist"
          aria-label="Secções da Área do Aluno"
          className="mt-10 flex flex-wrap gap-2 border-b border-[#F0E6D8]"
        >
          {TABS.map(({ id, label, icon: Icon }) => {
            const selected = tab === id
            return (
              <button
                key={id}
                type="button"
                role="tab"
                id={`tab-${id}`}
                aria-selected={selected}
                aria-controls={`panel-${id}`}
                onClick={() => setTab(id)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-semibold rounded-t-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4933B] ${
                  selected
                    ? 'bg-white text-[#452C26] border border-b-0 border-[#D4933B]/40'
                    : 'text-[#2D3748]/80 hover:text-[#452C26] hover:bg-white/60'
                }`}
              >
                <Icon className="w-4 h-4 text-[#D4933B]" aria-hidden="true" />
                {label}
              </button>
            )
          })}
        </div>

        <div className="mt-6" data-loading={dataLoading || undefined}>
          {dataLoading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="h-7 w-7 animate-spin text-[#D4933B]" aria-label="Carregando" />
            </div>
          ) : (
            <>
              <div
                role="tabpanel"
                id={`panel-cursos`}
                aria-labelledby="tab-cursos"
                hidden={tab !== 'cursos'}
              >
                <MyCoursesTab orders={orders} />
              </div>
              <div
                role="tabpanel"
                id={`panel-faturas`}
                aria-labelledby="tab-faturas"
                hidden={tab !== 'faturas'}
              >
                <InvoicesTab orders={orders} />
              </div>
              <div
                role="tabpanel"
                id={`panel-pontos`}
                aria-labelledby="tab-pontos"
                hidden={tab !== 'pontos'}
              >
                <LedgerTab entries={ledger} />
              </div>
              <div
                role="tabpanel"
                id={`panel-indicacoes`}
                aria-labelledby="tab-indicacoes"
                hidden={tab !== 'indicacoes'}
              >
                <ReferralsTab />
              </div>
            </>
          )}
        </div>
      </main>
      <FooterTrustBar />
    </div>
  )
}

/* Ícone X importado para uso futuro (evita remoção acidental) */
void X
