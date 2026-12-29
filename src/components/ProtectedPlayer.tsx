import { memo, useEffect, useMemo, useState } from 'react'

/**
 * Player blindado da sala de aula:
 *  - sem download e sem picture-in-picture (controlsList, disablePictureInPicture);
 *  - clique direito e atalhos de inspeção bloqueados sobre o player;
 *  - marca d'água semitransparente (nome, e-mail e ID do aluno) que muda de
 *    posição suavemente a cada 30 segundos (transition de 1,2 s, sem saltos).
 */

const WATERMARK_PERIOD_MS = 30_000
const WATERMARK_TRANSITION_MS = 1_200

/** Posições possíveis da marca d'água (canto/centro, sempre dentro do quadro). */
const POSITIONS = [
  { top: '8%', left: '6%' },
  { top: '8%', left: '58%' },
  { top: '42%', left: '32%' },
  { top: '76%', left: '8%' },
  { top: '74%', left: '60%' },
  { top: '24%', left: '80%' },
] as const

const nextPosition = (current: number): number => (current + 1) % POSITIONS.length

const Watermark: React.FC<{ info: WatermarkInfo; position: (typeof POSITIONS)[number] }> = memo(
  ({ info, position }) => (
    <div
      aria-hidden="true"
      className="absolute z-20 pointer-events-none select-none transition-all ease-in-out"
      style={{
        top: position.top,
        left: position.left,
        transitionDuration: `${WATERMARK_TRANSITION_MS}ms`,
      }}
    >
      <div className="bg-[#452C26]/30 backdrop-blur-[1px] rounded-lg px-3 py-1.5 border border-white/10">
        <p className="text-[11px] leading-tight font-semibold text-white/60 drop-shadow">
          {info.name || info.email}
        </p>
        <p className="text-[10px] leading-tight text-white/50 break-all max-w-[220px]">
          {info.email}
          {info.nif ? ` · ${info.nif}` : ''}
        </p>
      </div>
    </div>
  ),
)
Watermark.displayName = 'Watermark'

export interface WatermarkInfo {
  name: string
  email: string
  nif: string
}

export interface ProtectedPlayerProps {
  /** URL do vídeo — assinada (arquivo interno) ou embed externo normalizado. */
  src: string
  /** Origem da aula: 'arquivo' usa <video>, 'link' usa <iframe> (YouTube/Vimeo). */
  origem: 'arquivo' | 'link' | ''
  /** Dados do aluno para a marca d'água dinâmica. */
  watermark: WatermarkInfo
  title: string
}

const embedUrl = (raw: string): string | null => {
  try {
    const url = new URL(raw)
    if (url.hostname.includes('youtube.com')) {
      const id = url.searchParams.get('v')
      return id ? `https://www.youtube.com/embed/${id}` : null
    }
    if (url.hostname === 'youtu.be') {
      const id = url.pathname.slice(1)
      return id ? `https://www.youtube.com/embed/${id}` : null
    }
    if (url.hostname.includes('vimeo.com')) {
      const id = url.pathname.split('/').filter(Boolean)[0]
      return id ? `https://player.vimeo.com/video/${id}` : null
    }
    return null
  } catch {
    return null
  }
}

export const ProtectedPlayer = memo(function ProtectedPlayer({
  src,
  origem,
  watermark,
  title,
}: ProtectedPlayerProps) {
  const [posIndex, setPosIndex] = useState(0)
  const embed = useMemo(() => (origem === 'link' ? embedUrl(src) : null), [origem, src])

  // Rotação suave da marca d'água (a cada 30 s, movimento de 1,2 s)
  useEffect(() => {
    const timer = window.setInterval(() => setPosIndex(nextPosition), WATERMARK_PERIOD_MS)
    return () => window.clearInterval(timer)
  }, [])

  // Bloqueia o menu de contexto sobre o player e os atalhos de inspeção
  const blockEvents = {
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
    onKeyDown: (e: React.KeyboardEvent) => {
      const key = e.key.toLowerCase()
      if (
        e.key === 'F12' ||
        (e.ctrlKey && e.shiftKey && ['i', 'j', 'c'].includes(key)) ||
        (e.ctrlKey && ['u', 's', 'p'].includes(key))
      ) {
        e.preventDefault()
        e.stopPropagation()
      }
    },
  }

  return (
    <div
      className="relative w-full overflow-hidden rounded-2xl bg-black shadow-[0_8px_32px_rgba(69,44,38,0.35)] border border-[#452C26]/40"
      {...blockEvents}
    >
      <div className="aspect-video w-full">
        {embed ? (
          <iframe
            src={embed}
            title={title}
            className="h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <video
            key={src}
            src={src}
            controls
            controlsList="nodownload noplaybackrate"
            disablePictureInPicture
            playsInline
            preload="metadata"
            className="h-full w-full"
          >
            <track kind="captions" />
          </video>
        )}
      </div>
      <Watermark info={watermark} position={POSITIONS[posIndex]} />
    </div>
  )
})
