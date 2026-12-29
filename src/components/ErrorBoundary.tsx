import { Component, type ErrorInfo, type ReactNode } from 'react'
import { AlertTriangle, Loader2 } from 'lucide-react'

/**
 * Barreira de erro do painel: garante que um erro de runtime num componente
 * (gate de login, módulo financeiro, editor) NUNCA deixe a rota em branco.
 * Mostra um ecrã de marca (castanho/dourado) com a mensagem do erro e um
 * botão de recarregar, mantendo o resto da app intacta.
 *
 * Usa a classe `jv-admin` (tipografia Inter legível) com o título de marca
 * em `.jv-admin-brand` (serifada da marca apenas na identidade).
 */
interface ErrorBoundaryProps {
  children: ReactNode
}

interface ErrorBoundaryState {
  error: Error | null
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    // Diagnóstico no console sem derrubar a árvore inteira.
    console.error('[ErrorBoundary]', error, info.componentStack)
  }

  private handleReload = () => {
    window.location.reload()
  }

  render(): ReactNode {
    const { error } = this.state
    if (!error) return this.props.children

    return (
      <div className="jv-admin">
        <main
          id="main"
          tabIndex={-1}
          role="alert"
          className="flex min-h-dvh items-center justify-center bg-[#452C26] px-4 py-16"
        >
          <div className="max-w-lg space-y-4 rounded-3xl border border-[#D4933B]/40 bg-[#36221E] p-10 text-center shadow-[0_16px_48px_rgba(0,0,0,0.35)]">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#D4933B]/40 bg-[#D4933B]/15">
              <AlertTriangle className="h-7 w-7 text-[#D4933B]" aria-hidden="true" />
            </div>
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#D4933B]">
              Controle JV - Academy
            </p>
            <h1 className="jv-admin-brand text-2xl font-bold text-[#FAF8F5] sm:text-3xl">
              Ocorreu um erro inesperado
            </h1>
            <p className="text-sm text-[#FAF8F5]/80">
              Não foi possível renderizar esta área. Recarregue a página — se o problema persistir,
              contacte a administração.
            </p>
            <p className="rounded-lg border border-[#D4933B]/25 bg-[#452C26]/60 px-3 py-2 text-left text-xs font-medium text-[#FAF8F5]/90">
              {error.message || String(error)}
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#D4933B] px-6 font-bold text-[#1E120F] shadow-md transition-colors hover:bg-[#BE7F2F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4933B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#36221E]"
            >
              <Loader2 className="h-4 w-4" aria-hidden="true" />
              Recarregar página
            </button>
          </div>
        </main>
      </div>
    )
  }
}
