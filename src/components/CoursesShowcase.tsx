import React from 'react'
import { Link } from 'react-router-dom'
import { Star, Clock, BookOpen, CheckCircle2 } from 'lucide-react'
import type { Course } from '@/data/courses'
import { useAudiences } from '@/hooks/use-audiences'
import { profileDescriptions } from '@/lib/audienceDescriptions'
import { useSettingsFileUrl } from '@/hooks/use-settings-file'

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
    <section id="cursos" className="w-full bg-[#FAF8F5] py-10 px-6 border-b border-[#452C26]/10">
      <div className="max-w-[1200px] mx-auto">
        {/* Cabeçalho da Seção */}
        <div className="text-center max-w-3xl mx-auto mb-10 space-y-3">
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
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          role="list"
          aria-label="Lista de cursos disponíveis"
        >
          {courses.map((course) => (
            <Link
              key={course.id}
              to={`/curso/${course.slug}`}
              role="listitem"
              aria-label={`Ver detalhes do curso ${course.title}`}
              className="group bg-white rounded-xl border border-[#D4933B]/20 shadow-sm hover:shadow-md transition-shadow duration-300 flex flex-col justify-between overflow-hidden"
            >
              {/* TOPO DO CARTÃO: capa editorial 16:9 — capa própria, capa padrão de jv_settings ou placeholder editorial */}
              {course.capaUrl || fallbackCoverUrl ? (
                <div className="relative w-full aspect-video overflow-hidden bg-[#EFE8DF]">
                  <img
                    src={course.capaUrl || fallbackCoverUrl!}
                    alt={`Capa do curso ${course.title}`}
                    loading="lazy"
                    decoding="async"
                    width={640}
                    height={360}
                    className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                  />
                </div>
              ) : (
                <div
                  className="relative w-full aspect-video overflow-hidden bg-[#452C26]"
                  role="img"
                  aria-label={`Capa editorial do curso ${course.title}`}
                >
                  {/* Detalhes dourados decorativos */}
                  <div className="absolute inset-x-0 top-0 h-1 bg-[#D4933B]" aria-hidden="true" />
                  <div
                    className="absolute inset-x-0 bottom-0 h-1 bg-[#D4933B]"
                    aria-hidden="true"
                  />
                  <div
                    className="absolute -top-10 -right-10 w-40 h-40 rounded-full border-[1.5px] border-[#D4933B]/40 pointer-events-none"
                    aria-hidden="true"
                  />
                  <div
                    className="absolute bottom-2 left-4 w-12 h-px bg-[#D4933B]/60"
                    aria-hidden="true"
                  />
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-6 text-center">
                    <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D4933B] font-sans">
                      {course.tag}
                    </span>
                    <span className="font-serif font-bold text-lg sm:text-xl text-[#FAF8F5] leading-snug line-clamp-3">
                      {course.title}
                    </span>
                  </div>
                </div>
              )}

              {/* CORPO DO CARTÃO */}
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  {/* Etiqueta dourada superior (público-alvo/categoria) */}
                  <span className="inline-block text-[11px] font-semibold text-[#D4933B] uppercase tracking-wider font-sans">
                    {course.profileLabel}
                  </span>

                  {/* Título serifado castanho */}
                  <h3 className="font-serif font-bold text-lg text-[#452C26] mt-1 leading-snug line-clamp-2">
                    {course.title}
                  </h3>

                  {/* Coordenação + estrelas douradas + carga horária */}
                  <div className="text-xs text-[#2D3748]/75 mt-2 space-y-1">
                    <p>Coordenação: Dra. Jacqueline Jabour Vilalba</p>
                    <div className="flex items-center gap-2 flex-wrap">
                      <div
                        className="flex items-center gap-0.5"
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
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3 text-[#D4933B]" aria-hidden="true" />
                        <span>{course.hours}h</span>
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* RODAPÉ DO CARTÃO: preço à esquerda, botão verde à direita */}
              <div className="px-5 py-3.5 bg-[#FAF8F5]/60 border-t border-[#D4933B]/15 flex items-center justify-between gap-3">
                <div className="font-bold text-lg text-[#452C26] font-sans">
                  R$ {course.price.toLocaleString('pt-BR')}
                </div>

                <span className="inline-flex items-center justify-center gap-1.5 bg-[#1E6F50] group-hover:bg-[#17583f] text-white text-xs font-semibold h-9 px-4 rounded-md transition-colors shrink-0">
                  Matricule-se Agora
                </span>
              </div>
            </Link>
          ))}
        </div>

        {/* Bônus / Garantia extra inclusa */}
        <div className="mt-10 max-w-4xl mx-auto bg-white rounded-2xl p-6 sm:p-8 border border-[#D4933B]/25 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-6 text-center sm:text-left">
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
