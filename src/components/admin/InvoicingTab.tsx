import { useCallback, useEffect, useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useToast } from '@/hooks/use-toast'
import {
  invoicePdfUrl,
  listOrders,
  markOrderInvoiced,
  type JvOrder,
} from '@/services/jvOrdersService'
import { formatEur } from '@/lib/jvPoints'
import { CheckCircle2, Clock, Copy, Euro, FileDown, Loader2, Upload } from 'lucide-react'

const formatDateTime = (value: string): string => {
  if (!value) return '—'
  const date = new Date(value.includes(' ') ? value.replace(' ', 'T') + 'Z' : value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat('pt-PT', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

const SummaryCard: React.FC<{
  icon: React.ElementType
  label: string
  value: string
  accent?: boolean
}> = ({ icon: Icon, label, value, accent }) => (
  <div
    className={
      accent
        ? 'rounded-2xl border border-gold/40 bg-coffee p-5 text-white shadow-md'
        : 'rounded-2xl border border-gold/40 bg-white p-5 shadow-sm'
    }
  >
    <div className="flex items-center gap-2.5">
      <Icon className="h-5 w-5 text-gold" aria-hidden="true" />
      <p
        className={`text-[11px] font-bold uppercase tracking-wider ${
          accent ? 'text-gold-light' : 'text-lead-muted/90'
        }`}
      >
        {label}
      </p>
    </div>
    <p
      className={`mt-2 font-serif text-2xl font-bold sm:text-3xl ${
        accent ? 'text-gold' : 'text-coffee'
      }`}
    >
      {value}
    </p>
  </div>
)

export const InvoicingTab: React.FC<{ onPendingCountChange?: (count: number) => void }> = ({
  onPendingCountChange,
}) => {
  const { toast } = useToast()
  const [orders, setOrders] = useState<JvOrder[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [uploadingId, setUploadingId] = useState<string | null>(null)
  const [invoiceNumbers, setInvoiceNumbers] = useState<Record<string, string>>({})

  const reload = useCallback(async () => {
    setLoading(true)
    setLoadError(null)
    try {
      setOrders(await listOrders())
    } catch (_) {
      setLoadError('Não foi possível carregar os pedidos. Tente novamente em instantes.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void reload()
  }, [reload])

  const pending = useMemo(() => orders.filter((o) => o.status === 'pendente_faturacao'), [orders])
  const emitted = useMemo(() => orders.filter((o) => o.status === 'fatura_emitida'), [orders])

  useEffect(() => {
    onPendingCountChange?.(pending.length)
  }, [pending.length, onPendingCountChange])

  const now = new Date()
  const monthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  const emittedThisMonth = useMemo(
    () => emitted.filter((o) => (o.invoiced_at ?? '').startsWith(monthKey)).length,
    [emitted, monthKey],
  )
  const totalInvoiced = useMemo(
    () => emitted.reduce((sum, o) => sum + (o.amount_eur ?? 0), 0),
    [emitted],
  )

  const handleCopy = async (order: JvOrder) => {
    const text = [
      `Nome: ${order.customer_name || '—'}`,
      `NIF: ${order.customer_nif || '—'}`,
      `Morada Fiscal: ${order.customer_address || '—'}`,
      `Curso: ${order.course_title}`,
      `Valor Pago: ${formatEur(order.amount_eur)}`,
      `Método de Pagamento: ${order.payment_method || '—'}`,
    ].join('\n')
    try {
      await navigator.clipboard.writeText(text)
      setCopiedId(order.id)
      toast({
        title: 'Dados fiscais copiados!',
        description: `Pedido de ${order.customer_name || 'cliente'}.`,
      })
      window.setTimeout(() => setCopiedId(null), 2000)
    } catch (_) {
      toast({
        title: 'Não foi possível copiar',
        description: 'O browser bloqueou o acesso à área de transferência.',
        variant: 'destructive',
      })
    }
  }

  const handleMarkInvoiced = async (order: JvOrder, file: File | null) => {
    if (uploadingId) return
    const invoiceNumber = (invoiceNumbers[order.id] ?? '').trim()
    setUploadingId(order.id)
    try {
      await markOrderInvoiced(
        order.id,
        invoiceNumber || `FAT-${order.id.slice(0, 8).toUpperCase()}`,
        file,
      )
      toast({
        title: 'Fatura emitida!',
        description: 'O pedido saiu da lista de pendentes e o PDF já está disponível ao aluno.',
      })
      await reload()
    } catch (_) {
      toast({
        title: 'Não foi possível marcar como faturado',
        description: 'Verifique o ficheiro (PDF até 10 MB) e tente novamente.',
        variant: 'destructive',
      })
    } finally {
      setUploadingId(null)
    }
  }

  return (
    <section aria-labelledby="faturacao-heading" className="space-y-6">
      <h2 id="faturacao-heading" className="font-serif text-2xl font-bold text-coffee">
        Central de Notificações – Faturação Manual
      </h2>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <SummaryCard
          icon={Clock}
          label="Faturas Pendentes de Emissão"
          value={String(pending.length)}
          accent
        />
        <SummaryCard
          icon={CheckCircle2}
          label="Faturas Emitidas este Mês"
          value={String(emittedThisMonth)}
        />
        <SummaryCard icon={Euro} label="Total Faturado" value={formatEur(totalInvoiced)} />
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16" role="status">
          <Loader2 className="h-8 w-8 animate-spin text-gold" aria-hidden="true" />
          <span className="sr-only">A carregar pedidos…</span>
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
      ) : pending.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gold/50 bg-white p-10 text-center">
          <CheckCircle2 className="mx-auto h-10 w-10 text-emerald" aria-hidden="true" />
          <h3 className="mt-3 font-serif text-lg font-bold text-coffee">Nenhuma fatura pendente</h3>
          <p className="mt-1 text-sm text-lead">
            Todos os pedidos pagos já tiveram a fatura emitida.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-gold/40 bg-white shadow-sm">
          <table className="w-full min-w-[900px] text-left text-sm">
            <caption className="sr-only">Pedidos aguardando emissão de fatura</caption>
            <thead>
              <tr className="border-b border-gold/30 bg-ivory text-[11px] uppercase tracking-wider text-lead-muted/80">
                <th scope="col" className="px-4 py-3 font-bold">
                  Data/Hora
                </th>
                <th scope="col" className="px-4 py-3 font-bold">
                  Nome do Cliente
                </th>
                <th scope="col" className="px-4 py-3 font-bold">
                  NIF
                </th>
                <th scope="col" className="px-4 py-3 font-bold">
                  Morada Fiscal
                </th>
                <th scope="col" className="px-4 py-3 font-bold">
                  Curso
                </th>
                <th scope="col" className="px-4 py-3 font-bold">
                  Valor Pago
                </th>
                <th scope="col" className="px-4 py-3 font-bold">
                  Método de Pagamento
                </th>
                <th scope="col" className="px-4 py-3 font-bold">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ivory-darker">
              {pending.map((order) => (
                <tr key={order.id} className="align-top">
                  <td className="px-4 py-3 text-lead">{formatDateTime(order.created)}</td>
                  <td className="px-4 py-3 font-semibold text-coffee">
                    {order.customer_name || '—'}
                  </td>
                  <td className="px-4 py-3 text-lead">{order.customer_nif || '—'}</td>
                  <td className="max-w-[220px] px-4 py-3 text-lead">
                    {order.customer_address || '—'}
                  </td>
                  <td className="px-4 py-3 text-lead">{order.course_title}</td>
                  <td className="px-4 py-3 font-semibold text-emerald">
                    {formatEur(order.amount_eur)}
                  </td>
                  <td className="px-4 py-3 text-lead">{order.payment_method || '—'}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-col items-start gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => void handleCopy(order)}
                        className="rounded-lg border-coffee text-coffee hover:bg-coffee/5"
                      >
                        {copiedId === order.id ? (
                          <CheckCircle2
                            className="mr-1.5 h-3.5 w-3.5 text-emerald"
                            aria-hidden="true"
                          />
                        ) : (
                          <Copy className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        {copiedId === order.id ? 'Copiado!' : 'Copiar Dados Fiscais'}
                      </Button>
                      <form
                        aria-label={`Emitir fatura do pedido de ${order.customer_name || order.course_title}`}
                        className="w-full space-y-1.5"
                        onSubmit={(event) => {
                          event.preventDefault()
                          const input = event.currentTarget.elements.namedItem(
                            'invoice-pdf',
                          ) as HTMLInputElement | null
                          void handleMarkInvoiced(order, input?.files?.[0] ?? null)
                        }}
                      >
                        <div className="space-y-0.5">
                          <Label
                            htmlFor={`invoice-number-${order.id}`}
                            className="text-[10px] font-bold uppercase tracking-wide text-lead-muted/70"
                          >
                            N.º da Fatura (opcional)
                          </Label>
                          <Input
                            id={`invoice-number-${order.id}`}
                            type="text"
                            value={invoiceNumbers[order.id] ?? ''}
                            onChange={(e) =>
                              setInvoiceNumbers((prev) => ({ ...prev, [order.id]: e.target.value }))
                            }
                            autoComplete="off"
                            placeholder="Ex.: FAT-2025-001"
                            className="h-8 rounded-lg border-gold/40 text-xs focus-visible:ring-gold"
                          />
                        </div>
                        <div className="space-y-0.5">
                          <Label
                            htmlFor={`invoice-pdf-${order.id}`}
                            className="text-[10px] font-bold uppercase tracking-wide text-lead-muted/70"
                          >
                            PDF da Fatura
                          </Label>
                          <Input
                            id={`invoice-pdf-${order.id}`}
                            name="invoice-pdf"
                            type="file"
                            accept="application/pdf,.pdf"
                            className="h-8 rounded-lg border-gold/40 p-1 text-xs focus-visible:ring-gold"
                          />
                        </div>
                        <Button
                          type="submit"
                          size="sm"
                          disabled={uploadingId === order.id}
                          className="w-full rounded-lg bg-emerald text-white hover:bg-emerald-hover"
                        >
                          {uploadingId === order.id ? (
                            <Loader2
                              className="mr-1.5 h-3.5 w-3.5 animate-spin"
                              aria-hidden="true"
                            />
                          ) : (
                            <Upload className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          Marcar como Faturado
                        </Button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="pt-2">
        <h3 className="font-serif text-lg font-bold text-coffee">Faturas já emitidas</h3>
        {emitted.length === 0 ? (
          <p className="mt-3 rounded-xl border border-dashed border-warmBeige bg-white px-4 py-3 text-sm text-lead-muted">
            Ainda não há faturas emitidas neste painel.
          </p>
        ) : (
          <ul className="mt-3 space-y-2">
            {emitted.slice(0, 10).map((order) => {
              const url = invoicePdfUrl(order)
              return (
                <li
                  key={order.id}
                  className="flex flex-col gap-2 rounded-xl border border-coffee/10 bg-ivory px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <p className="text-sm text-lead">
                    <strong className="text-coffee">{order.course_title}</strong> ·{' '}
                    {order.customer_name || '—'} ·{' '}
                    {order.invoice_number ? `N.º ${order.invoice_number} · ` : ''}
                    {formatEur(order.amount_eur)} ·{' '}
                    {formatDateTime(order.invoiced_at ?? order.created)}
                  </p>
                  {url ? (
                    <Button
                      asChild
                      size="sm"
                      variant="outline"
                      className="shrink-0 rounded-lg border-gold text-gold-hover hover:bg-gold/10"
                    >
                      <a href={url} target="_blank" rel="noreferrer" download>
                        <FileDown className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
                        Ver PDF
                      </a>
                    </Button>
                  ) : (
                    <span className="shrink-0 text-xs text-lead-muted">Sem PDF anexado</span>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </section>
  )
}
