import React, { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, ChevronDown } from 'lucide-react'
import { Header } from '@/components/Header'
import { CatalogCard } from '@/components/CatalogCard'
import { COURSES_DATA, FORMAT_LABELS, type CourseFormat } from '@/data/courses'
import { useSelectedProfile } from '@/hooks/use-selected-profile'
import { useShowcaseCourses } from '@/hooks/use-showcase-courses'
import { useAudiences } from '@/hooks/use-audiences'
import { profileTabs, courseInAudience, type ProfileFilter } from '@/lib/profile-match'
import { cn } from '@/lib/utils'

const FORMATS: CourseFormat[] = Object.keys(FORMAT_LABELS) as CourseFormat[]

/** Linhas geométricas douradas finas (decorativas) para as laterais do banner. */
const GoldLines: React.FC<{ className: string; flip?: boolean }> = ({ className, flip }) => (
  <svg
    className={cn('absolute inset-y-0 h-full w-72 pointer-events-none', className)}
    style={{ opacity: 0.08, transform: flip ? 'scaleX(-1)' : undefined }}
    viewBox="0 0 288 600"
    preserveAspectRatio="xMidYMid slice"
    aria-hidden="true"
    focusable="false"
  >
    {Array.from({ length: 14 }).map((_, i) => (
      <line
        key={i}
        x1={-40 + i * 24}
        y1={0}
        x2={260 + i * 24}
        y2={600}
        stroke="#D4933B"
        strokeWidth={1}
      />
    ))}
  </svg>
)

