import React, { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ChevronLeft,
  ChevronDown,
  Star,
  Clock,
  BarChart,
  Check,
  FileText,
  Award,
  Sparkles,
  Users,
  Zap,
  ShieldCheck,
  Download,
  FileBadge,
  Coins,
  X,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Header } from '@/components/Header'
import { Course3DBox } from '@/components/Course3DBox'
import { cn } from '@/lib/utils'
import { COURSES_DATA, FORMAT_LABELS, PROFILE_LABELS, type Course } from '@/data/courses'
import { EnrollIntentModal } from '@/components/EnrollIntentModal'
import { CoursePresentationVideo } from '@/components/CoursePresentationVideo'
import { useCourseVideo } from '@/hooks/use-course-video'

/* ─── Sub-componentes ──────────────────────────────────────────────────── */

const GoldStars: React.FC<{ rating: number; className?: string }> = ({ rating, className }) => (
  <span className={cn('inline-flex items-center gap-0.5', className)} aria-hidden="true">
    {[1, 2, 3, 4, 5].map((i) => (
      <Star
        key={i}
        className={cn(
          'w-4 h-4',
          i <= Math.round(rating) ? 'fill-[#D4933B] text-[#D4933B]' : 'text-[#D4933B]/35',
        )}
      />
    ))}
  </span>
)

