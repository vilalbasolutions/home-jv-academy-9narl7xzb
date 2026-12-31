import React from 'react'
import { ArrowRight } from 'lucide-react'
import { smoothScrollTo } from '@/components/SmoothScroll'
import type { ProfileFilter } from '@/lib/profile-match'
import { usePlatformSettings } from '@/hooks/use-platform-settings'
import { useAudiences } from '@/hooks/use-audiences'
import { jvSettingsFileUrl } from '@/services/jvSettingsService'
import { cn } from '@/lib/utils'

/**
 * Capa da Home — executa o desenho aprovado:
 *  - brasão grande + "Academy" na mesma linha de base (o "JV" já está no brasão);
 *  - filete dourado que CONTÉM tudo, sem nada a atravessá-lo;
 *  - retrato da Dra. dentro do filete, com a legenda da coordenação por baixo;
 *  - as três áreas (Família · Imigração · Criminal) no lugar das medalhas.
 *
 * Nada aqui é inventado: avaliação por estrelas e "certificação" saíram porque
 * não existem. O que fica são factos verificáveis do produto.
 */

const AREAS = [
  {
    nome: 'Família',
    detalhe: 'Responsabilidades parentais, alimentos e filiação',
  },
  {
    nome: 'Imigração',
    detalhe: 'Vistos, residência e registos de estrangeiros',
  },
  {
    nome: 'Criminal',
    detalhe: 'Instrução, julgamento e recursos',
  },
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

  // Brasão e retrato vêm de Configurações; se faltarem, a capa mostra o lugar
  // reservado (nunca uma imagem inventada nem uma foto de banco de imagens).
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
      {/* Luz quente vinda de trás do retrato — muito discreta */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(760px 560px at 74% 30%, rgba(220,157,66,.17), transparent 64%),' +
            'radial-gradient(620px 500px at 6% 86%, rgba(220,157,66,.09), transparent 60%)',
        }}
      />

      {/* Filete dourado: contém tudo. Nada passa por cima dele. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-4 z-20 border border-[#DC9D42]/35 sm:inset-6"
      />

      <div className="relative z-10 mx-auto grid w-full grid-cols-1 items-stretch gap-0 px-5 pt-14 pb-10 sm:px-10 lg:h-[826px] lg:grid-cols-[minmax(0,600px)_1fr] lg:pb-14 lg:pl-14 lg:pr-[38px]">
        {/* ── COLUNA ESQUERDA ────────────────────────────────────────── */}
        <div className="flex flex-col justify-center py-6 lg:py-11">
          {/* Brasão + Academy: o "JV" já está no brasão, não se repete */}
          <div className="flex items-center gap-4 sm:gap-6 lg:gap-7">
            <span className="flex shrink-0 items-center justify-center">
              {logoUrl ? (
                <img
                  src={logoUrl}
                  alt="Brasão da JV - Academy"
                  className="h-[92px] w-auto drop-shadow-[0_8px_20px_rgba(0,0,0,0.45)] sm:h-[132px] lg:h-[196px]"
                  decoding="async"
                  fetchPriority="high"
                />
              ) : null}
            </span>
            <span className="flex flex-col gap-1.5">
              <span className="font-serif text-[42px] leading-[0.9] tracking-[0.005em] text-[#FBF8F3] sm:text-[64px] lg:text-[88px]">
                Academy
              </span>
              <span className="text-[8px] font-medium uppercase tracking-[0.42em] text-[#DC9D42] sm:text-[9px] lg:tracking-[0.46em]">
                Formação jurídica
              </span>
            </span>
          </div>

          <div
            aria-hidden="true"
            className="mt-7 mb-6 h-px w-full bg-gradient-to-r from-[#DC9D42]/90 to-transparent"
          />

          <p
            id="capa-promessa"
            className="max-w-[520px] font-serif text-[19px] italic leading-[1.36] text-[#F2E9DC] sm:text-[22px] lg:text-[26px]"
          >
            {promise}
          </p>

          <p className="mt-4 max-w-[460px] text-[13px] font-light leading-[1.78] text-[#F7F1E7]/70 sm:text-[14px]">
            {lede}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-6">
            <a
              href="#cursos"
              onClick={(e) => smoothScrollTo(e, 'cursos')}
              className="inline-flex items-center gap-2.5 rounded-[2px] bg-[#DC9D42] px-7 py-3.5 text-[10.5px] font-medium uppercase tracking-[0.16em] text-[#3B2621] transition-colors hover:bg-[#e8ab55] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC9D42] focus-visible:ring-offset-2 focus-visible:ring-offset-[#2C1B17]"
            >
              Ver formações
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={onOpenConsultantModal}
              className="border-b border-[#FAF7F2]/30 pb-0.5 text-[10.5px] uppercase tracking-[0.14em] text-[#F7F1E7]/85 transition-colors hover:border-[#DC9D42] hover:text-[#F7F1E7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC9D42]"
            >
              Falar com a coordenação
            </button>
          </div>

          {/* Três áreas — factos verificáveis, não medalhas */}
          <div className="mt-9 flex max-w-[520px] items-start gap-4 border-t border-[#FAF7F2]/[0.13] pt-5 sm:gap-6">
            {AREAS.map((a) => (
              <div key={a.nome} className="flex-1">
                <div className="font-serif text-[15px] leading-[1.1] text-[#DC9D42] sm:text-[16px]">
                  {a.nome}
                </div>
                <div className="mt-1.5 text-[9px] leading-[1.55] text-[#F7F1E7]/50 sm:text-[9.5px]">
                  {a.detalhe}
                </div>
              </div>
            ))}
          </div>

          {/* Seletor de perfil — discreto, no fim */}
          {audiences.length > 0 ? (
            <div className="mt-7">
              <div className="mb-2.5 text-[9px] font-semibold uppercase tracking-[0.22em] text-[#DC9D42]/80">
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
                        'inline-flex h-8 items-center rounded-full border px-3.5 text-[11px] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC9D42] focus-visible:ring-offset-2 focus-visible:ring-offset-[#2C1B17] motion-reduce:transition-none',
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

        {/* ── RETRATO — grande, encostado ao filete dourado (≈1 cm) ───── */}
        <div className="relative flex flex-col items-center justify-end overflow-hidden">
          <div className="relative flex w-full flex-1 items-end justify-end overflow-hidden">
            {portraitUrl ? (
              <>
                <img
                  src={portraitUrl}
                  alt={`Retrato de ${coordinator}, coordenação da JV - Academy`}
                  className="relative z-[1] h-auto max-h-[520px] w-auto object-contain object-bottom drop-shadow-[0_22px_38px_rgba(0,0,0,0.45)] sm:max-h-[620px] lg:h-full lg:max-h-none lg:w-auto lg:translate-x-[18px]"
                  decoding="async"
                  fetchPriority="high"
                />
                {/* Base desvanecida para o retrato assentar no fundo */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-[54px] bg-gradient-to-t from-[#2C1B17] to-transparent"
                />
              </>
            ) : (
              <div className="mb-4 flex w-full max-w-[300px] flex-col items-center justify-center gap-2 rounded-t-2xl border border-dashed border-[#DC9D42]/40 bg-[#DC9D42]/5 px-6 py-14 text-center">
                <p className="text-xs leading-relaxed text-[#F7F1E7]/70">Retrato da coordenação</p>
                <p className="text-[10px] leading-relaxed text-[#F7F1E7]/45">
                  Carregue a fotografia em Configurações → Identidade da marca
                </p>
              </div>
            )}
          </div>

          <div className="relative z-[3] w-full border-t border-[#DC9D42]/20 pt-3.5 pb-0.5">
            <div className="text-[8.5px] uppercase tracking-[0.26em] text-[#F7F1E7]/50">
              Coordenação
            </div>
            <div className="mt-1 font-serif text-[13px] tracking-[0.02em] text-[#FBF6EE]/90 sm:text-[14px]">
              {coordinator}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
