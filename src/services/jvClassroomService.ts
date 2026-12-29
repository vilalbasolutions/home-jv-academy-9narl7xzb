import pb from '@/lib/pocketbase/client'

/**
 * Sala de aula blindada — serviço de leitura de aulas + URL assinada do
 * backend (pocketbase/hooks/jv_media.pb.js). A coleção jv_media é privada:
 * vídeo e PDF só saem por GET /backend/v1/media/{fileId}?token=… (HMAC,
 * expiração de 10 min) após validação de autenticação + matrícula ativa.
 */

const MEDIA_SIGN_ENDPOINT = '/backend/v1/media/sign'
const ENSURE_ENROLLMENT_ENDPOINT = '/backend/v1/enrollments/ensure'

/** Garante a matrícula ativa do usuário no curso (idempotente, exige pedido pago). */
export async function ensureEnrollment(slug: string): Promise<void> {
  await pb.send(ENSURE_ENROLLMENT_ENDPOINT, {
    method: 'POST',
    body: { slug },
  })
}

/** Pede ao backend a URL assinada temporária (10 min) de uma mídia interna. */
export async function getSignedMediaUrl(mediaId: string): Promise<string> {
  const res = await pb.send<{ url: string; expiresAt: number }>(MEDIA_SIGN_ENDPOINT, {
    method: 'POST',
    body: { mediaId },
  })
  const base = pb.buildURL('')
  return `${base}${res.url}`
}

/** Conveniência: resolve a fonte de vídeo de uma aula para o player blindado. */
export async function resolveLessonVideoUrl(lesson: {
  video_origem: 'arquivo' | 'link' | ''
  video_media: string
  video_url: string
}): Promise<string | null> {
  if (lesson.video_origem === 'arquivo') {
    if (!lesson.video_media) return null
    return getSignedMediaUrl(lesson.video_media)
  }
  if (lesson.video_origem === 'link') return lesson.video_url || null
  return null
}
