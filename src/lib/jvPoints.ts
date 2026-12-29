/**
 * Regras oficiais do Sistema de Pontos JV (fonte única de verdade).
 *
 * 1 pt = 0,05 €  ⇔  100 Pontos JV = 5 € de desconto.
 * Acúmulo: 1 € gasto = 1 pt · +20 cadastro · +30 conclusão de curso ·
 * +20 avaliação · +100 indicação (creditada só na 1ª compra do indicado).
 * Resgate: no máximo 25% do valor do curso (nunca custo zero).
 *
 * Parte 2A: os valores guardados em jv_settings sobrepõem os padrões —
 * as funções puras aceitam um objeto de regras (o hook `usePointsRules`
 * fornece o das configurações; `JV_POINTS_RULES_DEFAULTS` é o fallback).
 */

/** Valor de 1 Ponto JV em euros (padrão, quando jv_settings está vazio). */
export const POINT_VALUE_EUR = 0.05
/** Quantos pontos equivalem a 1 € (padrão). */
export const POINTS_PER_EUR = 100 / 5 // 20
/** Trava de segurança do resgate (padrão: 25%). */
export const MAX_REDEEM_SHARE = 0.25

/** Bónus de cadastro inicial (padrão). */
export const BONUS_SIGNUP = 20
/** Bónus por concluir 100% de um curso (padrão). */
export const BONUS_COURSE_COMPLETE = 30
/** Bónus por avaliar um curso (padrão). */
export const BONUS_REVIEW = 20
/** Bónus por indicação (padrão — só na 1ª compra do indicado). */
export const BONUS_REFERRAL = 100

/** Cupão "Boas-Vindas Indicação": desconto fixo do indicado na 1ª compra. */
export const REFERRAL_COUPON_EUR = 5
/** Valor mínimo cobrável pelo gateway quando o cupão é aplicado. */
export const REFERRAL_MIN_EUR = 1
/** Nome exibido do cupão de indicação no checkout. */
export const REFERRAL_COUPON_LABEL = 'Boas-Vindas Indicação'

import { JV_POINTS_RULES_DEFAULTS, type JvSettings } from '@/services/jvSettingsService'

/** Os 9 campos numéricos das regras de pontos em jv_settings. */
export type PointsRulesFields =
  | 'pointsPer100PtsEur'
  | 'pointsPerEurSpent'
  | 'bonusSignupPoints'
  | 'bonusCourseCompletePoints'
  | 'bonusReviewPoints'
  | 'bonusReferralPoints'
  | 'referralWelcomeDiscountEur'
  | 'maxRedeemSharePercent'
  | 'pointsValidityDays'

/** Regras efetivas de pontos — sempre com os 9 números preenchidos. */
export type PointsRules = Pick<JvSettings, PointsRulesFields>

/**
 * As regras a usar numa tela: as guardadas em jv_settings quando existirem,
 * com o objeto de padrões como fallback para campos vazios/ausentes.
 */
export function rulesFromSettings(settings: Partial<JvSettings> | null | undefined): PointsRules {
  const s = settings ?? {}
  return {
    pointsPer100PtsEur: s.pointsPer100PtsEur ?? JV_POINTS_RULES_DEFAULTS.pointsPer100PtsEur,
    pointsPerEurSpent: s.pointsPerEurSpent ?? JV_POINTS_RULES_DEFAULTS.pointsPerEurSpent,
    bonusSignupPoints: s.bonusSignupPoints ?? JV_POINTS_RULES_DEFAULTS.bonusSignupPoints,
    bonusCourseCompletePoints:
      s.bonusCourseCompletePoints ?? JV_POINTS_RULES_DEFAULTS.bonusCourseCompletePoints,
    bonusReviewPoints: s.bonusReviewPoints ?? JV_POINTS_RULES_DEFAULTS.bonusReviewPoints,
    bonusReferralPoints: s.bonusReferralPoints ?? JV_POINTS_RULES_DEFAULTS.bonusReferralPoints,
    referralWelcomeDiscountEur:
      s.referralWelcomeDiscountEur ?? JV_POINTS_RULES_DEFAULTS.referralWelcomeDiscountEur,
    maxRedeemSharePercent:
      s.maxRedeemSharePercent ?? JV_POINTS_RULES_DEFAULTS.maxRedeemSharePercent,
    pointsValidityDays: s.pointsValidityDays ?? JV_POINTS_RULES_DEFAULTS.pointsValidityDays,
  }
}

/** Valor de 1 ponto em euros para um conjunto de regras. */
export function pointValueEurOf(rules: PointsRules): number {
  const per100 = rules.pointsPer100PtsEur
  return per100 > 0 ? per100 / 100 : POINT_VALUE_EUR
}

export function pointsToEur(points: number, rules?: PointsRules): number {
  const value = rules ? pointValueEurOf(rules) : POINT_VALUE_EUR
  return Math.round(points * value * 100) / 100
}

export function eurToPoints(eur: number, rules?: PointsRules): number {
  const value = rules ? pointValueEurOf(rules) : POINT_VALUE_EUR
  if (value <= 0) return 0
  return Math.round(eur / value)
}

export function formatEur(value: number): string {
  return `${value.toLocaleString('pt-PT', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`
}

export function formatPoints(points: number): string {
  return `${points.toLocaleString('pt-PT')} ${points === 1 ? 'Ponto JV' : 'Pontos JV'}`
}

/**
 * Desconto máximo resgatável (em euros) para um total de carrinho:
 * nunca mais que a % configurada (padrão 25%) — garante custo nunca zero.
 */
export function maxRedeemEur(cartTotalEur: number, rules?: PointsRules): number {
  const share = rules ? rules.maxRedeemSharePercent / 100 : MAX_REDEEM_SHARE
  return Math.floor(cartTotalEur * share * 100) / 100
}

/**
 * Desconto efetivo (em euros) para um saldo de pontos e um total:
 * o menor entre o valor do saldo, o teto de % e o próprio total.
 */
export function redeemableEur(points: number, cartTotalEur: number, rules?: PointsRules): number {
  return Math.min(maxRedeemEur(cartTotalEur, rules), pointsToEur(points, rules), cartTotalEur)
}
