import React from 'react'
import { Clock, ArrowRight, Star } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { type Course } from '@/data/courses'
import { useSettingsFileUrl } from '@/hooks/use-settings-file'

interface CatalogCardProps {
  course: Course
  onSelect?: () => void
}

export const CatalogCard: React.FC<CatalogCardProps> = ({ course }) => {
  const navigate = useNavigate()
  // Capa padrão configurada em jv_settings (fallback para cursos sem capa própria)
  const fallbackCoverUrl = useSettingsFileUrl('fallbackCourseCover')

  return (
    <article
      className="group bg-white rounded-xl overflow-hidden border border-[#D4933B]/20 shadow-sm hover:shadow-md transition-shadow duration-300 flex flex-col justify-between focus-within:ring-2 focus-within:ring-[#D4933B]"
      aria-label={course.title}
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
          <div className="absolute inset-x-0 bottom-0 h-1 bg-[#D4933B]" aria-hidden="true" />
          <div
            className="absolute -top-10 -right-10 w-40 h-40 rounded-full border-[1.5px] border-[#D4933B]/40 pointer-events-none"
            aria-hidden="true"
          />
          <div className="absolute bottom-2 left-4 w-12 h-px bg-[#D4933B]/60" aria-hidden="true" />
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

      {/* Corpo do cartão */}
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

        <button
          type="button"
          onClick={() => navigate(`/curso/${course.slug}`)}
          className="inline-flex items-center justify-center gap-1.5 bg-[#1E6F50] hover:bg-[#17583f] text-white text-xs font-semibold h-9 px-4 rounded-md transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E6F50] focus-visible:ring-offset-2"
          aria-label={`Matricule-se agora no curso ${course.title}`}
        >
          Matricule-se Agora
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    </article>
  )
}
