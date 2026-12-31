import React from 'react'
import { ArrowRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { type Course } from '@/data/courses'
import { useSettingsFileUrl } from '@/hooks/use-settings-file'

/**
 * Cartão do catálogo (/cursos). Mantém a capa 16:9 quando existe, mas o corpo
 * segue o desenho aprovado: etiqueta, título serifado, duração e preço em
 * euros. Saíram as estrelas (não há avaliações), a "garantia de 7 dias" e o
 * botão verde esmeralda, que não pertence à paleta da marca.
 */

interface CatalogCardProps {
  course: Course
  onSelect?: () => void
}

const euro = (value: number) =>
  new Intl.NumberFormat('pt-PT', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(value)

export const CatalogCard: React.FC<CatalogCardProps> = ({ course }) => {
  const navigate = useNavigate()
  const fallbackCoverUrl = useSettingsFileUrl('fallbackCourseCover')
  const capa = course.capaUrl || fallbackCoverUrl

  return (
    <article
      className="group flex flex-col justify-between overflow-hidden rounded-[3px] border border-[#503030]/[0.16] bg-white transition-shadow duration-300 hover:shadow-[0_10px_30px_rgba(80,48,48,0.10)] focus-within:ring-2 focus-within:ring-[#DC9D42]"
      aria-label={course.title}
    >
      {/* Capa editorial 16:9 ou bloco de marca */}
      {capa ? (
        <div className="relative aspect-video w-full overflow-hidden bg-[#F2ECE3]">
          <img
            src={capa}
            alt={`Capa da formação ${course.title}`}
            loading="lazy"
            decoding="async"
            width={640}
            height={360}
            className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
        </div>
      ) : (
        <div
          className="relative aspect-video w-full overflow-hidden bg-[#3B2621]"
          role="img"
          aria-label={`Formação ${course.title}`}
        >
          <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-[#DC9D42]/70" />
          <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px bg-[#DC9D42]/70" />
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-7 text-center">
            <span className="text-[9px] font-medium uppercase tracking-[0.28em] text-[#DC9D42]">
              {course.tag}
            </span>
            <span className="line-clamp-3 font-serif text-[19px] leading-snug text-[#FBF8F3]">
              {course.title}
            </span>
          </div>
        </div>
      )}

      {/* Corpo */}
      <div className="flex flex-1 flex-col px-5 pb-4 pt-4">
        <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#DC9D42]">
          {course.profileLabel}
        </span>
        <h3 className="mt-1.5 line-clamp-2 font-serif text-[18px] leading-[1.3] text-[#503030]">
          {course.title}
        </h3>
        <p className="mt-2 text-[11.5px] leading-relaxed text-[#7C736B]">
          Coordenação: Dra. Jacqueline Jabour Vilalba
        </p>
        <p className="mt-1 text-[11px] text-[#9A8F87]">
          {course.hours > 0 ? `${course.hours} horas · acesso imediato` : 'Duração sob consulta'}
        </p>
      </div>

      {/* Rodapé: preço em euros + ação na cor da marca */}
      <div className="flex items-center justify-between gap-3 border-t border-[#503030]/[0.12] bg-[#FAF7F2]/70 px-5 py-3.5">
        <div className="font-serif text-[17px] text-[#503030]">{euro(course.price)}</div>
        <button
          type="button"
          onClick={() => navigate(`/curso/${course.slug}`)}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-[2px] border border-[#3B2621] bg-[#3B2621] px-4 py-2.5 text-[10.5px] font-medium uppercase tracking-[0.14em] text-[#FBF8F4] transition-colors hover:bg-[#503030] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC9D42] focus-visible:ring-offset-2"
          aria-label={`Ver a formação ${course.title}`}
        >
          Ver formação
          <ArrowRight className="h-3 w-3" aria-hidden="true" />
        </button>
      </div>
    </article>
  )
}
