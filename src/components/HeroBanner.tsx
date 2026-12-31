import React from 'react'
import { ArrowRight } from 'lucide-react'
import { smoothScrollTo } from '@/components/SmoothScroll'
import type { ProfileFilter } from '@/lib/profile-match'
import { usePlatformSettings } from '@/hooks/use-platform-settings'
import { useAudiences } from '@/hooks/use-audiences'
import { jvSettingsFileUrl } from '@/services/jvSettingsService'
import { cn } from '@/lib/utils'

/**
 * Capa da Home — o desenho aprovado.
 *
 * Regras que esta versão garante:
 *  - o fundo escuro vai até ao fim do ecrã: nada de faixa clara nem marca de
 *    fim de degradê a meio da página;
 *  - brasão e retrato ficam próximos do filete dourado (o recuo é pequeno);
 *  - a legenda da coordenação tem folga até ao filete de baixo, para o nome
 *    não encostar à borda;
 *  - o conjunto vive dentro de um limite e fica centrado, para não fugir para
 *    o canto num monitor largo.
 */

const AREAS = [
  { nome: 'Família', detalhe: 'Responsabilidades parentais, alimentos e filiação' },
  { nome: 'Imigração', detalhe: 'Vistos, residência e registos de estrangeiros' },
  { nome: 'Criminal', detalhe: 'Instrução, julgamento e recursos' },
] as const

interface HeroBannerProps {
  selectedProfile: ProfileFilter | null
  onSelectProfile: (profile: ProfileFilter) => void
  onOpenConsultantModal: () => void
}

