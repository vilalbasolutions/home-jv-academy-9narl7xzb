import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft, Bell, ChevronDown, Crown, ExternalLink, LogOut } from 'lucide-react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { publicSiteUrl } from '@/lib/adminDomain'
import { useAuth } from '@/hooks/use-auth'
import { getAuthRole } from '@/services/jvFinancialService'

/**
 * Barra superior da Central de Controle (painel administrativo interno).
 * 64px, fundo castanho #452C26 com detalhes dourados #D4933B — fiel ao
 * mockup aprovado: logo "JV – ACADEMY", título, nav Painel Geral / Módulos /
 * Relatórios / Suporte, botão do site público, sino, avatar com cargo e Sair.
 * Dentro de qualquer módulo aparece "← Voltar à Central de Controle".
 */

const ROLE_LABELS: Record<string, string> = {
  super_admin: 'Super Admin',
  docente: 'Docente',
  financeiro: 'Financeiro',
}

const NAV_INACTIVE =
  'rounded-lg px-3 py-1.5 text-sm font-medium text-[#FAF8F5]/70 transition-colors hover:text-[#FAF8F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4933B] motion-reduce:transition-none'
const NAV_ACTIVE =
  'rounded-lg bg-[#FAF8F5]/15 px-3 py-1.5 text-sm font-bold text-[#FAF8F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4933B]'

function initialsOf(name: string | undefined, email: string | undefined): string {
  const source = (name || email || '').trim()
  const parts = source.split(/[\s@._-]+/).filter(Boolean)
  if (parts.length === 0) return 'JV'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[1][0]).toUpperCase()
}

export function AdminTopBar() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const siteUrl = publicSiteUrl()
  const role = getAuthRole()
  const roleLabel = ROLE_LABELS[role] ?? role
  const inModule = location.pathname !== '/admin' && location.pathname !== '/controle'
  const isPainelGeral = location.pathname === '/admin'

  const handleLogout = () => {
    logout()
    navigate('/controle', { replace: true })
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#D4933B]/25 bg-[#452C26] shadow-sm">
      <div className="mx-auto flex h-16 w-full max-w-[1200px] items-center gap-4 px-4 sm:px-6 lg:px-8">
        {/* Logótipo dourado: ícone + "JV – ACADEMY" (serifada da marca) */}
        <Link
          to="/admin"
          className="flex shrink-0 items-center gap-2 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4933B]"
        >
          <Crown className="h-5 w-5 shrink-0 text-[#D4933B]" aria-hidden="true" />
          <span className="jv-admin-brand text-sm font-bold tracking-wide text-[#D4933B] sm:text-base">
            JV – ACADEMY
          </span>
        </Link>

        {inModule ? (
          <Link
            to="/admin"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#FAF8F5]/75 transition-colors hover:bg-white/10 hover:text-[#FAF8F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4933B] motion-reduce:transition-none"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Voltar à Central de Controle
          </Link>
        ) : (
          <>
            <span className="hidden h-6 w-px bg-[#D4933B]/30 sm:block" aria-hidden="true" />
            <span className="hidden truncate text-sm font-bold text-[#FAF8F5] sm:block sm:text-base">
              Central de Controle
            </span>
            <nav
              aria-label="Navegação do painel"
              className="ml-1 hidden items-center gap-1 lg:flex"
            >
              <Link
                to="/admin"
                aria-current={isPainelGeral ? 'page' : undefined}
                className={isPainelGeral ? NAV_ACTIVE : NAV_INACTIVE}
              >
                Painel Geral
              </Link>
              <a href="#modulos" className={NAV_INACTIVE}>
                Módulos
              </a>
              <span
                aria-disabled="true"
                title="Em breve"
                className={`${NAV_INACTIVE} cursor-default opacity-70`}
              >
                Relatórios
              </span>
              <a href="mailto:suporte@jvacademy.pt" className={NAV_INACTIVE}>
                Suporte
              </a>
            </nav>
          </>
        )}

        <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
          <a
            href={siteUrl}
            target="_blank"
            rel="noreferrer"
            className="hidden items-center gap-1.5 rounded-lg border border-[#D4933B]/45 px-3 py-1.5 text-xs font-semibold text-[#D4933B] transition-colors hover:bg-[#D4933B]/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4933B] md:inline-flex motion-reduce:transition-none"
          >
            Abrir Site Público
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
          {/* Sino de notificações: decorativo (sem página real), visível como no mockup */}
          <span
            aria-hidden="true"
            className="hidden h-9 w-9 items-center justify-center rounded-full text-[#FAF8F5]/80 sm:inline-flex"
          >
            <Bell className="h-4 w-4" />
          </span>
          <span className="hidden items-center gap-2 sm:flex">
            <Avatar className="h-8 w-8 border border-[#D4933B]/40">
              <AvatarFallback className="bg-[#D4933B]/20 text-[10px] font-bold text-[#D4933B]">
                {initialsOf(user?.name, user?.email)}
              </AvatarFallback>
            </Avatar>
            <span className="hidden min-w-0 flex-col text-left leading-tight md:flex">
              <span className="max-w-[160px] truncate text-xs font-bold text-[#FAF8F5]">
                {user?.name || user?.email || ''}
              </span>
              <span className="text-[10px] text-[#D4933B]">{roleLabel}</span>
            </span>
            <ChevronDown className="h-3.5 w-3.5 text-[#FAF8F5]/70" aria-hidden="true" />
          </span>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#FAF8F5]/10 px-3 py-1.5 text-xs font-bold text-[#FAF8F5] transition-colors hover:bg-[#FAF8F5]/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4933B] motion-reduce:transition-none"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            Sair
          </button>
        </div>
      </div>
    </header>
  )
}
