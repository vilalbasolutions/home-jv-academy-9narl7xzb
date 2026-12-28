import { useEffect, useState } from 'react'
import { COURSES_DATA, type Course } from '@/data/courses'
import {
  listShowcaseCourses,
  expandAudienceIds,
  type JvCourseRecord,
} from '@/services/jvCoursesService'
import { listAudiences, type Audience } from '@/services/audiencesService'

/**
 * Carrega a vitrine de cursos: tenta a coleção `jv_courses` (com capa editorial
 * 16:9 e públicos dinâmicos) e faz merge nos cursos estáticos de
 * courses-data.ts. Se o banco falhar, mantém os estáticos puros — a vitrine
 * nunca fica vazia.
 */
export function useShowcaseCourses() {
  const [courses, setCourses] = useState<Course[]>(COURSES_DATA)
  const [audiences, setAudiences] = useState<Audience[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    const merge = (
      records: JvCourseRecord[],
      audienceList: Audience[],
      staticList: Course[],
    ): Course[] =>
      records
        .map((record): Course | null => {
          // Merge por slug: o estático mantém todo o conteúdo editorial (avaliações, bônus…)
          const base = staticList.find((c) => c.slug === record.slug)
          const audiencesSlugs = expandAudienceIds(record.publicos ?? [], audienceList)
          if (!base) {
            // Curso criado no editor e sem equivalente estático: ainda aparece na vitrine
            if (!record.titulo) return null
            return {
              id: record.id,
              slug: record.slug,
              title: record.titulo,
              shortTitle: record.titulo,
              tag: 'Curso',
              profiles: [],
              audiences: audiencesSlugs,
              profileLabel: '',
              format: record.formato === 'Guia Rápido' ? 'guia-rapido' : 'formacao-completa',
              category: '',
              objective: '',
              subtitle: record.subtitulo_vendas || record.titulo,
              hours: record.carga_horaria,
              level: 'Todos os níveis',
              price: record.preco_promocional_eur ?? record.preco_eur,
              rating: 5,
              ratingCount: 0,
              pointsJV: 0,
              learn: record.beneficios ?? [],
              modules: [],
              reviews: [],
              boxTheme: {
                spineColor: '#D4933B',
                frontGradient: ['#D4933B', '#452C26'],
                accentColor: '#FAF8F5',
                badgeText: 'JV',
                iconType: 'scales',
              },
              teacherBio: '',
              capaUrl: record.capaUrl,
            }
          }
          return {
            ...base,
            capaUrl: record.capaUrl ?? base.capaUrl,
            audiences: audiencesSlugs.length ? audiencesSlugs : base.profiles,
          }
        })
        .filter((c): c is Course => c !== null)

    Promise.all([listShowcaseCourses().catch(() => null), listAudiences(true).catch(() => [])])
      .then(([records, audienceList]) => {
        if (!active) return
        const audienceListSafe = audienceList ?? []
        setAudiences(audienceListSafe)
        if (records && records.length > 0) {
          setCourses(merge(records, audienceListSafe, COURSES_DATA))
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  return { courses, audiences, loading }
}
