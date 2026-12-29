import { useEffect, useState } from 'react'
import pb from '@/lib/pocketbase/client'
import type { JvCourseRecord } from '@/services/jvCoursesService'
import { getPublishedCourse } from '@/services/jvCoursesService'

/**
 * Sala de aula — carrega o curso publicado pelo slug e verifica a matrícula
 * ativa do aluno logado (coleção jv_enrollments, regra: user = @request.auth.id).
 * Usado pela página /curso/:slug/aula/:lessonId.
 */
export function useClassroomCourse(slug: string | undefined) {
  const [course, setCourse] = useState<JvCourseRecord | null>(null)
  const [enrolled, setEnrolled] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!slug) {
      setError('Curso não informado.')
      setLoading(false)
      return
    }
    let active = true
    setLoading(true)
    setError(null)

    ;(async () => {
      try {
        const record = await getPublishedCourse(slug)
        if (!active) return
        if (!record) {
          setError('Curso não encontrado ou não publicado.')
          setLoading(false)
          return
        }
        setCourse(record)

        // Matrícula ativa do aluno neste curso (coleção com regra própria)
        try {
          await pb
            .collection('jv_enrollments')
            .getFirstListItem(`curso_slug = "${slug}" && status = "ativa"`)
          if (active) setEnrolled(true)
        } catch {
          if (active) setEnrolled(false)
        }
      } catch {
        if (active) setError('Não foi possível carregar o curso agora.')
      } finally {
        if (active) setLoading(false)
      }
    })()

    return () => {
      active = false
    }
  }, [slug])

  return { course, enrolled, loading, error }
}

/** Lista as matrículas ativas do usuário (por slug de curso). */
export async function listActiveEnrollmentSlugs(): Promise<string[]> {
  const res = await pb.collection('jv_enrollments').getFullList({
    filter: 'status = "ativa"',
  })
  return res.map((r) => r.get('curso_slug') as string)
}
