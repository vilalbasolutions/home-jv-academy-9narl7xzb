/**
 * Editor de cursos — operações de escrita no PocketBase (coleções
 * jv_courses, jv_modules, jv_lessons e jv_media). Uploads usam
 * multipart/form-data com progresso. A leitura pública continua no
 * jvCoursesService (com fallback estático intacto).
 */
import pb from '@/lib/pocketbase/client'
import type { JvCourseRecord, JvModule, JvLesson } from './jvCoursesService'

/* ─── Tipos do formulário do editor ─────────────────────────────────────── */

export interface CourseFormState {
  id: string | null
  titulo: string
  slug: string
  formato: 'Formação Completa' | 'Guia Rápido'
  preco_eur: number
  preco_promocional_eur: number | null
  carga_horaria: number
  publicado: boolean
  publicos: string[]
  capaFile: File | null
  capaFileId: string
  videoIntroFile: File | null
  videoIntroFileId: string
  videoIntroTitulo: string
  videoIntroUrl: string
  subtitulo_vendas: string
  video_vendas_url: string
  video_vendas_file: File | null
  video_vendas_origem: 'arquivo' | 'link' | ''
  descricao_html: string
  beneficios: string[]
  bonus: string[]
  faq: { pergunta: string; resposta: string }[]
  certificado_ativo: boolean
  certificado_texto: string
  modules: EditorModule[]
}

export interface EditorModule {
  id: string | null
  titulo: string
  lessons: EditorLesson[]
}

export interface EditorLesson {
  id: string | null
  titulo: string
  video_origem: 'arquivo' | 'link' | ''
  video_url: string
  videoFile: File | null
  videoFileId: string
  texto_apoio: string
  pdfs: { id: string; nome: string; file?: File; mediaId?: string }[]
}

/* ─── Helpers ───────────────────────────────────────────────────────────── */

export const emptyCourseForm = (): CourseFormState => ({
  id: null,
  titulo: '',
  slug: '',
  formato: 'Formação Completa',
  preco_eur: 0,
  preco_promocional_eur: null,
  carga_horaria: 0,
  publicado: false,
  publicos: [],
  capaFile: null,
  capaFileId: '',
  videoIntroFile: null,
  videoIntroFileId: '',
  videoIntroTitulo: '',
  videoIntroUrl: '',
  subtitulo_vendas: '',
  video_vendas_url: '',
  video_vendas_file: null,
  video_vendas_origem: '',
  descricao_html: '',
  beneficios: [],
  bonus: [],
  faq: [],
  certificado_ativo: false,
  certificado_texto: '',
  modules: [],
})

export const courseFormFromRecord = (record: JvCourseRecord): CourseFormState => ({
  id: record.id,
  titulo: record.titulo,
  slug: record.slug,
  formato: record.formato || 'Formação Completa',
  preco_eur: record.preco_eur ?? 0,
  preco_promocional_eur: record.preco_promocional_eur,
  carga_horaria: record.carga_horaria ?? 0,
  publicado: record.publicado,
  publicos: record.publicos ?? [],
  capaFile: null,
  capaFileId: record.capa || '',
  videoIntroFile: null,
  videoIntroFileId: record.video_intro || '',
  videoIntroTitulo: record.video_intro_titulo ?? '',
  videoIntroUrl: record.video_intro_url ?? '',
  subtitulo_vendas: record.subtitulo_vendas ?? '',
  video_vendas_url: record.video_vendas_url ?? '',
  video_vendas_file: null,
  video_vendas_origem: record.video_vendas ? 'arquivo' : record.video_vendas_url ? 'link' : '',
  descricao_html: record.descricao_html ?? '',
  beneficios: record.beneficios ?? [],
  bonus: record.bonus ?? [],
  faq: record.faq ?? [],
  certificado_ativo: record.certificado_ativo,
  certificado_texto: record.certificado_texto ?? '',
  modules: (record.modules ?? []).map((m: JvModule) => ({
    id: m.id,
    titulo: m.titulo,
    lessons: m.lessons.map((l: JvLesson) => ({
      id: l.id,
      titulo: l.titulo,
      video_origem: l.video_origem,
      video_url: l.video_url ?? '',
      videoFile: null,
      videoFileId: l.video_media ?? '',
      texto_apoio: l.texto_apoio ?? '',
      pdfs: (l.pdfs_media ?? []).map((mid: string) => ({
        id: crypto.randomUUID(),
        mediaId: mid,
        nome: `PDF ${mid.slice(0, 6)}`,
      })),
    })),
  })),
})

