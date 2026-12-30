import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AdminTopBar } from '@/components/admin/AdminTopBar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { useAuth } from '@/hooks/use-auth'
import { getAuthRole } from '@/services/jvFinancialService'
import { getErrorMessage } from '@/lib/pocketbase/errors'
import { useToast } from '@/hooks/use-toast'
import {
  JV_VIDEO_AREAS,
  deleteVideo,
  emptyVideoForm,
  listAllVideos,
  saveVideo,
  setVideoPublicado,
  videoFileUrl,
  videoFormFromRecord,
  type JvVideo,
  type JvVideoForm,
} from '@/services/jvVideosService'
import { ArrowLeft, Film, Loader2, Plus, Save, Trash2, TriangleAlert, Upload } from 'lucide-react'

/**
 * /admin/videos — gestão da aba pública de vídeos gratuitos.
 * Os vídeos ficam hospedados no próprio Skip (MP4/WEBM), nunca no YouTube,
 * para que o visitante veja o conteúdo sem sair do site.
 */

const AREA_OPTIONS: { value: string; label: string }[] = [
  { value: '', label: 'Sem área' },
  ...JV_VIDEO_AREAS.map((a) => ({ value: a, label: a })),
]

export function AdminVideosPage() {
  const { user, loading: authLoading } = useAuth()
  const { toast } = useToast()
  const role = getAuthRole()
  const canManage = role === 'super_admin' || role === 'docente'

  const [videos, setVideos] = useState<JvVideo[]>([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState<JvVideoForm>(emptyVideoForm())
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [progress, setProgress] = useState<number | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      setVideos(await listAllVideos())
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (canManage) void load()
    else setLoading(false)
  }, [canManage, load])

  const patch = (p: Partial<JvVideoForm>) => setForm((f) => ({ ...f, ...p }))

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (saving) return
    setSaving(true)
    setError(null)
    setProgress(null)
    try {
      await saveVideo(form, { onVideoProgress: setProgress })
      toast({ title: 'Vídeo guardado', description: 'A lista pública já reflete a alteração.' })
      setForm(emptyVideoForm())
      await load()
    } catch (err) {
      const message = getErrorMessage(err)
      setError(message)
      toast({ title: 'Não foi possível guardar', description: message, variant: 'destructive' })
    } finally {
      setSaving(false)
      setProgress(null)
    }
  }

  const handleDelete = async (v: JvVideo) => {
    if (!window.confirm(`Excluir o vídeo «${v.titulo}»? Esta ação não pode ser desfeita.`)) return
    try {
      await deleteVideo(v.id)
      await load()
    } catch (err) {
      toast({
        title: 'Não foi possível excluir',
        description: getErrorMessage(err),
        variant: 'destructive',
      })
    }
  }

  const handlePublicado = async (v: JvVideo, value: boolean) => {
    try {
      await setVideoPublicado(v.id, value)
      setVideos((list) => list.map((x) => (x.id === v.id ? { ...x, publicado: value } : x)))
    } catch (err) {
      toast({
        title: 'Não foi possível alterar',
        description: getErrorMessage(err),
        variant: 'destructive',
      })
    }
  }

  if (authLoading || loading) {
    return (
      <div className="flex min-h-dvh flex-col bg-[#FAF8F5]">
        <AdminTopBar />
        <div className="flex flex-1 items-center justify-center" role="status">
          <Loader2 className="h-8 w-8 animate-spin text-[#D4933B]" aria-hidden="true" />
          <span className="sr-only">A carregar os vídeos…</span>
        </div>
      </div>
    )
  }

  if (!user || !canManage) {
    return (
      <div className="flex min-h-dvh flex-col bg-[#FAF8F5]">
        <AdminTopBar />
        <main className="mx-auto flex w-full max-w-[900px] flex-1 flex-col items-center justify-center gap-3 px-4 py-16 text-center">
          <TriangleAlert className="h-8 w-8 text-[#D4933B]" aria-hidden="true" />
          <h1 className="text-2xl font-bold text-[#452C26]">Acesso Restrito</h1>
          <p className="max-w-md text-sm text-[#452C26]/70">
            Apenas super_admin e docente podem gerir os vídeos gratuitos.
          </p>
        </main>
      </div>
    )
  }

  return (
    <div className="flex min-h-dvh flex-col bg-[#FAF8F5]">
      <AdminTopBar />
      <main className="mx-auto w-full max-w-[1100px] flex-1 px-4 py-8 sm:px-6 lg:py-10">
        <header className="mb-6">
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#D4933B] hover:text-[#452C26]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Módulos do Controle
          </Link>
          <h1 className="mt-2 text-3xl font-bold text-[#452C26] sm:text-4xl">Vídeos Gratuitos</h1>
          <p className="mt-1 text-sm text-[#452C26]/70">
            Os vídeos que aparecem na aba pública. Ficam hospedados no Skip — o visitante vê dentro
            do site, sem sair para o YouTube.
          </p>
        </header>

        {error ? (
          <p
            role="alert"
            className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {error}
          </p>
        ) : null}

        {/* ── Formulário ─────────────────────────────────────────────── */}
        <section className="mb-8 rounded-2xl border border-[#D4933B]/30 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center gap-2">
            <Film className="h-5 w-5 text-[#D4933B]" aria-hidden="true" />
            <h2 className="text-lg font-bold text-[#452C26]">
              {form.id ? 'Editar vídeo' : 'Enviar um vídeo novo'}
            </h2>
          </div>

          <form onSubmit={handleSave} className="mt-5 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="video-titulo" className="text-[#452C26]">
                Título <span className="text-[#B03A2E]">*</span>
              </Label>
              <Input
                id="video-titulo"
                value={form.titulo}
                autoComplete="off"
                onChange={(e) => patch({ titulo: e.target.value })}
                placeholder="ex.: A notificação da CPCJ: o que responder"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="video-descricao" className="text-[#452C26]">
                Uma linha a explicar o que o vídeo responde
              </Label>
              <Textarea
                id="video-descricao"
                rows={2}
                value={form.descricao}
                onChange={(e) => patch({ descricao: e.target.value })}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="video-area" className="text-[#452C26]">
                  Área
                </Label>
                <select
                  id="video-area"
                  value={form.area}
                  onChange={(e) => patch({ area: e.target.value as JvVideoForm['area'] })}
                  className="h-10 w-full rounded-md border border-[#452C26]/25 bg-white px-3 text-sm text-[#452C26] focus-visible:outline-2 focus-visible:outline-[#D4933B]"
                >
                  {AREA_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="video-duracao" className="text-[#452C26]">
                  Duração (ex.: 9 min)
                </Label>
                <Input
                  id="video-duracao"
                  value={form.duracao}
                  autoComplete="off"
                  onChange={(e) => patch({ duracao: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="video-ordem" className="text-[#452C26]">
                  Ordem
                </Label>
                <Input
                  id="video-ordem"
                  type="number"
                  inputMode="numeric"
                  value={form.ordem}
                  onChange={(e) => patch({ ordem: Number(e.target.value) || 0 })}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="video-file" className="text-[#452C26]">
                Ficheiro do vídeo (MP4 ou WEBM, até 500 MB)
              </Label>
              <input
                id="video-file"
                type="file"
                accept="video/mp4,video/webm"
                className="block w-full cursor-pointer text-xs text-[#452C26]/70 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-[#452C26]/5 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-[#452C26] hover:file:bg-[#452C26]/10"
                onChange={(e) => patch({ videoFile: e.target.files?.[0] ?? null })}
              />
              {form.videoFile ? (
                <p className="text-xs font-medium text-[#1E6F50]">
                  Selecionado: {form.videoFile.name}
                </p>
              ) : form.id ? (
                <p className="text-xs text-[#452C26]/60">
                  Sem ficheiro novo — mantém o vídeo atual gravado.
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="video-poster" className="text-[#452C26]">
                Imagem de capa do vídeo (opcional, 16:9)
              </Label>
              <input
                id="video-poster"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="block w-full cursor-pointer text-xs text-[#452C26]/70 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-[#452C26]/5 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-[#452C26] hover:file:bg-[#452C26]/10"
                onChange={(e) => patch({ posterFile: e.target.files?.[0] ?? null })}
              />
            </div>

            {progress !== null ? (
              <div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#452C26]/10">
                  <div
                    className="h-full bg-[#D4933B] transition-all"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <p className="mt-1 text-xs text-[#452C26]/60">A enviar o vídeo… {progress}%</p>
              </div>
            ) : null}

            <div className="flex flex-wrap items-center gap-6">
              <div className="flex items-center gap-2">
                <Switch
                  id="video-publicado"
                  checked={form.publicado}
                  onCheckedChange={(v) => patch({ publicado: v })}
                />
                <Label htmlFor="video-publicado" className="text-sm text-[#452C26]">
                  Publicado na aba pública
                </Label>
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  id="video-destaque"
                  checked={form.destaque}
                  onCheckedChange={(v) => patch({ destaque: v })}
                />
                <Label htmlFor="video-destaque" className="text-sm text-[#452C26]">
                  Vídeo em destaque (topo da aba)
                </Label>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <Button
                type="submit"
                disabled={saving}
                className="h-11 bg-[#1E6F50] px-6 text-white hover:bg-[#175A42]"
              >
                {saving ? (
                  <>
                    <Loader2 className="mr-1.5 h-4 w-4 animate-spin" aria-hidden="true" />
                    A gravar…
                  </>
                ) : (
                  <>
                    <Save className="mr-1.5 h-4 w-4" aria-hidden="true" />
                    {form.id ? 'Guardar alterações' : 'Enviar vídeo'}
                  </>
                )}
              </Button>
              {form.id ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setForm(emptyVideoForm())}
                  className="h-11 border-[#452C26]/30 text-[#452C26]"
                >
                  Cancelar edição
                </Button>
              ) : null}
            </div>
          </form>
        </section>

        {/* ── Lista ──────────────────────────────────────────────────── */}
        <section>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#452C26]">
              Vídeos no site <span className="text-[#452C26]/50">({videos.length})</span>
            </h2>
            <Link
              to="/videos"
              target="_blank"
              className="text-xs font-bold uppercase tracking-widest text-[#D4933B] hover:text-[#452C26]"
            >
              Ver aba pública
            </Link>
          </div>

          {videos.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-dashed border-[#452C26]/20 bg-white/60 px-6 py-12 text-center">
              <Upload className="mx-auto h-8 w-8 text-[#D4933B]" aria-hidden="true" />
              <p className="mt-2 text-sm font-semibold text-[#452C26]">Ainda não há vídeos</p>
              <p className="mt-1 text-xs text-[#452C26]/60">
                Envie o primeiro acima. Só aparece no site quando estiver publicado.
              </p>
            </div>
          ) : (
            <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {videos.map((v) => {
                const poster = videoFileUrl(v.id, v.poster)
                return (
                  <li
                    key={v.id}
                    className="overflow-hidden rounded-xl border border-[#D4933B]/25 bg-white shadow-sm"
                  >
                    <div className="relative aspect-video bg-[#1E120F]">
                      {poster ? (
                        <img
                          src={poster}
                          alt=""
                          className="h-full w-full object-cover opacity-90"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center">
                          <Film className="h-7 w-7 text-[#D4933B]" aria-hidden="true" />
                        </div>
                      )}
                      {v.destaque ? (
                        <span className="absolute left-2 top-2 rounded bg-[#D4933B] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#2A1915]">
                          Destaque
                        </span>
                      ) : null}
                      {!v.publicado ? (
                        <span className="absolute right-2 top-2 rounded bg-[#452C26]/85 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#FAF8F5]">
                          Rascunho
                        </span>
                      ) : null}
                    </div>
                    <div className="space-y-2 p-3">
                      <p className="line-clamp-2 text-sm font-bold text-[#452C26]">{v.titulo}</p>
                      <p className="text-[11px] uppercase tracking-wider text-[#452C26]/50">
                        {[v.area, v.duracao].filter(Boolean).join(' · ') || 'Sem área'}
                      </p>
                      <div className="flex items-center justify-between gap-2 border-t border-[#452C26]/10 pt-2">
                        <label className="flex items-center gap-1.5 text-[11px] text-[#452C26]/70">
                          <Switch
                            checked={v.publicado}
                            onCheckedChange={(val) => void handlePublicado(v, val)}
                            aria-label={`Publicar ${v.titulo}`}
                          />
                          Publicado
                        </label>
                        <div className="flex items-center gap-1">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => setForm(videoFormFromRecord(v))}
                            className="h-8 px-2 text-[11px] text-[#452C26]"
                          >
                            Editar
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label={`Excluir ${v.titulo}`}
                            onClick={() => void handleDelete(v)}
                            className="h-8 w-8 text-[#B03A2E] hover:bg-[#B03A2E]/10"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </section>

        <p className="mt-8 flex items-start gap-2 text-xs text-[#452C26]/60">
          <Plus className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D4933B]" aria-hidden="true" />
          Enquanto não houver vídeos publicados, a aba pública de vídeos fica vazia — não aparece
          conteúdo inventado.
        </p>
      </main>
    </div>
  )
}
