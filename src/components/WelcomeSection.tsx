import React, { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Play, Clock, Sparkles, Video } from 'lucide-react'
import { useInView } from '@/hooks/useInView'

/**
 * Secção de Boas-Vindas da Home — fundo Marfim #FAF8F5, layout editorial em 2 colunas.
 * Player placeholder (trocar por <video> ou embed real quando o vídeo existir:
 * basta substituir o conteúdo interno de VIDEO_PLACEHOLDER por um player real
 * e remover o modal de "em breve").
 */

const VIDEO_THUMBNAIL_URL =
  'https://img.usecurling.com/p/1280/720?q=lawyer%20woman%20portrait&color=orange'
const VIDEO_THUMBNAIL_URL_2X =
  'https://img.usecurling.com/p/1280/720?q=lawyer%20woman%20portrait&color=orange'
const VIDEO_DURATION = '01:45'

export const WelcomeSection: React.FC = () => {
  const [videoModalOpen, setVideoModalOpen] = useState(false)
  const { ref, inView } = useInView<HTMLDivElement>()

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
        {/* Card compacto: ~1/3 da largura (player) + coluna de texto maior (~2/3) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12 xl:gap-14 items-center">
          {/* ══ COLUNA ESQUERDA — PLAYER DE VÍDEO COMPACTO (1/3) ══ */}
          <div className="order-1 w-full max-w-[340px] mx-auto lg:mx-0 lg:max-w-none">
            <div className="relative w-full aspect-video rounded-2xl overflow-hidden border border-[#D4933B] shadow-[0_8px_28px_rgba(69,44,38,0.12)] bg-[#452C26]">
              {/* Miniatura da Dra. Jacqueline (mesma foto do HeroBanner, moldura 16:9) */}
              <img
                src={VIDEO_THUMBNAIL_URL}
                srcSet={`${VIDEO_THUMBNAIL_URL_2X} 1280w`}
                sizes="(max-width: 1024px) 100vw, 360px"
                alt="Miniatura do vídeo de boas-vindas com a Dra. Jacqueline Jabour Vilalba"
                width={1280}
                height={720}
                loading="lazy"
                decoding="async"
                className="absolute inset-0 w-full h-full object-cover object-top filter contrast-[1.04] brightness-[0.9]"
              />

              {/* Degradê de legibilidade para o play e a etiqueta */}
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'radial-gradient(ellipse at center, rgba(69,44,38,0.15) 0%, rgba(69,44,38,0.55) 100%)',
                }}
                aria-hidden="true"
              />

              {/* Botão de play dourado centralizado */}
              <button
                type="button"
                onClick={() => setVideoModalOpen(true)}
                aria-label={`Reproduzir mensagem de boas-vindas da Dra. Jacqueline Jabour Vilalba, duração ${VIDEO_DURATION}`}
                className="group absolute inset-0 flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4933B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF8F5] rounded-2xl"
              >
                <span className="relative flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#D4933B] text-[#1E120F] shadow-[0_6px_24px_rgba(212,147,59,0.5)] transition-transform duration-200 ease-out group-hover:scale-105 group-active:scale-95 motion-safe:group-hover:scale-105">
                  {/* Halo suave ao redor do play */}
                  <span
                    className="absolute inset-0 rounded-full bg-[#D4933B]/30 blur-md pointer-events-none"
                    aria-hidden="true"
                  />
                  <Play className="relative w-5 h-5 sm:w-6 sm:h-6 fill-[#1E120F] text-[#1E120F] translate-x-0.5" />
                </span>
              </button>

              {/* Etiqueta de duração no canto inferior direito */}
              <div className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 bg-[#1E120F]/80 backdrop-blur-sm text-white text-[11px] font-semibold px-2 py-1 rounded-md border border-[#D4933B]/40">
                <Clock className="w-3 h-3 text-[#D4933B]" aria-hidden="true" />
                <span>{VIDEO_DURATION}</span>
              </div>

              {/* Legenda curta no canto inferior esquerdo */}
              <div className="absolute bottom-2.5 left-2.5 text-[10px] sm:text-[11px] font-medium text-white/90 bg-[#1E120F]/60 backdrop-blur-sm px-2 py-1 rounded-md border border-white/10">
                Mensagem de Boas-Vindas
              </div>
            </div>
          </div>

          {/* ══ COLUNA DIREITA — TEXTO EDITORIAL (2/3) ══ */}
          <div className="order-2 lg:col-span-2 flex flex-col items-start space-y-5 sm:space-y-6">
            {/* Selo dourado */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#D4933B] text-[#1E120F] text-xs font-bold tracking-[0.14em] uppercase shadow-sm">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Boas-Vindas à Plataforma</span>
            </div>

            {/* Título serifado Castanho-Café */}
            <h2
              id="boas-vindas-titulo"
              className="font-serif font-bold text-3xl sm:text-4xl text-[#452C26] tracking-tight leading-[1.15] text-balance"
            >
              Uma Mensagem de Boas-Vindas da Dra. Jacqueline
            </h2>

            {/* Texto acolhedor direcionado aos 3 perfis */}
            <div className="space-y-3.5 text-[#2D3748] text-base sm:text-lg leading-relaxed max-w-xl">
              <p>
                Antes de qualquer aula, um convite: sinta-se em casa. Esta plataforma nasceu do
                desejo de tornar o Direito acessível, humano e verdadeiramente útil — para quem
                defende causas, para quem recomeça a vida em um novo país e para quem protege o que
                mais ama.
              </p>
              <p>
                <strong className="font-semibold text-[#452C26]">Advogados</strong>, aqui você
                encontra prática refinada e segurança técnica para crescer com autoridade.{' '}
                <strong className="font-semibold text-[#452C26]">Imigrantes e famílias</strong>,
                encontram orientação clara e acolhedora para cada etapa dessa jornada — com a
                serenidade de quem entende o peso de cada decisão.
              </p>
              <p className="text-sm sm:text-base text-[#2D3748]/90 italic">
                Assistir à mensagem abaixo é o primeiro passo para caminhar conosco.
              </p>
            </div>

            {/* Assinatura caligráfica dourada */}
            <div className="pt-1 flex flex-col items-start gap-1">
              <span
                className="text-[#D4933B] text-4xl sm:text-[2.75rem] leading-none select-none"
                style={{ fontFamily: "'Great Vibes', cursive" }}
                aria-hidden="true"
              >
                Dra. Jacqueline Jabour Vilalba
              </span>
              <span className="text-[11px] sm:text-xs font-semibold tracking-[0.16em] uppercase text-[#452C26]/70 font-sans">
                Coordenação Acadêmica · JV - Academy
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ══ MODAL: vídeo indisponível por enquanto ══ */}
      <Dialog open={videoModalOpen} onOpenChange={setVideoModalOpen}>
        <DialogContent className="sm:max-w-md bg-white border border-[#D4933B]/30 rounded-2xl p-6">
          <DialogHeader className="text-left space-y-1.5">
            <div className="w-10 h-10 rounded-xl bg-[#D4933B]/15 text-[#D4933B] flex items-center justify-center mb-1">
              <Video className="w-5 h-5" aria-hidden="true" />
            </div>
            <DialogTitle className="font-serif font-bold text-2xl text-[#452C26]">
              Vídeo em Preparação
            </DialogTitle>
            <DialogDescription className="text-xs sm:text-sm text-[#2D3748]">
              A mensagem de boas-vindas da Dra. Jacqueline estará disponível em breve. Enquanto
              isso, explore as formações e conheça todo o conteúdo que preparamos para você.
            </DialogDescription>
          </DialogHeader>

          <div className="pt-2">
            <Button
              type="button"
              onClick={() => setVideoModalOpen(false)}
              className="w-full bg-[#D4933B] hover:bg-[#BE7F2F] text-[#1E120F] font-bold rounded-xl h-11"
            >
              Entendi
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  )
}