const CatalogPage: React.FC = () => {
  const navigate = useNavigate()
  const { selectedProfile, setSelectedProfile } = useSelectedProfile()
  const { courses: showcaseCourses } = useShowcaseCourses()
  const [formatFilter, setFormatFilter] = useState<CourseFormat | 'all'>('all')
  const [searchQuery, setSearchQuery] = useState('')

  // Abas de perfil vindas da coleção `audiences` (nomes e ordem reais do banco)
  const { audiences } = useAudiences()
  const profileOptions = profileTabs(audiences)
  const activeProfile: ProfileFilter = selectedProfile ?? 'all'

  const filteredCourses = useMemo(() => {
    let courses = showcaseCourses

    if (activeProfile !== 'all') {
      courses = courses.filter((course) => courseInAudience(course, activeProfile))
    }

    if (formatFilter !== 'all') {
      courses = courses.filter((course) => course.format === formatFilter)
    }

    const query = searchQuery.trim().toLowerCase()
    if (query) {
      courses = courses.filter(
        (course) =>
          course.title.toLowerCase().includes(query) ||
          course.shortTitle.toLowerCase().includes(query) ||
          course.subtitle.toLowerCase().includes(query) ||
          course.category.toLowerCase().includes(query) ||
          course.objective.toLowerCase().includes(query),
      )
    }

    return courses
  }, [showcaseCourses, activeProfile, formatFilter, searchQuery])

  const metrics = [
    { value: '★ 4.9/5', label: 'Avaliação' },
    { value: 'Minutas', label: '& Checklists' },
    { value: '+100 pts', label: 'Fidelidade JV' },
  ]

  return (
    <div className="flex flex-col min-h-dvh bg-[#FAF8F5]">
      <Header />

      {/* ── BANNER EDITORIAL DO CATÁLOGO (#452C26) ──────────────────────── */}
      <section
        className="relative w-full bg-[#452C26] overflow-hidden pt-10 pb-16"
        aria-labelledby="catalogo-titulo"
      >
        <GoldLines className="left-0" />
        <GoldLines className="right-0" flip />

        <div className="max-w-[1200px] mx-auto px-6 relative grid grid-cols-1 lg:grid-cols-12 items-center gap-8">
          {/* Coluna esquerda: selo, título e subtítulo */}
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 bg-[#D4933B]/15 border border-[#D4933B]/40 text-[#D4933B] text-[11px] font-semibold uppercase tracking-wider">
              <span aria-hidden="true">★</span>
              CATÁLOGO DE FORMAÇÕES &amp; GUIAS
            </span>

            <h1
              id="catalogo-titulo"
              className="font-serif text-3xl sm:text-4xl font-bold text-white mt-3"
            >
              Catálogo de Formações
            </h1>

            <p className="text-sm text-[#E8DFD5]/85 mt-2 max-w-[520px] leading-relaxed">
              Soluções práticas em Direito de Família, Imigração e Prática Jurídica coordenadas pela
              Dra. Jacqueline Jabour Vilalba.
            </p>
          </div>

          {/* Coluna direita: cartão editorial translúcido de curadoria */}
          <div className="lg:col-span-5 w-full">
            <div className="bg-white/[0.04] border border-[#D4933B]/35 rounded-xl p-5">
              <p className="text-[10px] uppercase tracking-widest text-[#D4933B] font-semibold">
                CURADORIA DRA. JACQUELINE JABOUR VILALBA
              </p>

              <ul className="grid grid-cols-3 divide-x divide-[#D4933B]/20 text-center my-3 list-none p-0">
                {metrics.map((item) => (
                  <li key={item.value} className="flex flex-col items-center px-1.5">
                    <span className="text-white font-bold text-base whitespace-nowrap">
                      {item.value}
                    </span>
                    <span className="text-[11px] text-[#E8DFD5]/75 mt-0.5">{item.label}</span>
                  </li>
                ))}
              </ul>

              <p className="text-[11px] text-[#E8DFD5]/70 text-right italic">
                Assinado por Dra. Jacqueline Jabour Vilalba
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── BARRA DE FILTROS FLUTUANTE (sobreposta à transição) ─────────── */}
      <div className="max-w-[1200px] mx-auto px-6 w-full -mt-7 relative z-10">
        <div className="bg-white rounded-xl p-3.5 shadow-md border border-[#D4933B]/25 flex flex-wrap items-center justify-between gap-3">
          {/* Esquerda: pílulas de público-alvo */}
          <div
            className="flex items-center gap-1.5 flex-wrap"
            role="tablist"
            aria-label="Filtrar por perfil"
          >
            {profileOptions.map((option) => {
              const isActive = activeProfile === option.id
              return (
                <button
                  key={option.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelectedProfile(option.id === 'all' ? null : option.id)}
                  className={cn(
                    'inline-flex items-center rounded-full h-8 px-3.5 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4933B] motion-reduce:transition-none',
                    isActive
                      ? 'bg-[#D4933B] text-[#2A1915] font-semibold'
                      : 'bg-[#FAF8F5] text-[#452C26] hover:bg-[#F5EFE6]',
                  )}
                >
                  {option.label}
                </button>
              )
            })}
          </div>

          {/* Centro: seletor de formato */}
          <div className="relative">
            <label htmlFor="formato-select" className="sr-only">
              Filtrar por formato
            </label>
            <select
              id="formato-select"
              value={formatFilter}
              onChange={(e) => setFormatFilter(e.target.value as CourseFormat | 'all')}
              className="appearance-none h-9 bg-white text-[#452C26] text-xs font-medium rounded-lg pl-3 pr-8 cursor-pointer border border-[#D4933B]/35 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4933B]"
            >
              <option value="all">Todos os Formatos</option>
              {FORMATS.map((format) => (
                <option key={format} value={format}>
                  {FORMAT_LABELS[format]}
                </option>
              ))}
            </select>
            <ChevronDown
              className="w-4 h-4 text-[#D4933B] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
          </div>

          {/* Direita: pesquisa compacta */}
          <div className="relative w-full sm:w-64">
            <label htmlFor="curso-busca" className="sr-only">
              Pesquisar curso ou tema
            </label>
            <Search
              className="w-4 h-4 text-[#D4933B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="curso-busca"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Pesquisar curso ou tema..."
              className="h-9 w-full bg-white text-[#452C26] text-xs placeholder:text-[#452C26]/50 rounded-lg pl-9 pr-3 border border-[#D4933B]/35 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4933B]"
            />
          </div>
        </div>
      </div>

      {/* ── GRELHA DE CURSOS (#FAF8F5) ──────────────────────────────────── */}
      <main id="main" className="flex-1 max-w-[1200px] mx-auto px-6 w-full pt-8 pb-16">
        <p className="text-[#452C26]/70 text-[13px]" aria-live="polite">
          {filteredCourses.length}{' '}
          {filteredCourses.length === 1 ? 'curso encontrado' : 'cursos encontrados'}
        </p>

        {filteredCourses.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#D4933B]/25 shadow-sm py-16 px-6 mt-5 text-center">
            <p className="text-3xl mb-3" aria-hidden="true">
              🔍
            </p>
            <p className="font-serif font-bold text-xl text-[#452C26]">Nenhum curso encontrado</p>
            <p className="text-sm text-[#452C26]/70 mt-1.5">
              Tente ajustar os filtros ou o termo de pesquisa.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-4">
            {filteredCourses.map((course) => (
              <CatalogCard
                key={course.slug}
                course={course}
                onSelect={() => navigate(`/curso/${course.slug}`)}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

export { CatalogPage as default }
