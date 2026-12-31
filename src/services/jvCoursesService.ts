import pb from '@/lib/pocketbase/client'
import type { Course, CourseFormat, CourseProfile } from '@/data/courses'
import { COURSES_DATA, PROFILE_LABELS } from '@/data/courses'
import type { Audience } from './audiencesService'
import { listAudiences } from './audiencesService'

/**
 * Serviço de leitura dos cursos publicados na coleção `jv_courses`
 * (campos reais: titulo, slug, capa, publicos, formato, preco_eur, …).
 * Mantém `courses-data.ts` como fallback estático quando o backend
 * não responde ou não há cursos publicados (nunca deixa a vitrine vazia).
 */

export type JvCourseFormat = 'Formação Completa' | 'Guia Rápido'

export interface JvCourseRecord {
  id: string
  collectionId?: string
  titulo: string
  slug: string
  capa: string
  capaUrl?: string | null
  videoIntroUrlResolvido?: string | null
  video_intro?: string
  video_intro_titulo?: string
  video_intro_url?: string
  publicos: string[]
  formato: JvCourseFormat
  preco_eur: number
  preco_promocional_eur: number | null
  carga_horaria: number
  publicado: boolean
  video_vendas: string
  video_vendas_url: string
  subtitulo_vendas: string
  descricao_html: string
  beneficios: string[]
  bonus: string[]
  faq: { pergunta: string; resposta: string }[]
  certificado_ativo: boolean
  certificado_texto: string
  created?: string
  updated?: string
  modules?: JvModule[]
}

export interface JvModule {
  id: string
  titulo: string
  ordem: number
  lessons: JvLesson[]
}

export interface JvLesson {
  id: string
  titulo: string
  ordem: number
  texto_apoio: string
  video_origem: 'arquivo' | 'link' | ''
  /** fileId de jv_media quando origem = arquivo (URL assinada em runtime) */
  video_media: string
  video_url: string
  pdfs_media: string[]
}

const MAX_LIST_PAGES = 10

const FORMAT_SLUG: Record<JvCourseFormat, CourseFormat> = {
  'Formação Completa': 'formacao-completa',
  'Guia Rápido': 'guia-rapido',
}

/** Expande os ids de `publicos` para os slugs usados nos filtros da vitrine. */
export function expandAudienceIds(ids: string[], audiences: Audience[]): CourseProfile[] {
  if (!ids.length) return []
  const map = new Map(audiences.map((a) => [a.id, a.slug]))
  return ids.map((id) => map.get(id) ?? '').filter(Boolean) as CourseProfile[]
}

/** Converte um registo bruto do PocketBase (com expand de módulos/aulas) na forma da UI. */
export function mapRecordToCourse(record: Record<string, unknown>): JvCourseRecord {
  const rec = record as unknown as JvCourseRecord & {
    collectionId?: string
    expand?: Record<string, unknown[]>
  }
  const collectionId = rec.collectionId ?? ''
  const capaUrl = rec.capa
    ? pb.files.getURL({ collectionId, collectionName: 'jv_courses' }, String(rec.capa))
    : null

  const moduleRecords = (rec.expand?.['jv_courses_modules_via_curso'] ??
    rec.expand?.['jv_courses_modules'] ??
    []) as unknown as Record<string, unknown>[]

  const modules = moduleRecords
    .slice()
    .sort((a, b) => Number(a.ordem) - Number(b.ordem))
    .map((m) => {
      const lessonRecords = (m.expand?.['jv_modules_lessons_via_modulo'] ??
        m.expand?.['jv_modules_lessons'] ??
        []) as unknown as Record<string, unknown>[]
      const lessons = lessonRecords
        .slice()
        .sort((a, b) => Number(a.ordem) - Number(b.ordem))
        .map((l) => {
          const lesson = l as unknown as JvLesson
          return {
            id: String(lesson.id),
            titulo: String(lesson.titulo ?? ''),
            ordem: Number(lesson.ordem ?? 0),
            texto_apoio: String(lesson.texto_apoio ?? ''),
            video_origem: (lesson.video_origem ?? '') as JvLesson['video_origem'],
            video_media: String(lesson.video_media ?? ''),
            video_url: String(lesson.video_url ?? ''),
            pdfs_media: (lesson.pdfs_media ?? []) as string[],
          }
        })
      return {
        id: String(m.id),
        titulo: String(m.titulo ?? ''),
        ordem: Number(m.ordem ?? 0),
        lessons,
      }
    })

  return {
    ...rec,
    capaUrl,
    videoIntroUrlResolvido: rec.video_intro
      ? pb.files.getURL({ collectionId, collectionName: 'jv_courses' }, String(rec.video_intro))
      : null,
    publicos: (rec.publicos as string[]) ?? [],
    preco_eur: Number(rec.preco_eur ?? 0),
    preco_promocional_eur:
      rec.preco_promocional_eur === null || rec.preco_promocional_eur === undefined
        ? null
        : Number(rec.preco_promocional_eur),
    carga_horaria: Number(rec.carga_horaria ?? 0),
    beneficios: (rec.beneficios as string[]) ?? [],
    bonus: (rec.bonus as string[]) ?? [],
    faq: (rec.faq as JvCourseRecord['faq']) ?? [],
    certificado_ativo: Boolean(rec.certificado_ativo),
    modules,
  }
}