export const HeroBanner: React.FC<HeroBannerProps> = ({
  selectedProfile,
  onSelectProfile,
  onOpenConsultantModal,
}) => {
  const settings = usePlatformSettings()
  const { audiences } = useAudiences()

  const portraitUrl = jvSettingsFileUrl(settings.id, settings.heroPortraitFile)
  const logoUrl = jvSettingsFileUrl(settings.id, settings.logoFile)

  const promise =
    settings.heroTitle.trim() ||
    'Família, Imigração e Criminal — a prática ensinada por quem a sustenta em tribunal.'
  const lede =
    settings.heroSubtitle.trim() ||
    'Formações gravadas, minutas comentadas e mentoria conduzidas pela Dra. Jacqueline Jabour Vilalba.'
  const coordinator = settings.coordinatorName.trim() || 'Dra. Jacqueline Jabour Vilalba'

  return (
    <section
      id="topo"
      aria-labelledby="capa-promessa"
      className="relative w-full overflow-hidden bg-[#2C1B17] text-[#F7F1E7]"
    >
      {/* Limite + centro. A altura acompanha o ecrã para o fundo ir até ao fim. */}
      <div className="relative mx-auto w-full max-w-[1240px]">
        {/* Fundo sólido: nenhum gradiente, para não deixar marca no fim. */}

        {/* Filete dourado: contém tudo. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2 z-20 border border-[#DC9D42]/35 sm:inset-3"
        />

        <div className="relative z-10 grid w-full grid-cols-1 items-stretch gap-0 px-4 pt-7 pb-8 sm:px-7 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-6 lg:pt-8 lg:pb-6 lg:pl-8 lg:pr-6">
          {/* ── COLUNA ESQUERDA ──────────────────────────────────────── */}
          <div className="flex min-w-0 flex-col justify-center py-4 lg:py-0 lg:justify-start">
            {/* Brasão + Academy */}
            <div className="flex items-center gap-4 sm:gap-5">
              <span className="flex shrink-0 items-center justify-center">
                {logoUrl ? (
                  <img
                    src={logoUrl}
                    alt="Brasão da JV - Academy"
                    className="h-[86px] w-auto drop-shadow-[0_8px_20px_rgba(0,0,0,0.45)] sm:h-[124px] lg:h-[176px]"
                    decoding="async"
                    fetchPriority="high"
                  />
                ) : null}
              </span>
              <span className="flex flex-col gap-1.5">
                <span className="font-serif text-[40px] leading-[0.9] tracking-[0.005em] text-[#FBF8F3] sm:text-[58px] lg:text-[82px]">
                  Academy
                </span>
                <span className="text-[8px] font-medium uppercase tracking-[0.4em] text-[#DC9D42] sm:text-[9px] lg:tracking-[0.44em]">
                  Formação jurídica
                </span>
              </span>
            </div>

            <div
              aria-hidden="true"
              className="mt-6 mb-5 h-px w-full bg-gradient-to-r from-[#DC9D42]/90 to-transparent"
            />

            <p
              id="capa-promessa"
              className="max-w-[560px] font-serif text-[18px] italic leading-[1.34] text-[#F2E9DC] sm:text-[21px] lg:text-[25px]"
            >
              {promise}
            </p>

            <p className="mt-3.5 max-w-[520px] text-[12.5px] font-light leading-[1.75] text-[#F7F1E7]/70 sm:text-[13.5px]">
              {lede}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-5">
              <a
                href="#cursos"
                onClick={(e) => smoothScrollTo(e, 'cursos')}
                className="inline-flex items-center gap-2.5 rounded-[2px] bg-[#DC9D42] px-6 py-3 text-[10px] font-medium uppercase tracking-[0.16em] text-[#3B2621] transition-colors hover:bg-[#e8ab55] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC9D42] focus-visible:ring-offset-2 focus-visible:ring-offset-[#2C1B17]"
              >
                Ver formações
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={onOpenConsultantModal}
                className="border-b border-[#FAF7F2]/30 pb-0.5 text-[10px] uppercase tracking-[0.14em] text-[#F7F1E7]/85 transition-colors hover:border-[#DC9D42] hover:text-[#F7F1E7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC9D42]"
              >
                Falar com a coordenação
              </button>
            </div>

            {/* Três áreas */}
            <div className="mt-8 flex max-w-[560px] items-start gap-4 border-t border-[#FAF7F2]/[0.13] pt-4 sm:gap-6">
              {AREAS.map((a) => (
                <div key={a.nome} className="flex-1">
                  <div className="font-serif text-[14px] leading-[1.1] text-[#DC9D42] sm:text-[15px]">
                    {a.nome}
                  </div>
                  <div className="mt-1.5 text-[8.5px] leading-[1.5] text-[#F7F1E7]/50 sm:text-[9px]">
                    {a.detalhe}
                  </div>
                </div>
              ))}
            </div>

            {/* Perfil */}
            {audiences.length > 0 ? (
              <div className="mt-6">
                <div className="mb-2 text-[8.5px] font-semibold uppercase tracking-[0.22em] text-[#DC9D42]/80">
                  Escolha o seu perfil
                </div>
                <div
                  role="group"
                  aria-label="Filtrar formações por perfil"
                  className="flex flex-wrap gap-2"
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
                          'inline-flex h-7 items-center rounded-full border px-3 text-[10.5px] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC9D42] focus-visible:ring-offset-2 focus-visible:ring-offset-[#2C1B17] motion-reduce:transition-none',
                          isActive
                            ? 'border-[#DC9D42] bg-[#DC9D42] font-semibold text-[#3B2621]'
                            : 'border-[#F5EFE6]/25 bg-transparent font-medium text-[#F5EFE6]/85 hover:border-[#DC9D42]/70',
                        )}
                      >
                        {audience.nome}
                      </button>
                    )
                  })}
                </div>
              </div>
            ) : null}
          </div>

          {/* ── RETRATO — encostado ao filete, com a legenda afastada da borda ── */}
          <div className="relative flex flex-col items-end justify-end overflow-visible pb-0">
            <div className="relative flex w-full flex-1 items-end justify-end overflow-hidden">
              {portraitUrl ? (
                <div className="relative z-[1] max-w-full">
                  <img
                    src={portraitUrl}
                    alt={`Retrato de ${coordinator}, coordenação da JV - Academy`}
                    className="block h-auto max-h-[420px] w-auto max-w-full object-contain object-bottom drop-shadow-[0_22px_38px_rgba(0,0,0,0.45)] sm:max-h-[520px] lg:max-h-[600px] lg:h-auto lg:w-auto"
                    decoding="async"
                    fetchPriority="high"
                  />
                  {/* Fade discreto na base da foto, na cor de fundo do hero (#2C1B17), para não haver corte reto. */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#2C1B17] to-transparent sm:h-20 lg:h-24"
                  />
                  {/* Linha fina dourada (mesma cor da borda) a fechar o fim da foto, com a largura da imagem. */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-px bg-[#D4933B]/75"
                  />
                </div>
              ) : (
                <div className="mb-4 flex w-full max-w-[280px] flex-col items-center justify-center gap-2 rounded-t-2xl border border-dashed border-[#DC9D42]/40 bg-[#DC9D42]/5 px-6 py-12 text-center">
                  <p className="text-xs leading-relaxed text-[#F7F1E7]/70">
                    Retrato da coordenação
                  </p>
                  <p className="text-[10px] leading-relaxed text-[#F7F1E7]/45">
                    Carregue a fotografia em Configurações → Identidade da marca
                  </p>
                </div>
              )}
            </div>

            <div className="relative z-[3] mt-2 w-full self-stretch text-right">
              <div className="text-[8px] uppercase tracking-[0.24em] leading-[1.2] text-[#F7F1E7]/50">
                Coordenação
              </div>
              <div className="mt-1 font-serif text-[13px] leading-[1.3] tracking-[0.02em] text-[#FBF6EE]/95 sm:text-[14px]">
                {coordinator}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
