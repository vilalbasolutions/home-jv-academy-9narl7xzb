import { FileText, GripVertical, Link2, Loader2, Plus, Trash2, Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Progress } from '@/components/ui/progress'
import {
  ensureId,
  type CourseFormState,
  type EditorLesson,
  type EditorModule,
} from '@/services/jvCourseAdminService'

/** Aba 3 — construtor de módulos e aulas (upload interno com barra de progresso, ou link externo + PDFs anexos). */
export function TabEstrutura({
  form,
  onChange,
  uploads,
}: {
  form: CourseFormState
  onChange: (patch: Partial<CourseFormState>) => void
  uploads: Record<string, number>
}) {
  const addModule = () => {
    onChange({ modules: [...form.modules, { id: null, titulo: '', lessons: [] }] })
  }

  const updateModule = (mi: number, patch: Partial<EditorModule>) => {
    onChange({ modules: form.modules.map((m, i) => (i === mi ? { ...m, ...patch } : m)) })
  }

  const removeModule = (mi: number) => {
    onChange({ modules: form.modules.filter((_, i) => i !== mi) })
  }

  const moveModule = (mi: number, dir: -1 | 1) => {
    const next = [...form.modules]
    const target = mi + dir
    if (target < 0 || target >= next.length) return
    ;[next[mi], next[target]] = [next[target], next[mi]]
    onChange({ modules: next })
  }

  const addLesson = (mi: number) => {
    const lesson: EditorLesson = {
      id: null,
      titulo: '',
      video_origem: '',
      video_url: '',
      videoFile: null,
      videoFileId: '',
      texto_apoio: '',
      pdfs: [],
    }
    updateModule(mi, { lessons: [...form.modules[mi].lessons, lesson] })
  }

  const updateLesson = (mi: number, li: number, patch: Partial<EditorLesson>) => {
    updateModule(mi, {
      lessons: form.modules[mi].lessons.map((l, i) => (i === li ? { ...l, ...patch } : l)),
    })
  }

  const removeLesson = (mi: number, li: number) => {
    updateModule(mi, { lessons: form.modules[mi].lessons.filter((_, i) => i !== li) })
  }

  const moveLesson = (mi: number, li: number, dir: -1 | 1) => {
    const lessons = [...form.modules[mi].lessons]
    const target = li + dir
    if (target < 0 || target >= lessons.length) return
    ;[lessons[li], lessons[target]] = [lessons[target], lessons[li]]
    updateModule(mi, { lessons })
  }

  const totalLessons = form.modules.reduce((acc, m) => acc + m.lessons.length, 0)

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-[#452C26]/70">
          {form.modules.length} {form.modules.length === 1 ? 'módulo' : 'módulos'} · {totalLessons}{' '}
          {totalLessons === 1 ? 'aula' : 'aulas'}
        </p>
        <Button
          type="button"
          onClick={addModule}
          className="bg-[#1E6F50] hover:bg-[#175A42] text-white"
          size="sm"
        >
          <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
          Novo módulo
        </Button>
      </div>

      {form.modules.length === 0 && (
        <p className="rounded-xl border border-dashed border-[#D4933B]/40 bg-[#FAF8F5] p-6 text-center text-sm text-[#452C26]/70">
          Nenhum módulo ainda. Crie o primeiro módulo e adicione as aulas dentro dele.
        </p>
      )}

      <ul className="space-y-4" role="list" aria-label="Módulos do curso">
        {form.modules.map((mod, mi) => (
          <li
            key={mod.id ?? `novo-${mi}`}
            className="rounded-xl border border-[#452C26]/15 bg-white p-4"
          >
            <div className="flex flex-wrap items-center gap-2">
              <GripVertical className="h-4 w-4 shrink-0 text-[#452C26]/30" aria-hidden="true" />
              <Input
                aria-label={`Título do módulo ${mi + 1}`}
                placeholder={`Módulo ${mi + 1} — título`}
                value={mod.titulo}
                autoComplete="off"
                onChange={(e) => updateModule(mi, { titulo: e.target.value })}
                className="flex-1 min-w-[180px] font-semibold text-[#452C26]"
              />
              <div className="flex shrink-0 items-center gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Mover módulo ${mi + 1} para cima`}
                  onClick={() => moveModule(mi, -1)}
                  className="h-8 w-8 text-[#452C26]/60 hover:text-[#452C26]"
                >
                  ↑
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Mover módulo ${mi + 1} para baixo`}
                  onClick={() => moveModule(mi, 1)}
                  className="h-8 w-8 text-[#452C26]/60 hover:text-[#452C26]"
                >
                  ↓
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Eliminar módulo ${mi + 1}`}
                  onClick={() => removeModule(mi)}
                  className="h-8 w-8 text-[#B03A2E] hover:bg-[#B03A2E]/10 hover:text-[#B03A2E]"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>

            {/* Aulas */}
            <ul
              className="mt-3 space-y-3 border-l-2 border-[#D4933B]/30 pl-4 ml-2"
              role="list"
              aria-label={`Aulas do módulo ${mi + 1}`}
            >
              {mod.lessons.map((lesson, li) => (
                <LessonEditor
                  key={lesson.id ?? `novo-${li}`}
                  lesson={lesson}
                  index={li}
                  uploadPercent={lesson.videoFile ? uploads[lesson.videoFile.name] : undefined}
                  onChange={(patch) => updateLesson(mi, li, patch)}
                  onRemove={() => removeLesson(mi, li)}
                  onMove={(dir) => moveLesson(mi, li, dir)}
                />
              ))}
              <li>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => addLesson(mi)}
                  className="border-[#452C26]/30 text-[#452C26] hover:bg-[#452C26]/5"
                >
                  <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
                  Nova aula
                </Button>
              </li>
            </ul>
          </li>
        ))}
      </ul>
    </div>
  )
}

