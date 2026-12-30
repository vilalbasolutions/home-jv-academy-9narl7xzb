import { ClientResponseError } from 'pocketbase'

export type FieldErrors = Record<string, string>

/** Mapeamento de erros PocketBase → texto PT-PT amigável. */
const PB_ERROR_PT: Record<string, string> = {
  'Failed to authenticate.': 'Falha na autenticação. Verifique o e-mail e a palavra-passe.',
  'The request requires valid record authorization token.':
    'Sessão expirada. Inicie sessão novamente.',
  'Missing or invalid authentication token.': 'Sessão inválida. Inicie sessão novamente.',
  'You are not allowed to perform this request.': 'Não tem permissão para executar esta ação.',
  'Only superusers can perform this action.':
    'Ação restrita ao cargo super_admin. Inicie sessão com uma conta de administrador.',
  'The request is not allowed.': 'Ação não permitida.',
  'Only the owner can perform this action.': 'Apenas o próprio utilizador pode executar esta ação.',
  'User requires email verification. Check your inbox to verify your account.':
    'Confirme o e-mail antes de entrar (verifique a sua caixa de entrada).',
  'An account with this email already exists.': 'Já existe uma conta com este e-mail.',
  'Invalid or expired token.': 'Ligação inválida ou expirada. Peça um novo e-mail de reposição.',
  'Failed to upload file.': 'Falha no envio do ficheiro. Tente novamente.',
  'Not found.': 'Não encontrado.',
  'File not found.': 'Ficheiro não encontrado.',
}

/** Padrões de validação (mantidos em inglês pelo PocketBase) → PT-PT. */
const PB_FIELD_ERROR_PT: Array<[RegExp, string]> = [
  [/cannot be blank/i, 'Campo obrigatório.'],
  [/must be a valid email/i, 'Introduza um e-mail válido.'],
  [/validation not satisfied/i, 'Valor inválido. Verifique o campo e tente novamente.'],
  [/minimum|must be at least|length/i, 'Valor demasiado curto. Verifique o mínimo exigido.'],
  [/maximum|must be at most/i, 'Valor demasiado longo. Verifique o máximo permitido.'],
  [/value must be unique/i, 'Este valor já está em uso.'],
  [/invalid.*format|pattern/i, 'Formato inválido.'],
  [
    /file.*must be|invalid file|unsupported media type/i,
    'Ficheiro inválido ou tipo não suportado.',
  ],
  [/too large|exceeds|size/i, 'Ficheiro demasiado grande.'],
]

function translateFieldMessage(message: string): string {
  for (const [pattern, texto] of PB_FIELD_ERROR_PT) {
    if (pattern.test(message)) return texto
  }
  return message
}

export function extractFieldErrors(error: unknown): FieldErrors {
  if (!(error instanceof ClientResponseError)) return {}
  const data = error.response?.data
  if (!data || typeof data !== 'object') return {}
  const errors: FieldErrors = {}
  for (const [field, detail] of Object.entries(data)) {
    if (
      detail &&
      typeof detail === 'object' &&
      'message' in detail &&
      typeof (detail as { message: unknown }).message === 'string'
    ) {
      errors[field] = translateFieldMessage((detail as { message: string }).message)
    }
  }
  return errors
}

const MENSAGEM_INESPERADA = 'Ocorreu um erro inesperado. Tente novamente.'

/** Traduz qualquer erro (PocketBase ou genérico) para PT-PT amigável. */
export function getErrorMessage(error: unknown): string {
  if (error instanceof ClientResponseError) {
    const msgs = Object.values(extractFieldErrors(error))
    if (msgs.length > 0) return msgs.join(' ')
    const raw = error.message || ''
    if (PB_ERROR_PT[raw]) return PB_ERROR_PT[raw]
    for (const [pattern, texto] of PB_FIELD_ERROR_PT) {
      if (pattern.test(raw)) return texto
    }
    // Nunca expor texto técnico/cru em inglês ao utilizador.
    return raw ? MENSAGEM_INESPERADA : MENSAGEM_INESPERADA
  }
  if (error instanceof Error && error.message) {
    if (PB_ERROR_PT[error.message]) return PB_ERROR_PT[error.message]
    for (const [pattern, texto] of PB_FIELD_ERROR_PT) {
      if (pattern.test(error.message)) return texto
    }
    // Mensagem de negócio lançada pela própria app (já em PT-PT) passa direto.
    if (/[A-ZÀ-Ý]/.test(error.message)) return error.message
  }
  return MENSAGEM_INESPERADA
}

/** Erros de rede (sem resposta do servidor) com texto PT-PT. */
export function isNetworkError(error: unknown): boolean {
  return error instanceof ClientResponseError && error.status === 0
}
