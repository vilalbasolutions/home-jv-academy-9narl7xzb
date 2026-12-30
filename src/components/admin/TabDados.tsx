import { useMemo, useRef, useState } from 'react'
import { ImagePlus, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { resizeImageToMaxWidth } from '@/lib/imageResize'
import { pb, filesUrl } from '@/lib/pocketbase/files'
import type { CourseFormState } from '@/services/jvCourseAdminService'

const CAPA_HINT =
  'Tamanho recomendado: 1280 × 720 px (Proporção 16:9 • JPG, PNG ou WEBP) para evitar cortes ou distorções.'

/** Aba 1 — Capa editorial (upload + redimensionamento 1280px, contentor 16:9), dados e preço. */
export function TabDados({
  form,
  audiences,
  onChange,
}: {
  form: CourseFormState
  audiences: { id: string; nome: string; slug: string }[]
  onChange: (patch: Partial<CourseFormState>) => void
}) {
  const capaInputRef = useRef<HTMLInputElement>(null)
  const [capaLoading, setCapaLoading] = useState(false)

  const handleCapaChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setCapaLoading(true)
    try {
      const resized = await resizeImageToMaxWidth(file, 1280)
      onChange({ capaFile: resized, capaFileId: '' })
    } finally {
      setCapaLoading(false)
    }
  }

  // Pré-visualização: ficheiro novo (object URL) ou capa já gravada (URL do banco)
  const capaPreviewUrl = useMemo(
    () => (form.capaFile ? URL.createObjectURL(form.capaFile) : null),
    [form.capaFile],
  )
  const capaGravadaUrl =
    !form.capaFile && form.capaFileId
      ? filesUrl('jv_courses', form.id ?? '', form.capaFileId)
      : null

  const togglePublico = (id: string) => {
    onChange({
      publicos: form.publicos.includes(id)
        ? form.publicos.filter((p) => p !== id)
        : [...form.publicos, id],
    })
  }

  return (
    <div className="space-y-6">
      {/* Capa editorial */}
      <fieldset className="space-y-2">
        <legend className="text-sm font-semibold text-[#452C26]">Capa editorial (16:9)</legend>
        <div className="flex flex-wrap items-center gap-3">
          <input
            ref={capaInputRef}
            id="capa-upload"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            onChange={(e) => {
              void handleCapaChange(e)
              e.target.value = ''
            }}
          />
          <Button
            type="button"
            variant="outline"
            onClick={() => capaInputRef.current?.click()}
            disabled={capaLoading}
            className="border-[#452C26]/30 text-[#452C26] hover:bg-[#452C26]/5"
          >
            {capaLoading ? (
              <Loader2 className="mr-1.5 h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <ImagePlus className="mr-1.5 h-4 w-4" aria-hidden="true" />
            )}
            {form.capaFile ? 'Trocar imagem' : 'Enviar Imagem de Capa'}
          </Button>
          {(form.capaFile || form.capaFileId) && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onChange({ capaFile: null, capaFileId: '' })}
              className="text-xs text-[#B03A2E] hover:bg-[#B03A2E]/10 hover:text-[#B03A2E]"
            >
              Remover capa
            </Button>
          )}
        </div>
        <p className="text-xs text-[#452C26]/60" role="note">
          {CAPA_HINT}
        </p>
        <div className="w-full max-w-md aspect-video overflow-hidden rounded-xl border border-[#452C26]/15 bg-[#FAF8F5]">
          {capaPreviewUrl ? (
            <img
              src={capaPreviewUrl}
              alt="Pré-visualização da capa do curso"
              width={640}
              height={360}
              className="h-full w-full object-cover object-center"
            />
          ) : capaGravadaUrl ? (
            <img
              src={capaGravadaUrl}
              alt="Capa gravada do curso"
              width={640}
              height={360}
              loading="lazy"
              className="h-full w-full object-cover object-center"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-center">
              <ImagePlus className="h-8 w-8 text-[#D4933B]" aria-hidden="true" />
              <p className="text-xs text-[#452C26]/50">
                Sem capa — o cartão usa a caixa 3D em degradê
              </p>
            </div>
          )}
        </div>
      </fieldset>

      {/* Vídeo curto de introdução — ficheiro hospedado no Skip, público */}
      <fieldset className="space-y-2">
        <legend className="text-sm font-semibold text-[#452C26]">
          Vídeo de introdução do curso (3 min, no Skip)
        </legend>
        <p className="text-xs text-[#452C26]/60">
          Aparece na página pública do curso, antes do programa: o aluno vê o que a formação resolve
          antes de comprar. MP4 ou WEBM até 500 MB; o envio acontece ao gravar.
        </p>
        <input
          id="video-intro-upload"
          type="file"
          accept="video/mp4,video/webm"
          className="block w-full cursor-pointer text-xs text-[#452C26]/70 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-[#452C26]/5 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-[#452C26] hover:file:bg-[#452C26]/10"
          onChange={(e) => {
            const file = e.target.files?.[0] ?? null
            onChange({ videoIntroFile: file, videoIntroFileId: '' })
            e.target.value = ''
          }}
        />
        {form.videoIntroFile ? (
          <p className="text-xs font-medium text-[#1E6F50]">
            Selecionado: {form.videoIntroFile.name}
          </p>
        ) : form.videoIntroFileId ? (
          <p className="text-xs text-[#452C26]/60">
            Já existe um vídeo de introdução gravado para este curso.
          </p>
        ) : null}
        <div className="space-y-1.5">
          <Label htmlFor="curso-video-intro-titulo" className="text-[#452C26]">
            Título mostrado por baixo do player
          </Label>
          <Input
            id="curso-video-intro-titulo"
            autoComplete="off"
            value={form.videoIntroTitulo}
            onChange={(e) => onChange({ videoIntroTitulo: e.target.value })}
            placeholder="O que esta formação resolve — em três minutos"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="curso-video-intro-url" className="text-[#452C26]">
            Alternativa: link do vídeo de introdução
          </Label>
          <Input
            id="curso-video-intro-url"
            type="url"
            inputMode="url"
            autoComplete="off"
            value={form.videoIntroUrl}
            onChange={(e) => onChange({ videoIntroUrl: e.target.value })}
            placeholder="https://youtube.com/watch?v=…"
          />
          <p className="text-xs text-[#452C26]/60">O ficheiro tem prioridade sobre o link.</p>
        </div>
      </fieldset>

      {/* Dados principais */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="curso-titulo" className="text-[#452C26]">
            Título <span className="text-[#B03A2E]">*</span>
          </Label>
          <Input
            id="curso-titulo"
            value={form.titulo}
            autoComplete="off"
            onChange={(e) => {
              const titulo = e.target.value
              onChange({
                titulo,
                // slug acompanha o título enquanto o utilizador não editar o slug à mão
                slug: !form.id || form.slug === '' ? slugifyLocal(titulo) : form.slug,
              })
            }}
            required
          />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="curso-slug" className="text-[#452C26]">
            Slug (URL)
          </Label>
          <Input
            id="curso-slug"
            value={form.slug}
            autoComplete="off"
            onChange={(e) => onChange({ slug: slugifyLocal(e.target.value) })}
            placeholder="ex.: nacionalidade-portuguesa-2026"
          />
        </div>

        {/* Públicos-alvo (multi-seleção da coleção audiences) */}
        <fieldset className="space-y-2 sm:col-span-2">
          <legend className="text-sm font-semibold text-[#452C26]">Públicos-alvo</legend>
          {audiences.length === 0 ? (
            <p className="text-xs text-[#452C26]/60">
              Nenhum público cadastrado — configure na aba “Sistema & Configurações”.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {audiences.map((a) => {
                const checked = form.publicos.includes(a.id)
                return (
                  <label
                    key={a.id}
                    className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                      checked
                        ? 'border-[#1E6F50] bg-[#1E6F50] text-white'
                        : 'border-[#452C26]/25 bg-white text-[#452C26] hover:border-[#1E6F50]/60'
                    }`}
                  >
                    <input
                      type="checkbox"
                      className="sr-only"
                      checked={checked}
                      onChange={() => togglePublico(a.id)}
                    />
                    {checked ? '✓ ' : ''}
                    {a.nome}
                  </label>
                )
              })}
            </div>
          )}
        </fieldset>

        <div className="space-y-1.5">
          <Label htmlFor="curso-formato" className="text-[#452C26]">
            Formato
          </Label>
          <select
            id="curso-formato"
            value={form.formato}
            onChange={(e) => onChange({ formato: e.target.value as CourseFormState['formato'] })}
            className="h-10 w-full rounded-md border border-[#452C26]/25 bg-white px-3 text-sm text-[#452C26] focus-visible:outline-2 focus-visible:outline-[#D4933B]"
          >
            <option>Formação Completa</option>
            <option>Guia Rápido</option>
          </select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="curso-carga" className="text-[#452C26]">
            Carga horária (horas)
          </Label>
          <Input
            id="curso-carga"
            type="number"
            min={0}
            inputMode="numeric"
            value={form.carga_horaria || ''}
            onChange={(e) => onChange({ carga_horaria: Number(e.target.value) || 0 })}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="curso-preco" className="text-[#452C26]">
            Preço (€)
          </Label>
          <Input
            id="curso-preco"
            type="number"
            min={0}
            step="0.01"
            inputMode="decimal"
            value={form.preco_eur || ''}
            onChange={(e) => onChange({ preco_eur: Number(e.target.value) || 0 })}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="curso-preco-promo" className="text-[#452C26]">
            Preço promocional (€, opcional)
          </Label>
          <Input
            id="curso-preco-promo"
            type="number"
            min={0}
            step="0.01"
            inputMode="decimal"
            value={form.preco_promocional_eur ?? ''}
            onChange={(e) => {
              const v = e.target.value
              onChange({ preco_promocional_eur: v === '' ? null : Number(v) })
            }}
          />
        </div>
      </div>

      {/* Publicado / Rascunho */}
      <div className="flex items-center justify-between rounded-xl border border-[#452C26]/15 bg-[#FAF8F5] px-4 py-3">
        <div>
          <Label htmlFor="curso-publicado" className="text-[#452C26]">
            {form.publicado ? 'Publicado' : 'Rascunho'}
          </Label>
          <p className="text-xs text-[#452C26]/60">
            {form.publicado
              ? 'Visível no catálogo público e na vitrine.'
              : 'Guardado na base de dados, mas invisível no site público.'}
          </p>
        </div>
        <Switch
          id="curso-publicado"
          checked={form.publicado}
          onCheckedChange={(checked) => onChange({ publicado: checked })}
          aria-label={form.publicado ? 'Publicar curso' : 'Guardar como rascunho'}
        />
      </div>
    </div>
  )
}

function slugifyLocal(value: string): string {
  return String(value)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}
