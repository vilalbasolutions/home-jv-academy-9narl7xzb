import { useEffect, useState } from 'react'
import pb from '@/lib/pocketbase/client'

/**
 * Vídeo curto de introdução do curso — vem da coleção `jv_courses`
 * (campos video_intro / video_intro_url / video_intro_titulo), hospedado no
 * próprio Skip.
 *
 * A página de curso ainda lê o catálogo estático; este hook vai buscar apenas
 * o vídeo ao registo publicado com o mesmo slug, para a introdução aparecer
 * assim que o escritório a carregar no painel — sem tocar no resto da página.
 */

export interface CourseIntroVideo {
  url: string | null
  titulo: string
  loading: boolean
}

export function useCourseIntroVideo(slug: string | undefined): CourseIntroVideo {
  const [state, setState] = useState<CourseIntroVideo>({
    url: null,
    titulo: '',
    loading: Boolean(slug),
  })

  useEffect(() => {
    if (!slug) {
      setState({ url: null, titulo: '', loading: false })
      return
    }
    let alive = true
    setState({ url: null, titulo: '', loading: true })

    pb.collection('jv_courses')
      .getFirstListItem(`slug = "${slug}" && publicado = true`)
      .then((rec) => {
        if (!alive) return
        const ficheiro = typeof rec.video_intro === 'string' ? rec.video_intro : ''
        const link = typeof rec.video_intro_url === 'string' ? rec.video_intro_url.trim() : ''
        const url = ficheiro
          ? pb.files.getURL(
              { id: rec.id, collectionId: rec.collectionId, collectionName: 'jv_courses' },
              ficheiro,
            )
          : link || null
        setState({
          url,
          titulo: typeof rec.video_intro_titulo === 'string' ? rec.video_intro_titulo.trim() : '',
          loading: false,
        })
      })
      .catch(() => {
        // Sem vídeo publicado: a secção simplesmente não aparece.
        if (alive) setState({ url: null, titulo: '', loading: false })
      })

    return () => {
      alive = false
    }
  }, [slug])

  return state
}
