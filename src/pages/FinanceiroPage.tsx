import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AdminTopBar } from '@/components/admin/AdminTopBar'
import { InvoicingTab } from '@/components/admin/InvoicingTab'
import { ContasTab } from '@/components/admin/ContasTab'
import { VisaoTab } from '@/components/admin/VisaoTab'
import { RelatoriosTab } from '@/components/admin/RelatoriosTab'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/hooks/use-auth'
import {
  PERIOD_LABELS,
  isFinanceRole,
  getAuthRole,
  loadFinanceKpis,
  listFinancialEntries,
  type FinanceKpis,
  type JvFinancialEntry,
  type PeriodFilter,
} from '@/services/jvFinancialService'
import { listShowcaseCourses } from '@/services/jvCoursesService'
import { listAudiences } from '@/services/audiencesService'
import { listOrders, type JvOrder } from '@/services/jvOrdersService'
import type { JvCourseRecord } from '@/services/jvCoursesService'
import { formatEur } from '@/lib/jvPoints'
import {
  ArrowLeft,
  BarChart3,
  CalendarDays,
  Coins,
  FileText,
  Landmark,
  Loader2,
  Lock,
  Receipt,
  TrendingUp,
  Wallet,
} from 'lucide-react'

const TAB_IDS = ['visao', 'faturacao', 'contas', 'relatorios'] as const
type TabId = (typeof TAB_IDS)[number]

const TABS: { id: TabId; label: string; icon: React.ElementType }[] = [
  { id: 'visao', label: '1. Visão Geral & Gráficos', icon: BarChart3 },
  { id: 'faturacao', label: '2. Faturação Manual', icon: Receipt },
  { id: 'contas', label: '3. Contas a Pagar & Receber', icon: CalendarDays },
  { id: 'relatorios', label: '4. Relatórios por Curso', icon: FileText },
]

const PERIODS: PeriodFilter[] = ['month', 'quarter', 'year']

/* ─── KPI ────────────────────────────────────────────────────────────────── */

const KpiCard: React.FC<{
  icon: React.ElementType
  label: string
  value: string
  hint?: string
  accent?: boolean
}> = ({ icon: Icon, label, value, hint, accent }) => (
  <div
    className={
      accent
        ? 'rounded-2xl border border-[#D4933B]/40 bg-[#452C26] p-5 text-white shadow-md'
        : 'rounded-2xl border border-[#D4933B]/30 bg-white p-5 shadow-sm'
    }
  >
    <div className="flex items-center gap-2.5">
      <Icon className="h-5 w-5 text-[#D4933B]" aria-hidden="true" />
      <p
        className={`text-[11px] font-bold uppercase tracking-wider ${
          accent ? 'text-[#E5AF61]' : 'text-[#452C26]/70'
        }`}
      >
        {label}
      </p>
    </div>
    <p
      className={`mt-2 text-2xl font-bold tabular-nums sm:text-[1.7rem] ${
        accent ? 'text-[#D4933B]' : 'text-[#452C26]'
      }`}
    >
      {value}
    </p>
    {hint ? (
      <p className={`mt-1 text-xs ${accent ? 'text-[#FAF8F5]/75' : 'text-[#452C26]/60'}`}>{hint}</p>
    ) : null}
  </div>
)

/* ─── Acesso negado (padrão ClassroomDenied) ─────────────────────────────── */

const FinanceDenied: React.FC<{ signedIn: boolean }> = ({ signedIn }) => (
  <main
    id="main"
    className="flex flex-1 items-center justify-center bg-[#FAF8F5] px-4 py-20 min-h-dvh"
  >
    <div className="max-w-lg space-y-5 rounded-3xl border border-[#D4933B]/25 bg-white p-10 text-center shadow-[0_8px_32px_rgba(69,44,38,0.10)]">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#452C26]/25 bg-[#452C26]/10">
        <Lock className="h-7 w-7 text-[#D4933B]" aria-hidden="true" />
      </div>
      <p className="text-xs font-bold uppercase tracking-widest text-[#D4933B]">Acesso restrito</p>
      <h1 className="text-2xl font-bold text-[#452C26] sm:text-3xl">Módulo Financeiro Executivo</h1>
      <p className="text-sm leading-relaxed text-[#2D3748]/85">
        {signedIn
          ? 'Esta área é exclusiva para perfis com role Super Admin ou Financeiro. Se acredita que deveria ter acesso, fale com a administração da JV - Academy.'
          : 'Inicie sessão com a conta institucional (Super Admin ou Financeiro) para consultar a Gestão Financeira & Fluxo de Caixa.'}
      </p>
      <div className="flex flex-col items-center justify-center gap-3 pt-2 sm:flex-row">
        <Button
          asChild
          className="h-11 rounded-xl bg-[#1E6F50] px-6 font-semibold text-white hover:bg-[#175A42]"
        >
          <Link to="/area-do-aluno">{signedIn ? 'Voltar à Área do Aluno' : 'Iniciar sessão'}</Link>
        </Button>
        <Button
          asChild
          variant="outline"
          className="h-11 rounded-xl border-[#452C26] px-6 font-semibold text-[#452C26] hover:bg-[#452C26]/5"
        >
          <Link to="/">Voltar ao início</Link>
        </Button>
      </div>
    </div>
  </main>
)

