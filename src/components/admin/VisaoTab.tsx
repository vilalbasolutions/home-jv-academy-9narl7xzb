import { useEffect, useMemo, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  ComposedChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  buildAudienceDistribution,
  buildCourseRanking,
  buildForecast,
  buildMonthlyFlow,
  type AudienceSlice,
  type CourseRevenueRow,
  type ForecastRow,
  type MonthlyFlowPoint,
} from '@/services/jvFinanceAnalytics'
import type { JvOrder } from '@/services/jvOrdersService'
import type { JvFinancialEntry, PeriodFilter } from '@/services/jvFinancialService'
import { periodRange } from '@/services/jvFinancialService'
import type { JvCourseRecord } from '@/services/jvCoursesService'
import { formatEur } from '@/lib/jvPoints'
import { Loader2 } from 'lucide-react'

/* Paleta oficial do módulo financeiro. */
const COLORS = {
  coffee: '#452C26',
  gold: '#D4933B',
  ivory: '#FAF8F5',
  emerald: '#1E6F50',
  terracota: '#B85D43',
}
const DONUT_COLORS = [COLORS.emerald, COLORS.gold, COLORS.terracota, COLORS.coffee, '#8A6D62']

const AXIS_TICK = { fill: '#452C26', fontSize: 12 } as const
const TOOLTIP_STYLE = {
  borderRadius: 12,
  border: '1px solid rgba(212,147,59,0.4)',
  backgroundColor: '#FAF8F5',
  color: '#452C26',
  fontSize: 13,
} as const

const ChartCard: React.FC<{
  title: string
  description?: string
  children: React.ReactNode
  className?: string
}> = ({ title, description, children, className }) => (
  <section className={className ?? 'rounded-2xl border border-[#D4933B]/30 bg-white p-5 shadow-sm'}>
    <h3 className="font-serif text-base font-bold text-[#452C26]">{title}</h3>
    {description ? <p className="mt-0.5 text-xs text-[#452C26]/60">{description}</p> : null}
    {children}
  </section>
)

/** Resumo textual do gráfico (exigência de acessibilidade: leitura sem cor). */
const ChartTakeaway: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p className="mt-3 border-t border-[#D4933B]/15 pt-3 text-xs leading-relaxed text-[#452C26]/70">
    {children}
  </p>
)

interface VisaoTabProps {
  period: PeriodFilter
  orders: JvOrder[]
  entries: JvFinancialEntry[]
  courses: JvCourseRecord[]
  audiences: { id: string; nome: string; slug: string }[]
}

