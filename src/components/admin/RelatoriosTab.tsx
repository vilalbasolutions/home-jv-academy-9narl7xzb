import { useMemo, useState } from 'react'
import { Download, Loader2 } from 'lucide-react'
import type { JvOrder } from '@/services/jvOrdersService'
import type { JvFinancialEntry, PeriodFilter } from '@/services/jvFinancialService'
import { estimatedGatewayFee, periodRange, PERIOD_LABELS } from '@/services/jvFinancialService'
import type { JvCourseRecord } from '@/services/jvCoursesService'
import { buildCsv, downloadFile } from '@/services/jvFinanceAnalytics'
import { formatEur, pointsToEur, rulesFromSettings, type PointsRules } from '@/lib/jvPoints'
import { usePlatformSettings } from '@/hooks/use-platform-settings'
import { Button } from '@/components/ui/button'

/* ─── Linha analítica da Aba 4 ───────────────────────────────────────────── */

export interface CourseReportRow {
  slug: string
  titulo: string
  publico: string
  vendas: number
  ticketMedio: number
  bruto: number
  descontos: number
  taxas: number
  liquido: number
}

/** Monta as linhas do relatório por curso, na ordem de maior faturação. */
export function buildCourseReport(
  orders: JvOrder[],
  courseAudiences: Map<string, string[]>,
  audiences: { slug: string; nome: string }[],
  pointsRules: PointsRules,
): CourseReportRow[] {
  const map = new Map<string, CourseReportRow>()
  for (const order of orders) {
    const slug = order.course_slug || '—'
    const row = map.get(slug) ?? {
      slug,
      titulo: order.course_title || 'Curso sem título',
      publico: '—',
      vendas: 0,
      ticketMedio: 0,
      bruto: 0,
      descontos: 0,
      taxas: 0,
      liquido: 0,
    }
    row.vendas += 1
    row.bruto += order.amount_eur ?? 0
    row.descontos += pointsToEur(order.points_used ?? 0, pointsRules)
    row.taxas += estimatedGatewayFee(order.amount_eur ?? 0)
    map.set(slug, row)
  }

  const rows = [...map.values()]
  for (const row of rows) {
    row.ticketMedio = row.vendas > 0 ? row.bruto / row.vendas : 0
    row.liquido = row.bruto - row.descontos - row.taxas
    const slugs = courseAudiences.get(row.slug) ?? []
    row.publico = slugs.length
      ? slugs.map((slug) => audiences.find((a) => a.slug === slug)?.nome ?? slug).join(', ')
      : 'Sem público definido'
  }
  return rows.sort((a, b) => b.bruto - a.bruto)
}

/* ─── Componente ─────────────────────────────────────────────────────────── */

interface RelatoriosTabProps {
  period: PeriodFilter
  orders: JvOrder[]
  courses: JvCourseRecord[]
  audiences: { slug: string; nome: string }[]
}

