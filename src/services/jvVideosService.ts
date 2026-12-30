/**
 * Vídeos gratuitos (aba pública /videos) — coleção `jv_videos`, com os
 * ficheiros hospedados no próprio Skip (nunca YouTube). Leitura pública dos
 * vídeos publicados; escrita pelo painel (super_admin/docente).
 */
import pb from '@/lib/pocketbase/client'

export type JvVideoArea = 'Família' | 'Imigração' | 'Criminal' | 'Direito em 5 minutos'

export const JV_VIDEO_AREAS: JvVideoArea[] = [
  'Família',
  'Imigração',
  'Criminal',
  'Direito em 5 minutos',
]

export interface JvVideo {
  id: string
  titulo: string
  descricao: string
  area: JvVideoArea | ''
  video: string
  poster: string
  duracao: string
  destaque: boolean
  ordem: number
  publicado: boolean
  created: string
}

export interface JvVideoForm {
  id: string | null
  titulo: string
  descricao: string
  area: JvVideoArea | ''
  duracao: string
  destaque: boolean
  ordem: number
  publicado: boolean
  videoFile: File | null
  posterFile: File | null
}

export const emptyVideoForm = (): JvVideoForm => ({
  id: null,
  titulo: '',
  descricao: '',
  area: '',
  duracao: '',
  destaque: false,
  ordem: 0,
  publicado: false,
  videoFile: null,
  posterFile: null,
})

export const videoFormFromRecord = (v: JvVideo): JvVideoForm => ({
  id: v.id,
  titulo: v.titulo,
  descricao: v.descricao ?? '',
  area: v.area ?? '',
  duracao: v.duracao ?? '',
  destaque: v.destaque ?? false,
  ordem: v.ordem ?? 0,
  publicado: v.publicado ?? false,
  videoFile: null,
  posterFile: null,
})

/** URL público de um ficheiro da coleção jv_videos. */
export function videoFileUrl(recordId: string, filename: string): string | null {
  if (!recordId || !filename) return null
  return pb.files.getURL({ id: recordId, collectionId: '', collectionName: 'jv_videos' }, filename)
}

/** Lista completa (painel). */
export async function listAllVideos(): Promise<JvVideo[]> {
  const items = await pb.collection('jv_videos').getFullList({
    sort: 'ordem,-created',
  })
  return items as unknown as JvVideo[]
}

/** Lista pública: só os publicados, em destaque primeiro. */
export async function listPublicVideos(): Promise<JvVideo[]> {
  const items = await pb.collection('jv_videos').getFullList({
    filter: 'publicado = true',
    sort: '-destaque,ordem,-created',
  })
  return items as unknown as JvVideo[]
}

export interface SaveVideoCallbacks {
  onVideoProgress?: (percent: number) => void
}

/** Cria ou atualiza um vídeo. O upload do ficheiro acontece ao gravar. */
export async function saveVideo(
  form: JvVideoForm,
  callbacks: SaveVideoCallbacks = {},
): Promise<string> {
  if (!form.titulo.trim()) throw new Error('O título do vídeo é obrigatório.')

  const payload: Record<string, unknown> = {
    titulo: form.titulo.trim(),
    descricao: form.descricao.trim(),
    area: form.area || null,
    duracao: form.duracao.trim(),
    destaque: form.destaque,
    ordem: form.ordem || 0,
    publicado: form.publicado,
  }

  let id = form.id
  if (id) {
    await pb.collection('jv_videos').update(id, payload)
  } else {
    const created = await pb.collection('jv_videos').create(payload)
    id = created.id
  }

  if (form.videoFile) {
    await pb.collection('jv_videos').update(
      id,
      { video: form.videoFile },
      {
        onUploadProgress: (bytes) =>
          callbacks.onVideoProgress?.(Math.round((bytes.loaded / (bytes.total || 1)) * 100)),
      },
    )
  }
  if (form.posterFile) {
    await pb.collection('jv_videos').update(id, { poster: form.posterFile })
  }
  return id
}

export async function deleteVideo(id: string): Promise<void> {
  await pb.collection('jv_videos').delete(id)
}

/** Publica/despublica sem abrir o formulário inteiro. */
export async function setVideoPublicado(id: string, publicado: boolean): Promise<void> {
  await pb.collection('jv_videos').update(id, { publicado })
}
