import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft, LayoutDashboard, LogOut } from 'lucide-react'
import { publicSiteUrl } from '@/lib/adminDomain'
import { useAuth } from '@/hooks/use-auth'
import { getAuthRole } from '@/services/jvFinancialService'

/**
 * Barra superior da Central de Controle (painel administrativo interno).
 * Fundo castanho #452C26, 64px. Dentro de qualquer módulo aparece o botão
 * "← Voltar à Central de Controle" que leva de volta a /admin.
 */

const ROLE_LABELS: Record<string, string> = {
  super_admin: 'Super Admin',
  docente: 'Docente',
  financeiro: 'Financeiro',
}

export function AdminTopBar() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const siteUrl = publicSiteUrl()
  const role = getAuthRole()
  const roleLabel = ROLE_LABELS[role] ?? role
  const inModule = location.pathname !== '/admin' && location.pathname !== '/controle'

  const handleLogout = () => {
    logout()
    navigate('/controle', { replace: true })
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#D4933B]/25 bg-[#452C26] shadow-sm">
      <div className="mx-auto flex h-16 w-full max-w-[1200px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-4">
          <Link
            to="/admin"
            className="flex min-w-0 items-center gap-2.5 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4933B]"
          >
            <LayoutDashboard className="h-5 w-5 shrink-0 text-[#D4933B]" aria-hidden="true" />
            <span className="jv-admin-brand truncate text-sm font-bold text-[#D4933B] sm:text-base">
              JV - ACADEMY • Central de Controle
            </span>
          </Link>
          {inModule ? (
            <Link
              to="/admin"
              className="hidden shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#FAF8F5]/75 transition-colors hover:bg-white/10 hover:text-[#FAF8F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4933B] sm:inline-flex"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Voltar à Central de Controle
            </Link>
          ) : null}
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <a
            href={siteUrl}
            target="_blank"
            rel="noreferrer"
            className="hidden rounded-lg border border-[#D4933B]/45 px-3 py-1.5 text-xs font-semibold text-[#D4933B] transition-colors hover:bg-[#D4933B]/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4933B] md:inline-flex"
          >
            Abrir Site Público ↗
          </a>
          <div className="hidden min-w-0 flex-col text-right leading-tight sm:flex">
            <span className="max-w-[160px] truncate text-xs font-bold text-[#FAF8F5]">
              {user?.name || user?.email || ''}
            </span>
            <span className="text-[10px] uppercase tracking-wider text-[#D4933B]">{roleLabel}</span>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#FAF8F5]/10 px-3 py-1.5 text-xs font-bold text-[#FAF8F5] transition-colors hover:bg-[#FAF8F5]/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4933B]"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            Sair
          </button>
        </div>
      </div>
    </header>
  )
}
