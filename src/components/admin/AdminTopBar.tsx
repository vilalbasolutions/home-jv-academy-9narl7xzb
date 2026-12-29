import { NavLink, Link } from 'react-router-dom'
import { ExternalLink, LayoutDashboard, LayoutGrid, Settings, TrendingUp } from 'lucide-react'
import { publicSiteUrl } from '@/lib/adminDomain'
import { getAuthRole } from '@/services/jvFinancialService'

/**
 * Cabeçalho discreto do painel administrativo (subdomínio controle.jvacademy.pt
 * e rota /controle em preview). Substitui o Header público dentro do admin:
 * nunca exibe links de navegação da plataforma de vendas. Inclui a navegação
 * entre os módulos do Controle (Módulos, Financeiro, Configurações).
 */

const NAV_LINKS = [
  { to: '/admin', label: 'Módulos', icon: LayoutGrid, end: true },
  { to: '/admin/financeiro', label: 'Financeiro', icon: TrendingUp, end: false },
  { to: '/admin/configuracoes', label: 'Configurações', icon: Settings, end: false },
]

export function AdminTopBar() {
  const siteUrl = publicSiteUrl()
  // Configurações exige super_admin (regra de escrita da jv_settings).
  const isSuperAdmin = getAuthRole() === 'super_admin'
  const links = NAV_LINKS.filter((l) => l.to !== '/admin/configuracoes' || isSuperAdmin)

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#D4933B]/25 bg-[#452C26] shadow-sm">
      <div className="mx-auto flex h-14 w-full max-w-[1200px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-4">
          <Link
            to="/admin"
            className="flex min-w-0 items-center gap-2.5 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4933B]"
          >
            <LayoutDashboard className="h-5 w-5 shrink-0 text-[#D4933B]" aria-hidden="true" />
            <span className="jv-admin-brand truncate text-base font-bold text-[#FAF8F5]">
              Controle JV - Academy
            </span>
            <span className="hidden shrink-0 rounded-full border border-[#D4933B]/40 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#D4933B] sm:inline">
              Interno
            </span>
          </Link>
          <nav aria-label="Módulos do Controle" className="hidden items-center gap-1 md:flex">
            {links.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4933B] ${
                    isActive
                      ? 'bg-[#D4933B]/20 text-[#E5AF61]'
                      : 'text-[#FAF8F5]/80 hover:bg-white/10 hover:text-[#FAF8F5]'
                  }`
                }
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                {label}
              </NavLink>
            ))}
          </nav>
        </div>
        <a
          href={siteUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#D4933B]/45 px-3 py-1.5 text-xs font-semibold text-[#D4933B] transition-colors hover:bg-[#D4933B]/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4933B]"
        >
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          Abrir Site Público (jvacademy.pt)
        </a>
      </div>
    </header>
  )
}
