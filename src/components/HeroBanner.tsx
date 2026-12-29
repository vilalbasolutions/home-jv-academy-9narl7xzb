import React from 'react'
import { Star, ArrowRight, MessageSquare, Check, ExternalLink } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { smoothScrollTo } from '@/components/SmoothScroll'
import type { ProfileFilter } from '@/lib/profile-match'
import { cn } from '@/lib/utils'
import { usePlatformSettings } from '@/hooks/use-platform-settings'
import { useAudiences } from '@/hooks/use-audiences'
import { jvSettingsFileUrl } from '@/services/jvSettingsService'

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
  const heroBadge = settings.heroBadgeText.trim() || '★ DO DIREITO TEÓRICO À PRÁTICA DE EXCELÊNCIA'
  const heroTitle = settings.heroTitle.trim() || 'Domine a Prática Jurídica com Autoridade'
  const heroSubtitle =
    settings.heroSubtitle.trim() ||
    'Formações práticas, guias objetivos e mentoria especializada com a Dra. Jacqueline Jabour Vilalba.'
  const coordinator = settings.coordinatorName.trim() || 'Dra. Jacqueline Jabour Vilalba'
  // WhatsApp real quando há número configurado; senão mantém o modal atual.
  const whatsappHref =
    settings.whatsappNumber.trim() !== ''
      ? `https://wa.me/${settings.whatsappNumber.replace(/\D/g, '')}?text=${encodeURIComponent(
          settings.whatsappDefaultMessage.trim() ||
            'Olá! Gostaria de falar com um consultor da JV - Academy.',
        )}`
      : null

  return (
    <section id="topo" className="relative w-full bg-[#452C26] text-white overflow-hidden">
      {/* Linhas geométricas douradas finas (opacidade 0.08) nas extremidades laterais */}
      <svg
        className="absolute inset-y-0 left-0 h-full w-40 lg:w-64 pointer-events-none select-none opacity-[0.08]"
        viewBox="0 0 256 450"
        preserveAspectRatio="none"
        aria-hidden="true"
        focusable="false"
      >
        <g fill="none" stroke="#D4933B" strokeWidth="1">
          <line x1="0" y1="0" x2="256" y2="450" />
          <line x1="0" y1="90" x2="256" y2="540" />
          <line x1="0" y1="180" x2="256" y2="630" />
          <line x1="0" y1="270" x2="256" y2="720" />
          <line x1="0" y1="360" x2="256" y2="810" />
          <line x1="40" y1="0" x2="40" y2="450" />
          <line x1="120" y1="0" x2="120" y2="450" />
        </g>
      </svg>
      <svg
        className="absolute inset-y-0 right-0 h-full w-40 lg:w-64 pointer-events-none select-none opacity-[0.08]"
        viewBox="0 0 256 450"
        preserveAspectRatio="none"
        aria-hidden="true"
        focusable="false"
      >
        <g fill="none" stroke="#D4933B" strokeWidth="1">
          <line x1="256" y1="0" x2="0" y2="450" />
          <line x1="256" y1="90" x2="0" y2="540" />
          <line x1="256" y1="180" x2="0" y2="630" />
          <line x1="256" y1="270" x2="0" y2="720" />
          <line x1="256" y1="360" x2="0" y2="810" />
          <line x1="216" y1="0" x2="216" y2="450" />
          <line x1="136" y1="0" x2="136" y2="450" />
        </g>
      </svg>

      <div className="relative z-10 max-w-[1200px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 items-end gap-8 pt-8 lg:pt-10">
        {/* COLUNA ESQUERDA */}
        <div className="lg:col-span-7 pb-10">
          {/* Selo */}
          <span className="inline-flex px-3 py-1 rounded-full bg-[#D4933B]/15 border border-[#D4933B]/40 text-[#D4933B] text-[11px] font-semibold uppercase">
            {heroBadge}
          </span>

          {/* Título */}
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-[42px] leading-[1.15] font-bold text-white mt-3">
            {heroTitle}
          </h1>

          {/* Subtítulo */}
          <p className="text-sm sm:text-[15px] text-[#E8DFD5]/85 leading-relaxed mt-3 max-w-[540px]">
            {heroSubtitle}
          </p>

          {/* Coordenação */}
          <div className="flex items-center gap-2 mt-3 text-xs text-[#D4933B] font-medium">
            <span>Coordenação: {coordinator}</span>
            <span aria-hidden="true" className="tracking-tight">
              ★★★★★
            </span>
            <span className="sr-only">Avaliação 5 de 5 estrelas</span>
          </div>

          {/* Botões */}
          <div className="mt-5 flex flex-wrap gap-3">
            <Button
              asChild
              className="bg-[#D4933B] hover:bg-[#c2822e] text-[#2A1915] font-semibold h-10 px-5 rounded-md text-xs uppercase"
            >
              <a
                href="#cursos"
                onClick={(e) => smoothScrollTo(e, 'cursos')}
                className="inline-flex items-center gap-2"
              >
                <span>CONHECER CURSOS</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </Button>

            {whatsappHref ? (
              <Button
                asChild
                variant="outline"
                className="border border-[#F5EFE6]/30 hover:border-[#D4933B] bg-transparent text-[#F5EFE6] hover:bg-transparent hover:text-[#F5EFE6] h-10 px-5 rounded-md text-xs transition-all"
              >
                <a href={whatsappHref} target="_blank" rel="noopener noreferrer">
                  <MessageSquare className="w-4 h-4 mr-2 text-[#D4933B]" aria-hidden="true" />
                  Falar com Consultor
                  <ExternalLink className="w-3 h-3 ml-1 opacity-60" aria-hidden="true" />
                </a>
              </Button>
            ) : (
              <Button
                type="button"
                variant="outline"
                onClick={onOpenConsultantModal}
                className="border border-[#F5EFE6]/30 hover:border-[#D4933B] bg-transparent text-[#F5EFE6] hover:bg-transparent hover:text-[#F5EFE6] h-10 px-5 rounded-md text-xs transition-all"
              >
                <MessageSquare className="w-4 h-4 mr-2 text-[#D4933B]" aria-hidden="true" />
                Falar com Consultor
              </Button>
            )}
          </div>

          {/* Seletor de perfil */}
          <div className="mt-6 pt-4 border-t border-[#D4933B]/15">
            <div className="text-[11px] font-bold tracking-[0.18em] text-[#D4933B] uppercase mb-3">
              ESCOLHA O SEU PERFIL:
            </div>
            <div
              role="group"
              aria-label="Filtrar cursos por perfil"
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
                      'inline-flex items-center h-8 px-3.5 rounded-full text-xs border transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4933B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#452C26] motion-reduce:transition-none',
                      isActive
                        ? 'bg-[#D4933B] text-[#2A1915] border-[#D4933B] font-semibold'
                        : 'bg-transparent text-[#F5EFE6] border-[#F5EFE6]/30 hover:border-[#D4933B] font-medium',
                    )}
                  >
                    {audience.nome}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Linha inferior de benefícios */}
          <div className="mt-5 flex flex-wrap gap-4 text-[11px] text-[#E8DFD5]/75">
            <span className="inline-flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-[#D4933B]" strokeWidth={2.5} aria-hidden="true" />
              Certificação Válida
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-[#D4933B]" strokeWidth={2.5} aria-hidden="true" />
              Acesso Imediato
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-[#D4933B]" strokeWidth={2.5} aria-hidden="true" />
              Modelos Editáveis
            </span>
          </div>
        </div>

        {/* COLUNA DIREITA — retrato PNG transparente integrado à base */}
        <div className="lg:col-span-5 flex justify-center lg:justify-end self-end">
          {portraitUrl ? (
            <img
              src={portraitUrl}
              alt={`Retrato de ${coordinator}, coordenação da JV - Academy`}
              width={360}
              height={420}
              decoding="async"
              fetchPriority="high"
              className="max-h-[420px] w-auto object-contain object-bottom bg-transparent"
              style={{
                maskImage: 'linear-gradient(to top, transparent 0%, black 10%, black 100%)',
                WebkitMaskImage: 'linear-gradient(to top, transparent 0%, black 10%, black 100%)',
              }}
            />
          ) : (
            <div className="w-[300px] h-[360px] rounded-t-2xl border border-dashed border-[#D4933B]/35 bg-[#D4933B]/5 flex flex-col items-center justify-center text-center p-6">
              <p className="text-sm text-[#E8DFD5]/75">
                Retrato da Dra. Jacqueline (carregar PNG sem fundo em Configurações → Identidade &
                Home)
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
