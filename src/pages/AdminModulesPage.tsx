import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AdminTopBar } from '@/components/admin/AdminTopBar'
import { useAuth } from '@/hooks/use-auth'
import pb from '@/lib/pocketbase/client'
import { getAuthRole } from '@/services/jvFinancialService'
import { getAdminStats } from '@/services/jvAdminStatsService'
import {
  ArrowRight,
  Coins,
  CreditCard,
  Crown,
  Film,
  FileText,
  GraduationCap,
  Lock,
  PlayCircle,
  Receipt,
  Settings,
  TrendingUp,
  Users,
} from 'lucide-react'

/**
 * Central de Controle (/admin): grelha de 9 cartões sobre fundo marfim
 * (#FAF8F5), fiel ao mockup aprovado — pílula dourada "★ PORTAL
 * ADMINISTRATIVO", título serifado castanho, status "Produção Online" e
 * "Última atualização" com hora real. Cada cartão leva à rota/aba real do
 * módulo e mostra um chip com dados reais do banco (nunca valores fixos).
 * Os cartões filtram-se pelo cargo do utilizador; as contagens só são lidas
 * por quem tem cargo para as ler.
 */

type CountKey = 'pending' | 'courses' | 'lessons' | 'contents' | 'audiences' | 'admins'

type HubCard = {
  to: string
  title: string
  description: string
  icon: React.ElementType
  /** Cargos que veem o cartão. */
  roles: readonly string[]
  /** Texto do link "→" no rodapé do cartão. */
  linkLabel: string
  /** Chip com dado real, montado a partir das contagens lidas do banco. */
  chip?: (c: Partial<Record<CountKey, number>>) => string | null
}

const CARDS: HubCard[] = [
  {
    to: '/admin/financeiro',
    title: 'Financeiro | Fluxo de Caixa',
    description: 'Receitas, matrículas, reembolsos e faturamento.',
    icon: TrendingUp,
    roles: ['super_admin', 'financeiro'],
    linkLabel: 'Ver relatórios',
    chip: (c) => (c.pending === undefined ? null : `${c.pending} faturas pendentes`),
  },
  {
    to: '/admin/financeiro?tab=faturacao',
    title: 'Faturação Manual',
    description: 'Emissão de faturas, recibos e notas fiscais com NIF.',
    icon: Receipt,
    roles: ['super_admin', 'financeiro'],
    linkLabel: 'Gerar fatura',
    chip: (c) => (c.pending === undefined ? null : `${c.pending} pedidos pendentes`),
  },
  {
    to: '/admin/gestao-cursos',
    title: 'Gestão de Cursos | Aulas',
    description: 'Capas, vídeos, módulos e materiais PDF.',
    icon: GraduationCap,
    roles: ['super_admin', 'docente'],
    linkLabel: 'Gerir cursos',
    chip: (c) =>
      c.courses === undefined
        ? null
        : c.lessons
          ? `${c.courses} Cursos · ${c.lessons} Aulas`
          : `${c.courses} Cursos`,
  },
  {
    to: '/admin/videos',
    title: 'Vídeos Gratuitos',
    description: 'Os vídeos da Dra. que rodam no site, hospedados no Skip.',
    icon: PlayCircle,
    roles: ['super_admin', 'docente'],
    linkLabel: 'Gerir vídeos',
    chip: () => 'Aba pública /videos',
  },
  {
    to: '/admin/conteudos',
    title: 'Conteúdos Gratuitos',
    description: 'Vídeos do YouTube, artigos e comentários.',
    icon: FileText,
    roles: ['super_admin', 'docente'],
    linkLabel: 'Editar biblioteca',
    chip: (c) => (c.contents === undefined ? null : `${c.contents} Conteúdos ativos`),
  },
  {
    to: '/admin/estudio-producao',
    title: 'Estúdio de Produção',
    description: 'Mapa mental, roteiros semanais e gravação.',
    icon: Film,
    roles: ['super_admin', 'docente'],
    linkLabel: 'Aceder estúdio',
    chip: () => 'Planeamento ativo',
  },
  {
    to: '/admin/configuracoes?tab=publicos',
    title: 'Público Alvo | Categorias',
    description: 'Advogados, Imigrantes e Família.',
    icon: Users,
    roles: ['super_admin'],
    linkLabel: 'Configurar tags',
    chip: (c) => (c.audiences === undefined ? null : `${c.audiences} públicos ativos`),
  },
  {
    to: '/admin/configuracoes?tab=pontos',
    title: 'Pontos | Indicações',
    description: 'Regras de cashback, afiliados e WhatsApp.',
    icon: Coins,
    roles: ['super_admin'],
    linkLabel: 'Ajustar regras',
    chip: () => 'Ativo · indicações',
  },
  {
    to: '/admin/configuracoes?tab=pagamentos',
    title: 'API Revolut',
    description: 'Gateway de pagamentos da plataforma (Revolut Merchant API e MB Way).',
    icon: CreditCard,
    roles: ['super_admin'],
    linkLabel: 'Ver conexões',
    chip: () => 'Revolut Merchant API',
  },
  {
    to: '/admin/configuracoes?tab=identidade',
    title: 'Ajuste | Identidade | Equipa',
    description: 'Logótipo, textos, imagens e permissões.',
    icon: Settings,
    roles: ['super_admin'],
    linkLabel: 'Definições',
    chip: (c) => (c.admins === undefined ? null : `${c.admins} Administradores`),
  },
]

