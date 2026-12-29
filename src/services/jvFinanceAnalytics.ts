import type { JvOrder } from '@/services/jvOrdersService'
import type { JvFinancialEntry } from '@/services/jvFinancialService'

/* ─── Agregações analíticas do módulo financeiro (Aba 1 e Aba 4) ─────────── */

export interface MonthlyFlowPoint {
  /** Rótulo curto do mês em PT ("dez.", "jan."). */
  label: string
  year: number
  month: number
  receitas: number
  despesas: number
  lucro: number
}

const MONTH_SHORT = [
  'jan.',
  'fev.',
  'mar.',
  'abr.',
  'mai.',
  'jun.',
  'jul.',
  'ago.',
  'set.',
  'out.',
  'nov.',
  'dez.',
]

function parseIso(iso: string | undefined): Date | null {
  if (!iso) return null
  const date = new Date(iso.includes(' ') ? iso.replace(' ', 'T') + 'Z' : iso)
  return Number.isNaN(date.getTime()) ? null : date
}

/**
 * Série mensal (últimos N meses, independentemente do período curto
 * selecionado) com receitas de pedidos criados no mês, despesas por dueDate
 * no mês e o lucro líquido (receitas − despesas). Os meses vazios entram
 * sempre, para o gráfico nunca ficar sem eixo.
 */
export function buildMonthlyFlow(
  orders: JvOrder[],
  entries: JvFinancialEntry[],
  months = 6,
  now = new Date(),
): MonthlyFlowPoint[] {
  const buckets = new Map<string, MonthlyFlowPoint>()
  const keys: string[] = []
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const key = `${d.getFullYear()}-${d.getMonth()}`
    keys.push(key)
    buckets.set(key, {
      label: MONTH_SHORT[d.getMonth()],
      year: d.getFullYear(),
      month: d.getMonth(),
      receitas: 0,
      despesas: 0,
      lucro: 0,
    })
  }

  for (const o of orders) {
    const date = parseIso(o.created)
    if (!date) continue
    const key = `${date.getFullYear()}-${date.getMonth()}`
    const bucket = buckets.get(key)
    if (bucket) bucket.receitas += o.amount_eur ?? 0
  }

  for (const e of entries) {
    if (e.type !== 'expense') continue
    // dueDate é "YYYY-MM-DD": usa a parte da data, sem fuso.
    const key = e.dueDate?.slice(0, 10) ?? ''
    const [y, m] = key.split('-').map(Number)
    if (Number.isNaN(y) || Number.isNaN(m)) continue
    const bucket = buckets.get(`${y}-${m - 1}`)
    if (bucket) bucket.despesas += e.amount ?? 0
  }

  return keys.map((key) => {
    const point = buckets.get(key)!
    point.lucro = point.receitas - point.despesas
    return point
  })
}

/* ─── Distribuição de receita por público-alvo (donut) ───────────────────── */

export interface AudienceSlice {
  id: string
  nome: string
  slug: string
  total: number
}

/**
 * Agrupa a faturação dos pedidos do período pelo público-alvo do curso
 * (jv_courses.publicos → audiences), usando o catálogo real de cursos para
 * cruzar slug → públicos. Pedidos de cursos sem público ficam em "Sem
 * público definido".
 */
export function buildAudienceDistribution(
  orders: JvOrder[],
  courseAudiences: Map<string, string[]>,
  audiences: { id: string; nome: string; slug: string }[],
): AudienceSlice[] {
  const totals = new Map<string, number>()
  for (const order of orders) {
    const slugs = courseAudiences.get(order.course_slug) ?? []
    const amount = order.amount_eur ?? 0
    if (!slugs.length) {
      totals.set('__sem__', (totals.get('__sem__') ?? 0) + amount)
      continue
    }
    const share = amount / slugs.length
    for (const slug of slugs) totals.set(slug, (totals.get(slug) ?? 0) + share)
  }

  return [...totals.entries()]
    .map(([slug, total]) => {
      const audience = audiences.find((a) => a.slug === slug)
      return {
        id: audience?.id ?? slug,
        nome: audience?.nome ?? 'Sem público definido',
        slug,
        total,
      }
    })
    .sort((a, b) => b.total - a.total)
}

