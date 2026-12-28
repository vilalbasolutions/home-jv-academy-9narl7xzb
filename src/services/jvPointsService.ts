import pb from '@/lib/pocketbase/client'
import { BONUS_COURSE_COMPLETE, BONUS_REVIEW, BONUS_REFERRAL, BONUS_SIGNUP } from '@/lib/jvPoints'

export interface JvAccount {
  id: string
  user: string
  balance: number
  total_earned: number
  total_redeemed: number
  referred_by?: string
  referral_credited?: boolean
  created: string
  updated: string
}

export interface JvLedgerEntry {
  id: string
  user: string
  points: number
  reason: string
  description: string
  created: string
}

export const REASON_LABELS: Record<string, string> = {
  signup: 'Bónus de cadastro',
  purchase: 'Compra de curso (1 € = 1 pt)',
  course_complete: 'Curso concluído 100%',
  review: 'Avaliação de curso',
  referral: 'Indicação confirmada',
  redeem: 'Resgate no checkout',
  adjust: 'Ajuste administrativo',
}

export async function getJvAccount(userId: string): Promise<JvAccount | null> {
  return pb
    .collection('jv_accounts')
    .getFirstListItem(`user = "${userId}"`)
    .catch(() => null) as Promise<JvAccount | null>
}

/** Garante a conta de pontos do utilizador (o hook credita os +20 de cadastro). */
export async function ensureJvAccount(userId: string): Promise<JvAccount> {
  const existing = await getJvAccount(userId)
  if (existing) return existing
  return (await pb.collection('jv_accounts').create({
    user: userId,
    balance: 0,
    total_earned: 0,
    total_redeemed: 0,
    referral_credited: false,
  })) as unknown as JvAccount
}

export async function listLedger(userId: string, limit = 30): Promise<JvLedgerEntry[]> {
  const res = await pb.collection('jv_points_ledger').getList(1, limit, {
    filter: `user = "${userId}"`,
    sort: '-created',
  })
  return res.items as unknown as JvLedgerEntry[]
}

/** Registra o resgate de pontos no saldo e no histórico. */
export async function redeemPoints(points: number, description: string): Promise<JvAccount> {
  return pb.send('/backend/v1/jv/redeem', {
    method: 'POST',
    body: { points, description },
  }) as unknown as Promise<JvAccount>
}

/** Crédito pós-pagamento: 1 € pago = 1 pt + bónus de indicação na 1ª compra. */
export async function creditPurchase(paidEur: number, courseSlug: string): Promise<void> {
  await pb.send('/backend/v1/jv/credit', {
    method: 'POST',
    body: { kind: 'purchase', paidEur, courseSlug },
  })
}

/** +30 por concluir 100% de um curso (idempotente no servidor por curso). */
export async function creditCourseComplete(courseSlug: string): Promise<void> {
  await pb.send('/backend/v1/jv/credit', {
    method: 'POST',
    body: { kind: 'course_complete', courseSlug },
  })
}

/** +20 por avaliar um curso (idempotente no servidor por curso). */
export async function creditReview(courseSlug: string): Promise<void> {
  await pb.send('/backend/v1/jv/credit', {
    method: 'POST',
    body: { kind: 'review', courseSlug },
  })
}

export const JV_BONUS = {
  signup: BONUS_SIGNUP,
  courseComplete: BONUS_COURSE_COMPLETE,
  review: BONUS_REVIEW,
  referral: BONUS_REFERRAL,
}
