import { Link } from 'react-router-dom'
import { AdminTopBar } from '@/components/admin/AdminTopBar'

/** Placeholder discreto para módulos ainda não construídos (ex.: Estúdio de Produção). */
export function AdminEmPreparacaoPage() {
  return (
    <div className="flex min-h-dvh flex-col bg-[#FAF8F5]">
      <AdminTopBar />
      <main
        id="main"
        className="mx-auto flex w-full max-w-[900px] flex-1 flex-col items-center justify-center gap-3 px-4 py-16 text-center"
      >
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#D4933B]">Em breve</p>
        <h1 className="jv-admin-brand text-2xl font-bold text-[#452C26]">Módulo em preparação</h1>
        <p className="max-w-md text-sm text-[#452C26]/70">
          Este módulo ainda está a ser preparado. Volte à Central de Controle para aceder aos outros
          módulos.
        </p>
        <Link
          to="/admin"
          className="mt-2 inline-flex h-11 items-center rounded-xl bg-[#452C26] px-6 text-sm font-semibold text-[#FAF8F5] hover:bg-[#36221E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4933B]"
        >
          Voltar à Central de Controle
        </Link>
      </main>
    </div>
  )
}
