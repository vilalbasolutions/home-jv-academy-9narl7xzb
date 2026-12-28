import { useEffect, useRef, useState } from 'react'

/**
 * Hook para revelar elementos ao entrarem no viewport.
 * Retorna uma ref para o elemento e um booleano indicando se já foi visível (uma vez).
 * Sem efeito colateral se o navegador não suportar IntersectionObserver.
 */
export const useInView = <T extends HTMLElement = HTMLDivElement>(
  options?: IntersectionObserverInit,
) => {
  const ref = useRef<T>(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const node = ref.current
    if (!node) return

    if (typeof IntersectionObserver === 'undefined') {
      setInView(true)
      return
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true)
          observer.disconnect()
        }
      },
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px', ...options },
    )

    observer.observe(node)
    return () => observer.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return { ref, inView }
}