const slugify = (s: string) =>
  String(s)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

export { slugify }

/* ─── Upload com progresso (multipart para o storage do PocketBase) ─────── */

export interface UploadProgress {
  (percent: number): void
}

/** Faz upload de um ficheiro para `jv_media` (privado) com callback de progresso. */
export async function uploadMedia(
  file: File,
  tipo: 'video' | 'pdf',
  cursoSlug: string,
  onProgress?: UploadProgress,
): Promise<string> {
  const formData = new FormData()
  formData.append('curso_slug', cursoSlug)
  formData.append('tipo', tipo)
  formData.append('nome_original', file.name)
  formData.append('arquivo', file)
  const record = await pb.collection('jv_media').create(formData, {
    onUploadProgress: (bytes) =>
      onProgress?.(Math.round((bytes.loaded / (bytes.total || 1)) * 100)),
  })
  return record.id
}

/* ─── CRUD do curso ─────────────────────────────────────────────────────── */

export interface SaveCourseResult {
  id: string
  slug: string
}

export interface SaveCourseCallbacks {
  onCapaProgress?: UploadProgress
  onVideoProgress?: UploadProgress
  /** Progresso de cada mídia de aula/PDF, identificado pelo nome do ficheiro. */
  onMediaProgress?: (fileName: string, percent: number) => void
}

/** Cria ou atualiza o curso (campos simples + capa + vídeo de vendas + módulos/aulas). */
export async function saveCourse(
  form: CourseFormState,
  callbacks: SaveCourseCallbacks = {},
): Promise<SaveCourseResult> {
  const { onCapaProgress, onVideoProgress, onMediaProgress } = callbacks
  const slug = form.slug || slugify(form.titulo)
  const payload: Record<string, unknown> = {
    titulo: form.titulo.trim(),
    slug,
    formato: form.formato,
    preco_eur: form.preco_eur || 0,
    preco_promocional_eur: form.preco_promocional_eur || null,
    carga_horaria: form.carga_horaria || 0,
    publicado: form.publicado,
    publicos: form.publicos,
    subtitulo_vendas: form.subtitulo_vendas,
    video_vendas_url: form.video_vendas_origem === 'link' ? form.video_vendas_url : '',
    descricao_html: form.descricao_html,
    beneficios: form.beneficios.filter((b) => b.trim()),
    bonus: form.bonus.filter((b) => b.trim()),
    faq: form.faq.filter((f) => f.pergunta.trim()),
    certificado_ativo: form.certificado_ativo,
    certificado_texto: form.certificado_texto,
    video_intro_titulo: form.videoIntroTitulo,
    video_intro_url: form.videoIntroUrl,
  }

  let courseId = form.id
  if (courseId) {
    await pb.collection('jv_courses').update(courseId, payload)
  } else {
    const created = await pb.collection('jv_courses').create(payload)
    courseId = created.id
  }

  // Uploads de ficheiro (capa e vídeo de vendas) — depois do create/update
  if (form.capaFile) {
    await pb.collection('jv_courses').update(
      courseId,
      { capa: form.capaFile },
      {
        onUploadProgress: (bytes) =>
          onCapaProgress?.(Math.round((bytes.loaded / (bytes.total || 1)) * 100)),
      },
    )
  }
  if (form.video_vendas_origem === 'arquivo' && form.video_vendas_file) {
    await pb.collection('jv_courses').update(
      courseId,
      { video_vendas: form.video_vendas_file },
      {
        onUploadProgress: (bytes) =>
          onVideoProgress?.(Math.round((bytes.loaded / (bytes.total || 1)) * 100)),
      },
    )
  }

  // Vídeo curto de introdução do curso (ficheiro hospedado no Skip, público)
  if (form.videoIntroFile) {
    await pb.collection('jv_courses').update(
      courseId,
      { video_intro: form.videoIntroFile },
      {
        onUploadProgress: (bytes) =>
          onVideoProgress?.(Math.round((bytes.loaded / (bytes.total || 1)) * 100)),
      },
    )
  }

  await syncModules(courseId, slug, form.modules, onMediaProgress)
  return { id: courseId, slug }
}

/* ─── Módulos e aulas ───────────────────────────────────────────────────── */

