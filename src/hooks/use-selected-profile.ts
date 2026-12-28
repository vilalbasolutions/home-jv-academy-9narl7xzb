import { useCallback, useEffect, useState } from 'react'
import type { CourseProfile } from '@/data/courses'

const STORAGE_KEY = 'jv-academy-selected-profile'

/**
 * Estado partilhado do filtro de perfil entre a Home e o catálogo:
 * - Persistido em localStorage (a Home guarda a escolha do utilizador);
 * - Sincronizado entre abas/visualizações pelo evento `storage`;
 * - Nos dois sentidos: mudar na Home reflete no catálogo e vice-versa.
 */
export const useSelectedProfile = () => {
  const [selectedProfile, setSelectedProfile] = useState<CourseProfile | null>(() => {
    if (typeof window === 'undefined') return null
    const stored = window.localStorage.getItem(STORAGE_KEY)
    return stored === 'advogado' || stored === 'imigrante' || stored === 'familia-maes'
      ? stored
      : null
  })

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY) return
      const value = event.newValue
      setSelectedProfile(
        value === 'advogado' || value === 'imigrante' || value === 'familia-maes' ? value : null,
      )
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const setProfile = useCallback((profile: CourseProfile | null) => {
    setSelectedProfile(profile)
    if (profile) {
      window.localStorage.setItem(STORAGE_KEY, profile)
    } else {
      window.localStorage.removeItem(STORAGE_KEY)
    }
  }, [])

  return { selectedProfile, setSelectedProfile: setProfile }
}
