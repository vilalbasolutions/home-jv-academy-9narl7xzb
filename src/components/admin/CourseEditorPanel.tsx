import { useRef, useState } from 'react'
import { Loader2, Save } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { useToast } from '@/hooks/use-toast'
import { saveCourse, slugify, type CourseFormState } from '@/services/jvCourseAdminService'
import { TabDados } from './TabDados'
import { TabVendas } from './TabVendas'
import { TabEstrutura } from './TabEstrutura'
import { TabCertificado } from './TabCertificado'

/**
 * Painel direito do editor — 4 abas (Dados, Vendas, Estrutura, Certificado)
 * e a barra única "Guardar" que persiste tudo em jv_courses/módulos/aulas.
 */
export function CourseEditorPanel({
  form,
  audiences,
  onFormChange,
  onSaved,
  isEditing,
  onDelete,
  deleting,
}: {
  form: CourseFormState
  audiences: { id: string; nome: string; slug: string }[]
  onFormChange: (next: CourseFormState) => void
  onSaved: () => void
  isEditing: boolean
  onDelete?: () => void
  deleting?: boolean
}) {
  const { toast } = useToast()
  const [saving, setSaving] = useState(false)
  const [progressoCapa, setProgressoCapa] = useState<number | null>(null)
  const [progressoVideo, setProgressoVideo] = useState<number | null>(null)
  const [uploads, setUploads] = useState<Record<string, number>>({})
  const topRef = useRef<HTMLDivElement>(null)

  const patch = (p: Partial<CourseFormState>) => onFormChange({ ...form, ...p })

  const handleSave = async () => {
    if (!form.titulo.trim()) {
      toast({
        title: 'Título obrigatório',
        description: 'Preencha o título do curso antes de gravar.',
        variant: 'destructive',
      })
      return
    }
    setSaving(true)
    try {
      // Prepara progresso dos uploads de aulas (por nome de ficheiro)
      const nextUploads: Record<string, number> = {}
      for (const mod of form.modules) {
        for (const lesson of mod.lessons) {
          if (lesson.videoFile) nextUploads[lesson.videoFile.name] = 0
        }
      }
      setUploads(nextUploads)

      await saveCourse(form, {
        onCapaProgress: (p) => setProgressoCapa(p),
        onVideoProgress: (p) => setProgressoVideo(p),
        onMediaProgress: (fileName, p) => setUploads((prev) => ({ ...prev, [fileName]: p })),
      })
      toast({
        title: isEditing ? 'Curso atualizado' : 'Curso criado',
        description: `“${form.titulo}” foi gravado${form.publicado ? ' e está publicado' : ' como rascunho'}.`,
      })
      onSaved()
    } catch (err) {
      const message = (err as { response?: { message?: string } })?.response?.message
      toast({
        title: 'Erro ao gravar o curso',
        description: message ?? 'Verifique os campos e tente novamente.',
        variant: 'destructive',
      })
    } finally {
      setSaving(false)
      setProgressoCapa(null)
      setProgressoVideo(null)
    }
  }

  const tabs = [
    { value: 'dados', label: '1. Capa, Dados & Preço' },
    { value: 'vendas', label: '2. Página de Vendas' },
    { value: 'estrutura', label: '3. Módulos & Aulas' },
    { value: 'certificado', label: '4. Certificado' },
  ]

  return (
    <div ref={topRef} className="rounded-2xl border border-[#452C26]/15 bg-white shadow-sm">
      <div className="border-b border-[#452C26]/10 px-5 py-4">
        <h2 className="text-lg font-bold text-[#452C26]">
          {isEditing ? 'Editar curso' : 'Novo curso'}
        </h2>
        <p className="text-xs text-[#452C26]/60">
          {isEditing
            ? form.titulo
            : 'Preencha os dados e grave — fica disponível no catálogo ao publicar.'}
        </p>
      </div>

      <Tabs defaultValue="dados" className="px-5 py-4">
        <TabsList className="mb-4 flex-wrap h-auto gap-1 bg-[#FAF8F5]">
          {tabs.map((t) => (
            <TabsTrigger
              key={t.value}
              value={t.value}
              className="text-xs sm:text-sm data-[state=active]:bg-[#452C26] data-[state=active]:text-[#FAF8F5]"
            >
              {t.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="dados">
          <TabDados form={form} audiences={audiences} onChange={patch} />
          {onDelete && (
            <div className="mt-6 rounded-xl border border-[#B03A2E]/30 bg-[#B03A2E]/5 p-4">
              <p className="text-sm font-semibold text-[#B03A2E]">Zona de risco</p>
              <p className="mt-0.5 text-xs text-[#452C26]/70">
                Excluir o curso remove também os seus módulos e aulas. Esta ação é definitiva.
              </p>
              <Button
                type="button"
                variant="outline"
                onClick={onDelete}
                disabled={deleting}
                className="mt-3 border-[#B03A2E] text-[#B03A2E] hover:bg-[#B03A2E] hover:text-white"
              >
                {deleting && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" aria-hidden="true" />}
                Excluir Curso
              </Button>
            </div>
          )}
        </TabsContent>
        <TabsContent value="vendas">
          <TabVendas
            form={form}
            onChange={patch}
            onVideoFileSelected={(file) =>
              patch({ video_vendas_file: file, video_vendas_origem: file ? 'arquivo' : '' })
            }
          />
        </TabsContent>
        <TabsContent value="estrutura">
          <TabEstrutura form={form} onChange={patch} uploads={uploads} />
        </TabsContent>
        <TabsContent value="certificado">
          <TabCertificado form={form} onChange={patch} />
        </TabsContent>
      </Tabs>

      {/* Rodapé de gravação */}
      <div className="border-t border-[#452C26]/10 px-5 py-4 space-y-3">
        {progressoCapa != null && progressoCapa < 100 && (
          <div role="status" aria-label="Progresso do upload da capa">
            <Progress value={progressoCapa} className="h-2" />
            <p className="mt-1 text-xs text-[#452C26]/70">A enviar capa… {progressoCapa}%</p>
          </div>
        )}
        {progressoVideo != null && progressoVideo < 100 && (
          <div role="status" aria-label="Progresso do upload do vídeo de vendas">
            <Progress value={progressoVideo} className="h-2" />
            <p className="mt-1 text-xs text-[#452C26]/70">
              A enviar vídeo de vendas… {progressoVideo}%
            </p>
          </div>
        )}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-[#452C26]/60">
            Estado:{' '}
            <span className="font-semibold">{form.publicado ? 'Publicado' : 'Rascunho'}</span>
            {' · '}Slug:{' '}
            <code className="rounded bg-[#FAF8F5] px-1 py-0.5">
              {form.slug || slugify(form.titulo) || '—'}
            </code>
          </p>
          <Button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="bg-[#D4933B] hover:bg-[#C2822F] text-white h-11 px-6"
          >
            {saving ? (
              <Loader2 className="mr-1.5 h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Save className="mr-1.5 h-4 w-4" aria-hidden="true" />
            )}
            {saving ? 'A gravar…' : 'Guardar Curso'}
          </Button>
        </div>
      </div>
    </div>
  )
}
