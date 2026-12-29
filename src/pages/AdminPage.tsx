import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AdminTopBar } from '@/components/admin/AdminTopBar'
import { AdminContentsPage } from '@/pages/AdminContentsPage'
import { InvoicingTab } from '@/components/admin/InvoicingTab'
import { AudiencesManager } from '@/components/admin/AudiencesManager'
import { Button } from '@/components/ui/button'
import { COURSES_DATA } from '@/data/courses'
import {
  BellRing,
  BookOpen,
  Megaphone,
  Settings,
  Star,
  SlidersHorizontal,
  Wallet,
} from 'lucide-react'
import { isFinanceRole, getAuthRole } from '@/services/jvFinancialService'

type AdminTab =
  | 'faturacao'
  | 'cursos'
  | 'conteudos'
  | 'avaliacoes'
  | 'sistema'
  | 'financeiro'
  | 'configuracoes'

const SIDEBAR_LINKS: { id: AdminTab; label: string; icon: React.ElementType }[] = [
  { id: 'faturacao', label: 'Faturação Pendente', icon: BellRing },
  { id: 'cursos', label: 'Gerir Cursos', icon: BookOpen },
  { id: 'conteudos', label: 'Conteúdos Gratuitos', icon: Megaphone },
  { id: 'avaliacoes', label: 'Moderar Avaliações', icon: Star },
  { id: 'financeiro', label: 'Financeiro', icon: Wallet },
  { id: 'sistema', label: 'Sistema & Configurações', icon: Settings },
  { id: 'configuracoes', label: 'Identidade & Home', icon: SlidersHorizontal },
]

const TAB_LABELS: Record<AdminTab, string> = {
  faturacao: 'Central de Notificações',
  cursos: 'Gerir Cursos',
  conteudos: 'Conteúdos Gratuitos',
  avaliacoes: 'Moderar Avaliações',
  sistema: 'Sistema & Configurações',
  financeiro: 'Financeiro',
  configuracoes: 'Configurações da Plataforma',
}

/* ─── Aba: Gerir Cursos ────────────────────────────────────────────────── */

