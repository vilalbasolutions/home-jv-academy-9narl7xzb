import { useEffect, useMemo, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { Header } from '@/components/Header'
import { ClassroomDenied } from '@/components/ClassroomDenied'
import { ProtectedPlayer, type WatermarkInfo } from '@/components/ProtectedPlayer'
import { useClassroomCourse } from '@/hooks/use-classroom'
import { resolveLessonMedia } from '@/services/jvClassroomService'
import type { JvLesson, JvModule } from '@/services/jvCoursesService'
import { useAuth } from '@/hooks/use-auth'
import { BookOpen, FileDown, FileText, Loader2, PlayCircle } from 'lucide-react'

/** Sala de aula blindada — /curso/:slug/aula/:lessonId */
export function ClassroomPage() {
  const { slug, lessonId } = useParams<{ slug: string; lessonId: string }>()
  const { user, loading: authLoading } = useAuth()
  const { course, enrolled, loading, error } = useClassroomCourse(slug)
  const [media, setMedia] = useState<{
    videoUrl: string | null
    pdfs: { id: string; url: string }[]
  } | null>(null)
  const [mediaLoading, setMediaLoading] = useState(false)

  const modules: JvModule[] = course?.modules ?? []

  const currentLesson: JvLesson | null = useMemo(() => {
    if (!lessonId) return null
    for (const m of modules) {
      const l = m.lessons.find((x) => x.id === lessonId)
      if (l) return l
    }
    return null
  }, [lessonId, modules])

  useEffect(() => {
    if (!enrolled || !currentLesson) {
      setMedia(null)
      return
    }
    let active = true
    setMediaLoading(true)
    setMedia(null)
    resolveLessonMedia(currentLesson)
      .then((res) => {
        if (active) setMedia(res)
      })
      .catch(() => {
        if (active) setMedia({ videoUrl: null, pdfs: [] })
      })
      .finally(() => {
        if (active) setMediaLoading(false)
      })
    return () => {
      active = false
    }
  }, [enrolled, currentLesson])

  const watermark: WatermarkInfo = useMemo(
    () => ({
      name: user?.name || '',
      email: user?.email || '',
      nif: user?.id || '',
    }),
    [user],
  )

  if (authLoading || (loading && !error)) {
    return (
      <div className="min-h-dvh bg-[#FAF8F5] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#D4933B]" aria-label="Carregando" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-dvh bg-[#FAF8F5]">
        <Header />
        <main
          id="main"
          className="flex-1 flex items-center justify-center px-4 py-24 text-center space-y-4"
        >
          <div>
            <h1 className="font-serif text-2xl font-bold text-[#452C26]">Curso não disponível</h1>
            <p className="mt-2 text-sm text-[#2D3748]">{error}</p>
            <Link to="/cursos" className="mt-4 inline-block text-[#1E6F50] underline">
              Voltar ao catálogo
            </Link>
          </div>
        </main>
      </div>
    )
  }

  // Sem login → tela de login (não revela conteúdo)
  if (!user) return <Navigate to="/area-do-aluno" replace />

  // Sem matrícula ativa → tela de acesso negado
  if (!enrolled) {
    return (
      <div className="min-h-dvh bg-[#FAF8F5] flex flex-col">
        <Header />
        <ClassroomDenied kind="enrollment" courseTitle={course?.titulo} slug={slug} />
      </div>
    )
  }

  return (
    <div className="min-h-dvh bg-[#FAF8F5] flex flex-col">
      <Header />
      <main
        id="main"
        tabIndex={-1}
        className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12"
      >
        <nav aria-label="Trilha" className="text-xs text-[#2D3748]/70 mb-4">
          <Link
            to="/area-do-aluno"
            className="hover:text-[#D4933B] underline-offset-2 hover:underline"
          >
            Área do Aluno
          </Link>
          <span aria-hidden="true"> / </span>
          <Link
            to={`/curso/${slug}`}
            className="hover:text-[#D4933B] underline-offset-2 hover:underline"
          >
            {course?.titulo ?? 'Curso'}
          </Link>
          <span aria-hidden="true"> / </span>
          <span className="text-[#452C26] font-semibold">{currentLesson?.titulo ?? 'Aula'}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-8">
          {/* Sidebar: módulos e aulas */}
          <aside aria-label="Conteúdo do curso" className="space-y-4">
            {modules.map((mod) => (
              <section
                key={mod.id}
                className="bg-white rounded-2xl border border-[#D4933B]/40 shadow-sm overflow-hidden"
              >
                <h2 className="font-serif font-bold text-sm text-[#452C26] px-4 py-3 bg-[#FAF8F5] border-b border-[#F0E6D8]">
                  {mod.titulo}
                </h2>
                <ul>
                  {mod.lessons.map((lesson) => {
                    const active = lesson.id === currentLesson?.id
                    return (
                      <li key={lesson.id}>
                        <Link
                          to={`/curso/${slug}/aula/${lesson.id}`}
                          aria-current={active ? 'page' : undefined}
                          className={`flex items-center gap-2 px-4 py-2.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4933B] ${
                            active
                              ? 'bg-[#452C26]/5 text-[#452C26] font-semibold border-l-4 border-[#D4933B]'
                              : 'text-[#2D3748] hover:bg-[#FAF8F5] border-l-4 border-transparent'
                          }`}
                        >
                          <PlayCircle
                            className={`w-4 h-4 shrink-0 ${active ? 'text-[#D4933B]' : 'text-[#2D3748]/50'}`}
                            aria-hidden="true"
                          />
                          <span className="truncate">{lesson.titulo}</span>
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </section>
            ))}
            {modules.length === 0 && (
              <p className="text-sm text-[#2D3748] bg-white rounded-2xl border border-dashed border-[#D4933B]/50 p-6">
                As aulas deste curso ainda estão a ser preparadas.
              </p>
            )}
          </aside>

          {/* Conteúdo da aula */}
          <div className="space-y-6">
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#452C26]">
              {currentLesson?.titulo ?? 'Aula não encontrada'}
            </h1>

            {currentLesson ? (
              <>
                <div aria-label="Vídeo da aula">
                  {mediaLoading ? (
                    <div className="aspect-video w-full rounded-2xl bg-[#452C26]/10 flex items-center justify-center">
                      <Loader2
                        className="h-8 w-8 animate-spin text-[#D4933B]"
                        aria-label="Carregando vídeo"
                      />
                    </div>
                  ) : media?.videoUrl ? (
                    <ProtectedPlayer
                      src={media.videoUrl}
                      origem={currentLesson.video_origem === 'link' ? 'link' : 'arquivo'}
                      watermark={watermark}
                      title={currentLesson.titulo}
                    />
                  ) : (
                    <div className="aspect-video w-full rounded-2xl border border-dashed border-[#D4933B]/50 bg-white flex flex-col items-center justify-center gap-2 text-center px-6">
                      <BookOpen className="w-10 h-10 text-[#D4933B]" aria-hidden="true" />
                      <p className="text-sm text-[#2D3748]">
                        O vídeo desta aula ainda não foi publicado.
                      </p>
                    </div>
                  )}
                </div>

                {/* Texto de apoio */}
                {currentLesson.texto_apoio && (
                  <section
                    aria-label="Texto de apoio"
                    className="bg-white rounded-2xl border border-[#D4933B]/40 p-6 shadow-sm"
                  >
                    <h2 className="font-serif font-bold text-lg text-[#452C26] mb-3">
                      Texto de apoio
                    </h2>
                    <div className="text-sm text-[#2D3748] whitespace-pre-line leading-relaxed">
                      {currentLesson.texto_apoio}
                    </div>
                  </section>
                )}

                {/* Materiais em PDF (URL assinada temporária) */}
                {media?.pdfs && media.pdfs.length > 0 && (
                  <section
                    aria-label="Materiais de apoio em PDF"
                    className="bg-white rounded-2xl border border-[#D4933B]/40 p-6 shadow-sm"
                  >
                    <h2 className="font-serif font-bold text-lg text-[#452C26] mb-4">
                      Materiais para download
                    </h2>
                    <ul className="space-y-3">
                      {media.pdfs.map((pdf) => (
                        <li key={pdf.id}>
                          <a
                            href={pdf.url}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center gap-3 rounded-xl border border-[#D4933B]/40 bg-[#FAF8F5] px-4 py-3 text-sm font-semibold text-[#452C26] hover:bg-[#D4933B]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4933B]"
                          >
                            <FileText className="w-5 h-5 text-[#D4933B]" aria-hidden="true" />
                            <span className="flex-1">Documento de apoio</span>
                            <FileDown className="w-4 h-4" aria-hidden="true" />
                            <span className="sr-only">abre em nova janela</span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
              </>
            ) : (
              <p className="text-sm text-[#2D3748]">
                Selecione uma aula na lista ao lado para começar.
              </p>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
