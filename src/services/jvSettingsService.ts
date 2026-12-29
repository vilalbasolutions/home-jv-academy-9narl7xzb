import pb from '@/lib/pocketbase/client'

/**
 * Configurações editáveis da plataforma JV - Academy (coleção singleton
 * `jv_settings`). Etapa A: base de dados + tela administrativa. O site ainda
 * NÃO consome estes valores (isso é a Etapa B) — aqui apenas o painel admin
 * lê e grava o registro único.
 */

/** Campos de ficheiro da coleção. */
export type JvSettingsFileField = 'logoFile' | 'heroPortraitFile' | 'fallbackCourseCover'

/** Registro de configurações da plataforma. */
export interface JvSettings {
  id: string
  // Dados da Marca
  platformName: string
  coordinatorName: string
  footerSlogan: string
  fiscalInfo: string
  privacyPolicyText: string
  termsOfUseText: string
  // Contactos & Redes
  whatsappNumber: string
  whatsappDefaultMessage: string
  supportEmail: string
  financeNotificationEmail: string
  youtubeUrl: string
  instagramUrl: string
  linkedinUrl: string
  // Home & Mídia
  logoFile: string
  heroPortraitFile: string
  fallbackCourseCover: string
  heroBadgeText: string
  heroTitle: string
  heroSubtitle: string
  welcomeVideoUrl: string
  welcomeTitle: string
  welcomeText: string
  updated?: string
}

/** Valores padrão usados quando o registro singleton ainda não existe. */
export const JV_SETTINGS_DEFAULTS: Omit<JvSettings, 'id'> = {
  platformName: 'JV - Academy',
  coordinatorName: 'Dra. Jacqueline Jabour Vilalba',
  footerSlogan: '',
  fiscalInfo: '',
  privacyPolicyText: '',
  termsOfUseText: '',
  whatsappNumber: '',
  whatsappDefaultMessage: '',
  supportEmail: '',
  financeNotificationEmail: '',
  youtubeUrl: '',
  instagramUrl: '',
  linkedinUrl: '',
  logoFile: '',
  heroPortraitFile: '',
  fallbackCourseCover: '',
  heroBadgeText: '',
  heroTitle: '',
  heroSubtitle: '',
  welcomeVideoUrl: '',
  welcomeTitle: '',
  welcomeText: '',
}

const SETTINGS_FIELDS = Object.keys(JV_SETTINGS_DEFAULTS).join(',')

/** Converte um record do SDK no formato tipado (valores ausentes → padrão). */
function mapRecord(record: Record<string, unknown> & { id?: string }): JvSettings {
  const out = { ...JV_SETTINGS_DEFAULTS } as JvSettings
  for (const key of Object.keys(JV_SETTINGS_DEFAULTS)) {
    const value = record[key]
    if (typeof value === 'string' && value.length > 0) out[key as keyof JvSettings] = value
  }
  out.id = typeof record.id === 'string' ? record.id : ''
  const updated = record['updated']
  if (typeof updated === 'string') out.updated = updated
  return out
}

/**
 * Lê o registro singleton de configurações. Como a leitura é pública
 * (list/view rules ""), devolve os padrões quando não existe registro
 * ou quando a leitura falha — a tela nunca fica sem valores.
 */
export async function getPlatformSettings(): Promise<JvSettings> {
  try {
    const res = await pb.collection('jv_settings').getList(1, 1, {
      fields: `id,updated,${SETTINGS_FIELDS}`,
      sort: '-updated',
    })
    if (res.items.length > 0) return mapRecord(res.items[0] as unknown as Record<string, unknown>)
  } catch {
    // segue para os padrões
  }
  return { ...JV_SETTINGS_DEFAULTS, id: '' }
}

/** Payload de texto enviável ao PocketBase (apenas campos de texto/URL). */
export type JvSettingsTextPayload = Omit<
  JvSettings,
  'id' | 'updated' | 'logoFile' | 'heroPortraitFile' | 'fallbackCourseCover'
>

/** Campos de ficheiro: File novo (upload) ou null (não tocar no existente). */
export type JvSettingsFiles = Partial<Record<JvSettingsFileField, File | null>>

/**
 * Grava o registro singleton. O updateRule só aceita super_admin — o
 * PocketBase responde 403/400 para os restantes cargos e o erro sobe para a
 * tela mostrar o estado de erro. Uploads usam o multipart normal do SDK.
 */
export async function savePlatformSettings(
  currentId: string,
  text: JvSettingsTextPayload,
  files: JvSettingsFiles = {},
): Promise<JvSettings> {
  const data: Record<string, unknown> = { ...text }

  let recordId = currentId
  if (!recordId) {
    // Registro ainda não existe: tenta criar (só super_admin consegue).
    const created = await pb.collection('jv_settings').create(data)
    recordId = created.id
  }

  const hasFiles = Object.values(files).some((f) => f instanceof File)
  const saved = hasFiles
    ? await pb.collection('jv_settings').update(recordId, { ...data, ...files })
    : await pb.collection('jv_settings').update(recordId, data)
  return mapRecord(saved as unknown as Record<string, unknown>)
}

/** URL público de um ficheiro da coleção jv_settings (null quando vazio). */
export function jvSettingsFileUrl(recordId: string, filename: string): string | null {
  if (!filename) return null
  return pb.files.getURL(
    { id: recordId, collectionId: '', collectionName: 'jv_settings' },
    filename,
  )
}