function LessonEditor({
  lesson,
  index,
  uploadPercent,
  onChange,
  onRemove,
  onMove,
}: {
  lesson: EditorLesson
  index: number
  uploadPercent?: number
  onChange: (patch: Partial<EditorLesson>) => void
  onRemove: () => void
  onMove: (dir: -1 | 1) => void
}) {
  const n = index + 1
  const pdfInputId = `pdf-input-${lesson.id ?? `novo-${n}`}`

  const addPdfFiles = (files: FileList | null) => {
    if (!files?.length) return
    const novos = Array.from(files).map((file) => ({
      id: ensureId(),
      nome: file.name,
      file,
    }))
    onChange({ pdfs: [...lesson.pdfs, ...novos] })
  }

  return (
    <li className="rounded-lg border border-[#452C26]/10 bg-[#FAF8F5] p-3 space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <Input
          aria-label={`Título da aula ${n}`}
          placeholder={`Aula ${n} — título`}
          value={lesson.titulo}
          autoComplete="off"
          onChange={(e) => onChange({ titulo: e.target.value })}
          className="flex-1 min-w-[160px] text-sm"
        />
        <div className="flex shrink-0 items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`Mover aula ${n} para cima`}
            onClick={() => onMove(-1)}
            className="h-8 w-8 text-[#452C26]/60 hover:text-[#452C26]"
          >
            ↑
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`Mover aula ${n} para baixo`}
            onClick={() => onMove(1)}
            className="h-8 w-8 text-[#452C26]/60 hover:text-[#452C26]"
          >
            ↓
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`Eliminar aula ${n}`}
            onClick={onRemove}
            className="h-8 w-8 text-[#B03A2E] hover:bg-[#B03A2E]/10 hover:text-[#B03A2E]"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </div>

      {/* Origem do vídeo */}
      <fieldset className="space-y-2">
        <legend className="text-xs font-semibold text-[#452C26]">Origem do vídeo</legend>
        <div className="flex flex-wrap gap-2">
          <label
            className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium ${
              lesson.video_origem === 'arquivo'
                ? 'border-[#1E6F50] bg-[#1E6F50] text-white'
                : 'border-[#452C26]/25 bg-white text-[#452C26]'
            }`}
          >
            <input
              type="radio"
              name={`video-origem-${lesson.id ?? n}`}
              className="sr-only"
              checked={lesson.video_origem === 'arquivo'}
              onChange={() => onChange({ video_origem: 'arquivo' })}
            />
            <Upload className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />
            Upload Direto para o Acervo Interno (MP4/WebM)
          </label>
          <label
            className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium ${
              lesson.video_origem === 'link'
                ? 'border-[#1E6F50] bg-[#1E6F50] text-white'
                : 'border-[#452C26]/25 bg-white text-[#452C26]'
            }`}
          >
            <input
              type="radio"
              name={`video-origem-${lesson.id ?? n}`}
              className="sr-only"
              checked={lesson.video_origem === 'link'}
              onChange={() => onChange({ video_origem: 'link' })}
            />
            <Link2 className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />
            Link Externo (Vimeo / YouTube)
          </label>
        </div>

        {lesson.video_origem === 'arquivo' && (
          <div className="space-y-1.5">
            <Label htmlFor={`video-file-${lesson.id ?? n}`} className="text-xs text-[#452C26]">
              Ficheiro de vídeo (MP4/WebM) — armazenamento privado
            </Label>
            <Input
              id={`video-file-${lesson.id ?? n}`}
              type="file"
              accept="video/mp4,video/webm"
              className="text-xs"
              onChange={(e) => onChange({ videoFile: e.target.files?.[0] ?? null })}
            />
            {uploadPercent != null && (
              <div className="space-y-1" role="status" aria-label="Progresso do upload do vídeo">
                <Progress value={uploadPercent} className="h-2" />
                <p className="text-xs text-[#452C26]/70">
                  {uploadPercent < 100 ? `A enviar… ${uploadPercent}%` : 'Envio concluído'}
                </p>
              </div>
            )}
            {lesson.videoFileId && !lesson.videoFile && (
              <p className="text-xs text-[#1E6F50]">✓ Vídeo já gravado no acervo interno</p>
            )}
          </div>
        )}

        {lesson.video_origem === 'link' && (
          <div className="space-y-1.5">
            <Label htmlFor={`video-url-${lesson.id ?? n}`} className="text-xs text-[#452C26]">
              Link externo do vídeo
            </Label>
            <Input
              id={`video-url-${lesson.id ?? n}`}
              type="url"
              inputMode="url"
              placeholder="https://vimeo.com/… ou https://www.youtube.com/watch?v=…"
              autoComplete="off"
              value={lesson.video_url}
              onChange={(e) => onChange({ video_url: e.target.value })}
              className="text-xs"
            />
          </div>
        )}
      </fieldset>

      {/* Texto de apoio */}
      <div className="space-y-1.5">
        <Label htmlFor={`apoio-${lesson.id ?? n}`} className="text-xs text-[#452C26]">
          Texto de apoio da aula
        </Label>
        <Textarea
          id={`apoio-${lesson.id ?? n}`}
          rows={2}
          value={lesson.texto_apoio}
          onChange={(e) => onChange({ texto_apoio: e.target.value })}
          className="text-xs"
          placeholder="Resumo, referências ou instruções da aula…"
        />
      </div>

      {/* PDFs anexos */}
      <div className="space-y-1.5">
        <Label htmlFor={pdfInputId} className="text-xs text-[#452C26]">
          PDFs / Minutas / Checklists anexos
        </Label>
        <Input
          id={pdfInputId}
          type="file"
          accept="application/pdf"
          multiple
          className="text-xs"
          onChange={(e) => {
            addPdfFiles(e.target.files)
            e.target.value = ''
          }}
        />
        {lesson.pdfs.length > 0 && (
          <ul className="space-y-1" role="list" aria-label="PDFs anexados à aula">
            {lesson.pdfs.map((pdf) => (
              <li key={pdf.id} className="flex items-center gap-2 text-xs text-[#452C26]">
                <FileText className="h-3.5 w-3.5 shrink-0 text-[#D4933B]" aria-hidden="true" />
                <span className="truncate flex-1">{pdf.nome}</span>
                <button
                  type="button"
                  aria-label={`Remover PDF ${pdf.nome}`}
                  onClick={() => onChange({ pdfs: lesson.pdfs.filter((p) => p.id !== pdf.id) })}
                  className="shrink-0 rounded p-0.5 text-[#B03A2E] hover:bg-[#B03A2E]/10 focus-visible:outline-2 focus-visible:outline-[#D4933B]"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </li>
  )
}
