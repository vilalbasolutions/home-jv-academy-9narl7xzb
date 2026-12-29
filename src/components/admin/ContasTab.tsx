import { useCallback, useEffect, useMemo, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useToast } from '@/hooks/use-toast'
import { formatEur } from '@/lib/jvPoints'

const COFFEE = '#452C26'
const GOLD = '#D4933B'
const IVORY = '#FAF8F5'
const EMERALD = '#1E6F50'
const EMERALD_HOVER = '#175A42'
const TERRACOTTA = '#B4552D'
const LEAD = '#2D3748'
const GOLD_FAINT = 'rgba(212, 147, 59, 0.14)'
const GOLD_HOVER = '#B07A28'
const GOLD_BORDER = 'rgba(212, 147, 59, 0.35)'
const LEAD_MUTED = 'rgba(45, 55, 72, 0.65)'
import {
  FINANCIAL_CATEGORIES,
  createFinancialEntry,
  deleteFinancialEntry,
  listFinancialEntries,
  setFinancialEntryStatus,
  updateFinancialEntry,
  type FinancialEntryCategory,
  type FinancialEntryStatus,
  type FinancialEntryType,
  type JvFinancialEntry,
} from '@/services/jvFinancialService'
import {
  AlertTriangle,
  BadgeCheck,
  CalendarDays,
  Check,
  Loader2,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react'

/* ─── Formulário (react-hook-form + zod) ─────────────────────────────────── */

type EntryFormValues = {
  type: FinancialEntryType
  description: string
  category: FinancialEntryCategory
  amount: string
  dueDate: string
  recurrence: 'once' | 'monthly'
  status: FinancialEntryStatus
}

const parseAmount = (value: string): number => Number(value.replace(',', '.'))

const entrySchema = z.object({
  type: z.enum(['expense', 'income']),
  description: z.string().trim().min(3, 'Descreva o lançamento (mínimo 3 caracteres).'),
  category: z.enum(['Infraestrutura', 'Marketing', 'Impostos', 'Equipa', 'Mentoria', 'Outros']),
  amount: z
    .string()
    .min(1, 'Informe o valor em euros.')
    .refine((v) => !Number.isNaN(parseAmount(v)) && parseAmount(v) > 0, {
      message: 'Informe um valor válido maior que zero (ex.: 149,90).',
    }),
  dueDate: z.string().min(1, 'Informe a data de vencimento.'),
  recurrence: z.enum(['once', 'monthly']),
  status: z.enum(['paid', 'pending']),
})

const emptyValues: EntryFormValues = {
  type: 'expense',
  description: '',
  category: 'Infraestrutura',
  amount: '',
  dueDate: '',
  recurrence: 'once',
  status: 'pending',
}

const TYPE_LABELS: Record<FinancialEntryType, string> = {
  expense: 'Despesa / Conta a Pagar',
  income: 'Receita Extra / Conta a Receber',
}

const STATUS_LABELS: Record<FinancialEntryStatus, string> = {
  paid: 'Pago', // no formulário: "Pago / Recebido"
  pending: 'Pendente',
}

const dueDateDay = (iso: string): string => iso.slice(0, 10)

const isOverdue = (entry: JvFinancialEntry, today: Date): boolean => {
  if (entry.status !== 'pending' || !entry.dueDate) return false
  const due = new Date(`${dueDateDay(entry.dueDate)}T00:00:00`)
  return !Number.isNaN(due.getTime()) && due < today
}

const formatDatePt = (iso: string): string => {
  if (!iso) return '—'
  const day = dueDateDay(iso)
  const date = new Date(`${day}T00:00:00`)
  if (Number.isNaN(date.getTime())) return iso
  return new Intl.DateTimeFormat('pt-PT', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date)
}

/* ─── Filtros ────────────────────────────────────────────────────────────── */

type EntryFilter = 'todos' | 'despesas' | 'receitas' | 'pendentes' | 'pagos'

const FILTERS: { id: EntryFilter; label: string }[] = [
  { id: 'todos', label: 'Todos' },
  { id: 'despesas', label: 'Despesas a Pagar' },
  { id: 'receitas', label: 'Receitas a Receber' },
  { id: 'pendentes', label: 'Pendentes / Vencidos' },
  { id: 'pagos', label: 'Pagos' },
]

/* ─── Componente ─────────────────────────────────────────────────────────── */

export const ContasTab: React.FC<{ onKpisRefresh?: () => void }> = ({ onKpisRefresh }) => {
  const { toast } = useToast()
  const [entries, setEntries] = useState<JvFinancialEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [filter, setFilter] = useState<EntryFilter>('todos')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<JvFinancialEntry | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const today = useMemo(() => {
    const now = new Date()
    return new Date(now.getFullYear(), now.getMonth(), now.getDate())
  }, [])

  const form = useForm<EntryFormValues>({
    resolver: zodResolver(entrySchema),
    mode: 'onTouched',
    defaultValues: emptyValues,
  })

  const reload = useCallback(async () => {
    setLoading(true)
    setLoadError(null)
    try {
      setEntries(await listFinancialEntries())
    } catch (_) {
      setLoadError('Não foi possível carregar os lançamentos. Tente novamente em instantes.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void reload()
  }, [reload])

  const filtered = useMemo(() => {
    const list = entries.filter((e) => {
      switch (filter) {
        case 'despesas':
          return e.type === 'expense'
        case 'receitas':
          return e.type === 'income'
        case 'pendentes':
          return e.status === 'pending'
        case 'pagos':
          return e.status === 'paid'
        default:
          return true
      }
    })
    // Pendentes primeiro, por vencimento crescente; pagos depois, mais recentes à frente.
    return [...list].sort((a, b) => {
      if (a.status !== b.status) return a.status === 'pending' ? -1 : 1
      return dueDateDay(a.dueDate).localeCompare(dueDateDay(b.dueDate))
    })
  }, [entries, filter])

  const openNew = () => {
    setEditing(null)
    form.reset(emptyValues)
    setDialogOpen(true)
  }

  const openEdit = (entry: JvFinancialEntry) => {
    setEditing(entry)
    form.reset({
      type: entry.type,
      description: entry.description,
      category: entry.category,
      amount: String(entry.amount).replace('.', ','),
      dueDate: dueDateDay(entry.dueDate),
      recurrence: entry.recurrence,
      status: entry.status,
    })
    setDialogOpen(true)
  }

  const onSubmit = form.handleSubmit(async (values) => {
    const input = {
      type: values.type,
      description: values.description.trim(),
      category: values.category,
      amount: Math.round(parseAmount(values.amount) * 100) / 100,
      dueDate: values.dueDate,
      recurrence: values.recurrence,
      status: values.status,
    }
    try {
      if (editing) {
        await updateFinancialEntry(editing.id, input)
        toast({ title: 'Lançamento atualizado!', description: values.description.trim() })
      } else {
        await createFinancialEntry(input)
        toast({ title: 'Lançamento registado!', description: values.description.trim() })
      }
      setDialogOpen(false)
      setEditing(null)
      await reload()
      onKpisRefresh?.()
    } catch (_) {
      toast({
        title: editing ? 'Não foi possível atualizar' : 'Não foi possível registar o lançamento',
        description: 'Verifique os dados e tente novamente.',
        variant: 'destructive',
      })
    }
  })

  const handleTogglePaid = async (entry: JvFinancialEntry) => {
    if (busyId) return
    const next: FinancialEntryStatus = entry.status === 'pending' ? 'paid' : 'pending'
    setBusyId(entry.id)
    try {
      await setFinancialEntryStatus(entry.id, next)
      toast({
        title: next === 'paid' ? 'Baixa registada!' : 'Lançamento reaberto',
        description:
          next === 'paid'
            ? `${entry.description} — ${formatEur(entry.amount)} marcado como ${entry.type === 'expense' ? 'pago' : 'recebido'}.`
            : `${entry.description} voltou para pendentes.`,
      })
      await reload()
      onKpisRefresh?.()
    } catch (_) {
      toast({
        title: 'Não foi possível atualizar o estado',
        description: 'Tente novamente em instantes.',
        variant: 'destructive',
      })
    } finally {
      setBusyId(null)
    }
  }

  const handleDelete = async (entry: JvFinancialEntry) => {
    if (deletingId) return
    if (
      !window.confirm(
        `Excluir o lançamento "${entry.description}" (${formatEur(entry.amount)})? Esta ação não pode ser desfeita.`,
      )
    )
      return
    setDeletingId(entry.id)
    try {
      await deleteFinancialEntry(entry.id)
      toast({ title: 'Lançamento excluído.', description: entry.description })
      await reload()
      onKpisRefresh?.()
    } catch (_) {
      toast({
        title: 'Não foi possível excluir',
        description: 'Tente novamente em instantes.',
        variant: 'destructive',
      })
    } finally {
      setDeletingId(null)
    }
  }

  const isSubmitting = form.formState.isSubmitting

  return (
    <section aria-labelledby="contas-heading" className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 id="contas-heading" className="font-serif text-2xl font-bold text-coffee">
            Contas a Pagar &amp; Receber
          </h2>
          <p className="mt-1 text-sm text-lead-muted">
            Lançamentos extras e saídas fixas da plataforma — dados reais da coleção{' '}
            <code className="rounded bg-ivory px-1.5 py-0.5 text-xs">jv_financial_entries</code>.
          </p>
        </div>
        <Button
          type="button"
          onClick={openNew}
          className="h-11 shrink-0 rounded-xl bg-emerald px-5 font-semibold text-white shadow-sm hover:bg-emerald-hover focus-visible:ring-emerald"
        >
          <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />+ Novo Lançamento
        </Button>
      </div>

      {/* Filtros rápidos */}
      <div
        role="group"
        aria-label="Filtrar lançamentos"
        className="flex flex-wrap gap-1 rounded-2xl border border-gold/30 bg-ivory p-1"
      >
        {FILTERS.map((f) => {
          const selected = filter === f.id
          return (
            <button
              key={f.id}
              type="button"
              aria-pressed={selected}
              onClick={() => setFilter(f.id)}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                selected
                  ? 'bg-coffee text-ivory shadow-sm'
                  : 'text-coffee/70 hover:bg-coffee/5 hover:text-coffee'
              }`}
            >
              {f.label}
            </button>
          )
        })}
      </div>

      {/* Conteúdo */}
      {loading ? (
        <div className="flex items-center justify-center py-16" role="status">
          <Loader2 className="h-8 w-8 animate-spin text-gold" aria-hidden="true" />
          <span className="sr-only">A carregar lançamentos…</span>
        </div>
      ) : loadError ? (
        <div className="flex items-center justify-between gap-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{loadError}</span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void reload()}
            className="border-red-300 text-red-700 hover:bg-red-100"
          >
            Recarregar
          </Button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gold/50 bg-white p-10 text-center">
          <CalendarDays className="mx-auto h-10 w-10 text-emerald" aria-hidden="true" />
          <h3 className="mt-3 font-serif text-lg font-bold text-coffee">
            Nenhum lançamento neste filtro
          </h3>
          <p className="mt-1 text-sm text-lead-muted">
            Registe uma despesa ou receita extra com o botão "+ Novo Lançamento".
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-gold/40 bg-white shadow-sm">
          <table className="w-full min-w-[860px] text-left text-sm">
            <caption className="sr-only">
              Lançamentos financeiros (contas a pagar e a receber)
            </caption>
            <thead>
              <tr className="border-b border-gold/30 bg-ivory text-[11px] uppercase tracking-wider text-lead-muted/80">
                <th scope="col" className="px-4 py-3 font-bold">
                  Vencimento
                </th>
                <th scope="col" className="px-4 py-3 font-bold">
                  Descrição
                </th>
                <th scope="col" className="px-4 py-3 font-bold">
                  Categoria
                </th>
                <th scope="col" className="px-4 py-3 font-bold">
                  Tipo
                </th>
                <th scope="col" className="px-4 py-3 text-right font-bold">
                  Valor
                </th>
                <th scope="col" className="px-4 py-3 font-bold">
                  Estado
                </th>
                <th scope="col" className="px-4 py-3 font-bold">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ivory-darker">
              {filtered.map((entry) => {
                const overdue = isOverdue(entry, today)
                const busy = busyId === entry.id
                return (
                  <tr key={entry.id} className={overdue ? 'bg-red-50/60' : undefined}>
                    <td className="whitespace-nowrap px-4 py-3 text-lead">
                      {formatDatePt(entry.dueDate)}
                      {entry.recurrence === 'monthly' ? (
                        <span className="ml-2 rounded-full bg-gold-faint px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-gold-hover">
                          Mensal
                        </span>
                      ) : null}
                    </td>
                    <td className="max-w-[240px] px-4 py-3 font-semibold text-coffee">
                      {entry.description}
                    </td>
                    <td className="px-4 py-3 text-lead">{entry.category}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold ${
                          entry.type === 'income'
                            ? 'bg-emerald/10 text-emerald'
                            : 'bg-[#B4552D]/10 text-[#B4552D]'
                        }`}
                      >
                        {entry.type === 'income' ? 'Receita' : 'Despesa'}
                      </span>
                    </td>
                    <td
                      className={`whitespace-nowrap px-4 py-3 text-right font-semibold ${
                        entry.type === 'income' ? 'text-emerald' : 'text-[#B4552D]'
                      }`}
                    >
                      {entry.type === 'income' ? '+' : '−'} {formatEur(entry.amount)}
                    </td>
                    <td className="px-4 py-3">
                      {entry.status === 'paid' ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald/10 px-2.5 py-1 text-[11px] font-bold text-emerald">
                          <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                          {entry.type === 'income' ? 'Recebido' : 'Pago'}
                        </span>
                      ) : overdue ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 px-2.5 py-1 text-[11px] font-bold text-red-700">
                          <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                          Vencido
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-faint px-2.5 py-1 text-[11px] font-bold text-gold-hover">
                          Pendente
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        {entry.status === 'pending' ? (
                          <Button
                            type="button"
                            size="sm"
                            disabled={busy}
                            onClick={() => void handleTogglePaid(entry)}
                            className="rounded-lg bg-emerald text-white hover:bg-emerald-hover focus-visible:ring-emerald"
                          >
                            {busy ? (
                              <Loader2
                                className="mr-1.5 h-3.5 w-3.5 animate-spin"
                                aria-hidden="true"
                              />
                            ) : (
                              <Check className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
                            )}
                            Dar Baixa
                          </Button>
                        ) : (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={busy}
                            onClick={() => void handleTogglePaid(entry)}
                            className="rounded-lg border-gold/50 text-coffee hover:bg-gold/10"
                          >
                            {busy ? (
                              <Loader2
                                className="mr-1.5 h-3.5 w-3.5 animate-spin"
                                aria-hidden="true"
                              />
                            ) : null}
                            Reabrir
                          </Button>
                        )}
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          aria-label={`Editar lançamento ${entry.description}`}
                          onClick={() => openEdit(entry)}
                          className="h-8 w-8 rounded-lg text-coffee/70 hover:bg-gold/10 hover:text-coffee"
                        >
                          <Pencil className="h-4 w-4" aria-hidden="true" />
                        </Button>
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          disabled={deletingId === entry.id}
                          aria-label={`Excluir lançamento ${entry.description}`}
                          onClick={() => void handleDelete(entry)}
                          className="h-8 w-8 rounded-lg text-red-600/80 hover:bg-red-50 hover:text-red-700"
                        >
                          {deletingId === entry.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                          ) : (
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          )}
                        </Button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal Novo / Editar Lançamento */}
      <Dialog
        open={dialogOpen}
        onOpenChange={(open) => {
          if (!isSubmitting) setDialogOpen(open)
        }}
      >
        <DialogContent className="max-h-[90dvh] overflow-y-auto rounded-3xl border-gold/40 bg-white sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-serif text-xl font-bold text-coffee">
              {editing ? 'Editar Lançamento' : 'Novo Lançamento'}
            </DialogTitle>
            <DialogDescription className="text-sm text-lead-muted">
              {editing
                ? 'Altere os dados do lançamento e guarde as alterações.'
                : 'Registe uma saída (despesa / conta a pagar) ou uma receita extra / conta a receber.'}
            </DialogDescription>
          </DialogHeader>

          <Form {...form}>
            <form noValidate onSubmit={onSubmit} className="space-y-4">
              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Tipo <span aria-hidden="true">*</span>
                    </FormLabel>
                    <Select name={field.name} value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger ref={field.ref} className="border-gold/40">
                          <SelectValue placeholder="Selecione o tipo" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="expense">{TYPE_LABELS.expense}</SelectItem>
                        <SelectItem value="income">{TYPE_LABELS.income}</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Descrição <span aria-hidden="true">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="text"
                        autoComplete="off"
                        placeholder="Ex.: Alojamento Skip Cloud, Contabilidade…"
                        className="border-gold/40"
                        required
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Categoria <span aria-hidden="true">*</span>
                      </FormLabel>
                      <Select name={field.name} value={field.value} onValueChange={field.onChange}>
                        <FormControl>
                          <SelectTrigger ref={field.ref} className="border-gold/40">
                            <SelectValue placeholder="Selecione" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {FINANCIAL_CATEGORIES.map((category) => (
                            <SelectItem key={category} value={category}>
                              {category}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="amount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Valor (€) <span aria-hidden="true">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="text"
                          inputMode="decimal"
                          autoComplete="off"
                          placeholder="0,00"
                          className="border-gold/40"
                          required
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="dueDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Data de Vencimento <span aria-hidden="true">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input type="date" className="border-gold/40" required {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="recurrence"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Recorrência <span aria-hidden="true">*</span>
                      </FormLabel>
                      <Select name={field.name} value={field.value} onValueChange={field.onChange}>
                        <FormControl>
                          <SelectTrigger ref={field.ref} className="border-gold/40">
                            <SelectValue placeholder="Selecione" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="once">Única</SelectItem>
                          <SelectItem value="monthly">Mensal Fixa</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Estado Inicial <span aria-hidden="true">*</span>
                    </FormLabel>
                    <Select name={field.name} value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger ref={field.ref} className="border-gold/40">
                          <SelectValue placeholder="Selecione o estado" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="paid">
                          {form.watch('type') === 'income' ? 'Recebido' : 'Pago'}
                        </SelectItem>
                        <SelectItem value="pending">{STATUS_LABELS.pending}</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <DialogFooter className="gap-2 pt-2 sm:gap-0">
                <Button
                  type="button"
                  variant="outline"
                  disabled={isSubmitting}
                  onClick={() => setDialogOpen(false)}
                  className="rounded-xl border-coffee/40 text-coffee hover:bg-coffee/5"
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  aria-disabled={isSubmitting}
                  className="rounded-xl bg-emerald font-semibold text-white hover:bg-emerald-hover focus-visible:ring-emerald"
                >
                  {isSubmitting ? (
                    <Loader2 className="mr-1.5 h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : null}
                  {isSubmitting
                    ? 'A guardar…'
                    : editing
                      ? 'Guardar Alterações'
                      : 'Registar Lançamento'}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </section>
  )
}
