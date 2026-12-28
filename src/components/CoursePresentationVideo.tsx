import React from 'react'
import { PlayCircle } from 'lucide-react'

type EmbedResult = { kind: 'iframe'; src: string } | { kind: 'video'; src: string } | null

/** Converte o link colado no painel em algo que o player consegue mostrar. */
export function parseVideoUrl(raw: string): EmbedResult {
  let url: URL
  try {
    url = new URL(raw.trim())
  } catch {
    return null
  }
  if (url.protocol !== 'https:') return null

  const host = url.hostname.replace(/^www\./, '')

  if (host === 'youtu.be' || host === 'youtube.com' || host === 'm.youtube.com') {
    const id =
      host === 'youtu.be'
        ? url.pathname.slice(1)
        : (url.searchParams.get('v') ?? url.pathname.split('/').filter(Boolean).pop() ?? '')
    if (/^[\w-]{11}$/.test(id)) {
      return { kind: 'iframe', src: `https://www.youtube-nocookie.com/embed/${id}` }
    }
    return null
  }

  if (host === 'vimeo.com') {
    const id = url.pathname.split('/').filter(Boolean).pop() ?? ''
    if (/^\d+$/.test(id)) {
      return { kind: 'iframe', src: `https://player.vimeo.com/video/${id}` }
    }
    return null
  }

  if (/\.(mp4|webm|ogg)$/i.test(url.pathname)) {
    return { kind: 'video', src: url.toString() }
  }

  return null
}

/**
 * Player de apresentação do curso: moldura arredondada com borda dourada.
 * Sem vídeo cadastrado (ou link não reconhecido), mostra um estado vazio.
 */
export const CoursePresentationVideo: React.FC<{
  videoUrl?: string | null
  title: string
  loading?: boolean
}> = ({ videoUrl, title, loading }) => {
  const embed = videoUrl ? parseVideoUrl(videoUrl) : null

  return (
    <div className="w-full aspect-video rounded-2xl border-2 border-[#D4933B] bg-[#1E120F] overflow-hidden shadow-[0_12px_40px_rgba(0,0,0,0.35)]">
      {embed?.kind === 'iframe' && (
        <iframe
          src={embed.src}
          title={`Vídeo de apresentação: ${title}`}
          className="w-full h-full"
          allow="accelerometer; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
        />
      )}

      {embed?.kind === 'video' && (
        <video
          src={embed.src}
          controls
          preload="metadata"
          aria-label={`Vídeo de apresentação: ${title}`}
          className="w-full h-full object-contain"
        >
          Seu navegador não suporta a reprodução de vídeo.
        </video>
      )}

      {!embed && (
        <div
          role="status"
          className="w-full h-full flex flex-col items-center justify-center gap-3 px-6 text-center text-[#FAF8F5]/85"
        >
          <PlayCircle className="w-12 h-12 text-[#D4933B]" aria-hidden="true" />
          <p className="text-sm font-semibold">
            {loading ? 'Carregando vídeo de apresentação…' : 'Vídeo de apresentação em breve'}
          </p>
          {!loading && (
            <p className="text-xs text-[#FAF8F5]/70">
              A Dra. Jacqueline explica como funciona este curso neste espaço.
            </p>
          )}
        </div>
      )}
    </div>
  )
}
