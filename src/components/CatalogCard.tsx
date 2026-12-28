import React from 'react'
import { Link } from 'react-router-dom'
import { Clock, BarChart, Star, ArrowRight, FileText } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Course3DBox } from '@/components/Course3DBox'
import type { Course } from '@/data/courses'

export const FORMAT_LABELS: Record<Course['format'], string> = {
  'formacao-completa': 'Formação Completa',
  'guia-rapido': 'Guia Rápido',
}

/**
 * Cartão do catálogo: mesma estrutura visual dos cartões da vitrine da Home
 * (caixa 3D no topo bege, tag dourada, título, coordenação, estrelas,
 * carga horária/nível e preço), com botão verde-esmeralda que leva à
 * página de detalhes /curso/:slug.
 */
export const CatalogCard: React.FC<{ course: Course }> = ({ course }) => {
  return (
    <Link
      to={`/curso/${course.slug}`}
      role="listitem"
      aria-label={`Ver detalhes do curso ${course.title}`}
      className="group bg-white rounded-2xl border border-[#452C26]/10 shadow-[0_4px_20px_rgba(69,44,38,0.06)] hover:shadow-[0_12px_32px_rgba(69,44,38,0.14)] hover:-translate-y-1 transition-all duration-300 ease-out flex flex-col overflow-hidden"
    >
      {/* Topo bege com caixa 3D */}
      <div
        className="w-full pt-5 pb-3 px-4 flex items-center justify-center rounded-t-2xl relative overflow-hidden border-b border-[#F0E6D8]"
        style={{ background: 'linear-gradient(180deg, #FAF8F5 0%, #F0E6D8 100%)' }}
      >
        <Course3DBox variant={course.boxVariant} size="sm" label={course.shortTitle} />
      </div>

      {/* Corpo do cartão */}
      <div className="flex-1 flex flex-col p-5 sm:p-6 gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#D4933B]/15 border border-[#D4933B]/40 text-[#8a5a18] text-[10px] font-bold uppercase tracking-wider">
            {course.tag}
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#1E6F50]/10 border border-[#1E6F50]/25 text-[#1E6F50] text-[10px] font-bold uppercase tracking-wider">
            <FileText className="w-3 h-3" aria-hidden="true" />
            {FORMAT_LABELS[course.format]}
          </span>
        </div>

        <h3 className="font-serif font-bold text-lg sm:text-xl text-[#452C26] leading-snug group-hover:text-[#D4933B] transition-colors">
          {course.title}
        </h3>

        <p className="text-xs text-[#2D3748]/85 font-medium">
          Coordenação: <strong className="text-[#452C26]">Dra. Jacqueline Jabour Vilalba</strong>
        </p>

        <div className="flex items-center gap-1.5">
          <Star className="w-4 h-4 fill-[#D4933B] text-[#D4933B]" aria-hidden="true" />
          <span className="text-sm font-bold text-[#452C26]">{course.rating.toFixed(1)}</span>
          <span className="text-xs text-[#2D3748]/75">({course.reviewsCount} avaliações)</span>
        </div>

        <div className="flex items-center gap-4 text-xs text-[#2D3748] flex-wrap">
          <span className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-[#D4933B]" aria-hidden="true" />
            {course.hours}h de conteúdo
          </span>
          <span className="flex items-center gap-1.5">
            <BarChart className="w-3.5 h-3.5 text-[#D4933B]" aria-hidden="true" />
            {course.level}
          </span>
        </div>

        {/* Rodapé: preço + botão */}
        <div className="mt-auto pt-4 border-t border-[#FAF8F5] flex items-center justify-between gap-3">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-[#2D3748]/70 font-medium">
              Investimento
            </div>
            <div className="font-bold text-xl sm:text-2xl text-[#452C26] tracking-tight">
              R$ {course.price.toLocaleString('pt-BR')}
            </div>
          </div>
          <Button
            type="button"
            className="bg-[#1E6F50] hover:bg-[#175A42] text-white font-semibold text-xs sm:text-sm h-11 px-4 sm:px-5 rounded-xl shadow-md transition-all hover:scale-[1.02] active:scale-[0.98] shrink-0 focus-visible:ring-[#1E6F50]"
          >
            <span>Ver Detalhes / Matricular</span>
            <ArrowRight className="w-3.5 h-3.5 ml-1.5" aria-hidden="true" />
          </Button>
        </div>
      </div>
    </Link>
  )
}