/** Lista os cursos publicados (com módulos e aulas expandidos). */
export async function listPublishedCourses(): Promise<JvCourseRecord[]> {
  const res = await pb.collection('jv_courses').getList(1, MAX_LIST_PAGES, {
    filter: 'publicado = true',
    sort: '-created',
    expand:
      'publicos,jv_courses_modules_via_curso,jv_courses_modules_via_curso.jv_modules_lessons_via_modulo',
  })
  return res.items.map((item) => mapRecordToCourse(item as unknown as Record<string, unknown>))
}

/** Busca um curso publicado por slug (null se não existir). */
export async function getPublishedCourse(slug: string): Promise<JvCourseRecord | null> {
  const res = await pb
    .collection('jv_courses')
    .getFirstListItem(`slug = "${slug}" && publicado = true`, {
      expand:
        'publicos,jv_courses_modules_via_curso,jv_courses_modules_via_curso.jv_modules_lessons_via_modulo',
    })
  return mapRecordToCourse(res as unknown as Record<string, unknown>)
}

/** Lista TODOS os cursos (rascunhos incluídos) — usado no editor /admin/gestao-cursos. */
export async function listAllCourses(): Promise<JvCourseRecord[]> {
  const res = await pb.collection('jv_courses').getFullList({
    sort: '-created',
    expand: 'publicos',
  })
  return res.map((item) => mapRecordToCourse(item as unknown as Record<string, unknown>))
}

/** Converte o Course estático de courses-data.ts no formato JvCourseRecord. */
export function staticCourseToRecord(course: Course, audiences: Audience[]): JvCourseRecord {
  const audienceIds = audiences
    .filter((a) => (course.profiles as string[]).includes(a.slug))
    .map((a) => a.id)
  return {
    id: `static-${course.slug}`,
    titulo: course.title,
    slug: course.slug,
    capa: '',
    capaUrl: null,
    publicos: audienceIds,
    formato: course.format === 'guia-rapido' ? 'Guia Rápido' : 'Formação Completa',
    preco_eur: course.price,
    preco_promocional_eur: null,
    carga_horaria: course.hours,
    publicado: true,
    video_vendas: '',
    video_vendas_url: '',
    subtitulo_vendas: course.subtitle,
    descricao_html: '',
    beneficios: course.learn,
    bonus: [],
    faq: [],
    certificado_ativo: true,
    certificado_texto: '',
    modules: course.modules.map((m, index) => ({
      id: `static-${course.slug}-m${index}`,
      titulo: m.title,
      ordem: index + 1,
      lessons: m.lessons.map((l, li) => ({
        id: `static-${course.slug}-m${index}-a${li}`,
        titulo: l.title,
        ordem: li + 1,
        texto_apoio: '',
        video_origem: '',
        video_media: '',
        video_url: '',
        pdfs_media: [],
      })),
    })),
  }
}

/** Fallback estático: converte COURSES_DATA para o formato do editor/vitrine. */
export function staticCourseFallback(audiences: Audience[]): JvCourseRecord[] {
  return COURSES_DATA.map((course) => staticCourseToRecord(course, audiences))
}

/**
 * Vitrine segura: tenta ler da coleção `jv_courses`; se falhar ou vier vazia,
 * devolve o catálogo estático (courses-data.ts) mapeado para o mesmo formato.
 */
export async function listShowcaseCourses(): Promise<JvCourseRecord[]> {
  try {
    const audiences = await listAudiences(true)
    const courses = await listPublishedCourses()
    if (courses.length > 0) {
      // Anexa os slugs de públicos já expandidos quando o backend não expandiu
      return courses
    }
    return staticCourseFallback(audiences)
  } catch {
    try {
      const audiences = await listAudiences(true).catch(() => [])
      return staticCourseFallback(audiences)
    } catch {
      return staticCourseFallback([])
    }
  }
}

/** Label do formato a partir do valor do banco (para cartões). */
export function formatLabel(formato: JvCourseFormat | string): string {
  const slug = FORMAT_SLUG[formato as JvCourseFormat]
  return slug
    ? ({ 'formacao-completa': 'Formação Completa', 'guia-rapido': 'Guia Rápido' } as const)[slug]
    : String(formato)
}

/** Labels de perfil a partir dos slugs de audiences. */
export function profileLabel(slug: string): string {
  return PROFILE_LABELS[slug as CourseProfile] ?? slug
}