/* ─── Ranking de faturação por curso (barras horizontais) ────────────────── */

export interface CourseRevenueRow {
  slug: string
  titulo: string
  vendas: number
  bruto: number
}

export function buildCourseRanking(orders: JvOrder[]): CourseRevenueRow[] {
  const map = new Map<string, CourseRevenueRow>()
  for (const order of orders) {
    const slug = order.course_slug || '—'
    const row = map.get(slug) ?? {
      slug,
      titulo: order.course_title || 'Curso sem título',
      vendas: 0,
      bruto: 0,
    }
    row.vendas += 1
    row.bruto += order.amount_eur ?? 0
    map.set(slug, row)
  }
  return [...map.values()].sort((a, b) => b.bruto - a.bruto)
}

/* ─── Previsão de recebimentos por mês (30/60/90 dias) ───────────────────── */

export interface ForecastRow {
  /** Mês de vencimento ("dez. 2026"). */
  label: string
  /** Dias a partir de hoje: 30, 60 ou 90. */
  windowDays: number
  lancamentos: number
  pedidos: number
  total: number
}

/**
 * Agrupa as receitas pendentes de jv_financial_entries (por dueDate) e os
 * pedidos pendentes de faturação (por data de criação + 30 dias, o prazo
 * padrão de emissão) em janelas de até 30/60/90 dias.
 */
export function buildForecast(
  entries: JvFinancialEntry[],
  orders: JvOrder[],
  now = new Date(),
): ForecastRow[] {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const at = (date: Date, days: number) => {
    const limit = new Date(today)
    limit.setDate(limit.getDate() + days)
    return date <= limit
  }

  const rows: ForecastRow[] = [
    { label: 'Próximos 30 dias', windowDays: 30, lancamentos: 0, pedidos: 0, total: 0 },
    { label: 'Em 30–60 dias', windowDays: 60, lancamentos: 0, pedidos: 0, total: 0 },
    { label: 'Em 60–90 dias', windowDays: 90, lancamentos: 0, pedidos: 0, total: 0 },
  ]

  for (const e of entries) {
    if (e.type !== 'income' || e.status !== 'pending' || !e.dueDate) continue
    const date = new Date(`${e.dueDate.slice(0, 10)}T00:00:00`)
    if (Number.isNaN(date.getTime()) || date < today) continue
    const row = rows.find((r) => at(date, r.windowDays))
    if (row) {
      row.lancamentos += e.amount ?? 0
      row.total += e.amount ?? 0
    }
  }

  for (const o of orders) {
    if (o.status !== 'pendente_faturacao') continue
    const created = parseIso(o.created)
    if (!created) continue
    const date = new Date(created.getFullYear(), created.getMonth(), created.getDate())
    if (date < today) continue
    const row = rows.find((r) => at(date, r.windowDays))
    if (row) {
      row.pedidos += o.amount_eur ?? 0
      row.total += o.amount_eur ?? 0
    }
  }

  return rows
}

/* ─── Exportação CSV compatível com Excel PT ─────────────────────────────── */

/**
 * Serializa linhas num CSV com ";" como separador (padrão Excel em PT),
 * ponto e vírgula decimal quando aplicável e BOM UTF-8 para acentuação.
 */
export function buildCsv(
  headers: string[],
  rows: (string | number)[][],
  totals?: (string | number)[],
): string {
  const cell = (value: string | number) => {
    const text = String(value ?? '').replace(/"/g, '""')
    return /[";\n]/.test(text) ? `"${text}"` : text
  }
  const line = (cells: (string | number)[]) => cells.map(cell).join(';')
  const lines = [line(headers), ...rows.map(line)]
  if (totals) lines.push(line(totals))
  return `\uFEFF${lines.join('\r\n')}\r\n`
}

/** Dispara o download de um ficheiro de texto gerado no cliente. */
export function downloadFile(filename: string, content: string, mime = 'text/csv;charset=utf-8') {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}
