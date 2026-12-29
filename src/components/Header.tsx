import React, { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { BookOpen, Menu, X, GraduationCap, ArrowRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { smoothScrollTo } from '@/components/SmoothScroll'
import { usePlatformSettings } from '@/hooks/use-platform-settings'
import { jvSettingsFileUrl } from '@/services/jvSettingsService'

interface HeaderProps {
  /** Abre o modal "Área do Aluno" (Home). Sem ele, navega para /area-do-aluno. */
  onOpenStudentArea?: () => void
  /** Abre o modal de matrícula (Home). Sem ele, navega para /cursos. */
  onOpenEnrollModal?: () => void
}

export const Header: React.FC<HeaderProps> = ({ onOpenStudentArea, onOpenEnrollModal }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const settings = usePlatformSettings()
  const logoUrl = jvSettingsFileUrl(settings.id, settings.logoFile)
  const platformName = settings.platformName
  const isHome = location.pathname === '/'

  const navLinks: { label: string; to: string; targetId?: string; kind?: 'route' }[] = [
    { label: 'Cursos', to: '/cursos', kind: 'route' },
    { label: 'Conteúdos Gratuitos', to: '/conteudos-gratuitos', kind: 'route' },
    { label: 'Mentoria', to: '/', targetId: 'mentoria' },
    { label: 'Sobre Nós', to: '/', targetId: 'sobre-dra-jacqueline' },
  ]

  const isLinkActive = (link: (typeof navLinks)[number]) => {
    if (link.targetId) return false
    return (
      location.pathname === link.to ||
      (link.to !== '/' && location.pathname.startsWith(`${link.to}/`))
    )
  }

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, targetId: string) => {
    setMobileMenuOpen(false)

    // Na Home, mantém o scroll suave para a seção correspondente
    if (isHome) {
      smoothScrollTo(e, targetId)
    }
    // Fora da Home o anchor redireciona para a Home (comportamento padrão do <a href>)
  }

  const navLinkClass = (link: (typeof navLinks)[number]) =>
    cn(
      'text-[14px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4933B] rounded-md px-1.5 py-1',
      isLinkActive(link)
        ? 'text-[#D4933B] font-semibold border-b-2 border-[#D4933B] rounded-b-none pb-0.5'
        : 'text-white/90 hover:text-[#D4933B] border-b-2 border-transparent pb-0.5',
    )

  return (
    <header
      className="sticky top-0 z-50 w-full bg-[#452C26] shadow-md"
      style={{ borderBottom: '1px solid rgba(212, 147, 59, 0.2)' }}
    >
      {/* Container centralizado 1200px (padding 0 24px) */}
      <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between gap-4">
        {/* Esquerda: Logomarca dourada (clicável → Home) */}
        <Link
          to="/"
          className="flex items-center gap-2.5 text-left group shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4933B] rounded-lg p-1 transition-transform"
          aria-label={`${platformName}: Voltar à página inicial`}
        >
          <span className="w-9 h-9 rounded-lg bg-[#D4933B]/15 border border-[#D4933B]/40 flex items-center justify-center shadow-inner transition-colors group-hover:bg-[#D4933B]/25 overflow-hidden">
            {logoUrl ? (
              <img
                src={logoUrl}
                alt={`Logótipo ${platformName}`}
                width={36}
                height={36}
                className="w-full h-full object-contain"
              />
            ) : (
              <BookOpen className="w-5 h-5 text-[#D4933B]" strokeWidth={2} aria-hidden="true" />
            )}
          </span>
          <span className="flex items-baseline gap-1.5">
            <span className="font-serif italic font-bold text-lg text-[#D4933B] tracking-tight">
              jv
            </span>
            <span className="font-serif font-semibold text-lg text-[#D4933B] tracking-wide hidden sm:inline">
              {platformName}
            </span>
          </span>
        </Link>

        {/* Centro: Links de Navegação (desktop) */}
        <nav className="hidden lg:flex items-center gap-7" aria-label="Navegação principal">
          {navLinks.map((link) =>
            link.targetId ? (
              <a
                key={link.label}
                href={`#${link.targetId}`}
                onClick={(e) => handleLinkClick(e, link.targetId!)}
                className={cn(navLinkClass(link))}
              >
                {link.label}
              </a>
            ) : (
              <Link
                key={link.label}
                to={link.to}
                aria-current={isLinkActive(link) ? 'page' : undefined}
                className={navLinkClass(link)}
              >
                {link.label}
              </Link>
            ),
          )}
        </nav>

        {/* Direita: Botões de Ação (desktop) — altura 36px */}
        <div className="hidden md:flex items-center gap-2.5 shrink-0">
          <Button
            type="button"
            variant="outline"
            onClick={onOpenStudentArea ?? undefined}
            asChild={!onOpenStudentArea}
            className="border-white/25 text-white bg-transparent hover:bg-white/10 hover:text-white hover:border-[#D4933B]/60 font-medium text-xs sm:text-sm h-9 px-3.5 sm:px-4 rounded-md transition-all focus-visible:ring-[#D4933B]"
          >
            {onOpenStudentArea ? (
              <span
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') onOpenStudentArea?.()
                }}
              >
                <GraduationCap className="w-4 h-4 mr-1.5" aria-hidden="true" />
                Área do Aluno
              </span>
            ) : (
              <Link
                to="/area-do-aluno"
                onClick={(e) => {
                  if (!onOpenStudentArea) {
                    e.preventDefault()
                    navigate('/area-do-aluno')
                  }
                }}
              >
                <GraduationCap className="w-4 h-4 mr-1.5" aria-hidden="true" />
                Área do Aluno
              </Link>
            )}
          </Button>

          <Button
            type="button"
            onClick={onOpenEnrollModal ?? undefined}
            asChild={!onOpenEnrollModal}
            className="bg-[#D4933B] text-[#1E120F] hover:bg-[#BE7F2F] hover:text-[#100907] font-bold text-xs sm:text-sm h-9 px-4 sm:px-5 rounded-md shadow-sm transition-all hover:scale-[1.02] active:scale-[0.98] focus-visible:ring-[#D4933B]"
          >
            {onOpenEnrollModal ? (
              <span>Inscreva-se</span>
            ) : (
              <Link
                to="/cursos"
                onClick={(e) => {
                  if (!onOpenEnrollModal) {
                    e.preventDefault()
                    navigate('/cursos')
                  }
                }}
              >
                Inscreva-se
              </Link>
            )}
          </Button>
        </div>

        {/* Botão do Menu Mobile (Hamburger) — mantém a altura de 64px do header */}
        <div className="flex lg:hidden items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="text-[#D4933B] hover:text-white hover:bg-[#D4933B]/20 w-10 h-10 focus-visible:ring-[#D4933B]"
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação'}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </Button>
        </div>
      </div>

      {/* Menu Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#36221E] border-b border-[#D4933B]/25 px-5 py-6 space-y-4 animate-fade-in shadow-xl">
          <nav aria-label="Navegação mobile" className="flex flex-col gap-2">
            {navLinks.map((link) =>
              link.kind === 'route' ? (
                <Link
                  key={link.label}
                  to={link.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    'text-base font-medium py-2 px-2 rounded-md transition-colors flex items-center justify-between',
                    isLinkActive(link)
                      ? 'text-[#D4933B] font-semibold'
                      : 'text-white/95 hover:text-[#D4933B] hover:bg-[#452C26]',
                  )}
                >
                  <span>{link.label}</span>
                  <ArrowRight className="w-4 h-4 text-[#D4933B]/60" aria-hidden="true" />
                </Link>
              ) : (
                <a
                  key={link.label}
                  href={`#${link.targetId}`}
                  onClick={(e) => handleLinkClick(e, link.targetId!)}
                  className="text-base font-medium text-white/95 hover:text-[#D4933B] py-2 px-2 rounded-md hover:bg-[#452C26] transition-colors flex items-center justify-between"
                >
                  <span>{link.label}</span>
                  <ArrowRight className="w-4 h-4 text-[#D4933B]/60" aria-hidden="true" />
                </a>
              ),
            )}
          </nav>

          <div className="pt-3 border-t border-[#D4933B]/20 flex flex-col gap-2.5">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setMobileMenuOpen(false)
                onOpenStudentArea?.()
              }}
              className="w-full border-[#D4933B] text-[#D4933B] bg-transparent hover:bg-[#D4933B]/10 font-medium h-11 rounded-md justify-center"
            >
              <GraduationCap className="w-4 h-4 mr-2" aria-hidden="true" />
              Área do Aluno
            </Button>

            <Button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false)
                onOpenEnrollModal?.()
              }}
              className="w-full bg-[#D4933B] text-[#1E120F] hover:bg-[#BE7F2F] font-semibold h-11 rounded-md justify-center"
            >
              Inscreva-se
            </Button>
          </div>
        </div>
      )}
    </header>
  )
}
