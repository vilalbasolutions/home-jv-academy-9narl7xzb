import { useCallback, useEffect, useMemo, useState } from 'react'
import { useAudiences } from '@/hooks/use-audiences'

const STORAGE_KEY = 'jv-academy-selected-profile'

/**
 * Estado partilhado do filtro de perfil entre a Home e o catálogo:
 * - Guarda o SLUG do público (`audiences.slug`), não mais o tipo estático;
 * - Persistido em localStorage (a Home guarda a escolha do utilizador);
 * - Sincronizado entre abas/visualizações pelo evento `storage`;
 * - Quando o público salvo deixa de existir no banco, o filtro volta a "todos".
 */
export const useSelectedProfile = () => {
  const { audiences } = useAudiences()

  const [selectedProfile, setSelectedProfileState] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null
    const stored = window.localStorage.getItem(STORAGE_KEY)
    return stored ? stored : null
  })

  // Se o slug persistido já não existir entre os públicos ativos, limpa o filtro
  useEffect(() => {
    if (!selectedProfile) return
    if (audiences.some((a) => a.slug === selectedProfile)) return
    setSelectedProfileState(null)
    window.localStorage.removeItem(STORAGE_KEY)
  }, [audiences, selectedProfile])

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY) return
      const value = event.newValue
      setSelectedProfileState(value || null)
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const setSelectedProfile = useCallback((profile: string | null) => {
    setSelectedProfileState(profile)
    if (profile) {
      window.localStorage.setItem(STORAGE_KEY, profile)
    } else {
      window.localStorage.removeItem(STORAGE_KEY)
    }
  }, [])

  /** Nome do público ativo para exibir em UI ("Filtro ativo: X"). */
  const selectedProfileLabel = useMemo(
    () => audiences.find((a) => a.slug === selectedProfile)?.nome ?? selectedProfile,
    [audiences, selectedProfile],
  )

  return { selectedProfile, setSelectedProfile, selectedProfileLabel }
}