const ModuleAccordion: React.FC<{ modules: Course['modules'] }> = ({ modules }) => {
  const [openModule, setOpenModule] = useState<number | null>(0)
  // Acordeão: um módulo aberto por vez; clicar no módulo aberto recolhe-o

  return (
    <div className="space-y-3">
      {modules.map((module, index) => {
        const isOpen = openModule === index
        return (
          <div
            key={module.title}
            className="bg-white rounded-2xl border border-[#452C26]/10 overflow-hidden shadow-sm"
          >
            <button
              type="button"
              onClick={() => setOpenModule(isOpen ? null : index)}
              aria-expanded={isOpen}
              aria-controls={`modulo-${index}`}
              className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left hover:bg-[#FAF8F5] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#D4933B]"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="shrink-0 w-8 h-8 rounded-lg bg-[#D4933B]/15 border border-[#D4933B]/30 text-[#8a5a18] text-xs font-bold flex items-center justify-center">
                  {index + 1}
                </span>
                <div className="min-w-0">
                  <h4 className="font-serif font-bold text-[#452C26] text-sm sm:text-base leading-snug">
                    {module.title}
                  </h4>
                  <p className="text-xs text-[#2D3748]/75 mt-0.5">
                    {module.lessons.length} {module.lessons.length === 1 ? 'aula' : 'aulas'}
                  </p>
                </div>
              </div>
              <ChevronDown
                className={cn(
                  'w-5 h-5 shrink-0 text-[#D4933B] transition-transform duration-200',
                  isOpen && 'rotate-180',
                )}
                aria-hidden="true"
              />
            </button>

            {isOpen && (
              <div id={`modulo-${index}`} className="px-5 pb-4 pt-1 border-t border-[#FAF8F5]">
                <ul className="space-y-2.5 mt-2">
                  {module.lessons.map((lesson) => (
                    <li key={lesson.title} className="flex items-start gap-2.5 text-sm">
                      <Check
                        className="w-4 h-4 text-[#1E6F50] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <span className="text-[#2D3748] leading-snug">{lesson.title}</span>
                        {lesson.hasPdf && (
                          <span className="ml-2 inline-flex items-center gap-1 align-middle px-1.5 py-0.5 rounded-md bg-[#D4933B]/10 border border-[#D4933B]/30 text-[#8a5a18] text-[10px] font-bold uppercase tracking-wide whitespace-nowrap">
                            <FileText className="w-3 h-3" aria-hidden="true" />
                            {lesson.pdfLabel ?? 'Material em PDF incluído'}
                          </span>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

const PurchaseCard: React.FC<{ course: Course; onEnroll: () => void }> = ({ course, onEnroll }) => {
  const inclusions = [
    { icon: Zap, label: 'Acesso imediato ao conteúdo' },
    { icon: FileBadge, label: 'Certificado em PDF' },
    { icon: Download, label: 'Materiais de Apoio (PDFs, minutas e checklists)' },
    { icon: ShieldCheck, label: 'Garantia de 7 dias' },
    { icon: Coins, label: `Acúmulo de ${course.pointsJV} Pontos de Fidelidade JV` },
  ]

  return (
    <div className="bg-white rounded-2xl border-2 border-[#D4933B]/40 shadow-[0_8px_32px_rgba(69,44,38,0.12)] p-6 space-y-5">
      {/* Miniatura da caixa 3D */}
      <div
        className="rounded-xl border border-[#F0E6D8] py-4 flex items-center justify-center"
        style={{ background: 'linear-gradient(180deg, #FAF8F5 0%, #F0E6D8 100%)' }}
      >
        <Course3DBox course={course} />
      </div>

      <div>
        <div className="text-[11px] uppercase tracking-wider text-[#2D3748]/70 font-medium">
          Investimento
        </div>
        <div className="font-bold text-3xl text-[#452C26] tracking-tight">
          R$ {course.price.toLocaleString('pt-BR')}
        </div>
        {course.installments && (
          <div className="text-xs text-[#2D3748]/80 mt-0.5">{course.installments}</div>
        )}
      </div>

      <ul className="space-y-2.5 text-sm">
        {inclusions.map(({ icon: Icon, label }) => (
          <li key={label} className="flex items-start gap-2.5 text-[#2D3748]">
            <Icon className="w-4 h-4 text-[#D4933B] shrink-0 mt-0.5" aria-hidden="true" />
            <span className="leading-snug">{label}</span>
          </li>
        ))}
      </ul>

      <Button
        type="button"
        onClick={onEnroll}
        className="w-full bg-[#1E6F50] hover:bg-[#175A42] text-white font-bold text-sm sm:text-base h-12 py-3.5 rounded-xl shadow-md transition-all hover:scale-[1.02] active:scale-[0.98] focus-visible:ring-[#1E6F50]"
      >
        GARANTIR MINHA VAGA AGORA →
      </Button>

      <p className="text-[11px] text-center text-[#2D3748]/70">
        Compra segura · Garantia incondicional de 7 dias
      </p>
    </div>
  )
}

/* ─── Página ───────────────────────────────────────────────────────────── */

export const CourseDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>()
  const [enrollOpen, setEnrollOpen] = useState(false)
  const { videoUrl, loading: videoLoading } = useCourseVideo(slug)

  const course = COURSES_DATA.find((c) => c.slug === slug)

  if (!course) {
    return (
      <>
        <Header />
        <CourseNotFound slug={slug} />
      </>
    )
  }

  return (
    <>
      <Header />
      <main id="main" className="flex-1 bg-[#FAF8F5]">
        {/* ── CABEÇALHO DO CURSO (#452C26) ─────────────────────────────── */}
        <section className="w-full bg-[#452C26] border-b border-[#D4933B]/20 px-4 sm:px-6 lg:px-8 pt-8 pb-10 relative overflow-hidden">
          <div
            className="absolute top-0 right-0 w-96 h-96 rounded-full opacity-10 pointer-events-none"
            style={{ background: 'radial-gradient(circle, #D4933B 0%, transparent 70%)' }}
            aria-hidden="true"
          />

          <div className="max-w-7xl mx-auto relative">
            {/* Breadcrumb */}
            <nav aria-label="Caminho de navegação" className="mb-4">
              <ol className="flex items-center flex-wrap gap-1.5 text-xs sm:text-sm text-[#FAF8F5]/70">
                <li>
                  <Link
                    to="/"
                    className="hover:text-[#D4933B] transition-colors underline-offset-2 hover:underline"
                  >
                    Início
                  </Link>
                </li>
                <li aria-hidden="true" className="text-[#D4933B]/60">
                  ›
                </li>
                <li>
                  <Link
                    to="/cursos"
                    className="hover:text-[#D4933B] transition-colors underline-offset-2 hover:underline"
                  >
                    {course.category}
                  </Link>
                </li>
                <li aria-hidden="true" className="text-[#D4933B]/60">
                  ›
                </li>
                <li aria-current="page" className="text-[#D4933B] font-semibold">
                  {course.shortTitle}
                </li>
              </ol>
            </nav>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              {/* Esquerda: título, resumo, nota, coordenação, selo de pontos */}
              <div className="lg:col-span-7 space-y-4">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#D4933B]/20 border border-[#D4933B]/50 text-[#E5AF61] text-[10px] font-bold uppercase tracking-wider">
                    {course.tag}
                  </span>
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-white/10 border border-white/25 text-white/85 text-[10px] font-bold uppercase tracking-wider">
                    {course.level}
                  </span>
                </div>

                <h1 className="font-serif font-bold text-3xl sm:text-4xl lg:text-[2.7rem] text-white tracking-tight leading-tight">
                  {course.title}
                </h1>

                <p className="text-[#FAF8F5]/90 text-sm sm:text-base leading-relaxed max-w-2xl">
                  {course.subtitle}
                </p>

                <div className="flex items-center gap-2 flex-wrap">
                  <GoldStars rating={course.rating} />
                  <span className="text-white font-bold text-sm">{course.rating.toFixed(1)}</span>
                  <span className="text-[#FAF8F5]/70 text-sm">
                    ({course.ratingCount} avaliações)
                  </span>
                  <span className="text-[#D4933B]/60 mx-1" aria-hidden="true">
                    •
                  </span>
                  <span className="flex items-center gap-1.5 text-sm text-[#FAF8F5]/85">
                    <Clock className="w-4 h-4 text-[#D4933B]" aria-hidden="true" />
                    {course.hours}h de conteúdo
                  </span>
                </div>

                <p className="text-sm text-[#FAF8F5]/85">
                  Coordenação e Docência:{' '}
                  <strong className="text-[#D4933B]">Dra. Jacqueline Jabour Vilalba</strong>
                </p>

                <div className="inline-flex items-center gap-2 bg-[#D4933B]/15 border border-[#D4933B]/45 rounded-xl px-4 py-2.5">
                  <Sparkles className="w-4 h-4 text-[#D4933B]" aria-hidden="true" />
                  <span className="text-sm font-semibold text-[#E5AF61]">
                    +{course.pointsJV} Pontos JV ao concluir este curso
                  </span>
                </div>
              </div>

              {/* Direita: vídeo de apresentação da Dra. Jacqueline */}
              <div className="lg:col-span-5 w-full">
                <CoursePresentationVideo
                  videoUrl={videoUrl}
                  title={course.title}
                  loading={videoLoading}
                />
              </div>
            </div>
          </div>
        </section>

        {/* ── CORPO EM 2 COLUNAS (#FAF8F5) ─────────────────────────────── */}
        <section className="w-full py-10 sm:py-14 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Coluna principal (65%) */}
            <div className="lg:col-span-8 space-y-12 lg:space-y-14 min-w-0">
              {/* Sobre o curso & o que vai aprender */}
              <section aria-labelledby="o-que-vai-aprender">
                <h2
                  id="o-que-vai-aprender"
                  className="font-serif font-bold text-2xl sm:text-3xl text-[#452C26] mb-5"
                >
                  Sobre o Curso &amp; O Que Vai Aprender
                </h2>
                <div className="space-y-4 mb-6 text-sm sm:text-base text-[#2D3748] leading-relaxed">
                  <p>{course.objective}</p>
                  <p>
                    <strong className="text-[#452C26]">Público-alvo:</strong> {course.profileLabel}.{' '}
                    <strong className="text-[#452C26]">Formato:</strong>{' '}
                    {FORMAT_LABELS[course.format]} · {course.hours}h de conteúdo · nível{' '}
                    {course.level.toLowerCase()}.
                  </p>
                  <p>
                    <strong className="text-[#452C26]">Benefícios práticos:</strong> peças e minutas
                    prontas para usar no seu dia a dia profissional, com estratégia processual
                    comentada pela Dra. Jacqueline.
                  </p>
                </div>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
                  {course.learn.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-[#2D3748]">
                      <Check
                        className="w-4 h-4 text-[#D4933B] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span className="leading-snug">{item}</span>
                    </li>
                  ))}
                </ul>
              </section>

              {/* Conteúdo programático */}
              <section aria-labelledby="conteudo-programatico">
                <h2
                  id="conteudo-programatico"
                  className="font-serif font-bold text-2xl sm:text-3xl text-[#452C26] mb-5"
                >
                  Conteúdo Programático Detalhado
                </h2>
                <ModuleAccordion modules={course.modules} />
              </section>

              {/* Sobre a docente */}
              <section aria-labelledby="sobre-docente">
                <h2
                  id="sobre-docente"
                  className="font-serif font-bold text-2xl sm:text-3xl text-[#452C26] mb-5"
                >
                  Sobre a Docente
                </h2>
                <div className="bg-[#452C26] text-white rounded-3xl p-6 sm:p-8 relative overflow-hidden shadow-xl">
                  <div
                    className="absolute top-0 right-0 w-64 h-64 rounded-full opacity-10 pointer-events-none"
                    style={{ background: 'radial-gradient(circle, #D4933B 0%, transparent 70%)' }}
                    aria-hidden="true"
                  />
                  <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 relative">
                    <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-2xl overflow-hidden border-2 border-[#D4933B]/50 shadow-2xl shrink-0">
                      <img
                        src="https://img.usecurling.com/p/480/480?q=lawyer%20female%20office&color=orange"
                        alt="Dra. Jacqueline Jabour Vilalba"
                        width={480}
                        height={480}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="space-y-2.5 text-center sm:text-left">
                      <h3 className="font-serif font-bold text-xl text-white">
                        Dra. Jacqueline Jabour Vilalba
                      </h3>
                      <p className="text-xs text-[#D4933B] font-bold uppercase tracking-wider">
                        Coordenação Acadêmica &amp; Advogada
                      </p>
                      <p className="text-sm text-[#FAF8F5]/90 leading-relaxed">
                        {course.teacherBio}
                      </p>
                    </div>
                  </div>
                </div>
              </section>

              {/* Avaliações e depoimentos */}
              <section aria-labelledby="avaliacoes">
                <h2
                  id="avaliacoes"
                  className="font-serif font-bold text-2xl sm:text-3xl text-[#452C26] mb-5"
                >
                  Avaliações dos Alunos
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {course.reviews.map((t) => (
                    <figure
                      key={t.studentName}
                      className="bg-white rounded-2xl border border-[#452C26]/10 shadow-sm p-5 space-y-3"
                    >
                      <GoldStars rating={t.stars} />
                      <blockquote className="text-sm text-[#2D3748] leading-relaxed">
                        “{t.comment}”
                      </blockquote>
                      <figcaption className="flex items-center gap-2.5 pt-1">
                        <span className="w-9 h-9 rounded-full bg-[#452C26] text-[#D4933B] font-serif font-bold text-sm flex items-center justify-center shrink-0">
                          {t.studentName
                            .split(' ')
                            .map((n) => n[0])
                            .slice(0, 2)
                            .join('')}
                        </span>
                        <div>
                          <div className="text-sm font-bold text-[#452C26]">{t.studentName}</div>
                          <div className="text-xs text-[#2D3748]/75 flex items-center gap-1">
                            <Users className="w-3 h-3 text-[#D4933B]" aria-hidden="true" />
                            {PROFILE_LABELS[t.profile]}
                          </div>
                        </div>
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </section>
            </div>

            {/* Cartão lateral fixo de compra (35% — sticky no desktop) */}
            <aside className="lg:col-span-4 lg:sticky lg:top-24" aria-label="Matrícula do curso">
              <PurchaseCard course={course} onEnroll={() => setEnrollOpen(true)} />
            </aside>
          </div>
        </section>

        <EnrollIntentModal
          open={enrollOpen}
          onClose={() => setEnrollOpen(false)}
          courseSlug={course.slug}
          courseTitle={course.title}
          coursePrice={course.price}
          jvPoints={course.pointsJV}
        />
      </main>
    </>
  )
}

/* ─── 404 elegante para slug inexistente ───────────────────────────────── */

const CourseNotFound: React.FC<{ slug?: string }> = ({ slug }) => (
  <main
    id="main"
    className="flex-1 flex items-center justify-center bg-[#FAF8F5] px-4 py-20 min-h-[60vh]"
  >
    <div className="text-center max-w-lg bg-white rounded-3xl border border-[#D4933B]/25 shadow-[0_8px_32px_rgba(69,44,38,0.10)] p-10 space-y-5">
      <div className="w-14 h-14 mx-auto rounded-2xl bg-[#D4933B]/15 border border-[#D4933B]/40 flex items-center justify-center">
        <X className="w-7 h-7 text-[#D4933B]" aria-hidden="true" />
      </div>
      <p className="text-xs font-bold tracking-widest text-[#D4933B] uppercase">Erro 404</p>
      <h1 className="font-serif font-bold text-2xl sm:text-3xl text-[#452C26]">
        Curso não encontrado
      </h1>
      <p className="text-sm text-[#2D3748]/85 leading-relaxed">
        {slug
          ? `Não encontrámos nenhum curso com o identificador "${slug}".`
          : 'Não encontrámos o curso procurado.'}{' '}
        Ele pode ter sido renomeado ou ainda não foi publicado.
      </p>
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
        <Button
          asChild
          className="bg-[#1E6F50] hover:bg-[#175A42] text-white font-semibold rounded-xl h-11 px-6"
        >
          <Link to="/cursos">
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            Voltar ao Catálogo
          </Link>
        </Button>
        <Button
          asChild
          variant="outline"
          className="border-[#452C26] text-[#452C26] hover:bg-[#452C26]/5 font-semibold rounded-xl h-11 px-6"
        >
          <Link to="/">Voltar ao Início</Link>
        </Button>
      </div>
    </div>
  </main>
)
