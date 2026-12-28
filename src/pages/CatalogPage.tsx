import React, { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, Users, BookOpen, GraduationCap } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { CatalogCard } from '@/components/CatalogCard'
import { cn } from '@/lib/utils'
import { COURSES_DATA, type CourseFormat, type CourseProfile } from '@/data/courses'
import { useSelectedProfile } from '@/hooks/use-selected-profile'

const PROFILE_OPTIONS: { id: CourseProfile | 'all'; label: string }[] = [
  { id: 'all', label: 'Todos' },
  { id: 'advogado', label: 'Sou Advogado(a)' },
  { id: 'imigrante', label: 'Sou Imigrante' },
  { id: 'familia-maes', label: 'Família & Mães' },
]

const FORMAT_OPTIONS: { id: CourseFormat | 'all'; label: string }[] = [
  { id: 'all', label: 'Todos os Formatos' },
  { id: 'formacao-completa', label: 'Formações Completas & Especializações' },
  { id: 'guia-rapido', label: 'Guias Práticos & Formulários' },
]

const isCourseFormat = (value: string | null): value is CourseFormat =>
  value === 'formacao-completa' || value === 'guia-rapido'

const normalize = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')

interface CatalogPageProps {
  /** Perfil ativo partilhado com a Home (localStorage). Opcional: quando omitido,
   * o valor é lido/escrito diretamente no hook partilhado use-selected-profile. */
  selectedProfile?: CourseProfile | null
  onChangeProfile?: (p: CourseProfile | null) => void
}

