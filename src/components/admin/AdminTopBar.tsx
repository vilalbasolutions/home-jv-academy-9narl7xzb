import { ExternalLink, LayoutDashboard } from 'lucide-react'
import { publicSiteUrl } from '@/lib/adminDomain'

/**
 * Cabeçalho discreto do painel administrativo (subdomínio controle.jvacademy.pt
 * e rota /controle em preview). Substitui o Header público dentro do admin:
 * nunca exibe links de navegação da plataforma de vendas.
 */
export function AdminTopBar() {
  const siteUrl = publicSiteUrl()
  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#D4933B]/25 bg-[#452C26] shadow-sm">
      <div className="mx-auto flex h-14 w-full max-w-[1200px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-2.5">
          <LayoutDashboard className="h-5 w-5 shrink-0 text-[#D4933B]" aria-hidden="true" />
          <span className="jv-admin-brand truncate text-base font-bold text-[#FAF8F5]">
            Controle JV - Academy
          </span>
          <span className="hidden shrink-0 rounded-full border border-[#D4933B]/40 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#D4933B] sm:inline">
            Interno
          </span>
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