/* ─── Página ─────────────────────────────────────────────────────────────── */

export function FinanceiroPage() {
  const { user, loading: authLoading } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const tabParam = searchParams.get('tab')
  const initialTab: TabId = TAB_IDS.includes(tabParam as TabId) ? (tabParam as TabId) : 'visao'
  const [tab, setTab] = useState<TabId>(initialTab)

  useEffect(() => {
    if (tabParam && TAB_IDS.includes(tabParam as TabId)) {
      setTab(tabParam as TabId)
    }
  }, [tabParam])
  const [period, setPeriod] = useState<PeriodFilter>('month')
  const [kpis, setKpis] = useState<FinanceKpis | null>(null)
  const [kpisLoading, setKpisLoading] = useState(true)
  const [kpiError, setKpiError] = useState<string | null>(null)
  const [orders, setOrders] = useState<JvOrder[]>([])
  const [entries, setEntries] = useState<JvFinancialEntry[]>([])
  const [courses, setCourses] = useState<JvCourseRecord[]>([])
  const [audiences, setAudiences] = useState<{ id: string; nome: string; slug: string }[]>([])

  const role = getAuthRole()
  const allowed = useMemo(() => isFinanceRole(role), [role])

  const reloadKpis = useCallback(async (p: PeriodFilter) => {
    setKpisLoading(true)
    setKpiError(null)
    try {
      setKpis(await loadFinanceKpis(p))
    } catch (_) {
      setKpiError('Não foi possível carregar os indicadores financeiros.')
    } finally {
      setKpisLoading(false)
    }
  }, [])

  const reloadTabData = useCallback(async () => {
    const [ordersRes, entriesRes, coursesRes, audiencesRes] = await Promise.all([
      listOrders().catch(() => [] as JvOrder[]),
      listFinancialEntries().catch(() => [] as JvFinancialEntry[]),
      listShowcaseCourses().catch(() => []),
      listAudiences(true).catch(() => []),
    ])
    setOrders(ordersRes)
    setEntries(entriesRes)
    setCourses(coursesRes)
    setAudiences(audiencesRes.map((a) => ({ id: a.id, nome: a.nome, slug: a.slug })))
  }, [])

  useEffect(() => {
    if (allowed) void reloadKpis(period)
    if (allowed) void reloadTabData()
  }, [allowed, period, reloadKpis, reloadTabData])

  if (authLoading) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[#FAF8F5]" role="status">
        <Loader2 className="h-8 w-8 animate-spin text-[#D4933B]" aria-hidden="true" />
        <span className="sr-only">A carregar…</span>
      </div>
    )
  }

  if (!user || !allowed) {
    return (
      <div className="flex min-h-dvh flex-col bg-[#FAF8F5]">
        <AdminTopBar />
        <FinanceDenied signedIn={Boolean(user)} />
      </div>
    )
  }

  const receitaLiquidaHint = kpis
    ? `− ${formatEur(kpis.taxasEstimadas)} taxas · − ${formatEur(kpis.pontosDescontados)} pontos · − ${formatEur(kpis.despesasPagas)} despesas`
    : undefined

  return (
    <div className="flex min-h-dvh flex-col bg-[#FAF8F5]">
      <AdminTopBar />
      <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-8 sm:px-6 lg:py-12">
        {/* Cabeçalho + filtro de período */}
        <header className="mb-6 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#D4933B] hover:text-[#452C26]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Módulos do Controle
            </Link>
            <h1 className="mt-2 text-3xl font-bold text-[#452C26] sm:text-4xl">
              Gestão Financeira &amp; Fluxo de Caixa
            </h1>
            <p className="mt-1 text-sm text-[#452C26]/70">
              Indicadores calculados a partir dos pedidos reais e dos lançamentos do módulo.
            </p>
          </div>
          <div
            role="group"
            aria-label="Filtrar por período"
            className="flex shrink-0 flex-wrap gap-1 rounded-2xl border border-[#D4933B]/30 bg-white p-1"
          >
            {PERIODS.map((p) => (
              <button
                key={p}
                type="button"
                aria-pressed={period === p}
                onClick={() => setPeriod(p)}
                className={`rounded-xl px-3.5 py-2 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4933B] ${
                  period === p
                    ? 'bg-[#452C26] text-[#FAF8F5] shadow-sm'
                    : 'text-[#452C26]/70 hover:bg-[#452C26]/5 hover:text-[#452C26]'
                }`}
              >
                {PERIOD_LABELS[p]}
              </button>
            ))}
          </div>
        </header>

        {/* 4 KPIs */}
        {kpisLoading ? (
          <div
            className="flex items-center justify-center rounded-2xl border border-[#D4933B]/30 bg-white py-12"
            role="status"
          >
            <Loader2 className="h-7 w-7 animate-spin text-[#D4933B]" aria-hidden="true" />
            <span className="sr-only">A calcular indicadores…</span>
          </div>
        ) : kpiError ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {kpiError}{' '}
            <button
              type="button"
              onClick={() => void reloadKpis(period)}
              className="font-bold underline"
            >
              Recarregar
            </button>
          </div>
        ) : kpis ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <KpiCard
              icon={TrendingUp}
              label="Faturação Bruta"
              value={formatEur(kpis.faturacaoBruta)}
              hint="Pedidos do período (jv_orders)"
              accent
            />
            <KpiCard
              icon={Landmark}
              label="Receita Líquida Real"
              value={formatEur(kpis.receitaLiquidaReal)}
              hint={receitaLiquidaHint}
            />
            <KpiCard
              icon={Coins}
              label="Previsão de Recebimentos"
              value={`${formatEur(kpis.previsao30)} · 30d`}
              hint={`60d: ${formatEur(kpis.previsao60)} · 90d: ${formatEur(kpis.previsao90)}`}
            />
            <KpiCard
              icon={Wallet}
              label="Contas a Pagar Pendentes"
              value={formatEur(kpis.contasAPagar)}
              hint="Lançamentos expense · status pending"
            />
          </div>
        ) : null}

        {/* 4 abas */}
        <div
          role="tablist"
          aria-label="Secções do módulo financeiro"
          className="mt-8 flex flex-wrap gap-2 border-b border-[#D4933B]/25 pb-px"
        >
          {TABS.map(({ id, label, icon: Icon }) => {
            const selected = tab === id
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={`fin-panel-${id}`}
                id={`fin-tab-${id}`}
                onClick={() => {
                  setTab(id)
                  setSearchParams(id === 'visao' ? {} : { tab: id })
                }}
                className={`inline-flex items-center gap-2 rounded-t-xl px-4 py-2.5 text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4933B] ${
                  selected
                    ? 'bg-white text-[#452C26] shadow-[0_-2px_0_0_#D4933B_inset]'
                    : 'text-[#452C26]/60 hover:bg-white/70 hover:text-[#452C26]'
                }`}
              >
                <Icon className="h-4 w-4 text-[#D4933B]" aria-hidden="true" />
                {label}
              </button>
            )
          })}
        </div>

        <div
          role="tabpanel"
          id={`fin-panel-${tab}`}
          aria-labelledby={`fin-tab-${tab}`}
          className="rounded-b-3xl border border-t-0 border-[#D4933B]/25 bg-white p-5 shadow-sm sm:p-8"
        >
          {tab === 'visao' && (
            <VisaoTab
              period={period}
              orders={orders}
              entries={entries}
              courses={courses}
              audiences={audiences}
            />
          )}
          {tab === 'faturacao' && <InvoicingTab />}
          {tab === 'contas' && <ContasTab onKpisRefresh={() => void reloadKpis(period)} />}
          {tab === 'relatorios' && (
            <RelatoriosTab
              period={period}
              orders={orders}
              courses={courses}
              audiences={audiences}
            />
          )}
        </div>
      </main>
    </div>
  )
}
