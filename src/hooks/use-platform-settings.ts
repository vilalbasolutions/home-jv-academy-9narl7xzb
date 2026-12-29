import { useEffect, useState } from 'react'
import {
  JV_SETTINGS_DEFAULTS,
  getPlatformSettings,
  type JvSettings,
} from '@/services/jvSettingsService'

let cached: JvSettings | null = null
let pending: Promise<JvSettings> | null = null

function load(): Promise<JvSettings> {
  if (cached) return Promise.resolve(cached)
  if (!pending) {
    pending = getPlatformSettings().then((s) => {
      cached = s
      return s
    })
  }
  return pending
}

/** Fallback síncrono (padrões) enquanto o fetch do singleton corre. */
const FALLBACK: JvSettings = { ...JV_SETTINGS_DEFAULTS, id: '' }

/**
 * Lê o singleton `jv_settings` uma vez por sessão de página (cache em módulo,
 * partilhada entre Header/Hero/Footer/Legais montados juntos). Enquanto
 * carrega — ou se a leitura falhar — devolve os padrões.
 */
export function usePlatformSettings(): JvSettings {
  const [settings, setSettings] = useState<JvSettings>(FALLBACK)

  useEffect(() => {
    let alive = true
    load().then((s) => {
      if (alive) setSettings(s)
    })
    return () => {
      alive = false
    }
  }, [])

  return settings
}
