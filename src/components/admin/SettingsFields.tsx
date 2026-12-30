import { useMemo, useState } from 'react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { jvSettingsFileUrl } from '@/services/jvSettingsService'

/**
 * Campos reutilizáveis da tela /admin/configuracoes: input de texto com
 * etiqueta, textarea e upload de imagem com miniatura. Cartão e página vivem
 * em AdminSettingsPage.tsx — este módulo existe só para manter os ficheiros
 * pequenos e legíveis.
 */

/** Cartão branco com borda dourada sutil (#D4933B a ~30%). */
export const SettingsCard: React.FC<{
  title: string
  description: string
  children: React.ReactNode
}> = ({ title, description, children }) => (
  <section
    aria-labelledby={sectionId(title)}
    className="rounded-2xl border border-[#D4933B]/30 bg-white p-5 shadow-sm sm:p-6"
  >
    <h2 id={sectionId(title)} className="text-lg font-bold text-[#452C26]">
      {title}
    </h2>
    <p className="mt-1 text-xs text-[#452C26]/60">{description}</p>
    <div className="mt-5 space-y-4">{children}</div>
  </section>
)

function sectionId(title: string): string {
  return `settings-card-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
}

/** Input de texto simples com etiqueta visível. */
export const SettingsText: React.FC<{
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  type?: string
}> = ({ id, label, value, onChange, placeholder, type = 'text' }) => (
  <div className="space-y-1.5">
    <Label htmlFor={id} className="text-sm font-semibold text-[#452C26]">
      {label}
    </Label>
    <Input
      id={id}
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      autoComplete="off"
      className="border-[#452C26]/15 focus-visible:ring-[#1E6F50]"
    />
  </div>
)

/** Textarea com etiqueta visível. */
export const SettingsTextarea: React.FC<{
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  rows?: number
}> = ({ id, label, value, onChange, rows = 5 }) => (
  <div className="space-y-1.5">
    <Label htmlFor={id} className="text-sm font-semibold text-[#452C26]">
      {label}
    </Label>
    <Textarea
      id={id}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      rows={rows}
      className="border-[#452C26]/15 focus-visible:ring-[#1E6F50]"
    />
  </div>
)

/** Upload de vídeo com pré-visualização: ficheiro hospedado no Skip. */
export const SettingsVideoUpload: React.FC<{
  id: string
  label: string
  currentFilename: string
  recordId: string
  onPick: (file: File | null) => void
  hint?: string
}> = ({ id, label, currentFilename, recordId, onPick, hint }) => {
  const existingUrl = useMemo(
    () => jvSettingsFileUrl(recordId, currentFilename),
    [recordId, currentFilename],
  )
  const [picked, setPicked] = useState<{ name: string; url: string } | null>(null)

  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="text-sm font-semibold text-[#452C26]">
        {label}
      </Label>
      <input
        id={id}
        type="file"
        accept="video/mp4,video/webm"
        className="block w-full cursor-pointer text-xs text-[#452C26]/70 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-[#452C26]/5 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-[#452C26] hover:file:bg-[#452C26]/10"
        onChange={(e) => {
          const file = e.target.files?.[0] ?? null
          if (picked) URL.revokeObjectURL(picked.url)
          setPicked(file ? { name: file.name, url: URL.createObjectURL(file) } : null)
          onPick(file)
        }}
      />
      <div className="w-full max-w-md aspect-video overflow-hidden rounded-xl border border-[#452C26]/15 bg-[#1E120F]">
        {picked ? (
          <video
            src={picked.url}
            controls
            preload="metadata"
            className="h-full w-full object-contain"
            aria-label={`Pré-visualização de ${label}`}
          >
            O seu navegador não suporta a reprodução de vídeo.
          </video>
        ) : existingUrl ? (
          <video
            src={existingUrl}
            controls
            preload="metadata"
            className="h-full w-full object-contain"
            aria-label={`Vídeo guardado: ${label}`}
          >
            O seu navegador não suporta a reprodução de vídeo.
          </video>
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-center text-[#FAF8F5]/60">
            <span className="text-[11px]">Sem vídeo — escolha um ficheiro MP4 acima</span>
          </div>
        )}
      </div>
      {picked ? (
        <p className="truncate text-[11px] font-medium text-[#1E6F50]">
          Selecionado: {picked.name} — o envio acontece ao gravar.
        </p>
      ) : currentFilename ? (
        <p className="truncate text-[11px] text-[#452C26]/50">Atual: {currentFilename}</p>
      ) : null}
      {hint ? <p className="text-xs text-[#2D3748]/70">{hint}</p> : null}
    </div>
  )
}

export const SettingsImageUpload: React.FC<{
  id: string
  label: string
  currentFilename: string
  recordId: string
  previewAlt: string
  onPick: (file: File | null) => void
}> = ({ id, label, currentFilename, recordId, previewAlt, onPick }) => {
  const existingUrl = useMemo(
    () => jvSettingsFileUrl(recordId, currentFilename),
    [recordId, currentFilename],
  )
  const [pickedName, setPickedName] = useState('')

  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="text-sm font-semibold text-[#452C26]">
        {label}
      </Label>
      <div className="flex items-center gap-3">
        {existingUrl ? (
          <img
            src={existingUrl}
            alt={previewAlt}
            width={56}
            height={56}
            className="h-14 w-14 shrink-0 rounded-lg border border-[#452C26]/10 object-contain"
          />
        ) : (
          <div
            aria-hidden="true"
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border border-dashed border-[#452C26]/20 text-[10px] text-[#452C26]/40"
          >
            —
          </div>
        )}
        <div className="min-w-0 flex-1">
          <input
            id={id}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="block w-full cursor-pointer text-xs text-[#452C26]/70 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-[#452C26]/5 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-[#452C26] hover:file:bg-[#452C26]/10"
            onChange={(e) => {
              const file = e.target.files?.[0] ?? null
              setPickedName(file?.name ?? '')
              onPick(file)
            }}
          />
          {pickedName ? (
            <p className="mt-1 truncate text-[11px] font-medium text-[#1E6F50]">
              Selecionado: {pickedName}
            </p>
          ) : currentFilename ? (
            <p className="mt-1 truncate text-[11px] text-[#452C26]/50">Atual: {currentFilename}</p>
          ) : null}
        </div>
      </div>
    </div>
  )
}