const CoursesTab: React.FC = () => {
  const navigate = useNavigate()
  return (
    <div className="space-y-5">
      <Button
        type="button"
        onClick={() => navigate('/admin/gestao-cursos')}
        className="bg-[#D4933B] hover:bg-[#C2822F] text-white h-11"
      >
        Abrir Gestão de Cursos (Editor Completo)
      </Button>
      <section aria-labelledby="cursos-heading" className="space-y-4">
        <h2 id="cursos-heading" className="font-serif text-xl font-bold text-coffee">
          Cursos publicados
        </h2>
        <p className="max-w-2xl text-sm text-lead-muted">
          O catálogo de formações é mantido no ficheiro de conteúdo oficial (
          <code className="rounded bg-ivory-darker px-1">src/data/courses-data.ts</code>), aprovado
          pela Dra. Jacqueline. Abaixo, a lista do que está publicado:
        </p>
        <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {COURSES_DATA.map((course) => (
            <li
              key={course.slug}
              className="flex items-center justify-between gap-3 rounded-xl border border-coffee/10 bg-white px-4 py-3"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-coffee">{course.title}</p>
                <p className="text-xs text-lead-muted">
                  {course.hours}h · {course.level} ·{' '}
                  {course.price.toLocaleString('pt-PT', { style: 'currency', currency: 'EUR' })}
                </p>
              </div>
              <Button
                asChild
                size="sm"
                variant="outline"
                className="shrink-0 rounded-lg border-gold text-gold-hover hover:bg-gold/10"
              >
                <Link to={`/curso/${course.slug}`}>Ver página</Link>
              </Button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}

/* ─── Aba: Moderar Avaliações ──────────────────────────────────────────── */

const ReviewsTab: React.FC = () => (
  <section aria-labelledby="avaliacoes-heading" className="space-y-4">
    <h2 id="avaliacoes-heading" className="font-serif text-xl font-bold text-coffee">
      Depoimentos publicados
    </h2>
    <p className="max-w-2xl text-sm text-lead-muted">
      As avaliações exibidas em cada curso são os depoimentos do conteúdo oficial — moderação
      manual: revise os textos abaixo antes de manter cada um publicado.
    </p>
    <ul className="space-y-3">
      {COURSES_DATA.flatMap((course) =>
        course.reviews.map((review) => ({
          key: `${course.slug}-${review.studentName}`,
          course,
          review,
        })),
      ).map(({ key, course, review }) => (
        <li key={key} className="rounded-xl border border-coffee/10 bg-white px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-0.5 text-gold" aria-hidden="true">
              {[1, 2, 3, 4, 5].map((i) => (
                <Star
                  key={i}
                  className={`h-3.5 w-3.5 ${i <= Math.round(review.stars) ? 'fill-gold' : 'opacity-35'}`}
                />
              ))}
            </span>
            <span className="sr-only">{review.stars} de 5 estrelas</span>
            <strong className="text-sm text-coffee">{review.studentName}</strong>
            <span className="text-xs text-lead-muted">em {course.shortTitle}</span>
          </div>
          <p className="mt-1 text-sm text-lead">“{review.comment}”</p>
        </li>
      ))}
    </ul>
  </section>
)

/* ─── Página ───────────────────────────────────────────────────────────── */

export function AdminPage() {
  const [tab, setTab] = useState<AdminTab>('faturacao')
  const [pendingCount, setPendingCount] = useState<number | null>(null)
  const navigate = useNavigate()
  const financeAllowed = isFinanceRole(getAuthRole())
  const superAdmin = getAuthRole() === 'super_admin'
  const sidebarLinks = SIDEBAR_LINKS.filter(
    (l) => (l.id !== 'financeiro' || financeAllowed) && (l.id !== 'configuracoes' || superAdmin),
  )

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <AdminTopBar />
      <main className="mx-auto flex w-full max-w-[1200px] flex-1 flex-col gap-6 px-4 py-8 sm:px-6 lg:flex-row lg:gap-8 lg:py-12">
        {/* Sidebar */}
        <aside
          aria-label="Navegação do painel de administração"
          className="w-full shrink-0 rounded-2xl bg-coffee p-4 shadow-md lg:sticky lg:top-24 lg:w-64 lg:self-start"
        >
          <nav>
            <ul className="flex flex-wrap gap-2 lg:flex-col">
              {sidebarLinks.map(({ id, label, icon: Icon }) => {
                const selected = tab === id
                return (
                  <li key={id} className="flex-1 lg:flex-none">
                    <button
                      type="button"
                      role="tab"
                      id={`admin-tab-${id}`}
                      aria-selected={selected}
                      aria-controls={`admin-panel-${tab}`}
                      onClick={() =>
                        id === 'configuracoes' ? navigate('/admin/configuracoes') : setTab(id)
                      }
                      className={`flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                        selected
                          ? 'bg-gold/20 text-gold-light'
                          : 'text-ivory/85 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                      <span className="min-w-0 flex-1">{label}</span>
                      {id === 'faturacao' && pendingCount !== null && pendingCount > 0 && (
                        <span
                          id="admin-badge-faturacao"
                          aria-label={`${pendingCount} faturas pendentes`}
                          className="rounded-full bg-gold px-2 py-0.5 text-[10px] font-bold text-coffee"
                        >
                          {pendingCount}
                        </span>
                      )}
                    </button>
                  </li>
                )
              })}
            </ul>
          </nav>
        </aside>

        {/* Conteúdo */}
        <div className="min-w-0 flex-1">
          <header className="mb-6">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">
              Painel de Administração
            </p>
            <h1 className="mt-2 font-serif text-3xl font-bold text-coffee sm:text-4xl">
              {TAB_LABELS[tab]}
            </h1>
          </header>

          <div
            role="tabpanel"
            id={`admin-panel-${tab}`}
            aria-labelledby={`admin-tab-${tab}`}
            className="rounded-3xl border border-coffee/10 bg-white p-5 shadow-sm sm:p-8"
          >
            {tab === 'faturacao' && <InvoicingTab onPendingCountChange={setPendingCount} />}
            {tab === 'cursos' && <CoursesTab />}
            {tab === 'conteudos' && <AdminContentsPage embedded />}
            {tab === 'avaliacoes' && <ReviewsTab />}
            {tab === 'financeiro' && (
              <div className="space-y-5">
                <p className="max-w-2xl text-sm text-lead-muted">
                  Módulo Financeiro Executivo: KPIs de faturação, fluxo de caixa e faturação manual
                  numa estrutura dedicada.
                </p>
                <Button
                  type="button"
                  onClick={() => navigate('/admin/financeiro')}
                  className="bg-[#1E6F50] hover:bg-[#175A42] text-white h-11"
                >
                  Abrir Gestão Financeira &amp; Fluxo de Caixa
                </Button>
              </div>
            )}
            {tab === 'sistema' && <AudiencesManager />}
          </div>
        </div>
      </main>
    </div>
  )
}
