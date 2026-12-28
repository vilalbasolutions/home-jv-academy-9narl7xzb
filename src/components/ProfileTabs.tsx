import React from 'react'
import { FALLBACK_AUDIENCES, type Audience } from '@/services/audiencesService'
import { useAudiences } from '@/hooks/use-audiences'
import { cn } from '@/lib/utils'

interface ProfileTabsProps {
  /** Públicos ativos já carregados; quando omitido, o hook busca do banco. */
  audiences?: Audience[]
  selectedProfile: string | null
  onSelectProfile: (slug: string) => void
  /** Estilo do hero (fundo castanho) ou claro (catálogo). */
  variant?: 'hero' | 'light'
  className?: string
}

/**
 * Abas de perfil alimentadas pela coleção `audiences` — nomes e ordem reais do
 * banco. Se o banco não responder, usa o fallback estático para que os
 * filtros nunca fiquem vazios.
 */
export const ProfileTabs: React.FC<ProfileTabsProps> = ({
  audiences: audiencesProp,
  selectedProfile,
  onSelectProfile,
  variant = 'light',
  className,
}) => {
  const { audiences: audiencesHook } = useAudiences()
  const audiences = audiencesProp ?? audiencesHook ?? FALLBACK_AUDIENCES

  return (
    <div
      role="group"
      aria-label="Filtrar cursos por perfil"
      className={cn('flex flex-wrap gap-2.5 sm:gap-3', className)}
    >
      {audiences.map((audience) => {
        const isActive = selectedProfile === audience.slug
        return (
          <button
            key={audience.slug}
            type="button"
            onClick={() => onSelectProfile(audience.slug)}
            aria-pressed={isActive}
            className={cn(
              'px-4 sm:px-5 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-semibold tracking-wide border transition-all duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4933B] focus-visible:ring-offset-2 motion-reduce:transition-none',
              variant === 'hero'
                ? 'focus-visible:ring-offset-[#452C26]'
                : 'focus-visible:ring-offset-[#FAF8F5]',
              isActive
                ? 'bg-[#D4933B] text-[#1E120F] border-[#D4933B] shadow-md scale-[1.02] motion-reduce:scale-100'
                : variant === 'hero'
                  ? 'bg-transparent text-white border-[#D4933B]/80 hover:border-[#D4933B] hover:bg-[#D4933B]/10'
                  : 'bg-transparent text-[#452C26] border-[#D4933B]/80 hover:border-[#D4933B] hover:bg-[#D4933B]/10',
            )}
          >
            {audience.nome}
          </button>
        )
      })}
    </div>
  )
}
