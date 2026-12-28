import React, { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { BookOpen, Menu, X, GraduationCap, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { smoothScrollTo } from '@/components/SmoothScroll'

interface HeaderProps {
  onOpenStudentArea?: () => void
  onOpenEnrollModal?: () => void
}

export const Header: React.FC<HeaderProps> = ({ onOpenStudentArea, onOpenEnrollModal }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const location = useLocation()
  const isHome = location.pathname === '/'

  const navLinks: { label: string; to: string; targetId?: string; kind?: 'route' }[] = [
    { label: 'Cursos', to: '/cursos' },
    { label: 'Conteúdos Gratuitos', to: '/conteudos-gratuitos', kind: 'route' },
    { label: 'Mentoria', to: '/', targetId: 'mentoria' },
    { label: 'Sobre a Dra. Jacqueline', to: '/', targetId: 'sobre-dra-jacqueline' },
  ]

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, targetId: string) => {
    setMobileMenuOpen(false)

    // Na Home, mantém o scroll suave para a seção correspondente
    if (isHome) {
      smoothScrollTo(e, targetId)
    }
    // Fora da Home o anchor redireciona para a Home (comportamento padrão do <a href>)
  }

  return (
    <header className="sticky top-0 z-50 w-full bg-[#452C26] border-b border-[#D4933B]/20 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between">
        {/* Esquerda: Logomarca dourada */}
        <a
          href="#topo"
          onClick={(e) => handleLinkClick(e, 'topo')}
          className="flex items-center gap-3 text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4933B] rounded-lg p-1 transition-transform"
          aria-label="JV - Academy: Voltar ao topo"
        >
          <div className="w-10 h-10 rounded-lg bg-[#D4933B]/15 border border-[#D4933B]/40 flex items-center justify-center text-[#D4933B] shadow-inner transition-colors group-hover:bg-[#D4933B]/25">
            <BookOpen className="w-5 h-5 text-[#D4933B]" strokeWidth={2} />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="font-serif italic font-bold text-xl text-[#D4933B] tracking-tight">
              jv
            </span>
            <span className="font-serif font-semibold text-lg text-[#D4933B] tracking-wide">
              JV - Academy
            </span>
          </div>
        </a>

        {/* Centro: Links de Navegação (desktop) */}
        <nav className="hidden lg:flex items-center gap-7" aria-label="Navegação principal">
          {navLinks.map((link) =>
            link.targetId ? (
              <a
                key={link.label}
                href={`#${link.targetId}`}
                onClick={(e) => handleLinkClick(e, link.targetId!)}
                className="text-[14.5px] font-medium text-white/90 hover:text-[#D4933B] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4933B] rounded-md px-1.5 py-1"
              >
                {link.label}
              </a>
            ) : (
              <Link
                key={link.label}
                to={link.to}
                className="text-[14.5px] font-medium text-white/90 hover:text-[#D4933B] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4933B] rounded-md px-1.5 py-1"
              >
                {link.label}
              </Link>
            ),
          )}
        </nav>

        {/* Direita: Botões de Ação (desktop) */}
        <div className="hidden md:flex items-center gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={onOpenStudentArea}
            className="border-[#D4933B] text-[#D4933B] bg-transparent hover:bg-[#D4933B]/10 hover:text-[#E5AF61] hover:border-[#E5AF61] font-medium text-sm h-10 px-4 rounded-lg transition-all focus-visible:ring-[#D4933B]"
          >
            <GraduationCap className="w-4 h-4 mr-2" />
            Área do Aluno
          </Button>

          <Button
            type="button"
            onClick={onOpenEnrollModal}
            className="bg-[#D4933B] text-[#1E120F] hover:bg-[#BE7F2F] hover:text-[#100907] font-semibold text-sm h-10 px-5 rounded-lg shadow-sm transition-all hover:scale-[1.02] active:scale-[0.98] focus-visible:ring-[#D4933B]"
          >
            Inscreva-se
          </Button>
        </div>

        {/* Botão do Menu Mobile (Hamburger) */}
        <div className="flex md:hidden items-center gap-2">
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
        <div className="md:hidden bg-[#36221E] border-b border-[#D4933B]/25 px-5 py-6 space-y-4 animate-fade-in shadow-xl">
          <nav aria-label="Navegação mobile" className="flex flex-col gap-2">
            {navLinks.map((link) =>
              link.kind === 'route' ? (
                <Link
                  key={link.label}
                  to={link.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-base font-medium text-white/95 hover:text-[#D4933B] py-2 px-2 rounded-md hover:bg-[#452C26] transition-colors flex items-center justify-between"
                >
                  <span>{link.label}</span>
                  <ArrowRight className="w-4 h-4 text-[#D4933B]/60" />
                </Link>
              ) : (
                <a
                  key={link.label}
                  href={`#${link.targetId}`}
                  onClick={(e) => handleLinkClick(e, link.targetId!)}
                  className="text-base font-medium text-white/95 hover:text-[#D4933B] py-2 px-2 rounded-md hover:bg-[#452C26] transition-colors flex items-center justify-between"
                >
                  <span>{link.label}</span>
                  <ArrowRight className="w-4 h-4 text-[#D4933B]/60" />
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
              className="w-full border-[#D4933B] text-[#D4933B] bg-transparent hover:bg-[#D4933B]/10 font-medium h-11 rounded-lg justify-center"
            >
              <GraduationCap className="w-4 h-4 mr-2" />
              Área do Aluno
            </Button>

            <Button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false)
                onOpenEnrollModal?.()
              }}
              className="w-full bg-[#D4933B] text-[#1E120F] hover:bg-[#BE7F2F] font-semibold h-11 rounded-lg justify-center"
            >
              Inscreva-se
            </Button>
          </div>
        </div>
      )}
    </header>
  )
}
