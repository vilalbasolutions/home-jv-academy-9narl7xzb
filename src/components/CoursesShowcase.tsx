import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import type { Course } from '@/data/courses'
import { useAudiences } from '@/hooks/use-audiences'
import { profileDescriptions } from '@/lib/audienceDescriptions'

/**
 * Catálogo de formações — lista editorial numerada, como aprovado.
 *
 * Uma grelha de cartões iguais não distingue nada e obriga a ler seis vezes a
 * mesma moldura. A lista mostra o número, o título, o que a formação entrega,
 * a duração e o preço em euros, alinhados numa linha — dá para comparar com o
 * olho, sem abrir.
 *
 * Saíram daqui, por não existirem: avaliação por estrelas, "garantia de 7
 * dias" e certificação. O preço deixou de ser R$ e passou a € (pt-PT).
 */

interface CoursesShowcaseProps {
  courses: Course[]
  selectedProfile: string | null
  onClearFilter: () => void
}

const euro = (value: number) =>
  new Intl.NumberFormat('pt-PT', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(value)

export const CoursesShowcase: React.FC<CoursesShowcaseProps> = ({
  courses,
  selectedProfile,
  onClearFilter,
}) => {
  const { audiences } = useAudiences()
  const activeAudience = audiences.find((a) => a.slug === selectedProfile)

  return (
    <section
      id="cursos"
      aria-labelledby="catalogo-titulo"
      className="w-full border-b border-[#503030]/[0.16] bg-[#FAF7F2] px-5 py-16 sm:px-10 sm:py-20 lg:px-14 lg:py-[84px]"
    >
      <div className="mx-auto max-w-[1240px]">
        {/* Cabeçalho da secção: título à esquerda, leitura à direita */}
        <div className="flex flex-col items-start justify-between gap-6 border-b border-[#503030]/[0.16] pb-6 sm:flex-row sm:items-end">
          <div>
            <div className="text-[10px] font-medium uppercase tracking-[0.26em] text-[#DC9D42]">
              Catálogo
            </div>
            <h2
              id="catalogo-titulo"
              className="mt-2.5 font-serif text-[30px] leading-[1.1] text-[#503030] sm:text-[36px]"
            >
              Formações
            </h2>
          </div>
          <p className="max-w-[320px] text-[12.5px] leading-[1.7] text-[#7C736B] sm:text-right">
            Cada formação entrega o processo completo: as peças, os prazos e a leitura de quem já
            conduziu o caso.
          </p>
        </div>

        {/* Filtro ativo */}
        {activeAudience ? (
          <div className="flex flex-wrap items-center gap-3 pt-5">
            <span className="text-[11px] text-[#2B211E]">
              A mostrar:{' '}
              <strong className="font-semibold text-[#503030]">{activeAudience.nome}</strong>
            </span>
            <button
              type="button"
              onClick={onClearFilter}
              className="text-[11px] text-[#DC9D42] underline underline-offset-2 hover:text-[#b8802f]"
            >
              Ver todas
            </button>
            {profileDescriptions[activeAudience.slug] ? (
              <span className="text-[11px] italic text-[#7C736B]">
                {profileDescriptions[activeAudience.slug]}
              </span>
            ) : null}
          </div>
        ) : null}

        {/* Lista numerada */}
        {courses.length === 0 ? (
          <p className="py-14 text-center text-sm text-[#7C736B]">
            Nenhuma formação nesta seleção.{' '}
            <button type="button" onClick={onClearFilter} className="underline">
              Ver todas
            </button>
          </p>
        ) : (
          <ul role="list" className="mt-2">
            {courses.map((course, index) => {
              const numero = String(index + 1).padStart(2, '0')
              return (
                <li key={course.id}>
                  <Link
                    to={`/curso/${course.slug}`}
                    className="group grid grid-cols-[28px_1fr] items-center gap-x-4 gap-y-2 border-b border-[#503030]/[0.16] px-1 py-5 transition-colors hover:bg-[#F2ECE3]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC9D42] focus-visible:ring-inset sm:grid-cols-[42px_1fr_150px_110px_20px] sm:gap-x-6"
                  >
                    {/* Número */}
                    <span className="self-start pt-1 text-[10.5px] tracking-[0.08em] text-[#B5A79B] sm:self-center sm:pt-0">
                      {numero}
                    </span>

                    {/* Título + entrega */}
                    <span className="min-w-0">
                      <span className="block font-serif text-[17px] leading-[1.28] text-[#503030] sm:text-[20px]">
                        {course.title}
                      </span>
                      <span className="mt-1 block text-[11px] leading-relaxed text-[#7C736B] sm:text-[11.5px]">
                        {course.profileLabel}
                        {course.tag ? ` · ${course.tag}` : ''}
                      </span>
                    </span>

                    {/* Meta: duração e formato */}
                    <span className="col-start-2 text-[11px] leading-[1.7] text-[#6A605A] sm:col-start-auto">
                      {course.hours}h
                      <span className="mt-0.5 block text-[10px] text-[#9A8F87]">
                        {course.hours > 0 ? 'Acesso imediato' : 'Sob consulta'}
                      </span>
                    </span>

                    {/* Preço em euros */}
                    <span className="col-start-2 text-left font-serif text-[17px] text-[#503030] sm:col-start-auto sm:text-right sm:text-[18px]">
                      {euro(course.price)}
                    </span>

                    {/* Seta */}
                    <span className="hidden justify-end text-[#DC9D42] sm:flex" aria-hidden="true">
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0" />
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        )}

        {/* Nota de rodapé — o que está incluído, sem promessa vazia */}
        <div className="mt-8 flex flex-col items-start justify-between gap-4 border border-[#503030]/[0.16] bg-white px-6 py-5 sm:flex-row sm:items-center">
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#DC9D42]">
              Em todas as formações
            </div>
            <div className="mt-1.5 font-serif text-[16px] text-[#503030] sm:text-[18px]">
              Minutas, checklists e modelos usados em tribunal
            </div>
            <p className="mt-1 text-[12px] text-[#7C736B]">
              Acesso imediato, sem prazo, com atualizações incluídas e dúvidas respondidas na sala.
            </p>
          </div>
          <Link
            to="/cursos"
            className="inline-flex shrink-0 items-center gap-2 rounded-[2px] border border-[#3B2621] bg-[#3B2621] px-6 py-3 text-[10.5px] font-medium uppercase tracking-[0.16em] text-[#FBF8F4] transition-colors hover:bg-[#503030]"
          >
            Ver o catálogo completo
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  )
}
