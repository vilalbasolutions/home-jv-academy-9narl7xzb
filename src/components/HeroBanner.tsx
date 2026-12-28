import React from 'react'
import { Star, ArrowRight, MessageSquare, Check, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { smoothScrollTo } from '@/components/SmoothScroll'
import type { CourseProfile } from '@/data/courses'

interface HeroBannerProps {
  selectedProfile: CourseProfile | null
  onSelectProfile: (profile: CourseProfile) => void
  onOpenConsultantModal: () => void
}

export const HeroBanner: React.FC<HeroBannerProps> = ({
  selectedProfile,
  onSelectProfile,
  onOpenConsultantModal,
}) => {
  const profileOptions: { id: CourseProfile; label: string }[] = [
    { id: 'advogado', label: 'Sou Advogado(a)' },
    { id: 'imigrante', label: 'Sou Imigrante' },
    { id: 'familia-maes', label: 'Família & Mães' },
  ]

  return (
    <section
      id="topo"
      className="relative w-full bg-[#452C26] text-white overflow-hidden min-h-[92vh] flex flex-col justify-center py-12 lg:py-16"
    >
      {/* TEXTURA GEOMÉTRICA DOURADA SUTIL NAS LATERAIS */}
      {/* Margem Lateral Esquerda: Linhas verticais/diagonais douradas a 0.12 - 0.15 de opacidade */}
      <div
        className="absolute inset-y-0 left-0 w-32 sm:w-48 lg:w-64 pointer-events-none opacity-[0.14] select-none"
        aria-hidden="true"
        style={{
          backgroundImage: `
            repeating-linear-gradient(90deg, #D4933B 0px, #D4933B 1px, transparent 1px, transparent 28px),
            repeating-linear-gradient(135deg, #D4933B 0px, #D4933B 1px, transparent 1px, transparent 56px)
          `,
          maskImage: 'linear-gradient(to right, rgba(0,0,0,1) 30%, rgba(0,0,0,0) 100%)',
          WebkitMaskImage: 'linear-gradient(to right, rgba(0,0,0,1) 30%, rgba(0,0,0,0) 100%)',
        }}
      />

      {/* Margem Lateral Direita: Linhas verticais/diagonais douradas a 0.12 - 0.15 de opacidade */}
      <div
        className="absolute inset-y-0 right-0 w-32 sm:w-48 lg:w-64 pointer-events-none opacity-[0.14] select-none"
        aria-hidden="true"
        style={{
          backgroundImage: `
            repeating-linear-gradient(90deg, #D4933B 0px, #D4933B 1px, transparent 1px, transparent 28px),
            repeating-linear-gradient(45deg, #D4933B 0px, #D4933B 1px, transparent 1px, transparent 56px)
          `,
          maskImage: 'linear-gradient(to left, rgba(0,0,0,1) 30%, rgba(0,0,0,0) 100%)',
          WebkitMaskImage: 'linear-gradient(to left, rgba(0,0,0,1) 30%, rgba(0,0,0,0) 100%)',
        }}
      />

      {/* Brilho radial suave ambiente */}
      <div
        className="absolute top-1/4 left-1/3 w-[500px] h-[500px] rounded-full pointer-events-none opacity-20 blur-3xl"
        style={{ background: 'radial-gradient(circle, #D4933B 0%, transparent 70%)' }}
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex-1 flex flex-col justify-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* COLUNA ESQUERDA (7 colunas no desktop) */}
          <div className="lg:col-span-7 flex flex-col items-start text-left space-y-6 lg:space-y-7">
            {/* a) Selo pílula dourado no topo */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#D4933B] text-[#1E120F] text-xs sm:text-[13px] font-bold tracking-wider shadow-sm uppercase">
              <Sparkles className="w-3.5 h-3.5 text-[#1E120F]" />
              <span>★ DO DIREITO TEÓRICO À PRÁTICA DE EXCELÊNCIA</span>
            </div>

            {/* b) Título principal grande em branco, serifada clássica */}
            <h1 className="font-serif font-bold text-3xl sm:text-4xl md:text-5xl lg:text-[3.5rem] leading-[1.12] text-white tracking-tight text-balance">
              Domine a Prática Jurídica com Autoridade
            </h1>

            {/* c) Subtítulo em bege claro */}
            <p className="text-[#EFE3D3] text-lg sm:text-xl md:text-[1.3rem] leading-relaxed max-w-2xl font-sans font-normal">
              Formações práticas, guias objetivos e mentoria especializada com a Dra. Jacqueline
              Jabour Vilalba.
            </p>

            {/* d) Linha de credibilidade em dourado: coordenação + 5 estrelas */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <span className="text-[#D4933B] font-semibold text-sm sm:text-base tracking-wide">
                Coordenação: Dra. Jacqueline Jabour Vilalba
              </span>
              <div className="flex items-center gap-1" aria-label="Avaliação 5 de 5 estrelas">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className="w-4 h-4 fill-[#D4933B] text-[#D4933B]"
                    aria-hidden="true"
                  />
                ))}
              </div>
            </div>

            {/* e) Dois botões lado a lado */}
            <div className="flex flex-wrap items-center gap-4 pt-1 w-full sm:w-auto">
              <Button
                asChild
                className="bg-[#D4933B] text-[#1E120F] hover:bg-[#BE7F2F] hover:text-[#100907] font-bold text-sm sm:text-base h-12 px-7 rounded-xl shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98] focus-visible:ring-[#D4933B]"
              >
                <a
                  href="#cursos"
                  onClick={(e) => smoothScrollTo(e, 'cursos')}
                  className="inline-flex items-center gap-2"
                >
                  <span>CONHECER CURSOS</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
              </Button>

              <Button
                type="button"
                variant="outline"
                onClick={onOpenConsultantModal}
                className="border-white/25 text-white bg-white/5 hover:bg-white/10 hover:text-white hover:border-white/40 font-medium text-sm sm:text-base h-12 px-6 rounded-xl transition-all"
              >
                <MessageSquare className="w-4 h-4 mr-2 text-[#D4933B]" />
                Falar com Consultor
              </Button>
            </div>

            {/* f) LOGO ABAIXO DOS BOTÕES — Triagem de Público */}
            <div className="w-full pt-4 border-t border-[#D4933B]/20">
              <div className="text-xs font-bold tracking-[0.18em] text-[#D4933B] uppercase mb-3 font-sans">
                ESCOLHA O SEU PERFIL:
              </div>

              <div
                role="group"
                aria-label="Filtrar cursos por perfil"
                className="flex flex-wrap gap-2.5 sm:gap-3"
              >
                {profileOptions.map((opt) => {
                  const isActive = selectedProfile === opt.id
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onSelectProfile(opt.id)}
                      aria-pressed={isActive}
                      className={`px-4 sm:px-5 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-semibold tracking-wide border transition-all duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4933B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#452C26] ${
                        isActive
                          ? 'bg-[#D4933B] text-[#1E120F] border-[#D4933B] shadow-md scale-[1.02]'
                          : 'bg-transparent text-white border-[#D4933B]/80 hover:border-[#D4933B] hover:bg-[#D4933B]/10'
                      }`}
                    >
                      {opt.label}
                    </button>
                  )
                })}

                {selectedProfile && (
                  <button
                    type="button"
                    onClick={() => onSelectProfile(selectedProfile)}
                    className="text-xs text-[#EFE3D3]/80 hover:text-white underline underline-offset-4 self-center px-2 py-1 transition-colors"
                  >
                    Mostrar todos
                  </button>
                )}
              </div>
            </div>

            {/* g) Linha de benefícios no rodapé do banner */}
            <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm text-[#EFE3D3]/90 font-medium">
              <span className="inline-flex items-center gap-1.5">
                <Check className="w-4 h-4 text-[#D4933B]" strokeWidth={2.5} />
                Certificação Válida
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="w-4 h-4 text-[#D4933B]" strokeWidth={2.5} />
                Acesso Imediato
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="w-4 h-4 text-[#D4933B]" strokeWidth={2.5} />
                Modelos Editáveis
              </span>
            </div>
          </div>

          {/* COLUNA DIREITA (5 colunas no desktop) — FOTOGRAFIA PERFEITAMENTE INTEGRADA */}
          <div className="lg:col-span-5 relative flex items-center justify-center lg:justify-end mt-4 lg:mt-0">
            <div className="relative w-full max-w-[420px] lg:max-w-[460px] aspect-[4/5] flex items-center justify-center">
              {/* Brilho dourado atrás da advogada */}
              <div
                className="absolute inset-0 rounded-full opacity-25 blur-2xl pointer-events-none transform -translate-y-4"
                style={{
                  background: 'radial-gradient(circle, #D4933B 0%, rgba(69,44,38,0) 70%)',
                }}
                aria-hidden="true"
              />

              {/* Imagem da Dra. Jacqueline Jabour Vilalba integrada SEM bordas, caixas ou molduras */}
              <div
                className="relative w-full h-full overflow-hidden"
                style={{
                  // Máscara radial e gradientes verticais para fundir as bordas no castanho-café #452C26
                  maskImage:
                    'radial-gradient(ellipse 85% 85% at 50% 45%, black 45%, transparent 95%), linear-gradient(to bottom, black 70%, transparent 100%)',
                  WebkitMaskImage:
                    'radial-gradient(ellipse 85% 85% at 50% 45%, black 45%, transparent 95%), linear-gradient(to bottom, black 70%, transparent 100%)',
                }}
              >
                <img
                  src="https://img.usecurling.com/p/800/1000?q=lawyer%20woman%20portrait&color=orange"
                  srcSet="https://img.usecurling.com/p/480/600?q=lawyer%20woman%20portrait&color=orange 480w, https://img.usecurling.com/p/800/1000?q=lawyer%20woman%20portrait&color=orange 800w"
                  sizes="(max-width: 1024px) 380px, 460px"
                  alt="Fotografia profissional da Dra. Jacqueline Jabour Vilalba, coordenadora e advogada especialista"
                  width={800}
                  height={1000}
                  fetchPriority="high"
                  decoding="async"
                  className="w-full h-full object-cover object-top mix-blend-normal filter contrast-[1.04] brightness-[0.98]"
                />
              </div>

              {/* Degradê inferior e lateral para garantir transição suave e imperceptível com o fundo #452C26 */}
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'linear-gradient(to bottom, transparent 65%, #452C26 100%), linear-gradient(to right, #452C26 0%, transparent 15%, transparent 85%, #452C26 100%)',
                }}
                aria-hidden="true"
              />

              {/* Legenda flutuante discreta para autoridade */}
              <div className="absolute bottom-3 left-4 right-4 bg-[#36221E]/80 backdrop-blur-sm border border-[#D4933B]/30 rounded-xl px-4 py-2.5 shadow-lg flex items-center justify-between text-left">
                <div>
                  <div className="font-serif font-bold text-sm text-white">
                    Dra. Jacqueline Jabour Vilalba
                  </div>
                  <div className="text-[11px] text-[#D4933B] font-medium">
                    Advogada &amp; Coordenadora Acadêmica
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[11px] font-semibold text-[#EFE3D3] bg-[#D4933B]/20 border border-[#D4933B]/40 px-2 py-0.5 rounded-md">
                    OAB Ativa
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