const ensureId = (): string =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `tmp-${Date.now()}-${Math.floor(Math.random() * 1e6)}`

export { ensureId }

/** Cria/atualiza/exclui e reordena módulos e aulas conforme o formulário. */
async function syncModules(
  courseId: string,
  courseSlug: string,
  modules: EditorModule[],
  onMediaProgress?: (fileName: string, percent: number) => void,
): Promise<void> {
  const existingModules = await pb.collection('jv_modules').getFullList({
    filter: `curso = "${courseId}"`,
  })
  const keepModuleIds = new Set(modules.map((m) => m.id).filter(Boolean) as string[])

  // Exclui módulos removidos
  for (const existing of existingModules) {
    if (!keepModuleIds.has(existing.id)) {
      await deleteModuleLessons(existing.id)
      await pb.collection('jv_modules').delete(existing.id)
    }
  }

  for (let mi = 0; mi < modules.length; mi++) {
    const mod = modules[mi]
    let moduleId = mod.id
    if (moduleId) {
      await pb.collection('jv_modules').update(moduleId, { titulo: mod.titulo, ordem: mi + 1 })
    } else {
      const created = await pb.collection('jv_modules').create({
        curso: courseId,
        titulo: mod.titulo,
        ordem: mi + 1,
      })
      moduleId = created.id
    }

    await syncLessons(moduleId, courseSlug, mod.lessons, onMediaProgress)
  }
}

async function syncLessons(
  moduleId: string,
  courseSlug: string,
  lessons: EditorLesson[],
  onMediaProgress?: (fileName: string, percent: number) => void,
): Promise<void> {
  const existingLessons = await pb.collection('jv_lessons').getFullList({
    filter: `modulo = "${moduleId}"`,
  })
  const keepLessonIds = new Set(lessons.map((l) => l.id).filter(Boolean) as string[])

  for (const existing of existingLessons) {
    if (!keepLessonIds.has(existing.id)) {
      await pb.collection('jv_lessons').delete(existing.id)
    }
  }

  for (let li = 0; li < lessons.length; li++) {
    const lesson = lessons[li]
    const track = (file: File) => (percent: number) => onMediaProgress?.(file.name, percent)

    const payload: Record<string, unknown> = {
      titulo: lesson.titulo,
      ordem: li + 1,
      texto_apoio: lesson.texto_apoio,
      video_origem: lesson.video_origem || null,
      video_url: lesson.video_origem === 'link' ? lesson.video_url : '',
      video_media: null,
      pdfs_media: [] as string[],
    }

    // PDFs anexos: cada ficheiro vira um jv_media (privado) — o vídeo também
    const pdfMediaIds: string[] = []
    for (const pdf of lesson.pdfs) {
      if (pdf.file) {
        pdf.mediaId = await uploadMedia(pdf.file, 'pdf', courseSlug, track(pdf.file))
      }
      if (pdf.mediaId) pdfMediaIds.push(pdf.mediaId)
    }
    payload.pdfs_media = pdfMediaIds

    if (lesson.video_origem === 'arquivo' && lesson.videoFile) {
      payload.video_media = await uploadMedia(
        lesson.videoFile,
        'video',
        courseSlug,
        track(lesson.videoFile),
      )
    } else if (lesson.video_origem === 'arquivo' && lesson.videoFileId) {
      payload.video_media = lesson.videoFileId
    }

    if (lesson.id) {
      await pb.collection('jv_lessons').update(lesson.id, payload)
    } else {
      const created = await pb.collection('jv_lessons').create({ ...payload, modulo: moduleId })
      lesson.id = created.id
    }
  }
}

async function deleteModuleLessons(moduleId: string): Promise<void> {
  const lessons = await pb
    .collection('jv_lessons')
    .getFullList({ filter: `modulo = "${moduleId}"` })
  for (const lesson of lessons) {
    await pb.collection('jv_lessons').delete(lesson.id)
  }
}

/* ─── Excluir curso (com módulos e aulas) ───────────────────────────────── */

export async function deleteCourse(courseId: string): Promise<void> {
  const modules = await pb.collection('jv_modules').getFullList({
    filter: `curso = "${courseId}"`,
  })
  for (const mod of modules) {
    await deleteModuleLessons(mod.id)
    await pb.collection('jv_modules').delete(mod.id)
  }
  await pb.collection('jv_courses').delete(courseId)
}
