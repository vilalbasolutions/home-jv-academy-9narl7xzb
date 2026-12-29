/* Main App Component - Handles routing (using react-router-dom), query client and other providers - use this file to add all routes */
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Toaster } from '@/components/ui/toaster'
import { Toaster as Sonner } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import Index from './pages/Index'
import NotFound from './pages/NotFound'
import Layout from './components/Layout'
import CatalogPage from './pages/CatalogPage'
import { CourseDetailPage } from './pages/CourseDetailPage'
import { FreeContentsPage } from './pages/FreeContentsPage'
import { ContentDetailPage } from './pages/ContentDetailPage'
import { AdminContentsPage } from './pages/AdminContentsPage'
import { AdminPage } from './pages/AdminPage'
import { CourseEditorPage } from './pages/CourseEditorPage'
import { FinanceiroPage } from './pages/FinanceiroPage'
import { CheckoutPage } from './pages/CheckoutPage'
import { StudentAreaPage } from './pages/StudentAreaPage'
import { ClassroomPage } from './pages/ClassroomPage'
import { SessionKickedBanner } from './components/SessionKickedBanner'

// ONLY IMPORT AND RENDER WORKING PAGES, NEVER ADD PLACEHOLDER COMPONENTS OR PAGES IN THIS FILE
// AVOID REMOVING ANY CONTEXT PROVIDERS FROM THIS FILE (e.g. TooltipProvider, Toaster, Sonner)

const App = () => (
  <BrowserRouter>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <SessionKickedBanner />
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Index />} />
          <Route path="/cursos" element={<CatalogPage />} />
          <Route path="/curso/:slug" element={<CourseDetailPage />} />
          <Route path="/conteudos-gratuitos" element={<FreeContentsPage />} />
          <Route path="/conteudo/:slug" element={<ContentDetailPage />} />
          <Route path="/admin/conteudos" element={<AdminContentsPage />} />
          <Route path="/checkout/:cursoId" element={<CheckoutPage />} />
          <Route path="/area-do-aluno" element={<StudentAreaPage />} />
          <Route path="/curso/:slug/aula/:lessonId" element={<ClassroomPage />} />
          <Route path="/curso/:slug/aula" element={<ClassroomPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/admin/gestao-cursos" element={<CourseEditorPage />} />
          <Route path="/admin/financeiro" element={<FinanceiroPage />} />
          {/* ADD ALL CUSTOM ROUTES MUST BE ADDED HERE */}
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </TooltipProvider>
  </BrowserRouter>
)

export default App
