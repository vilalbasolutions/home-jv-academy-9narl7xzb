import { useEffect, useState } from 'react'
import pb from '@/lib/pocketbase/client'

/**
 * Lê o link do vídeo de apresentação de um curso da coleção `course_videos`
 * (preenchida no painel administrativo do Skip Cloud). Sem registo, devolve null.
 */
export function useCourseVideo(slug: string | undefined) {
  const [videoUrl, setVideoUrl] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    // O slug entra no filtro: só aceitamos o formato dos slugs do catálogo
    if (!slug || !/^[a-z0-9-]+$/.test(slug)) {
      setVideoUrl(null)
      return
    }

    let active = true
    setLoading(true)
    pb.collection('course_videos')
      .getFirstListItem(`slug="${slug}"`)
      .then((record) => {
        if (active) setVideoUrl(typeof record.video_url === 'string' ? record.video_url : null)
      })
      .catch(() => {
        if (active) setVideoUrl(null)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [slug])

  return { videoUrl, loading }
}
