/**
 * Filtros de perfil por SLUG de público (`audiences.slug`), partilhados pela
 * Home, Catálogo e Conteúdos Gratuitos. O fallback usa os slugs semeados
 * (advogados / imigrantes / familia-maes) quando o banco não responde.
 */

import { FALLBACK_AUDIENCES } from '@/services/audiencesService'
import { COURSES_DATA } from '@/data/courses'
import type { Audience } from '@/services/audiencesService'
import type { Course } from '@/data/courses'

/** Tipo de filtro da vitrine: um slug de público ou "all". */
export type ProfileFilter = string | 'all'

/** Abas de perfil a partir dos públicos ativos (com aba "Todos"). */
export function profileTabs(audiences: Audience[]): { id: ProfileFilter; label: string }[] {
  return [
    { id: 'all' as const, label: 'Todos' },
    ...audiences.map((a) => ({ id: a.slug as ProfileFilter, label: a.nome })),
  ]
}

/** Um curso (estático ou dinâmico) pertence a um público por slug? */
export function courseInAudience(course: Course, slug: string): boolean {
  const courseAudiences = (course as Course & { audiences?: string[] }).audiences
  if (Array.isArray(courseAudiences) && courseAudiences.length > 0) {
    return courseAudiences.includes(slug)
  }
  // Cartões estáticos: o antigo singular mapeia para o plural das coleções
  const staticMap: Record<string, string> = {
    advogado: 'advogados',
    imigrante: 'imigrantes',
    'familia-maes': 'familia-maes',
  }
  return course.profiles.some((p) => staticMap[p] === slug || p === slug)
}

/** Filtra a vitrine pelos públicos visíveis, preservando a ordem do catálogo. */
export function filterCoursesByProfile(courses: Course[], audiences: Audience[]): Course[] {
  const visible = new Set(audiences.map((a) => a.slug))
  return courses.filter((course) =>
    (course as Course & { audiences?: string[] }).audiences?.length
      ? (course as Course & { audiences?: string[] }).audiences!.some((s) => visible.has(s))
      : course.profiles.some((p) => visible.has(p)),
  )
}

export { FALLBACK_AUDIENCES }
