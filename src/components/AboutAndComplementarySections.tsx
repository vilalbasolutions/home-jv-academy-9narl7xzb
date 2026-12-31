import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CheckCircle, PlayCircle } from 'lucide-react'
import draJacquelineFoto from '../assets/centralizeapessoanafoto1798722155728-2208d.png'

/**
 * Secções complementares da Home — Sobre a coordenação, conteúdo aberto e
 * mentoria.
 *
 * Regra aplicada aqui: nada de número ou prova que não exista. Saíram "mais de
 * 15 anos de prática", "certificados reconhecidos" e os três PDFs gratuitos
 * inventados (que nem eram das áreas do escritório). No lugar do conteúdo
 * fictício, a secção aponta para o que está realmente publicado.
 */

export const AboutAndComplementarySections: React.FC = () => {
  return (
    <div className="w-full bg-[#FAF7F2]">
      {/* ── Sobre a coordenação ──────────────────────────────────────── */}
      <section
        id="sobre-dra-jacqueline"
        className="mx-auto max-w-[1240px] border-b border-[#503030]/[0.16] px-5 py-16 sm:px-10 lg:px-14 lg:py-20"
      >
        <div className="relative overflow-hidden bg-[#3B2621] px-6 py-10 text-[#F7F1E7] sm:px-10 sm:py-12 lg:px-14">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(600px 420px at 88% 12%, rgba(220,157,66,.14), transparent 62%)',
            }}
          />

          <div className="relative grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="flex flex-col items-center text-center lg:col-span-4">
              <div className="mb-5 h-36 w-36 overflow-hidden border border-[#DC9D42]/45 bg-[#2C1B17] sm:h-40 sm:w-40 lg:h-44 lg:w-44">
                <img
                  src={draJacquelineFoto}
                  alt="Retrato da Dra. Jacqueline Jabour Vilalba"
                  width={256}
                  height={256}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
              <h3 className="font-serif text-[22px] leading-[1.2] text-[#FBF6EE]">
                Dra. Jacqueline Jabour Vilalba
              </h3>
              <p className="mt-1.5 text-[11px] uppercase tracking-[0.2em] text-[#DC9D42]">
                Coordenação
              </p>
              <p className="mt-3 text-[12px] leading-relaxed text-[#F7F1E7]/60">
                Família · Imigração · Criminal
              </p>
            </div>

            <div className="space-y-4 lg:col-span-8">
              <div className="text-[10px] font-medium uppercase tracking-[0.26em] text-[#DC9D42]">
                Trajetória e propósito
              </div>
              <h4 className="max-w-[620px] font-serif text-[26px] leading-[1.2] text-[#FBF6EE] sm:text-[30px]">
                A prática ensinada por quem a sustenta em tribunal
              </h4>
              <p className="max-w-[620px] text-[13px] font-light leading-[1.85] text-[#F7F1E7]/75 sm:text-[14px]">
                A JV - Academy nasceu de uma constatação simples: o ensino jurídico tradicional
                afasta o profissional do que acontece no balcão da vara e na audiência real.
              </p>
              <p className="max-w-[620px] text-[13px] font-light leading-[1.85] text-[#F7F1E7]/75 sm:text-[14px]">
                Sob coordenação da Dra. Jacqueline Jabour Vilalba, cada formação é construída a
                partir de casos conduzidos — com os modelos usados em juízo e a leitura de quem
                esteve do outro lado do processo.
              </p>

              <div className="grid grid-cols-1 gap-3 border-t border-[#FAF7F2]/[0.13] pt-5 sm:grid-cols-3">
                {[
                  'Minutas e modelos usados em tribunal',
                  'Casos reais comentados',
                  'Dúvidas respondidas na sala',
                ].map((item) => (
                  <div key={item} className="flex items-start gap-2 text-[12px] text-[#F7F1E7]/80">
                    <CheckCircle
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#DC9D42]"
                      aria-hidden="true"
                    />
                    <span className="leading-snug">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Conteúdo aberto (sem inventar o que não existe) ──────────── */}
      <section
        id="conteudos-gratuitos"
        className="mx-auto max-w-[1240px] border-b border-[#503030]/[0.16] px-5 py-16 sm:px-10 lg:px-14"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="text-[10px] font-medium uppercase tracking-[0.26em] text-[#DC9D42]">
              Conteúdo aberto
            </div>
            <h3 className="mt-2.5 font-serif text-[28px] leading-[1.12] text-[#503030] sm:text-[34px]">
              Antes de comprar, veja como trabalhamos
            </h3>
            <p className="mt-2 max-w-[520px] text-[12.5px] leading-[1.75] text-[#7C736B]">
              Vídeos curtos e material de leitura, sem inscrição. É a forma mais honesta de mostrar
              o método: o visitante vê antes de pagar.
            </p>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Link
            to="/videos"
            className="group flex items-start justify-between gap-6 border border-[#503030]/[0.16] bg-white px-6 py-6 transition-colors hover:border-[#DC9D42] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC9D42] focus-visible:ring-inset"
          >
            <div>
              <PlayCircle className="h-5 w-5 text-[#DC9D42]" aria-hidden="true" />
              <h4 className="mt-3 font-serif text-[19px] leading-[1.25] text-[#503030]">
                Vídeos gratuitos
              </h4>
              <p className="mt-1.5 text-[12px] leading-relaxed text-[#7C736B]">
                Temas de Família, Imigração e Criminal explicados pela coordenação, dentro do site.
              </p>
            </div>
            <ArrowRight
              className="mt-1 h-4 w-4 shrink-0 text-[#DC9D42] transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
              aria-hidden="true"
            />
          </Link>

          <Link
            to="/conteudos-gratuitos"
            className="group flex items-start justify-between gap-6 border border-[#503030]/[0.16] bg-white px-6 py-6 transition-colors hover:border-[#DC9D42] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC9D42] focus-visible:ring-inset"
          >
            <div>
              <CheckCircle className="h-5 w-5 text-[#DC9D42]" aria-hidden="true" />
              <h4 className="mt-3 font-serif text-[19px] leading-[1.25] text-[#503030]">
                Artigos e guias
              </h4>
              <p className="mt-1.5 text-[12px] leading-relaxed text-[#7C736B]">
                Leitura de apoio sobre os temas que aparecem nas formações.
              </p>
            </div>
            <ArrowRight
              className="mt-1 h-4 w-4 shrink-0 text-[#DC9D42] transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
              aria-hidden="true"
            />
          </Link>
        </div>
      </section>

      {/* ── Mentoria ─────────────────────────────────────────────────── */}
      <section id="mentoria" className="mx-auto max-w-[1240px] px-5 py-16 sm:px-10 lg:px-14">
        <div className="flex flex-col items-start justify-between gap-7 border border-[#DC9D42]/35 bg-[#F2ECE3] px-6 py-9 sm:px-10 md:flex-row md:items-center">
          <div className="max-w-[560px]">
            <div className="text-[10px] font-medium uppercase tracking-[0.26em] text-[#DC9D42]">
              Acompanhamento individual
            </div>
            <h3 className="mt-2.5 font-serif text-[24px] leading-[1.2] text-[#503030] sm:text-[28px]">
              Mentoria com a Dra. Jacqueline Jabour Vilalba
            </h3>
            <p className="mt-2 text-[12.5px] leading-[1.75] text-[#7C736B]">
              Sessões para advogados em transição de carreira, para estruturar o escritório ou para
              conduzir casos complexos de Família e Imigração.
            </p>
          </div>
          <a
            href="https://wa.me/?text=Ol%C3%A1%2C+gostaria+de+informa%C3%A7%C3%B5es+sobre+a+Mentoria+da+Dra.+Jacqueline+Jabour+Vilalba"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-2 rounded-[2px] border border-[#3B2621] bg-[#3B2621] px-6 py-3.5 text-[10.5px] font-medium uppercase tracking-[0.16em] text-[#FBF8F4] transition-colors hover:bg-[#503030]"
          >
            Consultar vagas
            <span className="sr-only">(abre em nova aba)</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </section>
    </div>
  )
}
