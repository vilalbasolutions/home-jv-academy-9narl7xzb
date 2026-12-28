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

  return (
    <div className="flex flex-col min-h-dvh bg-[#FAF8F5]">
      <Header />

      {/* ── BANNER DO CATÁLOGO (#452C26, 240px) ─────────────────────────── */}
      <section
        className="relative w-full bg-[#452C26] overflow-hidden"
        aria-labelledby="catalogo-titulo"
      >
        {/* Linhas geométricas douradas finas nas laterais (opacidade 10%) */}
        <div
          className="absolute inset-y-0 left-0 w-56 pointer-events-none opacity-10"
          aria-hidden="true"
          style={{
            backgroundImage:
              'repeating-linear-gradient(115deg, transparent 0 22px, #D4933B 22px 23px)',
          }}
        />
        <div
          className="absolute inset-y-0 right-0 w-56 pointer-events-none opacity-10"
          aria-hidden="true"
          style={{
            backgroundImage:
              'repeating-linear-gradient(65deg, transparent 0 22px, #D4933B 22px 23px)',
          }}
        />
        {/* Brilho radial quente sutil à direita */}
        <div
          className="absolute top-0 right-0 w-[560px] h-full pointer-events-none opacity-[0.07]"
          aria-hidden="true"
          style={{ background: 'radial-gradient(circle at 75% 40%, #E9B15C 0%, transparent 65%)' }}
        />

        <div className="max-w-[1200px] mx-auto px-6 relative h-[240px] flex items-center">
          <div className="grid grid-cols-1 lg:grid-cols-10 gap-8 items-center w-full">
            {/* Coluna esquerda (60%) */}
            <div className="lg:col-span-6">
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[#452C26] text-[11px] font-bold uppercase tracking-wider shadow-sm"
                style={{ backgroundColor: '#D4933B' }}
              >
                <span aria-hidden="true">★</span>
                Catálogo de Formações &amp; Guias
              </span>

              <h1
                id="catalogo-titulo"
                className="font-serif font-bold text-white text-4xl tracking-tight leading-tight mt-2.5"
                style={{ fontSize: 36 }}
              >
                Catálogo de Formações
              </h1>

              <p
                className="text-[#FAF8F5]/85 text-sm leading-relaxed mt-2"
                style={{ maxWidth: 520 }}
              >
                Soluções práticas em Direito de Família, Imigração e Prática Jurídica coordenadas
                pela Dra. Jacqueline Jabour Vilalba.
              </p>
            </div>

            {/* Coluna direita (40%): cartão editorial translúcido de curadoria */}
            <div className="lg:col-span-4 lg:justify-self-end w-full max-w-[380px]">
              <div
                className="rounded-xl p-[18px] pl-[22px] pr-[22px] relative overflow-hidden"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.04)',
                  border: '1px solid rgba(212, 147, 59, 0.35)',
                  borderRadius: 12,
                }}
              >
                <p
                  className="text-[#D4933B] font-bold uppercase"
                  style={{ fontSize: 10, letterSpacing: 1 }}
                >
                  Curadoria Dra. Jacqueline Jabour Vilalba
                </p>

                <div className="grid grid-cols-3 items-stretch mt-3 -mx-1.5" role="list">
                  {[
                    { value: '★ 4.9/5', label: 'Avaliação' },
                    { value: 'Minutas', label: '& Checklists' },
                    { value: '+100 pts', label: 'Fidelidade JV' },
                  ].map((item, idx) => (
                    <div
                      key={item.value}
                      role="listitem"
                      className={cn(
                        'flex flex-col items-center justify-start text-center px-1.5 py-1',
                        idx > 0 && 'border-l border-[#D4933B]/30',
                      )}
                    >
                      <span className="text-[#D4933B] font-bold text-sm whitespace-nowrap">
                        {item.value}
                      </span>
                      <span className="text-[#FAF8F5]/70 text-[10px] leading-tight mt-0.5">
                        {item.label}
                      </span>
                    </div>
                  ))}
                </div>

                <p
                  className="text-right text-[#D4933B]/80 -mb-1 mt-2"
                  style={{ fontFamily: "'Great Vibes', cursive", fontSize: 20 }}
                  aria-hidden="true"
                >
                  Dra. Jacqueline Jabour Vilalba
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── BARRA DE FILTROS FLUTUANTE (meio banner / meio marfim) ──────── */}
      <div className="max-w-[1200px] mx-auto px-6 w-full relative z-10" style={{ marginTop: -28 }}>
        <div
          className="bg-white flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3"
          style={{
            borderRadius: 12,
            padding: '12px 20px',
            boxShadow: '0 8px 24px rgba(69, 44, 38, 0.08)',
            border: '1px solid rgba(212, 147, 59, 0.25)',
          }}
        >
          {/* Abas de perfil */}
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
                    'rounded-full font-semibold transition-colors px-3.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4933B] motion-reduce:transition-none',
                    isActive
                      ? 'bg-[#D4933B] text-[#452C26]'
                      : 'bg-[#452C26]/5 text-[#452C26]/80 hover:bg-[#452C26]/10 hover:text-[#452C26]',
                  )}
                  style={{ height: 32, fontSize: 12 }}
                >
                  {option.label}
                </button>
              )
            })}
          </div>

          {/* Dropdown de formatos */}
          <div className="relative sm:shrink-0">
            <label htmlFor="formato-select" className="sr-only">
              Filtrar por formato
            </label>
            <select
              id="formato-select"
              value={formatFilter}
              onChange={(e) => setFormatFilter(e.target.value as CourseFormat | 'all')}
              className="appearance-none bg-white text-[#452C26] font-medium rounded-lg pl-3 pr-8 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#D4933B] w-full sm:w-auto"
              style={{ height: 34, fontSize: 12, border: '1px solid rgba(212, 147, 59, 0.35)' }}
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

          {/* Pesquisa */}
          <div className="relative sm:shrink-0">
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
              className="bg-white text-[#452C26] placeholder:text-[#452C26]/50 rounded-lg pl-9 pr-3 w-full sm:w-[260px] focus:outline-none focus:ring-2 focus:ring-[#D4933B]"
              style={{ height: 34, fontSize: 12, border: '1px solid rgba(212, 147, 59, 0.35)' }}
            />
          </div>
        </div>
      </div>

      {/* ── GRELHA DOS CARTÕES (#FAF8F5) ────────────────────────────────── */}
      <main
        id="main"
        className="flex-1 max-w-[1200px] mx-auto px-6 w-full"
        style={{ marginTop: 28 }}
      >
        <p className="text-[#452C26]/70" style={{ fontSize: 13 }} aria-live="polite">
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
