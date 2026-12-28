import { useEffect, useState } from 'react'
import { FALLBACK_AUDIENCES, listAudiences, type Audience } from '@/services/audiencesService'

/**
 * Carrega os públicos-alvo ativos da coleção `audiences` para os filtros do
 * site (Home, Catálogo, Conteúdos Gratuitos). Se o banco não responder,
 * devolve o fallback estático (Advogados / Imigrantes / Família & Mães)
 * para que os filtros nunca fiquem vazios.
 */
export function useAudiences() {
  const [audiences, setAudiences] = useState<Audience[]>(FALLBACK_AUDIENCES)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    listAudiences(true)
      .then((list) => {
        if (active && list.length > 0) setAudiences(list)
      })
      .catch(() => {
        // mantém o fallback estático
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  return { audiences, loading }
}
