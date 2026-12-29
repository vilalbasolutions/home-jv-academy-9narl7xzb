// Ponto único do frontend para a URL base do backend Skip Cloud. Centralizado
// para que o painel de Pagamentos (URL de webhook copiável) e o cliente
// PocketBase leiam sempre o mesmo valor, sem palpite espalhado pelo código.
export const BACKEND_URL =
  (import.meta.env.VITE_POCKETBASE_URL as string | undefined)?.replace(/\/+$/, '') ?? ''

export const REVOLUT_WEBHOOK_URL = `${BACKEND_URL}/backend/v1/webhooks/revolut`
