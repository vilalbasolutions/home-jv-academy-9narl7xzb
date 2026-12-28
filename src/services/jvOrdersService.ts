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

export async function markOrderInvoiced(orderId: string, invoiceNumber: string): Promise<void> {
  await pb.collection('jv_orders').update(orderId, {
    status: 'fatura_emitida',
    invoice_number: invoiceNumber,
    invoiced_at: new Date().toISOString(),
  })
}
