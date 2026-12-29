import pb from '@/lib/pocketbase/client'

/**
 * Cliente frontend do Programa de Indicações (Member Get Member).
 * Rotas servidas pelo hook `pocketbase/hooks/jv_referral.pb.js`:
 *  - GET  /backend/v1/jv/referral-code — código exclusivo do aluno (idempotente)
 *  - POST /backend/v1/jv/referral-bind — vínculo indicador→indicado (antifraude)
 *  - GET  /backend/v1/jv/referrals     — estado dos convites feitos pelo aluno
 */

export interface ReferralCodeResult {
  code: string
  link: string
  created: boolean
}

export interface ReferralBindResult {
  ok: boolean
  bound: boolean
  reason?: 'already_bound' | 'unknown_code' | 'self_referral'
}

export interface ReferralInvite {
  /** E-mail do convidado, mascarado (RGPD) — ex.: "ma***@gmail.com". */
  email: string
  status: 'aguardando' | 'creditado'
  creditedAt: string
  points: number
  createdAt: string
}

export interface ReferralState {
  code: string
  link: string
  invites: ReferralInvite[]
  totalPoints: number
  creditedCount: number
  awaitingCount: number
}

const AUTH_REQUIRED = 'Faça login para usar as indicações.'

/** Código exclusivo do aluno logado (criado na 1ª chamada). */
export async function getReferralCode(): Promise<ReferralCodeResult> {
  if (!pb.authStore.isValid) throw new Error(AUTH_REQUIRED)
  return pb.send<ReferralCodeResult>('/backend/v1/jv/referral-code', { method: 'GET' })
}

/** Vínculo do aluno logado ao indicador dono do código capturado (?ref=). */
export async function bindReferral(code: string): Promise<ReferralBindResult> {
  if (!pb.authStore.isValid) throw new Error(AUTH_REQUIRED)
  return pb.send<ReferralBindResult>('/backend/v1/jv/referral-bind', {
    method: 'POST',
    body: JSON.stringify({ code: code.trim().toUpperCase() }),
  })
}

/** Estado das indicações feitas pelo aluno logado. */
export async function getReferralState(): Promise<ReferralState> {
  if (!pb.authStore.isValid) throw new Error(AUTH_REQUIRED)
  return pb.send<ReferralState>('/backend/v1/jv/referrals', { method: 'GET' })
}

/** Formata uma data ISO em pt-PT curto (ex.: "29/12/2026"). */
export function formatReferralDate(iso: string): string {
  if (!iso) return '—'
  try {
    return new Date(iso).toLocaleDateString('pt-PT', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    })
  } catch {
    return '—'
  }
}
