import pb from '@/lib/pocketbase/client'

export type JvOrderStatus = 'pendente_faturacao' | 'fatura_emitida'

export interface JvOrder {
  id: string
  user?: string
  course_slug: string
  course_title: string
  amount_eur: number
  points_used: number
  points_earned: number
  status: JvOrderStatus
  customer_name?: string
  customer_nif?: string
  customer_address?: string
  payment_method?: string
  invoice_number?: string
  invoiced_at?: string
  invoice_pdf?: string
  /** Desconto do cupão "Boas-Vindas Indicação" (−5 €), em euros. */
  discount_eur?: number
  /** Código de indicação usado na compra (auditoria do MGM). */
  referral_code?: string
  created: string
  updated: string
}

/**
 * Cria o pedido "Pendente de Faturação Manual" via ROTA SERVER-SIDE
 * (POST /backend/v1/orders/create): a coleção tem createRule null, o preço
 * efetivo é resolvido no servidor a partir de jv_courses e o pedido fica
 * sempre ligado ao utilizador da sessão.
 */
export async function createOrder(input: {
  user?: string
  courseSlug: string
  courseTitle?: string
  amountEur?: number
  pointsUsed: number
  pointsEarned?: number
  customerName?: string
  customerNif?: string
  customerAddress?: string
  paymentMethod?: string
  /** Desconto do cupão de indicação aplicado (0 = sem cupão). */
  discountEur?: number
  /** Código de indicação usado nesta compra (se houver). */
  referralCode?: string
}): Promise<JvOrder> {
  return (await pb.send('/backend/v1/orders/create', {
    method: 'POST',
    body: {
      courseSlug: input.courseSlug,
      pointsUsed: input.pointsUsed,
      customerName: input.customerName,
      customerNif: input.customerNif,
      customerAddress: input.customerAddress,
      paymentMethod: input.paymentMethod,
      discountEur: input.discountEur ?? 0,
      referralCode: input.referralCode ?? '',
    },
  })) as unknown as JvOrder
}

export async function listOrders(status?: JvOrderStatus): Promise<JvOrder[]> {
  const res = await pb.collection('jv_orders').getList(1, 100, {
    filter: status ? `status = "${status}"` : '',
    sort: '-created',
  })
  return res.items as unknown as JvOrder[]
}

/** Lista os pedidos concluídos de um utilizador (cursos liberados na Área do Aluno). */
export async function listOrdersByUser(userId: string): Promise<JvOrder[]> {
  const res = await pb.collection('jv_orders').getList(1, 100, {
    filter: `user = "${userId}"`,
    sort: '-created',
  })
  return res.items as unknown as JvOrder[]
}

/**
 * URL do PDF da fatura COM file token autenticado (o campo é Protected —
 * sem token a URL pública devolve 404). O PocketBase valida o token do
 * utilizador contra a viewRule do registo: dono do pedido OU
 * super_admin/financeiro. Devolve null quando o pedido não tem PDF.
 */
export function invoicePdfUrl(order: Pick<JvOrder, 'id' | 'invoice_pdf'>): string | null {
  if (!order.invoice_pdf) return null
  const token = pb.authStore.token
  return pb.files.getURL(
    { id: order.id, collectionId: '', collectionName: 'jv_orders' },
    order.invoice_pdf,
    token ? { token } : {},
  )
}

/**
 * Marca o pedido como "Fatura Emitida", guardando o número e — opcionalmente —
 * o PDF da fatura enviado pela secretaria (upload server-side: a coleção tem
 * updateRule null e o ficheiro é gravado por esta rota, não pelo SDK).
 */
export async function markOrderInvoiced(
  orderId: string,
  invoiceNumber: string,
  invoicePdf?: File | null,
): Promise<void> {
  const data: Record<string, unknown> = {
    orderId,
    invoiceNumber,
  }
  let body: BodyInit
  const headers: Record<string, string> = {}
  if (invoicePdf) {
    const form = new FormData()
    form.append('orderId', orderId)
    form.append('invoiceNumber', invoiceNumber)
    form.append('invoicePdf', invoicePdf, invoicePdf.name || 'fatura.pdf')
    body = form
  } else {
    body = JSON.stringify(data)
    headers['Content-Type'] = 'application/json'
  }
  await pb.send('/backend/v1/orders/invoice', { method: 'POST', body, headers })
}
