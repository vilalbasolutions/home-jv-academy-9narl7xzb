import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AdminTopBar } from '@/components/admin/AdminTopBar'
import { useAuth } from '@/hooks/use-auth'
import pb from '@/lib/pocketbase/client'
import { getAuthRole } from '@/services/jvFinancialService'
import {
  ArrowRight,
  Coins,
  CreditCard,
  Film,
  FileText,
  GraduationCap,
  Lock,
  Receipt,
  Settings,
  TrendingUp,
  Users,
} from 'lucide-react'

/**
 * Central de Controle (/admin): grelha de 9 cartões sobre fundo marfim.
 * Cada cartão leva à rota/aba real do módulo. Os cartões filtram-se pelo
 * cargo do utilizador; as contagens (jv_orders pendentes, jv_courses) só são
 * lidas por quem tem cargo para as ler.
 */

type CountKey = 'pending' | 'courses'

type HubCard = {
  to: string
  title: string
  description: string
  icon: React.ElementType
  /** Cargos que veem o cartão. */
  roles: readonly string[]
  count?: CountKey
}

const CARDS: HubCard[] = [
  {
    to: '/admin/financeiro',
    title: 'Financeiro & Fluxo de Caixa',
    description: 'Indicadores, previsões e fluxo de caixa a partir dos pedidos reais.',
    icon: TrendingUp,
    roles: ['super_admin', 'financeiro'],
  },
  {
    to: '/admin/financeiro?tab=faturacao',
    title: 'Faturação Manual (NIF)',
    description: 'Pedidos pendentes de fatura com NIF, emissão e envio do PDF.',
    icon: Receipt,
    roles: ['super_admin', 'financeiro'],
    count: 'pending',
  },
  {
    to: '/admin/gestao-cursos',
    title: 'Gestão de Cursos & Aulas',
    description: 'Criar e editar cursos, módulos, aulas, vendas e certificados.',
    icon: GraduationCap,
    roles: ['super_admin', 'docente'],
    count: 'courses',
  },
  {
    to: '/admin/conteudos',
    title: 'Conteúdos Gratuitos',
    description: 'Vídeos do YouTube, artigos e comentários dos conteúdos gratuitos.',
    icon: FileText,
    roles: ['super_admin', 'docente'],
  },
  {
    to: '/admin/estudio-producao',
    title: 'Estúdio de Produção',
    description: 'Mapa mental e roteiros semanais para produção de conteúdo.',
    icon: Film,
    roles: ['super_admin', 'docente'],
  },
  {
    to: '/admin/configuracoes?tab=publicos',
    title: 'Públicos-Alvo & Categorias',
    description: 'Gerir os públicos dinâmicos usados nos filtros do site.',
    icon: Users,
    roles: ['super_admin'],
  },
  {
    to: '/admin/configuracoes?tab=pontos',
    title: 'Pontos & Indicações',
    description: 'Regras de pontos JV, bónus de indicação e resgate.',
    icon: Coins,
    roles: ['super_admin'],
  },
  {
    to: '/admin/configuracoes?tab=pagamentos',
    title: 'API de Pagamentos & Revolut',
    description: 'Chaves e configurações de pagamento da plataforma.',
    icon: CreditCard,
    roles: ['super_admin'],
  },
  {
    to: '/admin/configuracoes?tab=identidade',
    title: 'Identidade, Equipa & Ajustes',
    description: 'Identidade da marca, textos da Home, permissões e rodapé legal.',
    icon: Settings,
    roles: ['super_admin'],
  },
]

export function AdminModulesPage() {
  const { user, loading: authLoading } = useAuth()
  const role = getAuthRole()
  const canReadOrders = role === 'super_admin' || role === 'financeiro'
  const canReadCourses = role === 'super_admin' || role === 'docente'
  const [counts, setCounts] = useState<Partial<Record<CountKey, number>>>({})

  useEffect(() => {
    if (!user) return
    let active = true
    if (canReadOrders) {
      pb.collection('jv_orders')
        .getList(1, 1, { filter: 'status = "pendente_faturacao"' })
        .then((res) => {
          if (active) setCounts((c) => ({ ...c, pending: res.totalItems }))
        })
        .catch(() => {})
    }
    if (canReadCourses) {
      pb.collection('jv_courses')
        .getList(1, 1)
        .then((res) => {
          if (active) setCounts((c) => ({ ...c, courses: res.totalItems }))
        })
        .catch(() => {})
    }
    return () => {
      active = false
    }
  }, [user, canReadOrders, canReadCourses])

  if (authLoading) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[#FAF8F5]" role="status">
        <span className="sr-only">A carregar a Central de Controle…</span>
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
            Entre pelo Controle para ver a Central de Controle.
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

  const visible = CARDS.filter((c) => c.roles.includes(role))

  return (
    <div className="flex min-h-dvh flex-col bg-[#FAF8F5]">
      <AdminTopBar />
      <main id="main" className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-8 sm:px-6 lg:py-12">
        <header className="mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#D4933B]">
            Central de Controle
          </p>
          <h1 className="jv-admin-brand mt-2 text-3xl font-bold text-[#452C26] sm:text-4xl">
            JV - ACADEMY
          </h1>
          <p className="mt-1 text-sm text-[#452C26]/70">
            Escolha um módulo para gerir a plataforma.
          </p>
        </header>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((card) => {
            const value = card.count ? counts[card.count] : undefined
            const badge =
              card.count === 'pending'
                ? `${value ?? '…'} pedidos pendentes de fatura`
                : card.count === 'courses'
                  ? `${value ?? '…'} cursos cadastrados`
                  : null
            return (
              <Link
                key={card.to}
                to={card.to}
                className="group flex flex-col rounded-xl border border-[#D4933B]/30 bg-white p-6 shadow-sm transition-all hover:border-[#D4933B] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4933B] motion-reduce:transition-none"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#D4933B]/30 bg-[#D4933B]/10">
                    <card.icon className="h-6 w-6 text-[#D4933B]" aria-hidden="true" />
                  </div>
                  <ArrowRight
                    className="h-4 w-4 text-[#D4933B] transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
                    aria-hidden="true"
                  />
                </div>
                <h2 className="jv-admin-brand mt-4 text-xl font-bold text-[#452C26]">
                  {card.title}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[#452C26]/70">
                  {card.description}
                </p>
                {badge ? (
                  <span className="mt-4 inline-flex w-fit rounded-full border border-[#1E6F50]/30 bg-[#1E6F50]/10 px-2.5 py-0.5 text-xs font-bold text-[#1E6F50]">
                    {badge}
                  </span>
                ) : null}
              </Link>
            )
          })}
        </div>
      </main>
    </div>
  )
}
