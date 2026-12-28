import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Header } from '@/components/Header'
import { FooterTrustBar } from '@/components/FooterTrustBar'
import { CommentsManager } from '@/components/admin/CommentsManager'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  AUDIENCE_LABELS,
  AUDIENCE_OPTIONS,
  deleteComment,
  deleteContent,
  extractYoutubeId,
  listAllComments,
  listAllContents,
  saveContent,
  saveOfficialReply,
  slugify,
  youtubeThumbUrl,
  type ContentAudience,
  type ContentComment,
  type FreeContent,
} from '@/services/freeContents'
import { COURSES_DATA } from '@/data/courses'
import { useToast } from '@/hooks/use-toast'
import { Check, Loader2, Pencil, Play, Plus, Trash2, X } from 'lucide-react'

interface ContentForm {
  id?: string
  title: string
  audience: ContentAudience
  youtubeUrl: string
  summary: string
  article: string
  relatedCourseSlug: string
  status: 'rascunho' | 'publicado'
}

const EMPTY_FORM: ContentForm = {
  title: '',
  audience: 'advogados',
  youtubeUrl: '',
  summary: '',
  article: '',
  relatedCourseSlug: COURSES_DATA[0]?.slug ?? '',
  status: 'publicado',
}

const inputClass =
  'w-full rounded-lg border border-warmBeige bg-white px-3 py-2 text-sm text-lead focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/40'