export function RelatoriosTab({ period, orders, courses, audiences }: RelatoriosTabProps) {
  const [exporting, setExporting] = useState(false)
  const platformSettings = usePlatformSettings()
  const pointsRules = rulesFromSettings(platformSettings)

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

  const courseAudiences = useMemo(() => {
    const map = new Map<string, string[]>()
    for (const course of courses) {
      const slugs = (course.publicos ?? [])
        .map((id) => audiences.find((a) => a.slug === id)?.slug ?? '')
        .filter(Boolean)
      map.set(course.slug, slugs)
    }
    return map
  }, [courses, audiences])

  const rows = useMemo(
    () => buildCourseReport(ordersInPeriod, courseAudiences, audiences, pointsRules),
    [ordersInPeriod, courseAudiences, audiences, pointsRules],
  )
  // (a rosca por público-alvo vive exclusivamente na Aba 1)

  const totals = useMemo(
    () =>
      rows.reduce(
        (acc, row) => ({
          vendas: acc.vendas + row.vendas,
          bruto: acc.bruto + row.bruto,
          descontos: acc.descontos + row.descontos,
          taxas: acc.taxas + row.taxas,
          liquido: acc.liquido + row.liquido,
        }),
        { vendas: 0, bruto: 0, descontos: 0, taxas: 0, liquido: 0 },
      ),
    [rows],
  )

  const handleExportCsv = () => {
    setExporting(true)
    try {
      const headers = [
        'Nome do Curso',
        'Público-Alvo',
        'Qtd. Vendas',
        'Ticket Médio (€)',
        'Faturação Bruta (€)',
        'Descontos de Pontos/Indicações (€)',
        'Taxas de Pagamento Estimadas (€)',
        'Receita Líquida por Curso (€)',
      ]
      // Excel PT usa vírgula como separador decimal.
      const money = (value: number) => value.toFixed(2).replace('.', ',')
      const csvRows = rows.map((row) => [
        row.titulo,
        row.publico,
        row.vendas,
        money(row.ticketMedio),
        money(row.bruto),
        money(row.descontos),
        money(row.taxas),
        money(row.liquido),
      ])
      const csvTotals = [
        'TOTAIS',
        '',
        String(totals.vendas),
        money(totals.vendas > 0 ? totals.bruto / totals.vendas : 0),
        money(totals.bruto),
        money(totals.descontos),
        money(totals.taxas),
        money(totals.liquido),
      ]

      const periodLabel = PERIOD_LABELS[period]
      const lines: (string | number)[][] = [
        ['JV - Academy — Relatório Financeiro por Curso'],
        [`Período: ${periodLabel}`],
        [`Gerado em: ${new Date().toLocaleString('pt-PT')}`],
        [],
      ]
      lines.push(headers)
      lines.push(...csvRows)
      if (rows.length > 0) lines.push(csvTotals)

      const now = new Date()
      const stamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
      downloadFile(
        `jv-relatorio-financeiro-${period}-${stamp}.csv`,
        buildCsv([], lines),
        'text/csv;charset=utf-8',
      )
    } finally {
      setExporting(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Exportação */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-base font-bold text-[#452C26]">
            Relatório por Curso &amp; Exportação para Contabilidade
          </h3>
          <p className="mt-0.5 text-xs text-[#452C26]/60">
            Pedidos do período: {PERIOD_LABELS[period]} · taxas estimadas 3,4% + 0,25 € por
            transação
          </p>
        </div>
        <Button
          type="button"
          onClick={handleExportCsv}
          disabled={exporting}
          className="h-11 shrink-0 rounded-xl bg-[#D4933B] px-5 font-bold text-[#452C26] shadow-sm hover:bg-[#C07F27] focus-visible:ring-[#452C26]"
        >
          {exporting ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Download className="h-4 w-4" aria-hidden="true" />
          )}
          Exportar Relatório CSV (Excel)
        </Button>
      </div>

      {/* Tabela analítica */}
      {rows.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D4933B]/50 bg-[#FAF8F5] p-12 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#452C26]/10">
            <Download className="h-7 w-7 text-[#D4933B]" aria-hidden="true" />
          </div>
          <h3 className="mt-4 text-lg font-bold text-[#452C26]">Relatórios por Curso</h3>
          <p className="mx-auto mt-1 max-w-md text-sm text-[#452C26]/70">
            Os gráficos serão preenchidos automaticamente assim que surgirem as primeiras matrículas
            ou lançamentos
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#D4933B]/25">
          <table className="w-full min-w-[900px] text-sm">
            <caption className="sr-only">
              Faturação, descontos, taxas e receita líquida por curso no período
            </caption>
            <thead>
              <tr className="bg-[#452C26] text-[#FAF8F5]">
                <th
                  scope="col"
                  className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wide"
                >
                  Nome do Curso
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wide"
                >
                  Público-Alvo
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-right text-xs font-bold uppercase tracking-wide"
                >
                  Qtd. Vendas
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-right text-xs font-bold uppercase tracking-wide"
                >
                  Ticket Médio (€)
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-right text-xs font-bold uppercase tracking-wide"
                >
                  Faturação Bruta (€)
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-right text-xs font-bold uppercase tracking-wide"
                >
                  Descontos de Pontos/Indicações (€)
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-right text-xs font-bold uppercase tracking-wide"
                >
                  Taxas de Pagamento Estimadas (€)
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-right text-xs font-bold uppercase tracking-wide"
                >
                  Receita Líquida por Curso (€)
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr
                  key={row.slug}
                  className="border-b border-[#D4933B]/15 odd:bg-white even:bg-[#FAF8F5]"
                >
                  <th scope="row" className="px-4 py-3 text-left font-semibold text-[#452C26]">
                    {row.titulo}
                  </th>
                  <td className="px-4 py-3 text-[#452C26]/80">{row.publico}</td>
                  <td className="px-4 py-3 text-right tabular-nums text-[#452C26]">{row.vendas}</td>
                  <td className="px-4 py-3 text-right tabular-nums text-[#452C26]">
                    {formatEur(row.ticketMedio)}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums font-semibold text-[#1E6F50]">
                    {formatEur(row.bruto)}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-[#B85D43]">
                    {formatEur(row.descontos)}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-[#452C26]/80">
                    {formatEur(row.taxas)}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums font-bold text-[#452C26]">
                    {formatEur(row.liquido)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-[#452C26]/30 bg-[#452C26]/5">
                <th
                  scope="row"
                  colSpan={2}
                  className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wide text-[#452C26]"
                >
                  Totais
                </th>
                <td className="px-4 py-3 text-right font-bold tabular-nums text-[#452C26]">
                  {totals.vendas}
                </td>
                <td className="px-4 py-3 text-right font-bold tabular-nums text-[#452C26]">
                  {formatEur(totals.vendas > 0 ? totals.bruto / totals.vendas : 0)}
                </td>
                <td className="px-4 py-3 text-right font-bold tabular-nums text-[#1E6F50]">
                  {formatEur(totals.bruto)}
                </td>
                <td className="px-4 py-3 text-right font-bold tabular-nums text-[#B85D43]">
                  {formatEur(totals.descontos)}
                </td>
                <td className="px-4 py-3 text-right font-bold tabular-nums text-[#452C26]/80">
                  {formatEur(totals.taxas)}
                </td>
                <td className="px-4 py-3 text-right font-bold tabular-nums text-[#452C26]">
                  {formatEur(totals.liquido)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </div>
  )
}
