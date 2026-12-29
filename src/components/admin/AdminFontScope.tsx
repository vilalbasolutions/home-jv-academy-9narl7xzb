/**
 * Gate de tipografia do painel de controle.
 *
 * Aplica a classe `jv-admin` (Inter, tamanhos e pesos legíveis) em toda a
 * árvore do painel — rotas /admin/* e entrada /controle — sem tocar no site
 * público, que mantém a tipografia atual da marca.
 */
import { useEffect, type ReactElement } from 'react'

/** Monta o wrapper com a classe do escopo e foca-o ao mudar de rota. */
export function AdminFontScope({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    document.title = 'Painel de Controle | JV - Academy'
  }, [])

  return <div className="jv-admin min-h-dvh bg-[#FAF8F5] text-[#452C26]">{children}</div>
}

/** Envolve um elemento de rota do painel com o escopo de tipografia. */
export function withAdminFontScope(element: ReactElement): ReactElement {
  return <AdminFontScope>{element}</AdminFontScope>
}
