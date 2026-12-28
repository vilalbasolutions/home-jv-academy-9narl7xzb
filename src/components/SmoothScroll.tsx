import type { MouseEvent } from 'react'

/**
 * Rola suavemente até uma âncora na mesma página, respeitando o offset
 * do cabeçalho fixo e desabilitando a animação quando o usuário
 * prefere movimento reduzido.
 */
export const smoothScrollTo = (event: MouseEvent<HTMLAnchorElement>, targetId: string) => {
  event.preventDefault()

  const target = document.getElementById(targetId)
  if (!target) return

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const headerOffset = 80
  const top = target.getBoundingClientRect().top + window.scrollY - headerOffset

  window.scrollTo({
    top,
    behavior: prefersReducedMotion ? 'auto' : 'smooth',
  })

  // Move o foco para o destino para leitores de tela
  target.setAttribute('tabindex', '-1')
  target.focus({ preventScroll: true })
}
