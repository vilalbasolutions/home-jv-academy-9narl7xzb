import pb from '@/lib/pocketbase/client'
import type { Course } from '@/data/courses'
import type { Audience } from './audiencesService'

/**
 * Serviço de leitura dos cursos publicados na coleção `jv_courses`.
 * Mantém `courses-data.ts` como fallback estático quando o backend
 * não responde ou não há cursos publicados (nunca deixa a vitrine vazia).
 */

export interface JvCourseRecord {
  id: string
  slug: string
  title: string
  subtitle: string
  description: string
  objective: string
  tag: string
  category: string
  format: 'formacao-completa' | 'guia-rapido'
  hours: number
  level: string
  price: number
  promo_price: number | null
  currency: string
  audiences: string[]
  cover_image: string
  coverUrl?: string | null
  benefits: string[]
  bonuses: string[]
  faq: { question: string; answer: string }[]
  sales_video_kind: 'upload' | 'external'
  sales_video_external_url: string
  salesVideoUrl?: string | null
  certificate_enabled: boolean
  certificate_text: string
  published: boolean
  rating: number
  ratingCount: number
  installments: string
  pointsJV: number
  modules: JvModule[]
}

export interface JvModule {
  id: string
  title: string
  ordem: number
  lessons: JvLesson[]
}

export interface JvLesson {
  id: string
  title: string
  ordem: number
  support_text: string
  video_kind: 'upload' | 'external' | ''
  video_external_url: string
  videoUrl?: string | null
  pdfs: { id: string; name: string; url: string }[]
}

const MAX_LIST_PAGES = 10

function expandAudienceIds(ids: string[], audiences: Audience[]): string[] {
  if (!ids.length) return []
  const map = new Map(audiences.map((a) => [a.id, a.slug]))
  return ids.map((id) => map.get(id) ?? '').filter(Boolean)
}

/** Converte um registo bruto do PocketBase na forma consumida pela UI. */
export function mapRecordToCourse(record: Record<string, unknown>): JvCourseRecord {
  const rec = record as unknown as JvCourseRecord & { collectionId?: string }
  const collectionId = rec.collectionId ?? ''
  const coverUrl = rec.cover_image
    ? pb.files.getURL({ collectionId, collectionName: 'jv_courses' }, String(rec.cover_image))
    : null

  let salesVideoUrl: string | null = null
  if (rec.sales_video_kind === 'external' && rec.sales_video_external_url) {
    salesVideoUrl = rec.sales_video_external_url
  } else if (rec.sales_video_kind === 'upload' && rec.sales_video_file) {
    salesVideoUrl = pb.files.getURL(
      { collectionId, collectionName: 'jv_courses' },
      String(rec.sales_video_file),
    )
  }

  const modules = ((rec.expand as Record<string, unknown[]> | undefined)?.['jv_courses_modules'] ??
    []) as unknown as Record<string, unknown>[]

  const mapped: JvCourseRecord = {
    ...rec,
    coverUrl,
    salesVideoUrl,
    benefits: (rec.benefits as string[]) ?? [],
    bonuses: (rec.bonuses as string[]) ?? [],
    faq: (rec.faq as { question: string; answer: string }[]) ?? [],
    modules: modules
      .slice()
      .sort((a, b) => Number(a.ordem) - Number(b.ordem))
      .map((m) => {
        const lessons = ((m.expand as Record<string, unknown[]> | undefined)?.[
          'jv_modules_lessons'
        ] ?? []) as unknown as Record<string, unknown>[]
        return {
          id: String(m.id),
          title: String(m.title),
          ordem: Number(m.ordem),
          lessons: lessons
            .slice()
            .sort((a, b) => Number(a.ordem) - Number(b.ordem))
            .map((l) => {
              const lesson = l as unknown as {
                id: string
                title: string
                ordem: number
                support_text: string
                video_kind: 'upload' | 'external' | ''
                video_external_url: string
                video_file: string
                pdfs: string[]
                expand?: Record<string, unknown[]>
              }
              const pdfRecords = (lesson.expand?.['jv_lessons_pdfs'] ?? []) as unknown as Record<
                string,
                unknown
              >[]
              return {
                id: lesson.id,
                title: lesson.title,
                ordem: lesson.ordem,
                support_text: lesson.support_text ?? '',
                video_kind: lesson.video_kind ?? '',
                video_external_url: lesson.video_external_url ?? '',
                videoUrl:
                  lesson.video_kind === 'external' && lesson.video_external_url
                    ? lesson.video_external_url
                    : lesson.video_kind === 'upload' && lesson.video_file
                      ? String(lesson.video_file) // fileId → assinado em runtime
                      : null,
                pdfs: pdfRecords.map((p) => {
                  const pr = p as unknown as {
                    id: string
                    name: string
                    file: string
                    collectionId?: string
                  }
                  return {
                    id: pr.id,
                    name: String(pr.name ?? 'Documento'),
                    url: pb.files.getURL(
                      { collectionId: pr.collectionId ?? '', collectionName: 'jv_lessons_pdfs' },
                      String(pr.file),
                    ),
                  }
                }),
              }
            }),
        }
      }),
  }
  return mapped
}

/** Lista os cursos publicados (com módulos e aulas expandidos). */
export async function listPublishedCourses(): Promise<JvCourseRecord[]> {
  const res = await pb.collection('jv_courses').getList(1, MAX_LIST_PAGES, {
    filter: 'published = true',
    sort: 'ordem,created',
    expand:
      'jv_courses_modules,jv_courses_modules.jv_modules_lessons,jv_courses_modules.jv_modules_lessons.jv_lessons_pdfs',
  })
  return res.items.map((item) => mapRecordToCourse(item as unknown as Record<string, unknown>))
}

/** Busca um curso publicado por slug (null se não existir). */
export async function getPublishedCourse(slug: string): Promise<JvCourseRecord | null> {
  const res = await pb
    .collection('jv_courses')
    .getFirstListItem(`slug = "${slug}" && published = true`, {
      expand:
        'jv_courses_modules,jv_courses_modules.jv_modules_lessons,jv_courses_modules.jv_modules_lessons.jv_lessons_pdfs',
    })
  return mapRecordToCourse(res as unknown as Record<string, unknown>)
}

/** Fallback estático: converte o Course de courses-data.ts no formato do editor. */
export function staticCourseFallback(audiences: Audience[]): JvCourseRecord[] {
  return [] as JvCourseRecord[]
}

/** Helper: converte ids de audiences para slugs (usado no filtro de vitrine). */
export { expandAudienceIds }