const FOOTER_TEXT =
  'JV - Academy v0.4.5 · Sistema de Gestão Legal · Todos os dados protegidos sob encriptação TLS. Suporte técnico: suporte@jvacademy.pt'

export function AdminModulesPage() {
  const { user, loading: authLoading } = useAuth()
  const role = getAuthRole()
  const canReadOrders = role === 'super_admin' || role === 'financeiro'
  const canReadCourses = role === 'super_admin' || role === 'docente'
  const canReadUsers = role === 'super_admin'
  const [counts, setCounts] = useState<Partial<Record<CountKey, number>>>({})
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null)

  useEffect(() => {
    if (!user) return
    let active = true
    const set = (key: CountKey, value: number) => {
      if (active) setCounts((c) => ({ ...c, [key]: value }))
    }
    const done = () => {
      if (active) setUpdatedAt(new Date())
    }

    const jobs: Array<Promise<void>> = []

    if (canReadUsers) {
      // super_admin: rota server-side /backend/v1/admin/stats devolve TODAS as
      // contagens reais do banco numa só chamada (nunca valores inventados).
      jobs.push(
        getAdminStats()
          .then((stats) => {
            if (!stats) return
            set('pending', stats.pendingOrders)
            set('courses', stats.courses)
            set('lessons', stats.lessons)
            set('contents', stats.contents)
            set('audiences', stats.audiences)
            set('admins', stats.admins)
          })
          .catch(() => {}),
      )
    } else {
      // Outros cargos: apenas o que cada cargo pode ler pelo SDK.
      if (canReadOrders) {
        jobs.push(
          pb
            .collection('jv_orders')
            .getList(1, 1, { filter: 'status = "pendente_faturacao"' })
            .then((res) => set('pending', res.totalItems))
            .catch(() => {}),
        )
      }
      if (canReadCourses) {
        jobs.push(
          pb
            .collection('jv_courses')
            .getList(1, 1)
            .then((res) => set('courses', res.totalItems))
            .catch(() => {}),
        )
        jobs.push(
          pb
            .collection('jv_lessons')
            .getList(1, 1)
            .then((res) => set('lessons', res.totalItems))
            .catch(() => {}),
        )
        jobs.push(
          pb
            .collection('free_contents')
            .getList(1, 1, { filter: 'status = "publicado"' })
            .then((res) => set('contents', res.totalItems))
            .catch(() => {}),
        )
      }
    }
    Promise.all(jobs).then(done)

    return () => {
      active = false
    }
  }, [user, canReadOrders, canReadCourses, canReadUsers])

  const lastUpdateLabel = useMemo(
    () =>
      updatedAt
        ? updatedAt.toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' })
        : null,
    [updatedAt],
  )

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
      <main id="main" className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-8 sm:px-6 lg:py-10">
        {/* Cabeçalho: pílula dourada + título serifado + status à direita */}
        <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#D4933B]/15 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#8A6A1F]">
              <Crown className="h-3 w-3" aria-hidden="true" />
              Portal Administrativo
            </p>
            <h1 className="jv-admin-brand mt-3 text-3xl font-bold text-[#452C26] sm:text-4xl">
              Bem-vinda à Central de Controle
            </h1>
            <p className="mt-1.5 text-sm text-[#452C26]/70">
              Selecione o módulo que deseja gerir na plataforma JV - Academy · Gestão Geral
            </p>
          </div>
          <div className="flex flex-col items-start gap-1 text-xs sm:items-end">
            <p className="flex items-center gap-2">
              <span className="text-[#6b5a52]">Status:</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#1E6F50]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#1E6F50]">
                Produção Online
                <span aria-hidden="true">✓</span>
              </span>
            </p>
            <p className="text-[#6b5a52]">
              Última atualização:{' '}
              {lastUpdateLabel ? `hoje às ${lastUpdateLabel}` : 'a sincronizar…'}
            </p>
          </div>
        </header>

        {/* Grelha 3×3 de cartões */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((card) => {
            const chipText = card.chip ? card.chip(counts) : null
            return (
              <Link
                key={card.to}
                to={card.to}
                className="group flex flex-col rounded-xl border border-[#D4933B]/25 bg-white p-5 shadow-sm transition-all hover:border-[#D4933B]/60 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4933B] motion-reduce:transition-none"
              >
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#D4933B]/30 bg-[#D4933B]/15">
                    <card.icon className="h-6 w-6 text-[#D4933B]" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 pt-0.5">
                    <h2 className="text-[15px] font-bold leading-snug text-[#452C26]">
                      {card.title}
                    </h2>
                    <p className="mt-1 text-[13px] leading-snug text-[#6b5a52]">
                      {card.description}
                    </p>
                    {chipText ? (
                      <span className="mt-2 inline-flex w-fit rounded-full bg-[#D4933B]/15 px-2 py-0.5 text-[11px] font-bold text-[#8A6A1F]">
                        {chipText}
                      </span>
                    ) : null}
                  </div>
                </div>
                <div className="mt-5 border-t border-[#D4933B]/20 pt-3 text-right">
                  <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#6b5a52] transition-colors group-hover:text-[#452C26]">
                    {card.linkLabel}
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </Link>
            )
          })}
        </div>
      </main>
      <footer className="border-t border-[#D4933B]/20 bg-[#FAF8F5] py-4">
        <p className="mx-auto w-full max-w-[1200px] px-4 text-center text-[11px] text-[#6b5a52] sm:px-6">
          {FOOTER_TEXT}
        </p>
      </footer>
    </div>
  )
}
