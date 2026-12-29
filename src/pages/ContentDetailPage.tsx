import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Header } from '@/components/Header'
import { FooterTrustBar } from '@/components/FooterTrustBar'
import { Course3DBox } from '@/components/Course3DBox'
import { ArticleBody } from '@/components/ArticleBody'
import {
  AUDIENCE_LABELS,
  createComment,
  extractYoutubeId,
  formatDate,
  getContentBySlug,
  listCommentsByContent,
  youtubeEmbedUrl,
  type ContentComment,
  type FreeContent,
} from '@/services/freeContents'
import { findCourseBySlug } from '@/data/courses'
import { useToast } from '@/hooks/use-toast'
import { Loader2, Send } from 'lucide-react'

function CommentItem({ comment }: { comment: ContentComment }) {
  return (
    <li className="rounded-xl border border-warmBeige bg-ivory-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-semibold text-coffee">{comment.author_name}</p>
        <p className="text-xs text-lead-light">{formatDate(comment.created)}</p>
      </div>
      <p className="mt-2 text-sm leading-relaxed text-lead">{comment.message}</p>
      {comment.official_reply ? (
        <div className="mt-4 rounded-lg border-l-4 border-gold bg-gold-faint p-4">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-full bg-gold px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-coffee-deep">
              Resposta da Dra. Jacqueline
            </span>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-lead">{comment.official_reply}</p>
        </div>
      ) : null}
    </li>
  )
}