export function VisaoTab({ period, orders, entries, courses, audiences }: VisaoTabProps) {
  const [loading, setLoading] = useState(true)

  // As fontes (pedidos/lançamentos) já chegam carregadas pela página; o
  // catálogo de cursos pode demorar um ciclo — mostra skeleton entretanto.
  useEffect(() => {
    setLoading(false)
  }, [])

  const range = useMemo(() => periodRange(period), [period])

  const ordersInPeriod = useMemo(
    () =>
      orders.filter((o) => {
        const date = new Date(
          o.created.includes(' ') ? o.created.replace(' ', 'T') + 'Z' : o.created,
        )
        return !Number.isNaN(date.getTime()) && date >= range.start && date < range.end
      }),
    [orders, range],
  )

  const entriesInPeriod = useMemo(
    () =>
      entries.filter((e) => {
        const date = new Date(`${(e.dueDate ?? '').slice(0, 10)}T00:00:00`)
        return !Number.isNaN(date.getTime()) && date >= range.start && date < range.end
      }),
    [entries, range],
  )

  const monthly = useMemo<MonthlyFlowPoint[]>(
    () => buildMonthlyFlow(orders, entries, 6),
    [orders, entries],
  )

  const courseAudiences = useMemo(() => {
    const map = new Map<string, string[]>()
    for (const course of courses) {
      const slugs = (course.publicos ?? [])
        .map((id) => audiences.find((a) => a.id === id)?.slug ?? '')
        .filter(Boolean)
      map.set(course.slug, slugs)
    }
    return map
  }, [courses, audiences])

  const distribution = useMemo<AudienceSlice[]>(
    () => buildAudienceDistribution(ordersInPeriod, courseAudiences, audiences),
    [ordersInPeriod, courseAudiences, audiences],
  )

  const ranking = useMemo<CourseRevenueRow[]>(
    () => buildCourseRanking(ordersInPeriod).slice(0, 8),
    [ordersInPeriod],
  )

  const forecast = useMemo<ForecastRow[]>(() => buildForecast(entries, orders), [entries, orders])

  const hasAnyData = monthly.some((m) => m.receitas > 0 || m.despesas > 0)

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16" role="status">
        <Loader2 className="h-7 w-7 animate-spin text-[#D4933B]" aria-hidden="true" />
        <span className="sr-only">A carregar gráficos…</span>
      </div>
    )
  }

  if (!hasAnyData && orders.length === 0 && entries.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-[#D4933B]/50 bg-[#FAF8F5] p-12 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#452C26]/10">
          <svg
            viewBox="0 0 24 24"
            className="h-7 w-7 text-[#D4933B]"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path d="M3 20h18" strokeLinecap="round" />
            <path d="M6 20v-6m6 6V8m6 12v-9" strokeLinecap="round" />
          </svg>
        </div>
        <h3 className="mt-4 font-serif text-lg font-bold text-[#452C26]">
          Visão Geral &amp; Gráficos
        </h3>
        <p className="mx-auto mt-1 max-w-md text-sm text-[#452C26]/70">
          Os gráficos serão preenchidos automaticamente assim que surgirem as primeiras matrículas
          ou lançamentos
        </p>
      </div>
    )
  }

  const totalReceitas = distribution.reduce((sum, d) => sum + d.total, 0)
  const topAudience = distribution[0]
  const topCourse = ranking[0]

  return (
    <div className="space-y-6">
      {/* Grelha superior 60% / 40% */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <ChartCard
            title="Fluxo de Caixa Mensal"
            description="Receitas vs. Despesas vs. Lucro Líquido — últimos 6 meses"
          >
            <div
              className="mt-4 h-72"
              role="img"
              aria-label="Gráfico de barras: receitas e despesas mensais, com linha de lucro líquido"
            >
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={monthly} margin={{ top: 8, right: 8, bottom: 0, left: -8 }}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgba(69,44,38,0.12)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="label"
                    tick={AXIS_TICK}
                    tickLine={false}
                    axisLine={{ stroke: 'rgba(69,44,38,0.25)' }}
                  />
                  <YAxis tick={AXIS_TICK} tickLine={false} axisLine={false} width={56} />
                  <Tooltip
                    contentStyle={TOOLTIP_STYLE}
                    formatter={(value: number | string, name: string) => [
                      formatEur(Number(value)),
                      name,
                    ]}
                  />
                  <Legend wrapperStyle={{ fontSize: 12, color: COLORS.coffee }} />
                  <Bar
                    dataKey="receitas"
                    name="Receitas"
                    fill={COLORS.emerald}
                    radius={[4, 4, 0, 0]}
                    maxBarSize={28}
                  />
                  <Bar
                    dataKey="despesas"
                    name="Despesas"
                    fill={COLORS.terracota}
                    radius={[4, 4, 0, 0]}
                    maxBarSize={28}
                  />
                  <Line
                    type="monotone"
                    dataKey="lucro"
                    name="Lucro Líquido"
                    stroke={COLORS.gold}
                    strokeWidth={2.5}
                    dot={{ r: 3, fill: COLORS.gold }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
            <ChartTakeaway>
              No último mês: {formatEur(monthly[monthly.length - 1]?.receitas ?? 0)} em receitas e{' '}
              {formatEur(monthly[monthly.length - 1]?.despesas ?? 0)} em despesas, com lucro líquido
              de {formatEur(monthly[monthly.length - 1]?.lucro ?? 0)}.
            </ChartTakeaway>
          </ChartCard>
        </div>

        <div className="lg:col-span-2">
          <ChartCard
            title="Distribuição de Receita por Público-Alvo"
            description="Pedidos do período, cruzados com os públicos dos cursos"
          >
            {distribution.length === 0 ? (
              <p className="py-16 text-center text-sm text-[#452C26]/60">
                Sem pedidos no período selecionado.
              </p>
            ) : (
              <>
                <div
                  className="mt-2 h-64"
                  role="img"
                  aria-label={`Gráfico rosca: receita por público-alvo. Maior fatia: ${topAudience?.nome ?? '—'}`}
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={distribution}
                        dataKey="total"
                        nameKey="nome"
                        innerRadius="55%"
                        outerRadius="85%"
                        paddingAngle={2}
                        strokeWidth={0}
                      >
                        {distribution.map((entry, index) => (
                          <Cell key={entry.id} fill={DONUT_COLORS[index % DONUT_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={TOOLTIP_STYLE}
                        formatter={(value: number | string) => formatEur(Number(value))}
                      />
                      <Legend wrapperStyle={{ fontSize: 12, color: COLORS.coffee }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <ChartTakeaway>
                  {topAudience
                    ? `O público "${topAudience.nome}" concentra ${formatEur(topAudience.total)} (${totalReceitas > 0 ? Math.round((topAudience.total / totalReceitas) * 100) : 0}% do total do período).`
                    : 'Sem receita no período.'}
                </ChartTakeaway>
              </>
            )}
          </ChartCard>
        </div>
      </div>

      {/* Secção inferior */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <ChartCard
            title="Ranking de Faturação por Curso"
            description="Formações e guias com maior receita no período"
          >
            {ranking.length === 0 ? (
              <p className="py-16 text-center text-sm text-[#452C26]/60">
                Sem vendas no período selecionado.
              </p>
            ) : (
              <>
                <div
                  className="mt-4 h-72"
                  role="img"
                  aria-label={`Gráfico de barras horizontais: faturação por curso. Líder: ${topCourse?.titulo ?? '—'}`}
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={ranking}
                      layout="vertical"
                      margin={{ top: 4, right: 16, bottom: 0, left: 8 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="rgba(69,44,38,0.12)"
                        horizontal={false}
                      />
                      <XAxis type="number" tick={AXIS_TICK} tickLine={false} axisLine={false} />
                      <YAxis
                        type="category"
                        dataKey="titulo"
                        tick={{ ...AXIS_TICK, fontSize: 11 }}
                        tickLine={false}
                        axisLine={false}
                        width={150}
                      />
                      <Tooltip
                        contentStyle={TOOLTIP_STYLE}
                        formatter={(value: number | string, name: string) =>
                          name === 'vendas'
                            ? [String(value), 'Vendas']
                            : [formatEur(Number(value)), name]
                        }
                      />
                      <Bar
                        dataKey="bruto"
                        name="Faturação"
                        fill={COLORS.emerald}
                        radius={[0, 4, 4, 0]}
                        maxBarSize={22}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <ChartTakeaway>
                  Líder do período: {topCourse?.titulo} — {formatEur(topCourse?.bruto ?? 0)} em{' '}
                  {topCourse?.vendas ?? 0} {topCourse?.vendas === 1 ? 'venda' : 'vendas'}.
                </ChartTakeaway>
              </>
            )}
          </ChartCard>
        </div>

        <div className="lg:col-span-2">
          <ChartCard
            title="Previsão de Recebimentos Futuros"
            description="Lançamentos a receber (pendentes) + pedidos aguardando faturação"
          >
            {forecast.every((row) => row.total === 0) ? (
              <p className="py-16 text-center text-sm text-[#452C26]/60">
                Sem valores previstos a receber nos próximos 90 dias.
              </p>
            ) : (
              <table className="mt-4 w-full text-sm">
                <caption className="sr-only">
                  Recebimentos previstos por janela de 30, 60 e 90 dias
                </caption>
                <thead>
                  <tr className="border-b border-[#D4933B]/25">
                    <th
                      scope="col"
                      className="py-2 text-left text-xs font-bold uppercase tracking-wide text-[#452C26]/60"
                    >
                      Janela
                    </th>
                    <th
                      scope="col"
                      className="py-2 text-right text-xs font-bold uppercase tracking-wide text-[#452C26]/60"
                    >
                      Lançamentos
                    </th>
                    <th
                      scope="col"
                      className="py-2 text-right text-xs font-bold uppercase tracking-wide text-[#452C26]/60"
                    >
                      Pedidos
                    </th>
                    <th
                      scope="col"
                      className="py-2 text-right text-xs font-bold uppercase tracking-wide text-[#452C26]/60"
                    >
                      Total
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {forecast.map((row) => (
                    <tr key={row.windowDays} className="border-b border-[#D4933B]/10">
                      <th scope="row" className="py-2.5 text-left font-semibold text-[#452C26]">
                        {row.label}
                      </th>
                      <td className="py-2.5 text-right tabular-nums text-[#1E6F50]">
                        {formatEur(row.lancamentos)}
                      </td>
                      <td className="py-2.5 text-right tabular-nums text-[#452C26]/80">
                        {formatEur(row.pedidos)}
                      </td>
                      <td className="py-2.5 text-right font-bold tabular-nums text-[#452C26]">
                        {formatEur(row.total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-[#452C26]/20">
                    <th
                      scope="row"
                      className="py-2.5 text-left text-xs font-bold uppercase tracking-wide text-[#452C26]"
                    >
                      Total previsto
                    </th>
                    <td colSpan={2} className="py-2.5" aria-hidden="true" />
                    <td className="py-2.5 text-right font-bold tabular-nums text-[#1E6F50]">
                      {formatEur(forecast.reduce((sum, r) => sum + r.total, 0))}
                    </td>
                  </tr>
                </tfoot>
              </table>
            )}
          </ChartCard>
        </div>
      </div>
    </div>
  )
}
