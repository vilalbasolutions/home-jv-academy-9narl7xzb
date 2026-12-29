import React from 'react'
import { Link } from 'react-router-dom'
import { Star, Clock, ArrowRight, BookOpen, CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Course3DBox } from '@/components/Course3DBox'
import { useSettingsFileUrl } from '@/hooks/use-settings-file'
import type { Course } from '@/data/courses'
import { useAudiences } from '@/hooks/use-audiences'
import { profileDescriptions } from '@/lib/audienceDescriptions'

interface CoursesShowcaseProps {
  courses: Course[]
  selectedProfile: string | null
  onClearFilter: () => void
}

export const CoursesShowcase: React.FC<CoursesShowcaseProps> = ({
  courses,
  selectedProfile,
  onClearFilter,
}) => {
  // Nome do público ativo (label do banco) para o "Filtro ativo: X"
  const { audiences } = useAudiences()
  const activeAudience = audiences.find((a) => a.slug === selectedProfile)
  // Capa padrão configurada em jv_settings (fallback para cursos sem capa própria)
  const fallbackCoverUrl = useSettingsFileUrl('fallbackCourseCover')

  return (
    <section
      id="cursos"
      className="w-full bg-[#FAF8F5] py-16 sm:py-20 lg:py-24 px-4 sm:px-6 lg:px-8 border-b border-[#452C26]/10"
    >
      <div className="max-w-7xl mx-auto">
        {/* Cabeçalho da Seção */}
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16 space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D4933B]/15 border border-[#D4933B]/30 text-[#452C26] text-xs font-bold tracking-wider uppercase font-sans">
            <BookOpen className="w-3.5 h-3.5 text-[#D4933B]" />
            <span>CATÁLOGO ACADÊMICO</span>
          </div>

          <h2 className="font-serif font-bold text-3xl sm:text-4xl lg:text-[2.6rem] text-[#452C26] tracking-tight leading-tight">
            Formações em Destaque
          </h2>

          <p className="text-[#2D3748] text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
            Programas completos com metodologia prática e material didático exclusivo.
          </p>

          {/* Feedback se houver filtro ativo */}
          {activeAudience && (
            <div className="pt-2 flex items-center justify-center gap-2">
              <span className="text-xs font-semibold text-[#2D3748] bg-white border border-[#D4933B]/40 px-3 py-1 rounded-full shadow-sm">
                Filtro ativo: <strong className="text-[#452C26]">{activeAudience.nome}</strong>
              </span>
              <button
                type="button"
                onClick={onClearFilter}
                className="text-xs text-[#D4933B] hover:text-[#BE7F2F] font-semibold underline underline-offset-2 ml-1"
              >
                Limpar filtro
              </button>
            </div>
          )}

          {activeAudience && (
            <p className="text-xs sm:text-sm text-[#2D3748]/80 italic max-w-xl mx-auto">
              {profileDescriptions[activeAudience.slug] ??
                `Formações selecionadas para: ${activeAudience.nome}.`}
            </p>
          )}
        </div>

        {/* Grade de 3 colunas desktop, 2 tablet, 1 mobile */}
        <div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 sm:gap-9 transition-opacity duration-200"
          role="list"
          aria-label="Lista de cursos disponíveis"
        >
          {courses.map((course) => (
            <Link
              key={course.id}
              to={`/curso/${course.slug}`}
              role="listitem"
              aria-label={`Ver detalhes do curso ${course.title}`}
              className="group bg-white rounded-2xl border border-[#452C26]/10 shadow-[0_4px_20px_rgba(69,44,38,0.06)] hover:shadow-[0_12px_32px_rgba(69,44,38,0.14)] hover:-translate-y-1 transition-all duration-300 ease-out flex flex-col overflow-hidden"
            >
              {/* TOPO DO CARTÃO: capa editorial 16:9 OU caixa 3D em degradê bege (fallback) */}
              {course.capaUrl || fallbackCoverUrl ? (
                <div className="relative w-full aspect-[16/9] overflow-hidden rounded-t-2xl border-b border-[#F0E6D8] bg-[#F0E6D8]">
                  <img
                    src={course.capaUrl || fallbackCoverUrl!}
                    alt={`Capa do curso ${course.title}`}
                    loading="lazy"
                    decoding="async"
                    width={640}
                    height={360}
                    className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                  />
                </div>
              ) : (
                <div
                  className="w-full aspect-[16/9] pt-5 pb-3 px-4 flex items-center justify-center rounded-t-2xl relative overflow-hidden border-b border-[#F0E6D8]"
                  style={{
                    background: 'linear-gradient(180deg, #FAF8F5 0%, #F0E6D8 100%)',
                  }}
                >
                  {/* Textura sutil decorativa interna */}
                  <div
                    className="absolute inset-0 opacity-[0.08] pointer-events-none"
                    style={{
                      backgroundImage:
                        'radial-gradient(#452C26 1px, transparent 1px), radial-gradient(#452C26 1px, #FAF8F5 1px)',
                      backgroundSize: '20px 20px',
                      backgroundPosition: '0 0, 10px 10px',
                    }}
                    aria-hidden="true"
                  />

                  {/* Ilustração 3D em perspectiva da caixa do curso */}
                  <Course3DBox course={course} />
                </div>
              )}

              {/* CORPO DO CARTÃO COM INFORMAÇÕES EXATAS */}
              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2.5">
                  {/* Tag dourada pequena acima do título */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-block text-[11px] font-bold text-[#D4933B] tracking-[0.14em] uppercase font-sans">
                      {course.tag}
                    </span>
                    <span className="text-[11px] text-[#2D3748]/70 font-medium">
                      {course.profileLabel}
                    </span>
                  </div>

                  {/* Título do curso em negrito (#452C26) */}
                  <h3 className="font-serif font-bold text-xl sm:text-[1.35rem] text-[#452C26] leading-snug group-hover:text-[#36221E] transition-colors">
                    {course.title}
                  </h3>

                  {/* Subtítulo prático */}
                  <p className="text-xs sm:text-[13px] text-[#2D3748]/80 leading-relaxed font-sans line-clamp-2">
                    {course.subtitle}
                  </p>

                  {/* Coordenação: Dra. Jacqueline Jabour Vilalba em texto pequeno (#2D3748) */}
                  <p className="text-xs font-medium text-[#2D3748] pt-1 border-t border-[#FAF8F5]">
                    Coordenação:{' '}
                    <span className="font-semibold text-[#452C26]">
                      Dra. Jacqueline Jabour Vilalba
                    </span>
                  </p>

                  {/* Avaliação em estrelas douradas + nota numérica */}
                  <div className="flex items-center gap-2 pt-0.5">
                    <div
                      className="flex items-center gap-1"
                      aria-label={`Avaliação ${course.rating} de 5 estrelas`}
                    >
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className="w-3.5 h-3.5 fill-[#D4933B] text-[#D4933B]"
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                    <span className="text-xs font-bold text-[#452C26]">
                      {course.rating.toFixed(1)}
                    </span>
                    <span className="text-[11px] text-[#2D3748]/60">
                      ({course.ratingCount} avaliações)
                    </span>
                  </div>

                  {/* Carga horária com ícone de relógio */}
                  <div className="flex items-center gap-1.5 text-xs text-[#2D3748] font-medium">
                    <Clock className="w-3.5 h-3.5 text-[#D4933B]" />
                    <span>{course.hours}h de conteúdo certificado</span>
                  </div>
                </div>

                {/* RODAPÉ DO CARTÃO: Preço à esquerda e Botão Verde-Esmeralda à direita */}
                <div className="pt-4 border-t border-[#FAF8F5] flex items-center justify-between gap-3">
                  {/* Preço à esquerda */}
                  <div className="text-left">
                    <div className="text-[11px] uppercase tracking-wider text-[#2D3748]/70 font-medium">
                      Investimento
                    </div>
                    <div className="font-bold text-xl sm:text-2xl text-[#452C26] tracking-tight font-sans">
                      R$ {course.price.toLocaleString('pt-BR')}
                    </div>
                    {course.installments && (
                      <div className="text-[11px] text-[#2D3748]/75">{course.installments}</div>
                    )}
                  </div>

                  {/* Botão verde-esmeralda #1E6F50 "Ver Detalhes / Matricular" — navega para a página de detalhes */}
                  <Button
                    type="button"
                    className="bg-[#1E6F50] hover:bg-[#175A42] text-white font-semibold text-xs sm:text-sm h-11 px-4 sm:px-5 rounded-xl shadow-md transition-all hover:scale-[1.02] active:scale-[0.98] shrink-0 focus-visible:ring-[#1E6F50]"
                  >
                    <span>Ver Detalhes / Matricular</span>
                    <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                  </Button>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Bônus / Garantia extra inclusa */}
        <div className="mt-14 max-w-4xl mx-auto bg-white rounded-2xl p-6 sm:p-8 border border-[#D4933B]/25 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-6 text-center sm:text-left">
          <div className="space-y-1">
            <div className="text-xs font-bold tracking-widest text-[#D4933B] uppercase">
              COMPROMISSO DE QUALIDADE JV - ACADEMY
            </div>
            <div className="font-serif font-bold text-lg sm:text-xl text-[#452C26]">
              Todos os cursos incluem banco de petições e minutas editáveis
            </div>
            <p className="text-xs sm:text-sm text-[#2D3748]">
              Acesso imediato à plataforma com suporte a dúvidas direto da coordenação jurídica.
            </p>
          </div>
          <div className="shrink-0 flex items-center gap-2 text-xs font-bold text-[#1E6F50] bg-[#1E6F50]/10 px-4 py-2 rounded-xl border border-[#1E6F50]/20">
            <CheckCircle2 className="w-4 h-4 text-[#1E6F50]" />
            <span>Garantia 7 Dias</span>
          </div>
        </div>
      </div>
    </section>
  )
}
