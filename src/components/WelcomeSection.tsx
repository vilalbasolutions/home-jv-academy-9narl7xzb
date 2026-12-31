import React from 'react'
import { Sparkles } from 'lucide-react'
import { useInView } from '@/hooks/useInView'
import { usePlatformSettings } from '@/hooks/use-platform-settings'
import { extractYoutubeId, youtubeEmbedUrl } from '@/services/freeContents'
import { jvSettingsFileUrl } from '@/services/jvSettingsService'

/**
 * Secção de Boas-Vindas da Home — fundo Marfim #FAF8F5, layout editorial.
 * RENDERS ONLY WHEN `welcomeVideoUrl` is set on jv_settings (Etapa Final B);
 * otherwise the section is not rendered at all.
 * Player: YouTube/Vimeo embed when the URL matches, <video> otherwise (MP4).
 */

/** ID de vídeo Vimeo de uma URL embed/watch. */
function extractVimeoId(url: string): string | null {
  const m = url.match(/vimeo\.com\/(?:video\/)?(\d+)/)
  return m ? m[1] : null
}

export const WelcomeSection: React.FC = () => {
  const { ref, inView } = useInView<HTMLDivElement>()
  const settings = usePlatformSettings()

  // O vídeo de boas-vindas pode vir como FICHEIRO hospedado no Skip
  // (welcomeVideoFile, preferido) ou como link externo (welcomeVideoUrl).
  const videoFileUrl = jvSettingsFileUrl(settings.id, settings.welcomeVideoFile)
  const posterUrl = jvSettingsFileUrl(settings.id, settings.welcomeVideoPoster)
  const videoUrl = videoFileUrl ?? settings.welcomeVideoUrl.trim()
  if (!videoUrl) return null

  const ytId = videoFileUrl ? null : extractYoutubeId(videoUrl)
  const vimeoId = ytId || videoFileUrl ? null : extractVimeoId(videoUrl)
  const isEmbed = Boolean(ytId || vimeoId)

  const title = settings.welcomeTitle.trim() || 'Uma Mensagem de Boas-Vindas da Coordenação'
  const text = settings.welcomeText.trim()
  const coordinator = settings.coordinatorName.trim() || 'JV - Academy'

  const embedSrc = ytId
    ? youtubeEmbedUrl(ytId)
    : vimeoId
      ? `https://player.vimeo.com/video/${vimeoId}`
      : null

  return (
    <section
      aria-labelledby="boas-vindas-titulo"
      className="relative w-full bg-[#FAF8F5] py-16 sm:py-20 lg:py-24 px-4 sm:px-6 lg:px-8"
    >
      {/* Linha divisória dourada sutil no rodapé da secção */}
      <div
        className="absolute bottom-0 left-1/2 -translate-x-1/2 h-px w-full max-w-7xl px-4 sm:px-6 lg:px-8"
        aria-hidden="true"
        style={{
          background:
            'linear-gradient(to right, transparent, rgba(212,147,59,0.45) 20%, rgba(212,147,59,0.45) 80%, transparent)',
        }}
      />

      <div ref={ref} className={`max-w-7xl mx-auto ${inView ? 'animate-fade-in-up' : 'opacity-0'}`}>
        {/* Vídeo ocupa 2/3 da largura (desktop); texto compacto ocupa 1/3 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12 xl:gap-14 items-center">
          {/* ══ COLUNA ESQUERDA — PLAYER DE VÍDEO (2/3) ══ */}
          <div className="order-1 lg:col-span-2 w-full">
            <div className="relative w-full aspect-video rounded-2xl overflow-hidden border border-[#D4933B] shadow-[0_8px_28px_rgba(69,44,38,0.12)] bg-[#452C26]">
              {embedSrc ? (
                <iframe
                  src={embedSrc}
                  title={`Mensagem de boas-vindas de ${coordinator}`}
                  className="absolute inset-0 h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                  allowFullScreen
                  loading="lazy"
                />
              ) : (
                <video
                  className="absolute inset-0 w-full h-full object-cover bg-[#452C26]"
                  controls
                  preload="metadata"
                  width={1280}
                  height={720}
                  playsInline
                  poster={posterUrl ?? undefined}
                  aria-label={`Mensagem de boas-vindas de ${coordinator}`}
                >
                  <source src={videoUrl} />
                  Seu navegador não suporta a reprodução de vídeo.
                </video>
              )}

              {/* Legenda curta no canto superior esquerdo */}
              <div className="pointer-events-none absolute top-2.5 left-2.5 text-[10px] sm:text-[11px] font-medium text-white/90 bg-[#1E120F]/60 backdrop-blur-sm px-2 py-1 rounded-md border border-white/10">
                Mensagem de Boas-Vindas
              </div>
            </div>
          </div>

          {/* ══ COLUNA DIREITA — TEXTO EDITORIAL COMPACTO (1/3) ══ */}
          <div className="order-2 lg:col-span-1 flex flex-col items-start space-y-4 sm:space-y-5">
            {/* Selo dourado */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#D4933B] text-[#1E120F] text-xs font-bold tracking-[0.14em] uppercase shadow-sm">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Boas-Vindas à Plataforma</span>
            </div>

            {/* Título serifado Castanho-Café */}
            <h2
              id="boas-vindas-titulo"
              className="font-serif font-bold text-2xl sm:text-3xl text-[#452C26] tracking-tight leading-[1.15] text-balance"
            >
              {title}
            </h2>

            {/* Texto acolhedor configurado (multilinha preservado) */}
            {text && (
              <div className="space-y-3 text-[#2D3748] text-sm sm:text-base leading-relaxed whitespace-pre-line">
                {text}
              </div>
            )}

            {/* Assinatura caligráfica dourada */}
            <div className="pt-1 flex flex-col items-start gap-1">
              <span
                className="text-[#D4933B] text-3xl sm:text-4xl leading-none select-none"
                style={{ fontFamily: "'Great Vibes', cursive" }}
                aria-hidden="true"
              >
                {coordinator}
              </span>
              <span className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#452C26]/70 font-sans">
                Coordenação Acadêmica · {settings.platformName}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
