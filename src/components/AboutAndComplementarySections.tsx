import React from 'react'
import { Award, BookOpen, Users, Compass, CheckCircle } from 'lucide-react'

export const AboutAndComplementarySections: React.FC = () => {
  return (
    <div className="w-full bg-[#FAF8F5]">
      {/* SEÇÃO: Sobre a Dra. Jacqueline */}
      <section
        id="sobre-dra-jacqueline"
        className="max-w-7xl mx-auto py-16 sm:py-20 px-4 sm:px-6 lg:px-8 border-b border-[#452C26]/10"
      >
        <div className="bg-[#452C26] text-white rounded-3xl p-8 sm:p-12 lg:p-14 relative overflow-hidden shadow-xl">
          {/* Brilhos decorativos sutis */}
          <div
            className="absolute top-0 right-0 w-80 h-80 rounded-full opacity-10 pointer-events-none"
            style={{ background: 'radial-gradient(circle, #D4933B 0%, transparent 70%)' }}
            aria-hidden="true"
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-4 flex flex-col items-center sm:items-start text-center sm:text-left">
              <div className="w-40 h-40 sm:w-48 sm:h-48 rounded-2xl overflow-hidden border-2 border-[#D4933B]/50 shadow-2xl relative mb-4">
                <img
                  src="https://img.usecurling.com/p/480/480?q=lawyer%20female%20office&color=orange"
                  alt="Dra. Jacqueline Jabour Vilalba"
                  width={480}
                  height={480}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              </div>
              <h3 className="font-serif font-bold text-2xl text-white">
                Dra. Jacqueline Jabour Vilalba
              </h3>
              <p className="text-sm text-[#D4933B] font-medium">
                Coordenação Acadêmica &amp; Advogada
              </p>
              <div className="mt-3 flex items-center gap-2 text-xs text-[#EFE3D3]">
                <Award className="w-4 h-4 text-[#D4933B]" />
                <span>Mais de 15 anos de prática jurídica</span>
              </div>
            </div>

            <div className="lg:col-span-8 space-y-4 text-[#FAF8F5]/90 leading-relaxed font-sans text-sm sm:text-base">
              <div className="text-xs font-bold tracking-widest text-[#D4933B] uppercase">
                TRAJETÓRIA &amp; PROPÓSITO
              </div>
              <h4 className="font-serif font-bold text-2xl sm:text-3xl text-white leading-tight">
                Construindo pontes entre a doutrina rigorosa e o resultado concreto
              </h4>
              <p>
                A <strong className="text-white">JV - Academy</strong> nasceu da constatação de que
                o ensino jurídico tradicional muitas vezes isola o estudante e o profissional em
                teorias distantes do balcão da vara, das audiências reais e da vida prática do
                cidadão.
              </p>
              <p>
                Sob coordenação direta da{' '}
                <strong className="text-white">Dra. Jacqueline Jabour Vilalba</strong>, cada
                formação é desenhada com roteiros passo a passo, modelos de petição testados em
                juízo, jurisprudência atualizada e uma visão humanizada voltada tanto para a
                advocacia de alta performance quanto para a orientação segura de famílias e
                imigrantes.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-white/10 text-xs sm:text-sm">
                <div className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-[#D4933B] shrink-0 mt-0.5" />
                  <span>Modelos Práticos &amp; Editáveis</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-[#D4933B] shrink-0 mt-0.5" />
                  <span>Casos Reais Comentados</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-[#D4933B] shrink-0 mt-0.5" />
                  <span>Certificados Reconhecidos</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SEÇÃO: Conteúdos Gratuitos */}
      <section
        id="conteudos-gratuitos"
        className="max-w-7xl mx-auto py-16 px-4 sm:px-6 lg:px-8 border-b border-[#452C26]/10"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <div className="text-xs font-bold tracking-widest text-[#D4933B] uppercase">
              ACERVO ABERTO
            </div>
            <h3 className="font-serif font-bold text-3xl text-[#452C26] mt-1">
              Conteúdos Gratuitos
            </h3>
            <p className="text-[#2D3748] text-sm sm:text-base mt-2 max-w-xl">
              Artigos, pareceres e guias práticos em PDF para atualizar sua biblioteca jurídica.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-[#452C26]/10 shadow-sm space-y-3">
            <div className="w-9 h-9 rounded-lg bg-[#D4933B]/15 text-[#D4933B] flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
            <div className="text-xs font-bold text-[#D4933B] uppercase">GUIA EM PDF</div>
            <h4 className="font-serif font-bold text-lg text-[#452C26]">
              Checklist Essencial da Petição Trabalhista 2025
            </h4>
            <p className="text-xs text-[#2D3748]/80 leading-relaxed">
              Os 12 pontos de atenção obrigatórios pós-reforma para evitar preliminares de inépcia.
            </p>
            <div className="pt-2 text-xs font-semibold text-[#1E6F50]">
              Disponível Gratuitamente
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-[#452C26]/10 shadow-sm space-y-3">
            <div className="w-9 h-9 rounded-lg bg-[#D4933B]/15 text-[#D4933B] flex items-center justify-center">
              <Compass className="w-5 h-5" />
            </div>
            <div className="text-xs font-bold text-[#D4933B] uppercase">MAPA DE IMIGRAÇÃO</div>
            <h4 className="font-serif font-bold text-lg text-[#452C26]">
              Manual de Regularização de Residência em Portugal
            </h4>
            <p className="text-xs text-[#2D3748]/80 leading-relaxed">
              Visão geral de prazos, agendamentos na AIMA e documentação exigida para brasileiros.
            </p>
            <div className="pt-2 text-xs font-semibold text-[#1E6F50]">
              Disponível Gratuitamente
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-[#452C26]/10 shadow-sm space-y-3">
            <div className="w-9 h-9 rounded-lg bg-[#D4933B]/15 text-[#D4933B] flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <div className="text-xs font-bold text-[#D4933B] uppercase">DIREITO DE FAMÍLIA</div>
            <h4 className="font-serif font-bold text-lg text-[#452C26]">
              Cartilha de Direitos da Mãe Gestante e Lactante
            </h4>
            <p className="text-xs text-[#2D3748]/80 leading-relaxed">
              Orientações claras para resguardar a estabilidade no emprego e os benefícios
              previdenciários.
            </p>
            <div className="pt-2 text-xs font-semibold text-[#1E6F50]">
              Disponível Gratuitamente
            </div>
          </div>
        </div>
      </section>

      {/* SEÇÃO: Mentoria */}
      <section id="mentoria" className="max-w-7xl mx-auto py-16 px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-[#F0E6D8] to-[#FAF8F5] rounded-3xl p-8 sm:p-12 border border-[#D4933B]/30 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-3 max-w-2xl text-center md:text-left">
            <div className="text-xs font-bold tracking-widest text-[#D4933B] uppercase">
              ACOMPANHAMENTO INDIVIDUALIZADO
            </div>
            <h3 className="font-serif font-bold text-2xl sm:text-3xl text-[#452C26]">
              Mentoria Estratégica com a Dra. Jacqueline Jabour Vilalba
            </h3>
            <p className="text-sm text-[#2D3748] leading-relaxed">
              Sessões exclusivas de mentoria para advogados em transição de carreira, estruturação
              de escritório ou condução de casos complexos em Direito de Família e Imigração.
            </p>
          </div>
          <div className="shrink-0">
            <a
              href="https://wa.me/?text=Ol%C3%A1%2C+gostaria+de+informa%C3%A7%C3%B5es+sobre+a+Mentoria+da+Dra.+Jacqueline+Jabour+Vilalba"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[#452C26] hover:bg-[#36221E] text-white px-6 py-3.5 rounded-xl font-semibold text-sm shadow-md transition-all"
            >
              <span>Consultar Vagas de Mentoria</span>
              <span className="sr-only">(abre em nova aba)</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}
