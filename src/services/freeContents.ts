import pb from '@/lib/pocketbase/client'

/** Perfis de público dos conteúdos gratuitos (espelham a navegação por perfil do site). */
export type ContentAudience = 'advogados' | 'imigrantes' | 'familia-maes'

export const AUDIENCE_LABELS: Record<ContentAudience, string> = {
  advogados: 'PARA ADVOGADOS',
  imigrantes: 'PARA IMIGRANTES',
  'familia-maes': 'FAMÍLIA & MÃES',
}

export const AUDIENCE_OPTIONS: { id: ContentAudience; label: string }[] = [
  { id: 'advogados', label: 'Para Advogados' },
  { id: 'imigrantes', label: 'Para Imigrantes' },
  { id: 'familia-maes', label: 'Família & Mães' },
]

/** Registro da coleção `free_contents`. */
export interface FreeContent {
  id: string
  title: string
  slug: string
  audience: ContentAudience
  youtube_url: string
  summary: string
  /**
   * Artigo em texto simples com marcação leve: linhas "## título",
   * blocos "- item" (lista) e **negrito** — renderizado em JSX, nunca como HTML.
   */
  article: string
  related_course_slug: string
  status: 'rascunho' | 'publicado' | string
  created: string
  updated: string
}

/** Registro da coleção `content_comments`. */
export interface ContentComment {
  id: string
  content: string // id do FreeContent
  author_name: string
  message: string
  official_reply: string
  replied_at: string
  created: string
  updated: string
}

/** Extrai o ID de um vídeo a partir de qualquer formato de link do YouTube. */
export function extractYoutubeId(url: string): string | null {
  if (!url) return null
  const trimmed = url.trim()

  const patterns = [
    /(?:youtube\.com\/watch\?(?:.*&)?v=)([\w-]{6,20})/i,
    /(?:youtu\.be\/)([\w-]{6,20})/i,
    /(?:youtube\.com\/embed\/)([\w-]{6,20})/i,
    /(?:youtube\.com\/shorts\/)([\w-]{6,20})/i,
    /(?:youtube\.com\/live\/)([\w-]{6,20})/i,
  ]
  for (const pattern of patterns) {
    const match = trimmed.match(pattern)
    if (match?.[1]) return match[1]
  }

  // ID puro já colado
  if (/^[\w-]{11}$/.test(trimmed)) return trimmed
  return null
}

/** Thumb em alta resolução gerada do ID do vídeo. */
export function youtubeThumbUrl(videoId: string): string {
  return `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`
}

/** URL de embed do player. */
export function youtubeEmbedUrl(videoId: string): string {
  return `https://www.youtube-nocookie.com/embed/${videoId}?rel=0`
}

export interface ContentFilters {
  audience: ContentAudience | 'all'
  search: string
}

/** Formata a data de publicação em português (ex.: 12 de jan. de 2026). */
export function formatDate(value: string): string {
  if (!value) return ''
  const date = new Date(value.includes(' ') ? value.replace(' ', 'T') + 'Z' : value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat('pt-PT', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

const normalize = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')

/** Lista todos os conteúdos (para o painel de administração). */
export async function listAllContents(): Promise<FreeContent[]> {
  return pb.collection<FreeContent>('free_contents').getFullList({
    sort: '-created',
  })
}

/** Lista apenas os conteúdos publicados, com filtro opcional de público/busca. */
export async function listPublishedContents(
  filters: Partial<ContentFilters> = {},
): Promise<FreeContent[]> {
  const all = await pb.collection<FreeContent>('free_contents').getFullList({
    sort: '-created',
    filter: 'status = "publicado"',
  })

  const query = normalize((filters.search ?? '').trim())
  return all.filter((content) => {
    const matchesAudience =
      !filters.audience || filters.audience === 'all' || content.audience === filters.audience
    const haystack = normalize(`${content.title} ${content.summary}`)
    const matchesSearch = !query || haystack.includes(query)
    return matchesAudience && matchesSearch
  })
}

/** Busca um conteúdo publicado pelo slug. */
export async function getContentBySlug(slug: string): Promise<FreeContent | null> {
  try {
    const record = await pb
      .collection<FreeContent>('free_contents')
      .getFirstListItem(`slug = "${slug}" && status = "publicado"`)
    return record
  } catch {
    return null
  }
}

/** Lista os comentários (com ou sem resposta) de um conteúdo, mais recentes primeiro. */
export async function listCommentsByContent(contentId: string): Promise<ContentComment[]> {
  return pb.collection<ContentComment>('content_comments').getFullList({
    sort: '-created',
    filter: `content = "${contentId}"`,
  })
}

/** Cria um novo comentário de visitante. */
export async function createComment(input: {
  contentId: string
  authorName: string
  message: string
}): Promise<ContentComment> {
  return pb.collection<ContentComment>('content_comments').create({
    content: input.contentId,
    author_name: input.authorName.trim(),
    message: input.message.trim(),
  })
}

/** Cria ou atualiza um conteúdo pelo painel. */
export async function saveContent(input: {
  id?: string
  title: string
  slug: string
  audience: ContentAudience
  youtubeUrl: string
  summary: string
  article: string
  relatedCourseSlug: string
  status: 'rascunho' | 'publicado'
}): Promise<FreeContent> {
  const payload = {
    title: input.title.trim(),
    slug: input.slug.trim().toLowerCase(),
    audience: input.audience,
    youtube_url: input.youtubeUrl.trim(),
    summary: input.summary.trim(),
    article: input.article,
    related_course_slug: input.relatedCourseSlug || '',
    status: input.status,
  }
  if (input.id) {
    return pb.collection<FreeContent>('free_contents').update(input.id, payload)
  }
  return pb.collection<FreeContent>('free_contents').create(payload)
}

/** Gera um slug simples a partir de um título (usado no painel). */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
}

/** Exclui um conteúdo (com os seus comentários, por cascadeDelete). */
export async function deleteContent(id: string): Promise<void> {
  await pb.collection('free_contents').delete(id)
}

/** Publica a resposta oficial da Dra. Jacqueline a um comentário. */
export async function saveOfficialReply(commentId: string, reply: string): Promise<ContentComment> {
  return pb.collection<ContentComment>('content_comments').update(commentId, {
    official_reply: reply.trim(),
    replied_at: new Date().toISOString().replace('T', ' ').slice(0, 19),
  })
}

/** Exclui um comentário. */
export async function deleteComment(id: string): Promise<void> {
  await pb.collection('content_comments').delete(id)
}

/** Lista todos os comentários (para o painel, agrupados por conteúdo). */
export async function listAllComments(): Promise<ContentComment[]> {
  return pb.collection<ContentComment>('content_comments').getFullList({
    sort: '-created',
  })
}
