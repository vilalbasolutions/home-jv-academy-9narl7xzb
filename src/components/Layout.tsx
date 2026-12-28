import { Outlet, useLocation } from 'react-router-dom'
import { useEffect, useRef } from 'react'

export default function Layout() {
  const { pathname } = useLocation()
  const lastPath = useRef(pathname)

  useEffect(() => {
    if (lastPath.current === pathname) return
    lastPath.current = pathname
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-[#452C26] focus:text-white focus:px-4 focus:py-2 focus:ring-2 focus:ring-[#D4933B]"
      >
        Pular para o conteúdo principal
      </a>
      <div className="flex flex-col min-h-dvh">
        <Outlet />
      </div>
    </>
  )
}
