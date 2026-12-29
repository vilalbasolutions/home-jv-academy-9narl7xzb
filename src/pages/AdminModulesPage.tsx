import { Link } from 'react-router-dom'
import { AdminTopBar } from '@/components/admin/AdminTopBar'
import { useAuth } from '@/hooks/use-auth'
import { getAuthRole, isFinanceRole } from '@/services/jvFinancialService'
import {
  ArrowRight,
  Lock,
  Receipt,
  Settings,
  TrendingUp,
  CalendarDays,
  FileText,
} from 'lucide-react'

/**
 * Página de módulos do Controle JV - Academy: entrada do painel após o login.
 * Lista os módulos disponíveis em cartões brancos com borda dourada sutil
 * (#D4933B/20) sobre fundo marfim — cada cartão leva à rota existente do
 * módulo. A página de financeiro continua a exigir cargo financeiro/super_admin
 * e a de configurações exige super_admin (regra de escrita da jv_settings).
 */

type ModuleCard = {
  to: string
  title: string
  description: string
  icon: React.ElementType
  items: { label: string; icon: React.ElementType }[]
  /** Cargos autorizados (undefined = todos os cargos do painel). */
  allowedRoles?: readonly string[]
}

const MODULES: ModuleCard[] = [
  {
    to: '/admin/financeiro',
    title: 'Módulo Financeiro',
    description: 'KPIs de faturação, fluxo de caixa, lançamentos e relatórios por curso.',
    icon: TrendingUp,
    items: [
      { label: 'Visão', icon: TrendingUp },
      { label: 'Contas a Pagar & Receber', icon: CalendarDays },
      { label: 'Faturação', icon: Receipt },
      { label: 'Relatórios', icon: FileText },
    ],
    allowedRoles: ['super_admin', 'financeiro'],
  },
  {
    to: '/admin/configuracoes',
    title: 'Configurações da Plataforma',
    description: 'Identidade & Home — logótipo, textos do hero, contactos, WhatsApp e redes.',
    icon: Settings,
    items: [{ label: 'Identidade & Home', icon: Settings }],
    allowedRoles: ['super_admin'],
  },
]

export function AdminModulesPage() {
  const { user, loading: authLoading } = useAuth()
  const role = getAuthRole()

  if (authLoading) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[#FAF8F5]" role="status">
        <span className="sr-only">A carregar módulos…</span>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="flex min-h-dvh flex-col bg-[#FAF8F5]">
        <AdminTopBar />
        <main
          id="main"
          className="mx-auto flex w-full max-w-[900px] flex-1 flex-col items-center justify-center gap-3 px-4 py-16 text-center"
        >
          <Lock className="h-8 w-8 text-[#D4933B]" aria-hidden="true" />
          <h1 className="text-2xl font-bold text-[#452C26]">Sessão não iniciada</h1>
          <p className="max-w-md text-sm text-[#452C26]/70">
            Entre pelo Controle para ver os módulos do painel.
          </p>
          <Link
            to="/controle"
            className="mt-2 inline-flex h-11 items-center rounded-xl bg-[#452C26] px-6 text-sm font-semibold text-[#FAF8F5] hover:bg-[#36221E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4933B]"
          >
            Ir para o Controle
          </Link>
        </main>
      </div>
    )
  }

  // Cada cartão respeita a mesma regra de cargo da rota de destino.
  const visible = MODULES.filter((m) => !m.allowedRoles || m.allowedRoles.includes(role))

  return (
    <div className="flex min-h-dvh flex-col bg-[#FAF8F5]">
      <AdminTopBar />
      <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-8 sm:px-6 lg:py-12">
        <header className="mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#D4933B]">
            Painel de Controle
          </p>
          <h1 className="jv-admin-brand mt-2 text-3xl font-bold text-[#452C26] sm:text-4xl">
            Controle JV - Academy
          </h1>
          <p className="mt-1 text-sm text-[#452C26]/70">
            Escolha um módulo para gerir a plataforma.
          </p>
        </header>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {visible.map((mod) => (
            <Link
              key={mod.to}
              to={mod.to}
              className="group flex flex-col rounded-3xl border border-[#D4933B]/20 bg-white p-6 shadow-sm transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4933B] sm:p-8"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#D4933B]/30 bg-[#D4933B]/10">
                  <mod.icon className="h-6 w-6 text-[#D4933B]" aria-hidden="true" />
                </div>
                {mod.allowedRoles?.includes('super_admin') ? (
                  <span className="rounded-full border border-[#1E6F50]/30 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#1E6F50]">
                    super_admin
                  </span>
                ) : null}
              </div>
              <h2 className="mt-4 text-xl font-bold text-[#452C26]">{mod.title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#452C26]/70">{mod.description}</p>
              <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2">
                {mod.items.map((item) => (
                  <li
                    key={item.label}
                    className="flex items-center gap-2 text-[13px] font-medium text-[#452C26]/85"
                  >
                    <item.icon className="h-3.5 w-3.5 shrink-0 text-[#D4933B]" aria-hidden="true" />
                    {item.label}
                  </li>
                ))}
              </ul>
              <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-[#D4933B]">
                Abrir módulo
                <ArrowRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
                  aria-hidden="true"
                />
              </span>
            </Link>
          ))}
        </div>
      </main>
    </div>
  )
}
