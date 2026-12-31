/* Main App Component - Handles routing (using react-router-dom), query client and other providers - use this file to add all routes */
import { useEffect, useState, type ReactElement, type ReactNode } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import { Toaster } from '@/components/ui/toaster'
import { Toaster as Sonner } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import { Loader2 } from 'lucide-react'
import { ErrorBoundary } from './components/ErrorBoundary'
import Index from './pages/Index'
import NotFound from './pages/NotFound'
import Layout from './components/Layout'
import CatalogPage from './pages/CatalogPage'
import { CourseDetailPage } from './pages/CourseDetailPage'
import { FreeContentsPage } from './pages/FreeContentsPage'
import { ContentDetailPage } from './pages/ContentDetailPage'
import { AdminContentsPage } from './pages/AdminContentsPage'
import { CourseEditorPage } from './pages/CourseEditorPage'
import { FinanceiroPage } from './pages/FinanceiroPage'
import { AdminSettingsPage } from './pages/AdminSettingsPage'
import { AdminModulesPage } from './pages/AdminModulesPage'
import { AdminEmPreparacaoPage } from './pages/AdminEmPreparacaoPage'
import { EstudioProducaoPage } from './pages/EstudioProducaoPage'
import { AdminVideosPage } from './pages/AdminVideosPage'
import { VideosPage } from './pages/VideosPage'
import { CheckoutPage } from './pages/CheckoutPage'
import { CheckoutConfirmPage } from './pages/CheckoutConfirmPage'
import { StudentAreaPage } from './pages/StudentAreaPage'
import { ClassroomPage } from './pages/ClassroomPage'
import { PrivacyPage, TermsPage } from './pages/LegalPages'
import { SessionKickedBanner } from './components/SessionKickedBanner'
import { ReferralBindWatcher } from './components/ReferralBindWatcher'
import { AdminLoginGate } from '@/components/admin/AdminLoginGate'
import { AdminFontScope, withAdminFontScope } from '@/components/admin/AdminFontScope'
import { useAuth } from '@/hooks/use-auth'
import { getAuthRole } from '@/services/jvFinancialService'
import { domainMode, isAdminRole, type DomainMode } from '@/lib/adminDomain'

// ONLY IMPORT AND RENDER WORKING PAGES, NEVER ADD PLACEHOLDER COMPONENTS OR PAGES IN THIS FILE
// AVOID REMOVING ANY CONTEXT PROVIDERS FROM THIS FILE (e.g. TooltipProvider, Toaster, Sonner)

/* ─── Detecção reativa do domínio ────────────────────────────────────────── */

/** Hook que devolve o modo do domínio e reage a navegação/mudanças de URL. */
function useDomainMode(): DomainMode {
  const [mode, setMode] = useState<DomainMode>(() => domainMode())
  useEffect(() => {
    const sync = () => setMode(domainMode())
    window.addEventListener('popstate', sync)
    window.addEventListener('hashchange', sync)
    return () => {
      window.removeEventListener('popstate', sync)
      window.removeEventListener('hashchange', sync)
    }
  }, [])
  return mode
}

/* ─── Bloqueio no domínio público ────────────────────────────────────────── */

/**
 * Em jvacademy.pt / www.jvacademy.pt, qualquer rota /admin/* e /controle
 * redireciona imediatamente para a Home.
 */
function PublicAdminBlock() {
  return <Navigate to="/" replace />
}

/** Envolve um elemento do painel com o bloqueio do domínio público. */
function adminGate(element: ReactElement) {
  return <AdminHostGate>{element}</AdminHostGate>
}

function AdminHostGate({ children }: { children: ReactNode }) {
  const mode = useDomainMode()
  if (mode === 'public') return <PublicAdminBlock />
  return <>{children}</>
}

/**
 * Em controle.jvacademy.pt, nenhuma página de vendas é exibida: qualquer rota
 * pública cai na entrada do painel (login admin ou /admin/financeiro).
 */
function PublicHostGate({ children }: { children: ReactNode }) {
  const mode = useDomainMode()
  if (mode === 'admin') return <ControleEntry />
  return <>{children}</>
}

/** Envolve uma página pública com o gate do subdomínio admin. */
function pub(element: ReactElement) {
  return <PublicHostGate>{element}</PublicHostGate>
}

/** Envolve uma rota do painel com escopo de tipografia + barreira de erro. */
function safeGate(element: ReactElement) {
  return <ErrorBoundary>{withAdminFontScope(adminGate(element))}</ErrorBoundary>
}

/** Envolve a entrada /controle com escopo de tipografia + barreira de erro. */
function safeControle() {
  return (
    <ErrorBoundary>
      <AdminFontScope>
        <ControleEntry />
      </AdminFontScope>
    </ErrorBoundary>
  )
}

