/// <reference path="../../node_modules/@skip-cloud/types/index.d.ts" />

// ─── Blindagem da sala de aula ──────────────────────────────────────────────
// Mídia interna (vídeos e PDFs da coleção jv_media) nunca é servida diretamente:
// a coleção tem TODAS as regras null (nem superuser via API normal). O frontend
// pede uma URL assinada em POST /backend/v1/media/sign, que valida autenticação
// + matrícula ativa no curso da mídia, e depois faz GET
// /backend/v1/media/:fileId?token=… (token HMAC com expiração curta, 10 min).
//
// Toda a lógica vive DENTRO dos callbacks — sem funções globais compartilhadas
// (limitação do JSVM do PocketBase nesta versão do Skip Cloud).

routerAdd(
  'POST',
  '/backend/v1/media/sign',
  (e) => {
    const auth = e.auth
    if (!auth) {
      throw new UnauthorizedError('Sessão necessária.')
    }

    const body = e.requestInfo().body || {}
    const mediaId = String(body.mediaId || '')
    if (!mediaId) {
      throw new BadRequestError('mediaId obrigatório.')
    }

    let media = null
    try {
      media = $app.findRecordById('jv_media', mediaId)
    } catch (_) {
      throw new NotFoundError('Arquivo não encontrado.')
    }

    // Matrícula ativa obrigatória no curso desta mídia
    const slug = media.getString('curso_slug')
    let matriculada = false
    try {
      const enrollments = $app.findRecordsByFilter(
        'jv_enrollments',
        'user = {:uid} && curso_slug = {:slug} && status = "ativa"',
        '',
        1,
        0,
        { uid: auth.id, slug: slug },
      )
      matriculada = enrollments.length > 0
    } catch (_) {}
    if (!matriculada) {
      throw new ForbiddenError('Matrícula ativa não encontrada neste curso.')
    }

    const fileId = media.getString('arquivo')
    if (!fileId) {
      throw new NotFoundError('Arquivo vazio.')
    }

    // ── URL assinada (HMAC-SHA256 + expiração de 10 min) ──────────────────
    let secret = $os.getenv('JV_MEDIA_SECRET')
    if (!secret || secret.length < 8) {
      secret = 'jv-academy-media-' + ($os.getenv('SECRET') || 'fallback')
    }
    const TTL_MS = 10 * 60 * 1000
    const expiresAt = Date.now() + TTL_MS
    const payload = fileId + '.' + expiresAt
    const signature = $security.hmacSha256(payload, secret)
    const token = payload + '.' + signature

    return e.json(200, {
      url: `/backend/v1/media/${fileId}?token=${encodeURIComponent(token)}`,
      expiresAt,
    })
  },
  $apis.requireAuth(),
)

routerAdd('GET', '/backend/v1/media/{fileId}', (e) => {
  const fileId = e.request.pathValue('fileId')
  const token = e.request.url().query().get('token') || ''

  // ── valida o token assinado (mesma lógica do /sign, inline) ───────────
  const parts = String(token).split('.')
  if (parts.length !== 3) {
    throw new UnauthorizedError('Token de acesso inválido ou expirado.')
  }
  const tokenFileId = parts[0]
  const expiresAt = Number(parts[1])
  const signature = parts[2]

  if (tokenFileId !== fileId || !Number.isFinite(expiresAt) || expiresAt <= Date.now()) {
    throw new UnauthorizedError('Token de acesso inválido ou expirado.')
  }

  let secret = $os.getenv('JV_MEDIA_SECRET')
  if (!secret || secret.length < 8) {
    secret = 'jv-academy-media-' + ($os.getenv('SECRET') || 'fallback')
  }
  const expected = $security.hmacSha256(tokenFileId + '.' + expiresAt, secret)
  if (expected !== signature) {
    throw new UnauthorizedError('Token de acesso inválido ou expirado.')
  }

  // ── localiza a mídia pelo nome do arquivo ─────────────────────────────
  let media = null
  try {
    media = $app.findFirstRecordByFilter('jv_media', 'arquivo = {:fileId}', { fileId })
  } catch (_) {}

  if (!media) {
    throw new NotFoundError('Arquivo não encontrado.')
  }

  // ── serve o ficheiro do bucket privado do jv_media ────────────────────
  const collection = $app.findCollectionByNameOrId('jv_media')
  const dir = collection.baseFilesPath + '/'
  const fs = $filesystem.fileFromFS(fileId, dir)
  e.response.header().set('Cache-Control', 'private, max-age=0, no-store')
  e.response.header().set('Content-Disposition', 'inline')
  return e.blob(200, media.getString('nome_original') || fileId, fs)
})
