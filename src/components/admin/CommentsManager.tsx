import { useMemo } from 'react'
import { formatDate, type ContentComment, type FreeContent } from '@/services/freeContents'
import { saveOfficialReply, deleteComment } from '@/services/freeContents'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Loader2, Reply, Trash2 } from 'lucide-react'

/** Lista de comentários agrupados por conteúdo, com resposta oficial rápida. */
export function CommentsManager({
  comments,
  contents,
  draftReplies,
  onDraftChange,
  onPublishReply,
  onDelete,
  busyCommentId,
}: {
  comments: ContentComment[]
  contents: FreeContent[]
  draftReplies: Record<string, string>
  onDraftChange: (commentId: string, value: string) => void
  onPublishReply: (commentId: string) => void
  onDelete: (commentId: string) => void
  busyCommentId: string | null
}) {
  const titleById = useMemo(() => {
    const map = new Map<string, string>()
    contents.forEach((content) => map.set(content.id, content.title))
    return map
  }, [contents])

  if (comments.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-warmBeige bg-ivory-card p-6 text-sm text-lead-muted">
        Ainda não há comentários recebidos. Quando chegarem, aparecem aqui prontos para resposta.
      </p>
    )
  }

  return (
    <ul className="space-y-4">
      {comments.map((comment) => {
        const busy = busyCommentId === comment.id
        const draft = draftReplies[comment.id] ?? ''
        return (
          <li key={comment.id} className="rounded-xl border border-warmBeige bg-ivory-card p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-semibold text-coffee">{comment.author_name}</p>
                <p className="text-xs text-lead-light">
                  {formatDate(comment.created)} ·{' '}
                  <span className="font-medium text-gold-hover">
                    {titleById.get(comment.content) ?? 'Conteúdo removido'}
                  </span>
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Excluir comentário"
                className="text-lead-light hover:text-red-600"
                onClick={() => onDelete(comment.id)}
                disabled={busy}
              >
                <Trash2 aria-hidden="true" className="h-4 w-4" />
              </Button>
            </div>

            <p className="mt-2 text-sm leading-relaxed text-lead">{comment.message}</p>

            {comment.official_reply ? (
              <div className="mt-3 rounded-lg border-l-4 border-gold bg-gold-faint p-3">
                <span className="inline-flex items-center rounded-full bg-gold px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-coffee-deep">
                  Resposta publicada
                </span>
                <p className="mt-2 text-sm leading-relaxed text-lead">{comment.official_reply}</p>
              </div>
            ) : (
              <div className="mt-3 space-y-2">
                <label
                  htmlFor={`reply-${comment.id}`}
                  className="block text-xs font-semibold uppercase tracking-wide text-lead-light"
                >
                  Resposta oficial da Dra. Jacqueline
                </label>
                <Textarea
                  id={`reply-${comment.id}`}
                  rows={3}
                  value={draft}
                  onChange={(event) => onDraftChange(comment.id, event.target.value)}
                  placeholder="Escreva a resposta que aparecerá com o selo dourado no site…"
                  className="border-warmBeige bg-white text-sm"
                />
                <Button
                  type="button"
                  size="sm"
                  onClick={() => onPublishReply(comment.id)}
                  disabled={busy || draft.trim().length === 0}
                  className="bg-emerald text-ivory hover:bg-emerald-hover"
                >
                  {busy ? (
                    <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
                  ) : (
                    <Reply aria-hidden="true" className="h-4 w-4" />
                  )}
                  Publicar resposta
                </Button>
              </div>
            )}
          </li>
        )
      })}
    </ul>
  )
}
