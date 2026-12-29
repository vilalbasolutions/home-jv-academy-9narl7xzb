import { Loader2, Trash2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { JvCourseRecord } from '@/services/jvCoursesService'
import { pb } from '@/lib/pocketbase/files'

/** Linha da lista de cursos (coluna esquerda): miniatura 16:9 + preço + estado. */
export function CursoListRow({
  course,
  selected,
  onSelect,
  onDelete,
  deleting,
}: {
  course: JvCourseRecord
  selected: boolean
  onSelect: () => void
  onDelete: () => void
  deleting: boolean
}) {
  const capaUrl = course.capa
    ? pb.files.getURL(course as unknown as Record<string, unknown>, course.capa, {
        thumb: '320x180f',
      })
    : null

  return (
    <li>
      <div
        data-course-row={course.id}
        className={`rounded-xl border p-3 transition-colors ${
          selected
            ? 'border-[#D4933B] bg-[#D4933B]/10 ring-1 ring-[#D4933B]/40'
            : 'border-[#452C26]/15 bg-white hover:border-[#D4933B]/50'
        }`}
      >
        <button
          type="button"
          onClick={onSelect}
          className="flex w-full items-center gap-3 text-left focus-visible:outline-2 focus-visible:outline-[#D4933B] rounded-lg"
          aria-current={selected ? 'true' : undefined}
        >
          <div className="w-[104px] shrink-0 aspect-video overflow-hidden rounded-lg bg-[#452C26]/10">
            {capaUrl ? (
              <img
                src={capaUrl}
                alt={`Capa do curso ${course.titulo}`}
                width={104}
                height={58}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#D4933B] to-[#452C26] text-[10px] font-bold text-[#FAF8F5]">
                {course.titulo.slice(0, 2).toUpperCase() || 'JV'}
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-[#452C26]">{course.titulo}</p>
            <p className="mt-0.5 text-xs text-[#452C26]/70">
              {course.preco_promocional_eur != null ? (
                <>
                  <span className="font-semibold text-[#1E6F50]">
                    €{course.preco_promocional_eur}
                  </span>{' '}
                  <s className="opacity-60">€{course.preco_eur}</s>
                </>
              ) : (
                <>€{course.preco_eur}</>
              )}
            </p>
          </div>
          <Badge
            className={
              course.publicado
                ? 'bg-[#1E6F50] text-white hover:bg-[#1E6F50]'
                : 'bg-[#452C26]/15 text-[#452C26] hover:bg-[#452C26]/15'
            }
          >
            {course.publicado ? 'Ativo' : 'Rascunho'}
          </Badge>
        </button>
        <div className="mt-2 flex justify-end">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onDelete}
            disabled={deleting}
            aria-label={`Excluir curso ${course.titulo}`}
            className="h-8 gap-1.5 text-xs text-[#B03A2E] hover:bg-[#B03A2E]/10 hover:text-[#B03A2E]"
          >
            {deleting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            Excluir
          </Button>
        </div>
      </div>
    </li>
  )
}
