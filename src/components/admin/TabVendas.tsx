import { useEffect, useRef, useState } from 'react'
import { FileVideo, Link2, Loader2, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { parseVideoUrl } from '@/components/CoursePresentationVideo'
import type { CourseFormState } from '@/services/jvCourseAdminService'

/** Aba 2 — Vídeo de vendas (upload MP4 ou link externo), subtítulo, descrição, benefícios, bónus e FAQ. */
export function TabVendas({
  form,
  onChange,
  onVideoFileSelected,
}: {
  form: CourseFormState
  onChange: (patch: Partial<CourseFormState>) => void
  onVideoFileSelected: (file: File | null) => void
}) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [videoProgress, setVideoProgress] = useState<number | null>(null)
  const videoInputRef = useRef<HTMLInputElement>(null)

  // Pré-visualização imediata: link colado → embed; ficheiro local → object URL
  useEffect(() => {
    if (form.video_vendas_origem === 'link') {
      const embed = form.video_vendas_url ? parseVideoUrl(form.video_vendas_url) : null
      setPreviewUrl(embed?.src ?? null)
    } else if (form.video_vendas_origem === 'arquivo' && form.video_vendas_file) {
      const url = URL.createObjectURL(form.video_vendas_file)
      setPreviewUrl(url)
      return () => URL.revokeObjectURL(url)
    } else {
      setPreviewUrl(null)
    }
  }, [form.video_vendas_origem, form.video_vendas_url, form.video_vendas_file])

  void videoProgress // barra de progresso do vídeo de vendas é mostrada no rodapé do painel

  const setLista = (campo: 'beneficios' | 'bonus', index: number, value: string) => {
    const next = [...form[campo]]
    next[index] = value
    onChange({ [campo]: next } as Partial<CourseFormState>)
  }

  const removeLista = (campo: 'beneficios' | 'bonus', index: number) => {
    onChange({ [campo]: form[campo].filter((_, i) => i !== index) } as Partial<CourseFormState>)
  }

  const setFaq = (index: number, campo: 'pergunta' | 'resposta', value: string) => {
    const next = form.faq.map((item, i) => (i === index ? { ...item, [campo]: value } : item))
    onChange({ faq: next })
  }

  return (
    <div className="space-y-6">
      {/* Vídeo de apresentação — origem dupla */}
      <fieldset className="space-y-3">
        <legend className="text-sm font-semibold text-[#452C26]">
          Vídeo explicativo de apresentação
        </legend>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant={form.video_vendas_origem === 'arquivo' ? 'default' : 'outline'}
            onClick={() => videoInputRef.current?.click()}
            className={
              form.video_vendas_origem === 'arquivo'
                ? 'bg-[#D4933B] text-white hover:bg-[#C2822F]'
                : 'border-[#452C26]/30 text-[#452C26] hover:bg-[#452C26]/5'
            }
          >
            <FileVideo className="mr-1.5 h-4 w-4" aria-hidden="true" />
            Fazer Upload do Vídeo (MP4)
          </Button>
          <Button
            type="button"
            variant={form.video_vendas_origem === 'link' ? 'default' : 'outline'}
            onClick={() => onChange({ video_vendas_origem: 'link' })}
            className={
              form.video_vendas_origem === 'link'
                ? 'bg-[#D4933B] text-white hover:bg-[#C2822F]'
                : 'border-[#452C26]/30 text-[#452C26] hover:bg-[#452C26]/5'
            }
          >
            <Link2 className="mr-1.5 h-4 w-4" aria-hidden="true" />
            Colar Link Externo (YouTube/Vimeo)
          </Button>
        </div>
        <input
          ref={videoInputRef}
          id="video-vendas-upload"
          type="file"
          accept="video/mp4,video/webm"
          className="sr-only"
          onChange={(e) => {
            const file = e.target.files?.[0] ?? null
            onVideoFileSelected(file)
            e.target.value = ''
          }}
        />

        {form.video_vendas_origem === 'arquivo' && form.video_vendas_file && (
          <p className="text-xs text-[#452C26]/70">
            Selecionado: <span className="font-medium">{form.video_vendas_file.name}</span> (
            {Math.max(1, Math.round(form.video_vendas_file.size / 1_000_000))} MB) — o upload
            acontece ao gravar.
          </p>
        )}

        {form.video_vendas_origem === 'link' && (
          <div className="space-y-1.5">
            <Label htmlFor="video-vendas-url" className="text-[#452C26]">
              Link externo (YouTube/Vimeo)
            </Label>
            <Input
              id="video-vendas-url"
              type="url"
              inputMode="url"
              placeholder="https://www.youtube.com/watch?v=…"
              autoComplete="off"
              value={form.video_vendas_url}
              onChange={(e) => onChange({ video_vendas_url: e.target.value })}
            />
          </div>
        )}

        {/* Pré-visualização imediata */}
        <div className="w-full max-w-lg aspect-video overflow-hidden rounded-xl border-2 border-[#D4933B] bg-[#1E120F]">
          {form.video_vendas_origem === 'arquivo' && previewUrl ? (
            <video
              src={previewUrl}
              controls
              preload="metadata"
              className="h-full w-full object-contain"
              aria-label="Pré-visualização do vídeo de apresentação"
            >
              Seu navegador não suporta a reprodução de vídeo.
            </video>
          ) : form.video_vendas_origem === 'link' && previewUrl ? (
            <iframe
              src={previewUrl}
              title="Pré-visualização do vídeo de apresentação"
              className="h-full w-full"
              allow="accelerometer; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-center text-[#FAF8F5]/70">
              <FileVideo className="h-8 w-8 text-[#D4933B]" aria-hidden="true" />
              <p className="text-xs">A pré-visualização aparece aqui</p>
            </div>
          )}
        </div>
      </fieldset>

      {/* Subtítulo persuasivo + descrição */}
      <div className="space-y-1.5">
        <Label htmlFor="curso-subtitulo" className="text-[#452C26]">
          Subtítulo persuasivo
        </Label>
        <Input
          id="curso-subtitulo"
          autoComplete="off"
          value={form.subtitulo_vendas}
          onChange={(e) => onChange({ subtitulo_vendas: e.target.value })}
          placeholder="ex.: Regularize o estatuto do seu cliente em 30 dias"
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="curso-descricao" className="text-[#452C26]">
          Descrição completa do conteúdo
        </Label>
        <Textarea
          id="curso-descricao"
          rows={6}
          value={form.descricao_html}
          onChange={(e) => onChange({ descricao_html: e.target.value })}
          placeholder="Descreva o percurso do curso, o método e o resultado esperado…"
          className="text-sm"
        />
        <p className="text-xs text-[#452C26]/60">
          Texto simples com parágrafos — linhas em branco separam blocos na página de vendas.
        </p>
      </div>

      {/* Benefícios e bónus */}
      <ListaEditavel
        titulo="O que vai aprender (benefícios)"
        items={form.beneficios}
        placeholder="ex.: Preencher o pedido de nacionalidade sem erros"
        onAdd={() => onChange({ beneficios: [...form.beneficios, ''] })}
        onChange={(i, v) => setLista('beneficios', i, v)}
        onRemove={(i) => removeLista('beneficios', i)}
        prefix="beneficio"
      />
      <ListaEditavel
        titulo="Bónus inclusos"
        items={form.bonus}
        placeholder="ex.: Modelo de requerimento preenchido"
        onAdd={() => onChange({ bonus: [...form.bonus, ''] })}
        onChange={(i, v) => setLista('bonus', i, v)}
        onRemove={(i) => removeLista('bonus', i)}
        prefix="bonus"
      />

      {/* FAQ */}
      <fieldset className="space-y-3">
        <legend className="text-sm font-semibold text-[#452C26]">Perguntas frequentes (FAQ)</legend>
        {form.faq.map((item, i) => (
          <div key={i} className="rounded-xl border border-[#452C26]/15 bg-[#FAF8F5] p-3 space-y-2">
            <div className="flex items-center gap-2">
              <Input
                aria-label={`Pergunta ${i + 1}`}
                placeholder="Pergunta"
                value={item.pergunta}
                onChange={(e) => setFaq(i, 'pergunta', e.target.value)}
                className="text-sm font-medium"
                autoComplete="off"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`Remover pergunta ${i + 1}`}
                onClick={() => onChange({ faq: form.faq.filter((_, idx) => idx !== i) })}
                className="shrink-0 text-[#B03A2E] hover:bg-[#B03A2E]/10 hover:text-[#B03A2E]"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
            <Textarea
              aria-label={`Resposta ${i + 1}`}
              rows={2}
              placeholder="Resposta"
              value={item.resposta}
              onChange={(e) => setFaq(i, 'resposta', e.target.value)}
              className="text-sm"
            />
          </div>
        ))}
        <Button
          type="button"
          variant="outline"
          onClick={() => onChange({ faq: [...form.faq, { pergunta: '', resposta: '' }] })}
          className="border-[#452C26]/30 text-[#452C26] hover:bg-[#452C26]/5"
        >
          <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
          Adicionar pergunta
        </Button>
      </fieldset>
    </div>
  )
}

function ListaEditavel({
  titulo,
  items,
  placeholder,
  onAdd,
  onChange,
  onRemove,
  prefix,
}: {
  titulo: string
  items: string[]
  placeholder: string
  onAdd: () => void
  onChange: (index: number, value: string) => void
  onRemove: (index: number) => void
  prefix: string
}) {
  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-semibold text-[#452C26]">{titulo}</legend>
      <ul className="space-y-2" role="list">
        {items.map((item, i) => (
          <li key={i} className="flex items-center gap-2">
            <Input
              aria-label={`${titulo} — item ${i + 1}`}
              placeholder={placeholder}
              value={item}
              autoComplete="off"
              onChange={(e) => onChange(i, e.target.value)}
              className="text-sm"
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={`Remover ${prefix} ${i + 1}`}
              onClick={() => onRemove(i)}
              className="shrink-0 text-[#B03A2E] hover:bg-[#B03A2E]/10 hover:text-[#B03A2E]"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </Button>
          </li>
        ))}
      </ul>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onAdd}
        className="border-[#452C26]/30 text-[#452C26] hover:bg-[#452C26]/5"
      >
        <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
        Adicionar item
      </Button>
    </fieldset>
  )
}
