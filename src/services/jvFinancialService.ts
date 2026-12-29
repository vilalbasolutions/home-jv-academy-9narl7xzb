import pb from '@/lib/pocketbase/client'
import { listOrders, type JvOrder } from '@/services/jvOrdersService'

/* ─── Lançamentos financeiros (coleção jv_financial_entries) ─────────────── */

export type FinancialEntryType = 'income' | 'expense'
export type FinancialEntryCategory =
  | 'Infraestrutura'
  | 'Marketing'
  | 'Impostos'
  | 'Equipa'
  | 'Mentoria'
  | 'Outros'
export type FinancialEntryRecurrence = 'once' | 'monthly'
export type FinancialEntryStatus = 'paid' | 'pending'

export const FINANCIAL_CATEGORIES: FinancialEntryCategory[] = [
  'Infraestrutura',
  'Marketing',
  'Impostos',
  'Equipa',
  'Mentoria',
  'Outros',
]

export interface JvFinancialEntry {
  id: string
  type: FinancialEntryType
  description: string
  category: FinancialEntryCategory
  amount: number
  dueDate: string
  recurrence: FinancialEntryRecurrence
  status: FinancialEntryStatus
  created: string
  updated: string
}

const ENTRY_FIELDS = 'id,type,description,category,amount,dueDate,recurrence,status,created,updated'

function mapEntry(record: Record<string, unknown>): JvFinancialEntry {
  return {
    id: String(record.id ?? ''),
    type: record.type === 'expense' ? 'expense' : 'income',
    description: String(record.description ?? ''),
    category: String(record.category ?? 'Outros') as FinancialEntryCategory,
    amount: Number(record.amount ?? 0),
    dueDate: String(record.dueDate ?? ''),
    recurrence: record.recurrence === 'monthly' ? 'monthly' : 'once',
    status: record.status === 'paid' ? 'paid' : 'pending',
    created: String(record.created ?? ''),
    updated: String(record.updated ?? ''),
  }
}

/**
 * Lista todos os lançamentos financeiros. A coleção tem regras restrictas —
 * só perfis com role 'super_admin' ou 'financeiro' conseguem ler; para os
 * restantes, a própria API responde 403 e tratamos como "sem acesso".
 */
export async function listFinancialEntries(): Promise<JvFinancialEntry[]> {
  const res = await pb.collection('jv_financial_entries').getList(1, 200, {
    filter: '',
    sort: '-dueDate',
    fields: ENTRY_FIELDS,
  })
  return res.items.map((item) => mapEntry(item as unknown as Record<string, unknown>))
}

/** Cria um lançamento financeiro (receita ou despesa). */
export async function createFinancialEntry(input: {
  type: FinancialEntryType
  description: string
  category: FinancialEntryCategory
  amount: number
  dueDate: string
  recurrence: FinancialEntryRecurrence
  status: FinancialEntryStatus
}): Promise<void> {
  await pb.collection('jv_financial_entries').create({
    type: input.type,
    description: input.description,
    category: input.category,
    amount: input.amount,
    dueDate: input.dueDate,
    recurrence: input.recurrence,
    status: input.status,
  })
}

export type FinancialEntryInput = {
  type: FinancialEntryType
  description: string
  category: FinancialEntryCategory
  amount: number
  dueDate: string
  recurrence: FinancialEntryRecurrence
  status: FinancialEntryStatus
}

/** Atualiza um lançamento financeiro existente. */
export async function updateFinancialEntry(id: string, input: FinancialEntryInput): Promise<void> {
  await pb.collection('jv_financial_entries').update(id, {
    type: input.type,
    description: input.description,
    category: input.category,
    amount: input.amount,
    dueDate: input.dueDate,
    recurrence: input.recurrence,
    status: input.status,
  })
}

/** Muda apenas o estado de um lançamento (baixa rápida: 'paid' / 'pending'). */
export async function setFinancialEntryStatus(
  id: string,
  status: FinancialEntryStatus,
): Promise<void> {
  await pb.collection('jv_financial_entries').update(id, { status })
}

/** Exclui um lançamento financeiro. */
export async function deleteFinancialEntry(id: string): Promise<void> {
  await pb.collection('jv_financial_entries').delete(id)
}

/* ─── Roles / permissão financeira ───────────────────────────────────────── */

/** Roles com acesso ao módulo financeiro. */
export const FINANCE_ROLES = ['super_admin', 'financeiro'] as const

/** Lê a role do perfil autenticado (users.role). */
export function getAuthRole(): string {
  const record = pb.authStore.record
  return record ? String((record as Record<string, unknown>).role ?? '') : ''
}

/** true quando o utilizador autenticado é super_admin ou financeiro. */
export function isFinanceRole(role: string): boolean {
  return (FINANCE_ROLES as readonly string[]).includes(role)
}

/* ─── Períodos e KPIs ────────────────────────────────────────────────────── */

export type PeriodFilter = 'month' | 'quarter' | 'year'

