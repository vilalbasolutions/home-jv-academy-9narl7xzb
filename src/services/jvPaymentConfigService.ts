import pb from '@/lib/pocketbase/client'

/**
 * Configuração de Pagamentos (Parte 2B) — coleção PRIVADA singleton
 * `jv_payment_config`, EXCLUSIVA da Revolut Merchant API (sem Stripe).
 *
 * Segurança:
 *  - As regras da coleção só permitem super_admin (leitura e escrita);
 *    visitantes e os cargos financeiro/docente recebem 403.
 *  - A secret key e o webhook secret são guardados em campos `hidden` e
 *    NUNCA voltam ao cliente por este serviço: depois de guardados, o painel
 *    mostra apenas a máscara "••••••••" devolvida pelo servidor.
 */

/** Mascara aplicada aos campos sensíveis (nunca há valor real no cliente). */
export const PAYMENT_SECRET_MASK = '••••••••'

export type PaymentActiveMode = 'sandbox' | 'revolut'
export type PaymentEnvironmentMode = 'test' | 'live'

/** Estado da configuração vindo do servidor (secrets já mascarados). */
export interface JvPaymentConfig {
  id: string
  activeMode: PaymentActiveMode
  environmentMode: PaymentEnvironmentMode
  revolutPublicKey: string
  /** Máscara quando já existe segredo guardado; string vazia = nunca guardado. */
  revolutSecretKey: string
  revolutWebhookSecret: string
  revolutPayEnabled: boolean
  cardPaymentEnabled: boolean
  updated?: string
}

/** Padrões do registro singleton (espelham a seed da migração 0022). */
export const JV_PAYMENT_DEFAULTS: Omit<JvPaymentConfig, 'id'> = {
  activeMode: 'sandbox',
  environmentMode: 'test',
  revolutPublicKey: '',
  revolutSecretKey: '',
  revolutWebhookSecret: '',
  revolutPayEnabled: false,
  cardPaymentEnabled: false,
}

/**
 * Estado público dos métodos para o CHECKOUT (nunca expõe chaves):
 * devolve { sandbox, revolutPay, cardPayment } lendo a coleção via rota
 * server-side (sem autenticação de admin). A rota devolve apenas flags.
 */
export interface PaymentMethodsPublic {
  sandbox: boolean
  revolutPay: boolean
  cardPayment: boolean
}

/** Lê a configuração completa (só super_admin consegue — regra da coleção). */
export async function getPaymentConfig(): Promise<JvPaymentConfig> {
  try {
    const rows = await pb.collection('jv_payment_config').getList(1, 1, {
      sort: '-updated',
    })
    if (rows.items.length > 0) {
      const r = rows.items[0] as unknown as Record<string, unknown>
      return {
        id: typeof r.id === 'string' ? r.id : '',
        activeMode: (r.activeMode as PaymentActiveMode) ?? 'sandbox',
        environmentMode: (r.environmentMode as PaymentEnvironmentMode) ?? 'test',
        revolutPublicKey: typeof r.revolutPublicKey === 'string' ? r.revolutPublicKey : '',
        revolutSecretKey: typeof r.revolutSecretKey === 'string' ? r.revolutSecretKey : '',
        revolutWebhookSecret:
          typeof r.revolutWebhookSecret === 'string' ? r.revolutWebhookSecret : '',
        revolutPayEnabled: r.revolutPayEnabled === true,
        cardPaymentEnabled: r.cardPaymentEnabled === true,
        updated: typeof r.updated === 'string' ? r.updated : undefined,
      }
    }
  } catch {
    // 403 (cargo sem permissão) ou falha de rede → padrões na tela.
  }
  return { ...JV_PAYMENT_DEFAULTS, id: '' }
}

/** Payload de gravação: secrets vazios = "não alterar o guardado". */
export interface SavePaymentConfigPayload {
  activeMode: PaymentActiveMode
  environmentMode: PaymentEnvironmentMode
  revolutPublicKey: string
  /** "" = manter o segredo já guardado; texto novo = substituir. */
  revolutSecretKey?: string
  revolutWebhookSecret?: string
  revolutPayEnabled: boolean
  cardPaymentEnabled: boolean
}

/**
 * Grava a configuração (updateRule só aceita super_admin). Campos de segredo
 * vazios NÃO são enviados — assim o valor guardado permanece intacto e o
 * cliente nunca precisa reenviar (nem ver) o segredo real.
 */
export async function savePaymentConfig(
  currentId: string,
  payload: SavePaymentConfigPayload,
): Promise<JvPaymentConfig> {
  const data: Record<string, unknown> = {
    activeMode: payload.activeMode,
    environmentMode: payload.environmentMode,
    revolutPublicKey: payload.revolutPublicKey,
    revolutPayEnabled: payload.revolutPayEnabled,
    cardPaymentEnabled: payload.cardPaymentEnabled,
  }
  if (payload.revolutSecretKey) data.revolutSecretKey = payload.revolutSecretKey
  if (payload.revolutWebhookSecret) data.revolutWebhookSecret = payload.revolutWebhookSecret

  let recordId = currentId
  if (!recordId) {
    const created = await pb.collection('jv_payment_config').create(data)
    recordId = created.id
  }
  const saved = await pb.collection('jv_payment_config').update(recordId, data)
  const r = saved as unknown as Record<string, unknown>
  return {
    id: typeof r.id === 'string' ? r.id : recordId,
    activeMode: (r.activeMode as PaymentActiveMode) ?? payload.activeMode,
    environmentMode: (r.environmentMode as PaymentEnvironmentMode) ?? payload.environmentMode,
    revolutPublicKey: typeof r.revolutPublicKey === 'string' ? r.revolutPublicKey : '',
    // O servidor devolve "" para campos hidden que o cliente não enviou —
    // o painel continua a exibir a máscara quando o segredo já existe.
    revolutSecretKey: typeof r.revolutSecretKey === 'string' ? r.revolutSecretKey : '',
    revolutWebhookSecret: typeof r.revolutWebhookSecret === 'string' ? r.revolutWebhookSecret : '',
    revolutPayEnabled: r.revolutPayEnabled === true,
    cardPaymentEnabled: r.cardPaymentEnabled === true,
    updated: typeof r.updated === 'string' ? r.updated : undefined,
  }
}

/**
 * Lê os métodos ativos para o checkout. Usa a rota pública server-side
 * /backend/v1/payments/methods (que devolve apenas flags, nunca chaves).
 * Em caso de falha, devolve sandbox = true (simulação interna atual).
 */
export async function getPublicPaymentMethods(): Promise<PaymentMethodsPublic> {
  try {
    const res = await pb.send('/backend/v1/payments/methods', { method: 'GET' })
    const body = res as Record<string, unknown>
    return {
      sandbox: body.sandbox !== false,
      revolutPay: body.revolutPay === true,
      cardPayment: body.cardPayment === true,
    }
  } catch {
    return { sandbox: true, revolutPay: false, cardPayment: false }
  }
}
