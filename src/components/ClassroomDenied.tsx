import { Link } from 'react-router-dom'
import { LogIn, Lock, ShieldAlert, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'

/**
 * Tela de acesso negado da sala de aula — aparece quando o aluno não está
 * autenticado ou não tem matrícula ativa no curso. Nunca revela conteúdo.
 */
export function ClassroomDenied({
  kind,
  courseTitle,
  slug,
}: {
  kind: 'auth' | 'enrollment'
  courseTitle?: string
  slug?: string
}) {
  const isAuth = kind === 'auth'
  return (
    <main
      id="main"
      className="flex-1 flex items-center justify-center bg-[#FAF8F5] px-4 py-20 min-h-dvh"
    >
      <div className="text-center max-w-lg bg-white rounded-3xl border border-[#D4933B]/25 shadow-[0_8px_32px_rgba(69,44,38,0.10)] p-10 space-y-5">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-[#452C26]/10 border border-[#452C26]/25 flex items-center justify-center">
          {isAuth ? (
            <LogIn className="w-7 h-7 text-[#452C26]" aria-hidden="true" />
          ) : (
            <Lock className="w-7 h-7 text-[#D4933B]" aria-hidden="true" />
          )}
        </div>

        <p className="text-xs font-bold tracking-widest text-[#D4933B] uppercase">
          Acesso restrito
        </p>

        <h1 className="font-serif font-bold text-2xl sm:text-3xl text-[#452C26]">
          {isAuth ? 'Inicie sessão para entrar na aula' : 'Matrícula necessária'}
        </h1>

        <p className="text-sm text-[#2D3748]/85 leading-relaxed">
          {isAuth
            ? 'Esta sala de aula é exclusiva para alunos matriculados. Inicie sessão com a sua conta para continuar de onde parou.'
            : `Ainda não tem matrícula ativa${courseTitle ? ` em “${courseTitle}”` : ''}. Garanta a sua vaga para desbloquear todas as aulas, minutas e materiais de apoio.`}
        </p>

        <div className="rounded-2xl bg-[#452C26]/5 border border-[#452C26]/15 p-4 text-left">
          <p className="flex items-start gap-2 text-xs text-[#2D3748]/85">
            <ShieldAlert className="w-4 h-4 mt-0.5 shrink-0 text-[#D4933B]" aria-hidden="true" />
            O conteúdo desta sala é protegido com marca d'água personalizada e sessão única. A
            partilha de acesso encerra a sessão anterior automaticamente.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          {isAuth ? (
            <Button
              asChild
              className="bg-[#1E6F50] hover:bg-[#175A42] text-white font-semibold rounded-xl h-11 px-6"
            >
              <Link to="/area-do-aluno">
                Iniciar sessão
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </Button>
          ) : (
            <>
              <Button
                asChild
                className="bg-[#1E6F50] hover:bg-[#175A42] text-white font-semibold rounded-xl h-11 px-6"
              >
                <Link to={slug ? `/checkout/${slug}` : '/cursos'}>
                  Garantir minha matrícula
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="border-[#452C26] text-[#452C26] hover:bg-[#452C26]/5 font-semibold rounded-xl h-11 px-6"
              >
                <Link to="/area-do-aluno">Já sou aluno</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </main>
  )
}