export function AdminContentsPage({ embedded = false }: { embedded?: boolean } = {}) {
  const { toast } = useToast()
  const [contents, setContents] = useState<FreeContent[]>([])
  const [comments, setComments] = useState<ContentComment[]>([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState<ContentForm>(EMPTY_FORM)
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [draftReplies, setDraftReplies] = useState<Record<string, string>>({})
  const [busyCommentId, setBusyCommentId] = useState<string | null>(null)

  const videoId = extractYoutubeId(form.youtubeUrl)

  const reload = useCallback(async () => {
    try {
      const [allContents, allComments] = await Promise.all([listAllContents(), listAllComments()])
      setContents(allContents)
      setComments(allComments)
    } catch (_) {
      toast({
        title: 'Não foi possível carregar os dados',
        description: 'Verifique a ligação e recarregue a página.',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }, [toast])

  useEffect(() => {
    void reload()
  }, [reload])

  const resetForm = useCallback(() => {
    setForm(EMPTY_FORM)
    setShowForm(false)
  }, [])

  const startEdit = (content: FreeContent) => {
    setForm({
      id: content.id,
      title: content.title,
      audience: content.audience as ContentAudience,
      youtubeUrl: content.youtube_url,
      summary: content.summary,
      article: content.article,
      relatedCourseSlug: content.related_course_slug,
      status: content.status === 'rascunho' ? 'rascunho' : 'publicado',
    })
    setShowForm(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault()
    if (saving) return
    if (!form.title.trim() || !form.youtubeUrl.trim() || !form.article.trim()) {
      toast({
        title: 'Campos obrigatórios em falta',
        description: 'Preencha o título, o link do YouTube e o artigo.',
        variant: 'destructive',
      })
      return
    }
    if (!extractYoutubeId(form.youtubeUrl)) {
      toast({
        title: 'Link do YouTube inválido',
        description: 'Cole um link no formato youtube.com/watch?v=… ou youtu.be/…',
        variant: 'destructive',
      })
      return
    }
    setSaving(true)
    try {
      await saveContent({
        id: form.id,
        title: form.title,
        slug: form.id ? undefined : slugify(form.title),
        audience: form.audience,
        youtubeUrl: form.youtubeUrl,
        summary: form.summary,
        article: form.article,
        relatedCourseSlug: form.relatedCourseSlug,
        status: form.status,
      })
      toast({
        title: form.id ? 'Conteúdo atualizado!' : 'Conteúdo publicado!',
        description: 'Ele já está disponível na página pública de conteúdos gratuitos.',
      })
      resetForm()
      await reload()
    } catch (_) {
      toast({
        title: 'Não foi possível guardar o conteúdo',
        description: 'Verifique os campos e tente novamente.',
        variant: 'destructive',
      })
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (content: FreeContent) => {
    if (deletingId) return
    if (!window.confirm(`Excluir definitivamente "${content.title}" e os seus comentários?`)) return
    setDeletingId(content.id)
    try {
      await deleteContent(content.id)
      setContents((previous) => previous.filter((item) => item.id !== content.id))
      setComments((previous) => previous.filter((item) => item.content !== content.id))
      if (form.id === content.id) resetForm()
      toast({ title: 'Conteúdo excluído.' })
    } catch (_) {
      toast({
        title: 'Não foi possível excluir',
        description: 'Tente novamente em instantes.',
        variant: 'destructive',
      })
    } finally {
      setDeletingId(null)
    }
  }

  const handlePublishReply = async (commentId: string) => {
    const reply = (draftReplies[commentId] ?? '').trim()
    if (!reply || busyCommentId) return
    setBusyCommentId(commentId)
    try {
      const updated = await saveOfficialReply(commentId, reply)
      setComments((previous) => previous.map((item) => (item.id === updated.id ? updated : item)))
      setDraftReplies((previous) => ({ ...previous, [commentId]: '' }))
      toast({
        title: 'Resposta publicada!',
        description: 'Ela já aparece no site com o selo dourado.',
      })
    } catch (_) {
      toast({
        title: 'Não foi possível publicar a resposta',
        description: 'Tente novamente em instantes.',
        variant: 'destructive',
      })
    } finally {
      setBusyCommentId(null)
    }
  }

  const handleDeleteComment = async (commentId: string) => {
    if (busyCommentId) return
    if (!window.confirm('Excluir este comentário?')) return
    setBusyCommentId(commentId)
    try {
      await deleteComment(commentId)
      setComments((previous) => previous.filter((item) => item.id !== commentId))
      toast({ title: 'Comentário excluído.' })
    } catch (_) {
      toast({
        title: 'Não foi possível excluir o comentário',
        description: 'Tente novamente em instantes.',
        variant: 'destructive',
      })
    } finally {
      setBusyCommentId(null)
    }
  }

  const pendingReplies = useMemo(
    () => comments.filter((comment) => !comment.official_reply).length,
    [comments],
  )

  return (
    <div className={embedded ? '' : 'min-h-dvh bg-ivory'}>
      {!embedded && <Header />}
      <main className={embedded ? '' : 'mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14'}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          {!embedded && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">
                Painel de Administração
              </p>
              <h1 className="mt-2 font-serif text-3xl font-bold text-coffee sm:text-4xl">
                Conteúdos Gratuitos
              </h1>
            </div>
          )}
          <Button
            type="button"
            onClick={() => (showForm ? resetForm() : setShowForm(true))}
            className="bg-emerald text-ivory hover:bg-emerald-hover"
          >
            {showForm ? (
              <X aria-hidden="true" className="h-4 w-4" />
            ) : (
              <Plus aria-hidden="true" className="h-4 w-4" />
            )}
            {showForm ? 'Fechar' : 'Publicar Novo Conteúdo'}
          </Button>
        </div>

        {/* Formulário de publicação/edição */}
        {showForm ? (
          <form
            onSubmit={handleSave}
            className="mt-8 space-y-5 rounded-2xl border border-gold/30 bg-ivory-card p-6 shadow-subtle"
          >
            <h2 className="font-serif text-xl font-semibold text-coffee">
              {form.id ? 'Editar conteúdo' : 'Publicar novo conteúdo'}
            </h2>

            <div className="space-y-1.5">
              <Label htmlFor="content-title">Título *</Label>
              <Input
                id="content-title"
                value={form.title}
                onChange={(event) =>
                  setForm((previous) => ({ ...previous, title: event.target.value }))
                }
                placeholder="Ex.: Como funciona a guarda compartilhada"
                className={inputClass}
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="content-audience">Perfil (público) *</Label>
                <Select
                  value={form.audience}
                  onValueChange={(value) =>
                    setForm((previous) => ({ ...previous, audience: value as ContentAudience }))
                  }
                >
                  <SelectTrigger id="content-audience" className="border-warmBeige bg-white">
                    <SelectValue placeholder="Selecione o público" />
                  </SelectTrigger>
                  <SelectContent>
                    {AUDIENCE_OPTIONS.map((option) => (
                      <SelectItem key={option.id} value={option.id}>
                        {AUDIENCE_LABELS[option.id]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="content-course">Curso relacionado</Label>
                <Select
                  value={form.relatedCourseSlug}
                  onValueChange={(value) =>
                    setForm((previous) => ({ ...previous, relatedCourseSlug: value }))
                  }
                >
                  <SelectTrigger id="content-course" className="border-warmBeige bg-white">
                    <SelectValue placeholder="Selecione o curso" />
                  </SelectTrigger>
                  <SelectContent>
                    {COURSES_DATA.map((course) => (
                      <SelectItem key={course.slug} value={course.slug}>
                        {course.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="content-youtube">Link do YouTube *</Label>
              <Input
                id="content-youtube"
                type="url"
                value={form.youtubeUrl}
                onChange={(event) =>
                  setForm((previous) => ({ ...previous, youtubeUrl: event.target.value }))
                }
                placeholder="https://www.youtube.com/watch?v=…"
                className={inputClass}
              />
              {form.youtubeUrl ? (
                videoId ? (
                  <div className="flex items-center gap-3 pt-2">
                    <img
                      src={youtubeThumbUrl(videoId)}
                      alt="Pré-visualização da miniatura do vídeo"
                      width={120}
                      height={68}
                      className="rounded-md border border-gold/40"
                    />
                    <p className="flex items-center gap-1.5 text-xs font-medium text-emerald">
                      <Check aria-hidden="true" className="h-4 w-4" /> Vídeo reconhecido (ID:{' '}
                      {videoId})
                    </p>
                  </div>
                ) : (
                  <p className="pt-1 text-xs font-medium text-red-600">
                    Não foi possível reconhecer o ID do vídeo neste link.
                  </p>
                )
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="content-summary">Resumo curto</Label>
              <Input
                id="content-summary"
                value={form.summary}
                onChange={(event) =>
                  setForm((previous) => ({ ...previous, summary: event.target.value }))
                }
                placeholder="Uma ou duas frases que aparecem no cartão da página pública…"
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="content-article">Artigo *</Label>
              <p className="text-xs text-lead-light">
                Escreva em texto simples. Use "## " para títulos de secção, "- " para listas e
                **negrito** para destacar. Parágrafos separados por uma linha em branco.
              </p>
              <Textarea
                id="content-article"
                rows={10}
                value={form.article}
                onChange={(event) =>
                  setForm((previous) => ({ ...previous, article: event.target.value }))
                }
                placeholder={
                  '## Introdução\n\nEscreva aqui o primeiro parágrafo do artigo…\n\n## Desenvolvimento\n\n- Primeiro ponto\n- Segundo ponto'
                }
                className={`${inputClass} font-mono text-[13px] leading-relaxed`}
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button
                type="submit"
                disabled={saving}
                className="bg-emerald text-ivory hover:bg-emerald-hover"
              >
                {saving ? <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" /> : null}
                {form.id ? 'Guardar alterações' : 'Publicar'}
              </Button>
              <Button type="button" variant="outline" onClick={resetForm}>
                Cancelar
              </Button>
            </div>
          </form>
        ) : null}

        {/* Lista de conteúdos publicados */}
        <section aria-label="Conteúdos publicados" className="mt-10">
          <h2 className="font-serif text-2xl font-bold text-coffee">
            Conteúdos publicados{' '}
            <span className="text-base font-normal text-lead-light">({contents.length})</span>
          </h2>
          {loading ? (
            <div className="flex items-center justify-center py-12 text-gold" role="status">
              <Loader2 aria-hidden="true" className="h-8 w-8 animate-spin" />
              <span className="sr-only">A carregar…</span>
            </div>
          ) : contents.length === 0 ? (
            <p className="mt-4 rounded-xl border border-dashed border-warmBeige bg-ivory-card p-6 text-sm text-lead-muted">
              Ainda não há conteúdos. Clique em "Publicar Novo Conteúdo" para criar o primeiro.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {contents.map((content) => {
                const id = extractYoutubeId(content.youtube_url)
                return (
                  <li
                    key={content.id}
                    className="flex items-center gap-4 rounded-xl border border-warmBeige bg-ivory-card p-4"
                  >
                    <div className="relative h-14 w-24 shrink-0 overflow-hidden rounded-md bg-coffee-deep">
                      {id ? (
                        <img
                          src={youtubeThumbUrl(id)}
                          alt=""
                          width={96}
                          height={56}
                          className="h-full w-full object-cover"
                        />
                      ) : null}
                      <span
                        aria-hidden="true"
                        className="absolute inset-0 flex items-center justify-center"
                      >
                        <Play className="h-5 w-5 fill-gold text-gold" />
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-coffee">{content.title}</p>
                      <p className="text-xs text-lead-light">
                        {AUDIENCE_LABELS[content.audience] ?? content.audience} ·{' '}
                        {content.status === 'publicado' ? 'Publicado' : 'Rascunho'}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Editar ${content.title}`}
                        onClick={() => startEdit(content)}
                      >
                        <Pencil aria-hidden="true" className="h-4 w-4" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Excluir ${content.title}`}
                        className="text-lead-light hover:text-red-600"
                        onClick={() => handleDelete(content)}
                        disabled={deletingId === content.id}
                      >
                        {deletingId === content.id ? (
                          <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
                        ) : (
                          <Trash2 aria-hidden="true" className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </section>

        {/* Gestão de comentários */}
        <section aria-label="Gerir comentários" className="mt-12">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-bold text-coffee">Gerir Comentários</h2>
            {pendingReplies > 0 ? (
              <span className="rounded-full bg-gold px-3 py-1 text-xs font-bold text-coffee-deep">
                {pendingReplies} sem resposta
              </span>
            ) : null}
          </div>
          <div className="mt-4">
            <CommentsManager
              comments={comments}
              contents={contents}
              draftReplies={draftReplies}
              onDraftChange={(commentId, value) =>
                setDraftReplies((previous) => ({ ...previous, [commentId]: value }))
              }
              onPublishReply={handlePublishReply}
              onDelete={handleDeleteComment}
              busyCommentId={busyCommentId}
            />
          </div>
        </section>

        {!embedded && (
          <p className="mt-12 text-center text-sm text-lead-light">
            Ver a página pública:{' '}
            <Link
              to="/conteudos-gratuitos"
              className="font-semibold text-gold-hover hover:underline"
            >
              /conteudos-gratuitos
            </Link>
          </p>
        )}
      </main>
      {!embedded && <FooterTrustBar />}
    </div>
  )
}
