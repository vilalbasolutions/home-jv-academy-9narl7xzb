import { Header } from '@/components/Header'
import { FooterTrustBar } from '@/components/FooterTrustBar'
import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { CourseEditorManager } from '@/components/admin/CourseEditorManager'

/** Etapa B — página do editor completo de cursos em /admin/gestao-cursos. */
export function CourseEditorPage() {
  return (
    <div className="min-h-dvh bg-background">
      <Header />
      <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-8 sm:px-6 lg:py-12">
        <div className="mb-6 flex items-center gap-3">
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-sm font-medium text-[#452C26]/70 transition-colors hover:bg-[#452C26]/5 hover:text-[#452C26] focus-visible:outline-2 focus-visible:outline-[#D4933B]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Voltar ao painel
          </Link>
        </div>
        <header className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#D4933B]">
            Painel de Administração
          </p>
          <h1 className="mt-2 font-serif text-3xl font-bold text-[#452C26] sm:text-4xl">
            Gestão de Cursos
          </h1>
          <p className="mt-1 text-sm text-[#452C26]/70">
            Crie, edite e publique as formações — capa, vendas, módulos/aulas e certificado.
          </p>
        </header>
        <CourseEditorManager />
      </main>
      <FooterTrustBar />
    </div>
  )
}
