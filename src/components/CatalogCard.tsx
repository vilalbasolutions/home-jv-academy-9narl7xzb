import React from 'react'
import { Clock, ArrowRight } from 'lucide-react'
import { Course3DBox } from '@/components/Course3DBox'
import { useNavigate } from 'react-router-dom'
import { FORMAT_LABELS, type Course } from '@/data/courses'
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
      className="group bg-white rounded-2xl overflow-hidden border border-[#D4933B]/25 shadow-[0_6px_20px_rgba(69,44,38,0.08)] flex flex-col transition-all hover:shadow-[0_12px_32px_rgba(69,44,38,0.14)] hover:-translate-y-1 focus-within:ring-2 focus-within:ring-[#D4933B]"
      aria-label={course.title}
    >
      {/* TOPO DO CARTÃO: capa editorial 16:9 OU capa padrão de jv_settings OU caixa 3D bege */}
      {course.capaUrl || fallbackCoverUrl ? (
        <div className="relative w-full aspect-[16/9] overflow-hidden bg-[#F0E6D8]">
          <img
            src={course.capaUrl || fallbackCoverUrl!}
            alt={`Capa do curso ${course.title}`}
            loading="lazy"
            decoding="async"
            width={640}
            height={360}
            className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
          <span className="absolute top-3 left-3 inline-flex items-center px-2.5 py-1 rounded-full bg-[#452C26] border border-[#D4933B]/40 text-[#D4933B] text-[10px] font-bold uppercase tracking-wider">
            {course.tag}
          </span>
        </div>
      ) : (
        <div
          className="relative flex items-center justify-center overflow-hidden aspect-[16/9]"
          style={{ background: 'linear-gradient(180deg, #FAF8F5 0%, #F0E6D8 100%)' }}
        >
          {/* Brilho radial dourado sutil */}
          <div
            className="absolute top-0 right-0 w-40 h-40 rounded-full pointer-events-none"
            style={{
              background: 'radial-gradient(circle, rgba(212, 147, 59, 0.14) 0%, transparent 70%)',
            }}
            aria-hidden="true"
          />

          <span className="absolute top-3 left-3 inline-flex items-center px-2.5 py-1 rounded-full bg-[#452C26] border border-[#D4933B]/40 text-[#D4933B] text-[10px] font-bold uppercase tracking-wider">
            {course.tag}
          </span>

          <div className="transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-1">
            <Course3DBox course={course} />
          </div>
        </div>
      )}

      {/* Corpo do cartão */}
      <div className="flex flex-col flex-1 p-5 space-y-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#452C26]/60 bg-[#452C26]/5 rounded-full px-2 py-0.5">
            {FORMAT_LABELS[course.format]}
          </span>
          <span className="text-[10px] font-medium text-[#452C26]/60 flex items-center gap-1">
            <Clock className="w-3 h-3 text-[#D4933B]" aria-hidden="true" />
            {course.hours}h · {course.level}
          </span>
        </div>

        <h3 className="font-serif font-bold text-lg text-[#452C26] leading-snug line-clamp-2">
          {course.title}
        </h3>

        <p className="text-[13px] text-[#452C26]/75 leading-relaxed line-clamp-2">
          {course.subtitle}
        </p>

        <div className="mt-auto pt-2 space-y-3">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-[11px] uppercase tracking-wider text-[#452C26]/60 font-medium">
              Investimento
            </span>
            <span className="font-bold text-xl text-[#452C26]">
              R$ {course.price.toLocaleString('pt-BR')}
            </span>
          </div>

          <button
            type="button"
            onClick={() => navigate(`/curso/${course.slug}`)}
            className="w-full inline-flex items-center justify-center gap-2 bg-[#1E6F50] hover:bg-[#175A42] text-white font-bold text-sm rounded-lg transition-all h-11 px-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E6F50] focus-visible:ring-offset-2 focus-visible:ring-offset-white hover:scale-[1.01] active:scale-[0.99] motion-reduce:hover:scale-100"
            aria-label={`Matricule-se agora no curso ${course.title}`}
          >
            Matricule-se Agora
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  )
}