export function ContentDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const { toast } = useToast()
  const [content, setContent] = useState<FreeContent | null>(null)
  const [loading, setLoading] = useState(true)
  const [comments, setComments] = useState<ContentComment[]>([])
  const [authorName, setAuthorName] = useState('')
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)

  const loadComments = useCallback(async (contentId: string) => {
    try {
      const list = await listCommentsByContent(contentId)
      setComments(list)
    } catch (_) {
      // silencioso: a leitura de comentários não deve bloquear a página
    }
  }, [])

  useEffect(() => {
    let active = true
    setLoading(true)
    setContent(null)
    setComments([])
    setAuthorName('')
    setMessage('')
    getContentBySlug(slug ?? '')
      .then(async (found) => {
        if (!active) return
        setContent(found)
        if (found) await loadComments(found.id)
      })
      .catch(() => {
        if (active) setContent(null)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [slug, loadComments])

  const relatedCourse = useMemo(
    () => (content ? (findCourseBySlug(content.related_course_slug) ?? null) : null),
    [content],
  )

  const videoId = content ? extractYoutubeId(content.youtube_url) : null

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!content || sending) return
    if (!authorName.trim() || !message.trim()) {
      toast({
        title: 'Preencha o nome e o comentário',
        description: 'Ambos os campos são necessários para publicar a sua dúvida.',
        variant: 'destructive',
      })
      return
    }
    setSending(true)
    try {
      const created = await createComment({
        contentId: content.id,
        authorName,
        message,
      })
      setComments((previous) => [created, ...previous])
      setAuthorName('')
      setMessage('')
      toast({
        title: 'Comentário enviado!',
        description: 'Obrigado pela sua pergunta — a Dra. Jacqueline poderá responder em breve.',
      })
    } catch (_) {
      toast({
        title: 'Não foi possível enviar o comentário',
        description: 'Tente novamente em instantes.',
        variant: 'destructive',
      })
    } finally {
      setSending(false)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-ivory" role="status">
        <Loader2 aria-hidden="true" className="h-8 w-8 animate-spin text-gold" />
        <span className="sr-only">A carregar conteúdo…</span>
      </div>
    )
  }

  if (!content) {
    return (
      <div className="min-h-dvh bg-ivory">
        <Header />
        <main className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">
            Conteúdo não encontrado
          </p>
          <h1 className="mt-3 font-serif text-3xl font-bold text-coffee sm:text-4xl">
            Este conteúdo não existe ou não está publicado
          </h1>
          <p className="mt-4 text-lead-muted">
            Pode ter sido removido ou o endereço está incorreto.
          </p>
          <Link
            to="/conteudos-gratuitos"
            className="mt-8 inline-block rounded-full bg-emerald px-6 py-3 font-semibold text-ivory transition-colors hover:bg-emerald-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald"
          >
            Ver todos os conteúdos gratuitos
          </Link>
        </main>
        <FooterTrustBar />
      </div>
    )
  }

  return (
    <div className="min-h-dvh bg-ivory">
      <Header />
      <main>
        <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
          <Link
            to="/conteudos-gratuitos"
            className="text-sm font-medium text-gold-hover hover:underline"
          >
            ← Voltar aos conteúdos gratuitos
          </Link>

          <span className="mt-6 inline-block rounded-full border border-gold bg-gold-faint px-3 py-0.5 text-[11px] font-semibold tracking-widest text-gold-hover">
            {AUDIENCE_LABELS[content.audience] ?? content.audience}
          </span>
          <h1 className="mt-3 font-serif text-3xl font-bold leading-tight text-coffee sm:text-4xl">
            {content.title}
          </h1>
          <p className="mt-2 text-sm font-medium uppercase tracking-wide text-lead-light">
            {formatDate(content.created)} · Dra. Jacqueline Jabour Vilalba
          </p>

          {/* Player YouTube responsivo — moldura 16:9, largura padrão do conteúdo.
              Iframe em fluxo (h-full w-full) dentro do contentor aspect-video:
              a proporção vem do próprio contentor, sem depender de posicionamento absoluto. */}
          {videoId ? (
            <div className="mt-8 aspect-video w-full overflow-hidden rounded-xl border-2 border-gold/40 bg-coffee-deep shadow-elevation">
              <iframe
                src={youtubeEmbedUrl(videoId)}
                title={`Vídeo: ${content.title}`}
                loading="lazy"
                width={1280}
                height={720}
                referrerPolicy="strict-origin-when-cross-origin"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                className="h-full w-full border-0"
              />
            </div>
          ) : null}

          <div className="mt-8">
            <ArticleBody article={content.article} />
          </div>

          {/* Banner de Conversão Inteligente */}
          {relatedCourse ? (
            <aside
              aria-label="Curso relacionado"
              className="relative mt-12 overflow-hidden rounded-2xl bg-coffee p-6 text-ivory sm:p-8"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute right-0 top-0 h-40 w-40 rounded-full bg-gold/15 blur-3xl"
              />
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">
                Aprofunde este tema
              </p>
              <div className="mt-5 flex flex-col items-center gap-6 sm:flex-row">
                <div className="w-40 shrink-0 sm:w-44">
                  <Course3DBox course={relatedCourse} />
                </div>
                <div className="flex-1 text-center sm:text-left">
                  <h2 className="font-serif text-xl font-semibold sm:text-2xl">
                    {relatedCourse.title}
                  </h2>
                  <p className="mt-2 text-sm text-ivory/80">{content.summary}</p>
                  <Link
                    to={`/curso/${relatedCourse.slug}`}
                    className="mt-4 inline-block rounded-full bg-emerald px-6 py-3 text-sm font-semibold text-ivory transition-colors hover:bg-emerald-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                  >
                    Conhecer o Curso Completo →
                  </Link>
                </div>
              </div>
            </aside>
          ) : null}
        </article>

        {/* Comentários e Dúvidas */}
        <section
          aria-label="Comentários e dúvidas"
          className="border-t border-warmBeige bg-ivory-darker/40 py-12"
        >
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <h2 className="font-serif text-2xl font-bold text-coffee sm:text-3xl">
              Comentários e Dúvidas
            </h2>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="comment-name"
                  className="mb-1 block text-sm font-medium text-coffee"
                >
                  Nome
                </label>
                <input
                  id="comment-name"
                  type="text"
                  autoComplete="name"
                  value={authorName}
                  onChange={(event) => setAuthorName(event.target.value)}
                  className="w-full rounded-lg border border-warmBeige bg-ivory-card px-4 py-2.5 text-sm text-lead focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/40"
                  placeholder="O seu nome"
                />
              </div>
              <div>
                <label
                  htmlFor="comment-message"
                  className="mb-1 block text-sm font-medium text-coffee"
                >
                  Comentário
                </label>
                <textarea
                  id="comment-message"
                  rows={4}
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  className="w-full rounded-lg border border-warmBeige bg-ivory-card px-4 py-2.5 text-sm text-lead focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/40"
                  placeholder="Escreva a sua dúvida ou comentário…"
                />
              </div>
              <button
                type="submit"
                disabled={sending}
                className="inline-flex items-center gap-2 rounded-full bg-emerald px-6 py-2.5 text-sm font-semibold text-ivory transition-colors hover:bg-emerald-hover disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald"
              >
                {sending ? (
                  <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
                ) : (
                  <Send aria-hidden="true" className="h-4 w-4" />
                )}
                {sending ? 'A enviar…' : 'Enviar comentário'}
              </button>
            </form>

            {comments.length > 0 ? (
              <ul className="mt-8 space-y-4">
                {comments.map((comment) => (
                  <CommentItem key={comment.id} comment={comment} />
                ))}
              </ul>
            ) : (
              <p className="mt-8 text-sm text-lead-muted">
                Ainda não há comentários — seja a primeira pessoa a deixar a sua dúvida.
              </p>
            )}
          </div>
        </section>
      </main>
      <FooterTrustBar />
    </div>
  )
}