export const CatalogPage: React.FC<CatalogPageProps> = (props) => {
  // Props opcionais com fallback no hook partilhado (mesma chave localStorage
  // 'jv-academy-selected-profile'), mantendo a sincronização Home ↔ catálogo
  const fallback = useSelectedProfile()
  const selectedProfile = props.selectedProfile ?? fallback.selectedProfile
  const onChangeProfile = props.onChangeProfile ?? fallback.setSelectedProfile
  const [searchParams, setSearchParams] = useSearchParams()
  const [search, setSearch] = useState('')

  // Formato vem da URL (?formato=...); perfil do estado partilhado Home ↔ Catálogo
  const formatParam = searchParams.get('formato')
  const format: CourseFormat | 'all' = isCourseFormat(formatParam) ? formatParam : 'all'

  const handleFormat = (value: CourseFormat | 'all') => {
    const next = new URLSearchParams(searchParams)
    if (value === 'all') next.delete('formato')
    else next.set('formato', value)
    setSearchParams(next, { replace: true })
  }

  const clearFilters = () => {
    onChangeProfile(null)
    setSearchParams({}, { replace: true })
    setSearch('')
  }

  const filteredCourses = useMemo(() => {
    const query = normalize(search.trim())
    return COURSES_DATA.filter((course) => {
      const matchesProfile = !selectedProfile || course.profiles.includes(selectedProfile)
      const matchesFormat = format === 'all' || course.format === format
      const haystack = normalize(
        `${course.title} ${course.objective} ${course.subtitle} ${course.shortTitle}`,
      )
      const matchesSearch = !query || haystack.includes(query)
      return matchesProfile && matchesFormat && matchesSearch
    })
  }, [selectedProfile, format, search])

  const hasFilters = Boolean(selectedProfile) || format !== 'all' || search.trim().length > 0

  return (
    <main id="main" className="flex-1 bg-[#FAF8F5]">
      {/* ── TOPO COMPACTO #452C26: filtros duplos + busca ──────────────── */}
      <section className="w-full bg-[#452C26] border-b border-[#D4933B]/20 px-4 sm:px-6 lg:px-8 pt-9 pb-8">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="flex flex-col gap-2">
            <div className="inline-flex items-center gap-2 text-[#D4933B] text-xs font-bold tracking-widest uppercase">
              <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
              Catálogo Completo
            </div>
            <h1 className="font-serif font-bold text-3xl sm:text-4xl text-white tracking-tight">
              Cursos JV - Academy
            </h1>
            <p className="text-sm text-[#FAF8F5]/85 max-w-2xl">
              Formações completas e guias práticos em Direito de Família e Imigração, coordenados
              pela Dra. Jacqueline Jabour Vilalba.
            </p>
          </div>

          {/* Filtro por perfil (sincronizado com a Home) */}
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#D4933B] uppercase tracking-wider mb-2">
              <Users className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Filtrar por perfil</span>
            </div>
            <div
              className="flex flex-wrap gap-2"
              role="group"
              aria-label="Filtrar cursos por perfil"
            >
              {PROFILE_OPTIONS.map((option) => {
                const active =
                  option.id === 'all' ? selectedProfile === null : selectedProfile === option.id
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onChangeProfile(option.id === 'all' ? null : option.id)}
                    className={cn(
                      'px-4 py-2 rounded-full text-xs sm:text-sm font-semibold border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4933B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#452C26]',
                      active
                        ? 'bg-[#D4933B] text-[#1E120F] border-[#D4933B] shadow-md'
                        : 'bg-transparent text-white/90 border-white/25 hover:border-[#D4933B] hover:text-[#D4933B]',
                    )}
                  >
                    {option.label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Filtro por formato + busca por palavra-chave */}
          <div className="flex flex-col lg:flex-row lg:items-end gap-4 lg:gap-6">
            <div className="flex-1">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#D4933B] uppercase tracking-wider mb-2">
                <GraduationCap className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Filtrar por formato</span>
              </div>
              <div
                className="flex flex-wrap gap-2"
                role="group"
                aria-label="Filtrar cursos por formato"
              >
                {FORMAT_OPTIONS.map((option) => {
                  const active = format === option.id
                  return (
                    <button
                      key={option.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => handleFormat(option.id)}
                      className={cn(
                        'px-4 py-2 rounded-full text-xs sm:text-sm font-semibold border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4933B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#452C26]',
                        active
                          ? 'bg-[#D4933B] text-[#1E120F] border-[#D4933B] shadow-md'
                          : 'bg-transparent text-white/90 border-white/25 hover:border-[#D4933B] hover:text-[#D4933B]',
                      )}
                    >
                      {option.label}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="w-full lg:max-w-sm">
              <label
                htmlFor="catalogo-busca"
                className="flex items-center gap-2 text-xs font-semibold text-[#D4933B] uppercase tracking-wider mb-2"
              >
                <Search className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Busca rápida</span>
              </label>
              <Input
                id="catalogo-busca"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder='Ex: "CPCJ", "Visto", "Regulação Parental"...'
                autoComplete="off"
                className="bg-white/10 border-white/25 text-white placeholder:text-white/50 focus-visible:ring-[#D4933B] focus-visible:border-[#D4933B] h-11 rounded-xl"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ── GRADE DE CURSOS ────────────────────────────────────────────── */}
      <section className="w-full py-12 sm:py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8 gap-4 flex-wrap">
            <p className="text-sm text-[#2D3748]" aria-live="polite">
              <strong className="text-[#452C26]">{filteredCourses.length}</strong>{' '}
              {filteredCourses.length === 1 ? 'curso encontrado' : 'cursos encontrados'}
              {hasFilters && <span className="text-[#2D3748]/70"> com os filtros ativos</span>}
            </p>
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="text-xs font-semibold text-[#D4933B] hover:text-[#BE7F2F] underline underline-offset-2"
              >
                Limpar todos os filtros
              </button>
            )}
          </div>

          {filteredCourses.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-3xl border border-[#D4933B]/20 max-w-xl mx-auto">
              <Search className="w-10 h-10 text-[#D4933B] mx-auto mb-4" aria-hidden="true" />
              <h2 className="font-serif font-bold text-xl text-[#452C26] mb-2">
                Nenhum curso encontrado
              </h2>
              <p className="text-sm text-[#2D3748]/80 mb-6">
                Tente remover algum filtro ou buscar por outra palavra-chave.
              </p>
              <Button
                type="button"
                onClick={clearFilters}
                className="bg-[#D4933B] hover:bg-[#BE7F2F] text-[#1E120F] font-semibold rounded-xl"
              >
                Limpar filtros
              </Button>
            </div>
          ) : (
            <div
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 sm:gap-9"
              role="list"
              aria-label="Cursos do catálogo"
            >
              {filteredCourses.map((course) => (
                <CatalogCard key={course.id} course={course} />
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  )
}
