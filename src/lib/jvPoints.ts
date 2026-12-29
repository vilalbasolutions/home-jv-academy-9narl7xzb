/**
 * Regras oficiais do Sistema de Pontos JV (fonte única de verdade).
 *
 * 1 pt = 0,05 €  ⇔  100 Pontos JV = 5 € de desconto.
 * Acúmulo: 1 € gasto = 1 pt · +20 cadastro · +30 conclusão de curso ·
 * +20 avaliação · +100 indicação (creditada só na 1ª compra do indicado).
 * Resgate: no máximo 25% do valor do curso (nunca custo zero).
 */

/** Valor de 1 Ponto JV em euros. */
export const POINT_VALUE_EUR = 0.05
/** Quantos pontos equivalem a 1 €. */
export const POINTS_PER_EUR = 100 / 5 // 20
/** Trava de segurança do resgate. */
export const MAX_REDEEM_SHARE = 0.25

/** Bónus de cadastro inicial. */
export const BONUS_SIGNUP = 20
/** Bónus por concluir 100% de um curso. */
export const BONUS_COURSE_COMPLETE = 30
/** Bónus por avaliar um curso. */
export const BONUS_REVIEW = 20
/** Bónus por indicação (creditado apenas na 1ª compra do indicado). */
export const BONUS_REFERRAL = 100

/** Cupão "Boas-Vindas Indicação": desconto fixo do indicado na 1ª compra. */
export const REFERRAL_COUPON_EUR = 5
/** Valor mínimo cobrável pelo gateway quando o cupão é aplicado. */
export const REFERRAL_MIN_EUR = 1
/** Nome exibido do cupão de indicação no checkout. */
export const REFERRAL_COUPON_LABEL = 'Boas-Vindas Indicação'

export function pointsToEur(points: number): number {
  return Math.round(points * POINT_VALUE_EUR * 100) / 100
}

export function eurToPoints(eur: number): number {
  return Math.round(eur * POINTS_PER_EUR)
}

export function formatEur(value: number): string {
  return `${value.toLocaleString('pt-PT', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`
}

export function formatPoints(points: number): string {
  return `${points.toLocaleString('pt-PT')} ${points === 1 ? 'Ponto JV' : 'Pontos JV'}`
}

/**
 * Desconto máximo resgatável (em euros) para um total de carrinho:
 * nunca mais de 25% do valor — garante que o custo nunca fica a zero.
 */
export function maxRedeemEur(cartTotalEur: number): number {
  return Math.floor(cartTotalEur * MAX_REDEEM_SHARE * 100) / 100
}

/**
 * Desconto efetivo (em euros) para um saldo de pontos e um total:
 * o menor entre o valor do saldo, o teto de 25% e o próprio total.
 */
export function redeemableEur(points: number, cartTotalEur: number): number {
  return Math.min(maxRedeemEur(cartTotalEur), pointsToEur(points), cartTotalEur)
}
