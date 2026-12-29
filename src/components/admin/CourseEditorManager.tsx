import { useEffect, useRef, useState } from 'react'
import { Loader2, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useToast } from '@/hooks/use-toast'
import { listAudiences, type Audience } from '@/services/audiencesService'
import { listAllCourses, type JvCourseRecord } from '@/services/jvCoursesService'
import {
  deleteCourse,
  courseFormFromRecord,
  emptyCourseForm,
  type CourseFormState,
} from '@/services/jvCourseAdminService'
import { CursoListRow } from './CursoListRow'
import { CourseEditorPanel } from './CourseEditorPanel'

/** Etapa B — /admin/gestao-cursos: lista à esquerda + editor de 4 abas à direita. */
export function CourseEditorManager() {
  const { toast } = useToast()
  const [courses, setCourses] = useState<JvCourseRecord[] | null>(null)
  const [audiences, setAudiences] = useState<Audience[]>([])
  const [form, setForm] = useState<CourseFormState>(emptyCourseForm())
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)
  const topRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const [rowDeletingId, setRowDeletingId] = useState<string | null>(null)

  const reload = async () => {
    const [cursos, publicos] = await Promise.all([listAllCourses(), listAudiences()])
    setCourses(cursos as JvCourseRecord[])
    setAudiences(publicos as Audience[])
  }

  useEffect(() => {
    reload().catch(() => {
      setCourses([])
      toast({
        title: 'Não foi possível carregar os cursos',
        description: 'Verifique a ligação ao servidor e tente novamente.',
        variant: 'destructive',
      })
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const selectCourse = (record: JvCourseRecord) => {
    setForm(courseFormFromRecord(record))
    setSelectedId(record.id)
  }

  const newCourse = () => {
    setForm(emptyCourseForm())
    setSelectedId(null)
  }

  const handleDelete = async () => {
    if (!form.id) return
    if (!window.confirm(`Excluir definitivamente “${form.titulo}” e todas as suas aulas?`)) return
    setDeleting(true)
    try {
      await deleteCourse(form.id)
      toast({ title: 'Curso excluído', description: `“${form.titulo}” foi removido.` })
      newCourse()
      await reload()
    } catch {
      toast({
        title: 'Erro ao excluir',
        description: 'O curso não foi removido. Tente novamente.',
        variant: 'destructive',
      })
    } finally {
      setDeleting(false)
    }
  }

  const handleSaved = async () => {
    await reload()
    if (form.id) {
      setSelectedId(form.id)
      // Traz a linha do curso salvo à vista na lista da esquerda
      requestAnimationFrame(() => {
        listRef.current
          ?.querySelector(`[data-course-row="${form.id}"]`)
          ?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
      })
    }
  }

  const handleRowDelete = async (record: JvCourseRecord) => {
    if (!window.confirm(`Excluir definitivamente “${record.titulo}” e todas as suas aulas?`)) return
    setRowDeletingId(record.id)
    try {
      await deleteCourse(record.id)
      toast({ title: 'Curso excluído', description: `“${record.titulo}” foi removido.` })
      if (selectedId === record.id) newCourse()
      await reload()
    } catch {
      toast({
        title: 'Erro ao excluir',
        description: 'O curso não foi removido. Tente novamente.',
        variant: 'destructive',
      })
    } finally {
      setRowDeletingId(null)
    }
  }

  if (courses === null) {
    return (
      <div className="flex items-center justify-center gap-2 py-20 text-[#452C26]/60">
        <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
        <span>A carregar cursos…</span>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-5 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)]">
        {/* Coluna esquerda — lista de cursos */}
        <div className="space-y-3">
          <Button
            type="button"
            onClick={newCourse}
            className="w-full bg-[#D4933B] hover:bg-[#C2822F] text-white h-11"
          >
            <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />+ Criar Novo Curso
          </Button>
          <ul ref={listRef} className="space-y-2" role="list" aria-label="Cursos existentes">
            {courses.map((c) => (
              <li key={c.id}>
                <CursoListRow
                  course={c}
                  selected={c.id === selectedId}
                  onSelect={() => selectCourse(c)}
                  onDelete={() => handleRowDelete(c)}
                  deleting={rowDeletingId === c.id}
                />
              </li>
            ))}
          </ul>
          {courses.length === 0 && (
            <p className="rounded-xl border border-dashed border-[#452C26]/25 bg-white p-4 text-center text-sm text-[#452C26]/70">
              Nenhum curso no servidor. Crie o primeiro!
            </p>
          )}
        </div>

        {/* Coluna direita — editor de 4 abas */}
        <div ref={topRef}>
          <CourseEditorPanel
            key={form.id ?? 'novo'}
            form={form}
            audiences={audiences.map((a) => ({ id: a.id, nome: a.nome, slug: a.slug }))}
            onFormChange={setForm}
            onSaved={handleSaved}
            isEditing={Boolean(form.id)}
            onDelete={form.id ? handleDelete : undefined}
            deleting={deleting}
          />
        </div>
      </div>
    </div>
  )
}
