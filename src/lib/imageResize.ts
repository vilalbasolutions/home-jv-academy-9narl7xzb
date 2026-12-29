/**
 * Redimensiona e comprime imagens no cliente (canvas) para o upload da capa
 * editorial 16:9 — máximo de 1280px de largura, JPG com qualidade 0.85.
 * Evita cortes/distorção no contentor 16:9 do cartão.
 */
const MAX_WIDTH = 1280
const JPEG_QUALITY = 0.85

export async function resizeImageToMaxWidth(file: File, maxWidth = MAX_WIDTH): Promise<File> {
  // Formatos não suportados por canvas.toBlob('image/jpeg') mantêm o original
  if (!file.type.startsWith('image/') || file.type === 'image/gif') return file

  const bitmap = await createImageBitmap(file).catch(() => null)
  if (!bitmap) return file

  const scale = Math.min(1, maxWidth / bitmap.width)
  // Já está no tamanho ideal: mantém (evita recompressão com perda)
  if (scale === 1 && file.size < 800_000) return file

  const width = Math.round(bitmap.width * scale)
  const height = Math.round(bitmap.height * scale)

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) return file
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(bitmap, 0, 0, width, height)
  bitmap.close()

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((b) => resolve(b), 'image/jpeg', JPEG_QUALITY),
  )
  if (!blob) return file

  const baseName = file.name.replace(/\.[^.]+$/, '') || 'capa'
  return new File([blob], `${baseName}.jpg`, { type: 'image/jpeg' })
}
