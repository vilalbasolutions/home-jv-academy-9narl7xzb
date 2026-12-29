import { usePlatformSettings } from '@/hooks/use-platform-settings'
import { jvSettingsFileUrl } from '@/services/jvSettingsService'

/** URL (ou null) do ficheiro de configuração a partir do hook compartilhado. */
export function useSettingsFileUrl(
  field: 'logoFile' | 'heroPortraitFile' | 'fallbackCourseCover',
): string | null {
  const settings = usePlatformSettings()
  const filename = settings[field]
  return jvSettingsFileUrl(settings.id, filename)
}
