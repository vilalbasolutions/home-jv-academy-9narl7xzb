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

/** Cria o pedido "Pendente de Faturação Manual" visível no /admin. */
export async function createOrder(input: {
  user?: string
  courseSlug: string
  courseTitle: string
  amountEur: number
  pointsUsed: number
  pointsEarned: number
  customerName?: string
  customerNif?: string
  customerAddress?: string
  paymentMethod?: string
  /** Desconto do cupão de indicação aplicado (0 = sem cupão). */
  discountEur?: number
  /** Código de indicação usado nesta compra (se houver). */
  referralCode?: string
}): Promise<JvOrder> {
  return (await pb.collection('jv_orders').create({
    user: input.user,
    course_slug: input.courseSlug,
    course_title: input.courseTitle,
    amount_eur: input.amountEur,
    points_used: input.pointsUsed,
    points_earned: input.pointsEarned,
    status: 'pendente_faturacao',
    customer_name: input.customerName ?? '',
    customer_nif: input.customerNif ?? '',
    customer_address: input.customerAddress ?? '',
    payment_method: input.paymentMethod ?? 'Cartão de crédito (simulado)',
    discount_eur: input.discountEur ?? 0,
    referral_code: input.referralCode ?? '',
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

/** URL público do PDF da fatura (ou null se o pedido não tiver PDF). */
export function invoicePdfUrl(order: Pick<JvOrder, 'id' | 'invoice_pdf'>): string | null {
  if (!order.invoice_pdf) return null
  return pb.files.getURL(
    { id: order.id, collectionId: '', collectionName: 'jv_orders' },
    order.invoice_pdf,
  )
}

/**
 * Marca o pedido como "Fatura Emitida", guardando o número e — opcionalmente —
 * o PDF da fatura enviado pela secretaria.
 */
export async function markOrderInvoiced(
  orderId: string,
  invoiceNumber: string,
  invoicePdf?: File | null,
): Promise<void> {
  const data: Record<string, unknown> = {
    status: 'fatura_emitida',
    invoice_number: invoiceNumber,
    invoiced_at: new Date().toISOString(),
  }
  await pb
    .collection('jv_orders')
    .update(orderId, data, invoicePdf ? { invoice_pdf: invoicePdf } : undefined)
}
