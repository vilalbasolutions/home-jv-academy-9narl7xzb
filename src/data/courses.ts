export type CourseProfile = 'advogado' | 'imigrante' | 'familia-maes'

export type CourseFormat = 'formacao-completa' | 'guia-rapido'

export interface CourseLesson {
  title: string
  /** Indica que a aula tem material/minuta em PDF anexa */
  hasPdf?: boolean
  pdfLabel?: string
}

export interface CourseModule {
  title: string
  lessons: CourseLesson[]
}

export interface CourseReview {
  studentName: string
  profile: CourseProfile
  stars: number
  comment: string
}

export interface CourseBoxTheme {
  spineColor: string
  frontGradient: [string, string]
  accentColor: string
  badgeText: string
  iconType: 'scales' | 'family' | 'passport' | 'shield' | 'briefcase' | 'baby'
}

export interface Course {
  id: string
  slug: string
  title: string
  /** Título curto (usado na breadcrumb, caixa 3D e busca) */
  shortTitle: string
  tag: string
  /** Um curso pode pertencer a mais de um perfil */
  profiles: CourseProfile[]
  profileLabel: string
  format: CourseFormat
  category: string
  objective: string
  subtitle: string
  hours: number
  level: 'Iniciante' | 'Intermediário' | 'Avançado' | 'Todos os níveis'
  price: number
  installments?: string
  rating: number
  ratingCount: number
  pointsJV: number
  learn: string[]
  modules: CourseModule[]
  reviews: CourseReview[]
  boxTheme: CourseBoxTheme
  /** Biografia da docente exibida na secção "Sobre a Docente" */
  teacherBio: string
  /** Capa editorial 16:9 (jv_courses.capa) quando o curso tem capa no banco */
  capaUrl?: string | null
  /** Slugs de públicos (audiences.slug) quando vindos do banco; senão usa `profiles` */
  audiences?: string[]
}

export const PROFILE_LABELS: Record<CourseProfile, string> = {
  advogado: 'Sou Advogado(a)',
  imigrante: 'Sou Imigrante',
  'familia-maes': 'Família & Mães',
}

export const FORMAT_LABELS: Record<CourseFormat, string> = {
  'formacao-completa': 'Formação Completa',
  'guia-rapido': 'Guia Rápido',
}

import { COURSES_DATA } from './courses-data'

export { COURSES_DATA }

export const findCourseBySlug = (slug: string | undefined): Course | undefined =>
  COURSES_DATA.find((course) => course.slug === slug)