export const PERIOD_LABELS: Record<PeriodFilter, string> = {
  month: 'Este Mês',
  quarter: 'Últimos 3 Meses',
  year: 'Este Ano',
}

/** Intervalo [início, fim) do período selecionado (datas ISO locais). */
export function periodRange(period: PeriodFilter, now = new Date()): { start: Date; end: Date } {
  const start = new Date(now.getFullYear(), now.getMonth(), 1)
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 1)
  if (period === 'quarter') {
    start.setMonth(start.getMonth() - 2)
  } else if (period === 'year') {
    start.setMonth(0)
    start.setDate(1)
  }
  return { start, end }
}

function inPeriod(iso: string | undefined, range: { start: Date; end: Date }): boolean {
  if (!iso) return false
  const date = new Date(iso.includes(' ') ? iso.replace(' ', 'T') + 'Z' : iso)
  return !Number.isNaN(date.getTime()) && date >= range.start && date < range.end
}

/** DueDate (YYYY-MM-DD) cai dentro dos próximos N dias a partir de hoje. */
export function dueWithinDays(iso: string | undefined, days: number, now = new Date()): boolean {
  if (!iso) return false
  const date = new Date(`${iso.slice(0, 10)}T00:00:00`)
  if (Number.isNaN(date.getTime())) return false
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const limit = new Date(today)
  limit.setDate(limit.getDate() + days)
  return date >= today && date <= limit
}

/* ─── Taxas estimadas do gateway (usadas na Receita Líquida Real) ─────────── */

/** Taxa fixa estimada por transação (€). */
export const ESTIMATED_FEE_FIXED = 0.25
/** Taxa percentual estimada por transação (ex.: 3.4% + €0,25). */
export const ESTIMATED_FEE_PERCENT = 0.034

/** Taxa estimada do gateway sobre um valor pago. */
export function estimatedGatewayFee(amountEur: number): number {
  if (amountEur <= 0) return 0
  return amountEur * ESTIMATED_FEE_PERCENT + ESTIMATED_FEE_FIXED
}

/* ─── KPIs calculados a partir dos dados reais ───────────────────────────── */

export interface FinanceKpis {
  faturacaoBruta: number
  receitaLiquidaReal: number
  previsao30: number
  previsao60: number
  previsao90: number
  contasAPagar: number
  despesasPagas: number
  taxasEstimadas: number
  pontosDescontados: number
}

export async function loadFinanceKpis(period: PeriodFilter): Promise<FinanceKpis> {
  const range = periodRange(period)

  // Dados reais de pedidos (jv_orders) e lançamentos (jv_financial_entries),
  // lidos em paralelo. A coleção de lançamentos responde 403 para perfis sem
  // role financeira — nesse caso seguimos apenas com os pedidos.
  const [orders, entries] = await Promise.all([
    listOrders(),
    listFinancialEntries().catch(() => [] as JvFinancialEntry[]),
  ])

  const ordersInPeriod = orders.filter((o) => inPeriod(o.created, range))

  // Faturação bruta: TODOS os pedidos do período (pagos ou a faturar).
  const faturacaoBruta = ordersInPeriod.reduce((sum, o) => sum + (o.amount_eur ?? 0), 0)

  const taxasEstimadas = ordersInPeriod.reduce(
    (sum, o) => sum + estimatedGatewayFee(o.amount_eur ?? 0),
    0,
  )
  const pontosDescontados = ordersInPeriod.reduce((sum, o) => sum + (o.points_used ?? 0), 0)

  const expensesInPeriod = entries.filter((e) => e.type === 'expense' && inPeriod(e.dueDate, range))
  const despesasPagas = expensesInPeriod
    .filter((e) => e.status === 'paid')
    .reduce((sum, e) => sum + (e.amount ?? 0), 0)

  const receitaLiquidaReal = Math.max(
    0,
    faturacaoBruta - taxasEstimadas - pontosDescontados - despesasPagas,
  )

  // Previsão de recebimentos: lançamentos income pendentes + pedidos ainda
  // não faturados (recebimento previsto), por janela de vencimento.
  const incomePending = entries.filter((e) => e.type === 'income' && e.status === 'pending')
  const pendingOrders = orders.filter((o) => o.status === 'pendente_faturacao')
  const bucket = (days: number) =>
    incomePending
      .filter((e) => dueWithinDays(e.dueDate, days))
      .reduce((sum, e) => sum + (e.amount ?? 0), 0) +
    pendingOrders.reduce((sum, o) => sum + (o.amount_eur ?? 0), 0)

  const contasAPagar = entries
    .filter((e) => e.type === 'expense' && e.status === 'pending')
    .reduce((sum, e) => sum + (e.amount ?? 0), 0)

  return {
    faturacaoBruta,
    receitaLiquidaReal,
    previsao30: bucket(30),
    previsao60: bucket(60),
    previsao90: bucket(90),
    contasAPagar,
    despesasPagas,
    taxasEstimadas,
    pontosDescontados,
  }
}

export type { JvOrder }