/* ─── Entrada do painel (controle.jvacademy.pt e /controle em preview) ────── */

/** Spinner de fundo castanho enquanto o authStore hidrata. */
const AdminAuthLoading = () => (
  <main id="main" className="flex min-h-dvh items-center justify-center bg-[#452C26]" role="status">
    <Loader2 className="h-8 w-8 animate-spin text-[#D4933B]" aria-hidden="true" />
    <span className="sr-only">A verificar credenciais…</span>
  </main>
)

/**
 * Porta de entrada do subdomínio admin:
 *  - sem sessão → tela exclusiva de login administrativo (nunca páginas de vendas);
 *  - cargo autorizado (super_admin/docente/financeiro) → /admin (página de módulos);
 *  - cargo "aluno" → aviso exato de bloqueio.
 */
function ControleEntry() {
  const { user, loading: authLoading } = useAuth()
  const mode = useDomainMode()
  const navigate = useNavigate()

  if (mode === 'public') return <PublicAdminBlock />
  if (authLoading) return <AdminAuthLoading />

  if (user) {
    const role = getAuthRole()
    if (!isAdminRole(role)) {
      return (
        <main
          id="main"
          className="flex min-h-dvh items-center justify-center bg-[#452C26] px-4 py-16"
        >
          <div className="max-w-lg space-y-4 rounded-3xl border border-red-300/40 bg-[#36221E] p-10 text-center shadow-[0_16px_48px_rgba(0,0,0,0.35)]">
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#D4933B]">
              Acesso Restrito
            </p>
            <h1 className="font-serif text-2xl font-bold text-[#FAF8F5] sm:text-3xl">
              Acesso Restrito • Controle JV - Academy
            </h1>
            <p role="alert" className="text-sm font-medium text-red-200">
              Acesso restrito à equipa de gestão. Utilize jvacademy.pt para aceder às suas aulas.
            </p>
          </div>
        </main>
      )
    }
    return <Navigate to="/admin" replace />
  }

  // Login bem-sucedido (ou troca de senha concluída) com cargo autorizado:
  // entra na página total de módulos do Controle, não direto no Financeiro.
  return <AdminLoginGate onAuthed={() => navigate('/admin', { replace: true })} />
}

const App = () => (
  <BrowserRouter>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <SessionKickedBanner />
      <ReferralBindWatcher />
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={pub(<Index />)} />
          <Route path="/cursos" element={pub(<CatalogPage />)} />
          <Route path="/curso/:slug" element={pub(<CourseDetailPage />)} />
          <Route path="/videos" element={pub(<VideosPage />)} />
          <Route path="/conteudos-gratuitos" element={pub(<FreeContentsPage />)} />
          <Route path="/conteudo/:slug" element={pub(<ContentDetailPage />)} />
          <Route path="/checkout/:cursoId" element={pub(<CheckoutPage />)} />
          <Route path="/checkout/confirmacao" element={pub(<CheckoutConfirmPage />)} />
          <Route path="/area-do-aluno" element={pub(<StudentAreaPage />)} />
          <Route path="/curso/:slug/aula/:lessonId" element={pub(<ClassroomPage />)} />
          <Route path="/curso/:slug/aula" element={pub(<ClassroomPage />)} />
          {/* Legais — Etapa Final B (textos de jv_settings com fallback padrão) */}
          <Route path="/privacidade" element={pub(<PrivacyPage />)} />
          <Route path="/termos" element={pub(<TermsPage />)} />
          {/* Painel administrativo: bloqueado no domínio público de produção */}
          <Route path="/admin" element={safeGate(<AdminModulesPage />)} />
          <Route path="/admin/videos" element={safeGate(<AdminVideosPage />)} />
          <Route path="/admin/conteudos" element={safeGate(<AdminContentsPage />)} />
          <Route path="/admin/gestao-cursos" element={safeGate(<CourseEditorPage />)} />
          <Route path="/admin/financeiro" element={safeGate(<FinanceiroPage />)} />
          <Route path="/admin/configuracoes" element={safeGate(<AdminSettingsPage />)} />
          <Route path="/admin/estudio-producao" element={safeGate(<EstudioProducaoPage />)} />
          <Route path="/controle" element={safeControle()} />
          {/* ADD ALL CUSTOM ROUTES MUST BE ADDED HERE */}
        </Route>
        <Route
          path="*"
          element={
            <PublicHostGate>
              <NotFound />
            </PublicHostGate>
          }
        />
      </Routes>
    </TooltipProvider>
  </BrowserRouter>
)

export default App
