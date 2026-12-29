import { useEffect, useState } from 'react'

/**
 * Animação festiva da confirmação de compra: confetes dourados/verdes caindo
 * e balões metalizados (dourado, champanhe e verde-esmeralda) subindo —
 * CSS puro, zero dependências. Roda por alguns segundos e desaparece
 * suavemente. Respeita prefers-reduced-motion (não renderiza nada).
 */

const CONFETTI_COLORS = ['#D4933B', '#1E6F50', '#E5AF61', '#2E8B63', '#F0E6D8']

const BALLOON_STYLES = [
  'radial-gradient(circle at 30% 25%, #F5D9A8, #D4933B 65%)', // dourado
  'radial-gradient(circle at 30% 25%, #FBF3E4, #EAD9B8 70%)', // champanhe
  'radial-gradient(circle at 30% 25%, #6FB894, #1E6F50 70%)', // verde-esmeralda
]

const CONFETTI_COUNT = 48
const BALLOON_COUNT = 9
const PARTY_MS = 6500

type Piece = {
  left: string
  size: number
  delay: string
  duration: string
  color: string
  drift: number
  round: boolean
}

type Balloon = {
  left: string
  size: number
  delay: string
  duration: string
  drift: number
  style: string
}

const makeConfetti = (): Piece[] =>
  Array.from({ length: CONFETTI_COUNT }, (_, i) => ({
    left: `${((i * 97) % 100) + Math.random() * 2}%`,
    size: 6 + Math.random() * 7,
    delay: `${(Math.random() * 2.4).toFixed(2)}s`,
    duration: `${(3 + Math.random() * 2.5).toFixed(2)}s`,
    color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
    drift: Math.round((Math.random() - 0.5) * 120),
    round: i % 3 === 0,
  }))

const makeBalloons = (): Balloon[] =>
  Array.from({ length: BALLOON_COUNT }, (_, i) => ({
    left: `${4 + ((i * 11 + Math.random() * 6) % 92)}%`,
    size: 34 + Math.random() * 26,
    delay: `${(Math.random() * 2).toFixed(2)}s`,
    duration: `${(5.5 + Math.random() * 2.5).toFixed(2)}s`,
    drift: Math.round((Math.random() - 0.5) * 60),
    style: BALLOON_STYLES[i % BALLOON_STYLES.length],
  }))

export function PartyBurst() {
  const [visible, setVisible] = useState(false)
  const [mounted, setMounted] = useState(true)

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      setMounted(false)
      return
    }
    // um frame depois de montar, para a transição de saída funcionar
    const raf = requestAnimationFrame(() => setVisible(true))
    const hideTimer = window.setTimeout(() => setVisible(false), PARTY_MS)
    const unmountTimer = window.setTimeout(() => setMounted(false), PARTY_MS + 900)
    return () => {
      cancelAnimationFrame(raf)
      window.clearTimeout(hideTimer)
      window.clearTimeout(unmountTimer)
    }
  }, [])

  if (!mounted) return null

  const confetti = makeConfetti()
  const balloons = makeBalloons()

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-40 overflow-hidden transition-opacity duration-700 motion-reduce:hidden ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {/* Confetes caindo */}
      {confetti.map((p, i) => (
        <span
          key={`c-${i}`}
          className="party-confetti absolute top-[-4%] block"
          style={{
            left: p.left,
            width: p.size,
            height: p.round ? p.size : p.size * 0.45,
            background: p.color,
            borderRadius: p.round ? '9999px' : '1px',
            animationDelay: p.delay,
            animationDuration: p.duration,
            ['--drift' as string]: `${p.drift}px`,
          }}
        />
      ))}

      {/* Balões subindo */}
      {balloons.map((b, i) => (
        <span
          key={`b-${i}`}
          className="party-balloon absolute bottom-[-18%] block"
          style={{
            left: b.left,
            width: b.size,
            height: b.size * 1.22,
            background: b.style,
            animationDelay: b.delay,
            animationDuration: b.duration,
            ['--drift' as string]: `${b.drift}px`,
          }}
        />
      ))}
    </div>
  )
}
