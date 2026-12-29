import React, { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { BookOpen, Menu, X, ArrowRight } from 'lucide-react'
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

type NavLink = {
  label: string
  to: string
  targetId?: string
  kind?: 'route'
}

const NAV_LINKS: NavLink[] = [
  { label: 'Cursos', to: '/cursos', kind: 'route' },
  { label: 'Conteúdos Gratuitos', to: '/conteudos-gratuitos', kind: 'route' },
  { label: 'Mentoria', to: '/', targetId: 'mentoria' },
  { label: 'Sobre Nós', to: '/', targetId: 'sobre-dra-jacqueline' },
]

function isLinkActive(link: NavLink, pathname: string) {
  if (link.targetId) return false
  return pathname === link.to || (link.to !== '/' && pathname.startsWith(`${link.to}/`))
}

export const Header: React.FC<HeaderProps> = ({ onOpenStudentArea, onOpenEnrollModal }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const settings = usePlatformSettings()
  const { pathname } = location

  const logoUrl = jvSettingsFileUrl(settings.id, settings.logoFile)
  const platformName = settings.platformName || 'JV - Academy'
  const isHome = pathname === '/'

  const closeMobileMenu = () => setMobileMenuOpen(false)

  /** Anchor: na Home faz scroll suave; fora dela, o <a href> leva à Home. */
  const handleAnchorClick = (e: React.MouseEvent<HTMLAnchorElement>, targetId: string) => {
    closeMobileMenu()
    if (isHome) smoothScrollTo(e, targetId)
  }

  const studentAreaClick = () => {
    closeMobileMenu()
    if (onOpenStudentArea) {
      onOpenStudentArea()
    } else {
      navigate('/area-do-aluno')
    }
  }

  const enrollClick = () => {
    closeMobileMenu()
    if (onOpenEnrollModal) {
      onOpenEnrollModal()
    } else {
      navigate('/cursos')
    }
  }

  const desktopLinkClass = (link: NavLink) =>
    cn(
      'text-sm rounded-md px-1.5 py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4933B]',
      isLinkActive(link, pathname)
        ? 'text-[#D4933B] font-semibold'
        : 'text-[#F5EFE6]/90 hover:text-[#D4933B]',
    )

  const mobileLinkClass = (link: NavLink) =>
    cn(
      'text-base font-medium py-2 px-2 rounded-md transition-colors flex items-center justify-between',
      isLinkActive(link, pathname)
        ? 'text-[#D4933B] font-semibold'
        : 'text-[#F5EFE6]/90 hover:text-[#D4933B] hover:bg-[#452C26]',
    )

  return (
    <header className="sticky top-0 z-50 h-16 w-full bg-[#452C26] border-b border-[#D4933B]/20">
      <div className="max-w-[1200px] mx-auto px-6 h-full flex items-center justify-between gap-4">
        {/* Esquerda: logótipo (ou ícone dourado) + nome da plataforma → Home */}
        <Link
          to="/"
          className="flex items-center gap-2.5 shrink-0 rounded-lg p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4933B]"
          aria-label={`${platformName}: Voltar à página inicial`}
        >
          {logoUrl ? (
            <>
              <img
                src={logoUrl}
                alt={`Logótipo ${platformName}`}
                className="h-9 w-auto object-contain"
                decoding="async"
              />
              <span className="font-serif font-semibold text-lg text-[#F5EFE6] tracking-wide hidden sm:inline">
                {platformName}
              </span>
            </>
          ) : (
            <>
              <BookOpen className="w-9 h-9 text-[#D4933B]" strokeWidth={1.75} aria-hidden="true" />
              <span className="font-serif font-semibold text-lg text-[#F5EFE6] tracking-wide">
                {platformName}
              </span>
            </>
          )}
        </Link>

        {/* Centro: links de navegação (desktop) */}
        <nav className="hidden lg:flex items-center gap-7" aria-label="Navegação principal">
          {NAV_LINKS.map((link) =>
            link.targetId ? (
              <a
                key={link.label}
                href={`#${link.targetId}`}
                onClick={(e) => handleAnchorClick(e, link.targetId!)}
                className={desktopLinkClass(link)}
              >
                {link.label}
              </a>
            ) : (
              <Link
                key={link.label}
                to={link.to}
                aria-current={isLinkActive(link, pathname) ? 'page' : undefined}
                className={desktopLinkClass(link)}
              >
                {link.label}
              </Link>
            ),
          )}
        </nav>

        {/* Direita: botões de ação (desktop) */}
        <div className="hidden md:flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={studentAreaClick}
            className="border border-[#D4933B]/40 text-[#F5EFE6] bg-transparent hover:bg-[#D4933B]/10 hover:border-[#D4933B]/70 font-medium h-9 px-4 rounded-md text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4933B]"
          >
            Área do Aluno
          </button>
          <button
            type="button"
            onClick={enrollClick}
            className="bg-[#D4933B] hover:bg-[#c2822e] text-[#2A1915] font-semibold h-9 px-4 rounded-md text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4933B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#452C26]"
          >
            Inscreva-se
          </button>
        </div>

        {/* Botão do menu mobile (hambúrguer) */}
        <div className="flex lg:hidden items-center">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            className="flex items-center justify-center w-10 h-10 rounded-md text-[#D4933B] hover:text-[#F5EFE6] hover:bg-[#D4933B]/20 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4933B]"
            aria-expanded={mobileMenuOpen}
            aria-controls="header-mobile-menu"
            aria-label={mobileMenuOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação'}
          >
            {mobileMenuOpen ? (
              <X className="w-6 h-6" aria-hidden="true" />
            ) : (
              <Menu className="w-6 h-6" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Menu Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          id="header-mobile-menu"
          className="lg:hidden bg-[#36221E] border-b border-[#D4933B]/25 px-5 py-6 space-y-4 shadow-xl"
        >
          <nav aria-label="Navegação mobile" className="flex flex-col gap-2">
            {NAV_LINKS.map((link) =>
              link.kind === 'route' ? (
                <Link
                  key={link.label}
                  to={link.to}
                  onClick={closeMobileMenu}
                  aria-current={isLinkActive(link, pathname) ? 'page' : undefined}
                  className={mobileLinkClass(link)}
                >
                  <span>{link.label}</span>
                  <ArrowRight className="w-4 h-4 text-[#D4933B]/60" aria-hidden="true" />
                </Link>
              ) : (
                <a
                  key={link.label}
                  href={`#${link.targetId}`}
                  onClick={(e) => handleAnchorClick(e, link.targetId!)}
                  className={mobileLinkClass(link)}
                >
                  <span>{link.label}</span>
                  <ArrowRight className="w-4 h-4 text-[#D4933B]/60" aria-hidden="true" />
                </a>
              ),
            )}
          </nav>

          <div className="pt-3 border-t border-[#D4933B]/20 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={studentAreaClick}
              className="w-full border border-[#D4933B]/40 text-[#F5EFE6] bg-transparent hover:bg-[#D4933B]/10 font-medium h-11 rounded-md justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4933B]"
            >
              Área do Aluno
            </button>
            <button
              type="button"
              onClick={enrollClick}
              className="w-full bg-[#D4933B] hover:bg-[#c2822e] text-[#2A1915] font-semibold h-11 rounded-md justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4933B]"
            >
              Inscreva-se
            </button>
          </div>
        </div>
      )}
    </header>
  )
}
