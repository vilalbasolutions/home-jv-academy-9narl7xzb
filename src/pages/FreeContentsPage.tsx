import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Header } from '@/components/Header'
import { FooterTrustBar } from '@/components/FooterTrustBar'
import {
  AUDIENCE_LABELS,
  formatDate,
  extractYoutubeId,
  listPublishedContents,
  youtubeThumbUrl,
  type FreeContent,
  type ContentAudience,
} from '@/services/freeContents'
import { useAudiences } from '@/hooks/use-audiences'
import { useToast } from '@/hooks/use-toast'
import { Loader2, Play, Search } from 'lucide-react'
import { profileTabs, type ProfileFilter } from '@/lib/profile-match'

function ContentCard({ content }: { content: FreeContent }) {
  const videoId = extractYoutubeId(content.youtube_url)
  return (
    <Link
      to={`/conteudo/${content.slug}`}
      className="group block overflow-hidden rounded-xl border border-gold/30 bg-ivory-card shadow-subtle transition-all duration-300 hover:-translate-y-1 hover:border-gold hover:shadow-elevation focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold motion-reduce:transition-none motion-reduce:hover:translate-y-0"
    >
      <div className="relative aspect-video overflow-hidden bg-coffee-deep">
        {videoId ? (
          <img
            src={youtubeThumbUrl(videoId)}
            alt={`Miniatura do vídeo: ${content.title}`}
            loading="lazy"
            width={480}
            height={270}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:group-hover:scale-100"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center" aria-hidden="true">
            <Play className="h-12 w-12 text-gold" />
          </div>
        )}
        <div className="absolute inset-0 bg-coffee-deep/25 transition-opacity duration-300 group-hover:opacity-40" />
        <span
          aria-hidden="true"
          className="absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-gold bg-coffee/85 text-gold transition-transform duration-300 group-hover:scale-110 motion-reduce:group-hover:scale-100"
        >
          <Play className="ml-0.5 h-6 w-6 fill-gold" />
        </span>
      </div>
      <div className="space-y-2 p-5">
        <span className="inline-block rounded-full border border-gold bg-gold-faint px-3 py-0.5 text-[11px] font-semibold tracking-widest text-gold-hover">
          {AUDIENCE_LABELS[content.audience] ?? content.audience}
        </span>
        <h3 className="font-serif text-lg font-semibold leading-snug text-coffee group-hover:text-gold-hover sm:text-xl">
          {content.title}
        </h3>
        <p className="text-xs font-medium uppercase tracking-wide text-lead-light">
          {formatDate(content.created)}
        </p>
        <p className="line-clamp-3 text-sm leading-relaxed text-lead-muted">{content.summary}</p>
      </div>
    </Link>
  )
}

export function FreeContentsPage() {
  const [contents, setContents] = useState<FreeContent[] | null>(null)
  const [audience, setAudience] = useState<ProfileFilter>('all')
  const [search, setSearch] = useState('')
  const { toast } = useToast()

  // Públicos dinâmicos da coleção `audiences` (fallback estático se o banco falhar)
  const { audiences } = useAudiences()
  const FILTER_TABS = useMemo(() => profileTabs(audiences), [audiences])

  useEffect(() => {
    let active = true
    listPublishedContents()
      .then((data) => {
        if (active) setContents(data)
      })
      .catch(() => {
        if (active) {
          setContents([])
          toast({
            title: 'Não foi possível carregar os conteúdos',
            description: 'Verifique a ligação e recarregue a página.',
            variant: 'destructive',
          })
        }
      })
    return () => {
      active = false
    }
  }, [toast])

  const filtered = useMemo(() => {
    if (!contents) return []
    const query = search.trim().toLowerCase()
    return contents.filter((content) => {
      const matchesAudience =
        audience === 'all' || content.audience === (audience as ContentAudience)
      const matchesSearch =
        !query ||
        content.title.toLowerCase().includes(query) ||
        content.summary.toLowerCase().includes(query) ||
        content.article.toLowerCase().includes(query)
      return matchesAudience && matchesSearch
    })
  }, [contents, audience, search])

  return (
    <div className="min-h-dvh bg-ivory">
      <Header />
      <main>
        {/* Topo compacto castanho */}
        <section className="bg-coffee py-12 text-ivory sm:py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-gold">
              Conteúdos Gratuitos
            </p>
            <h1 className="font-serif text-3xl font-bold sm:text-4xl lg:text-5xl">
              Vídeos &amp; Artigos Gratuitos
            </h1>
            <p className="mt-3 max-w-2xl text-base text-ivory/85 sm:text-lg">
              Conhecimento jurídico acessível da Dra. Jacqueline Jabour Vilalba
            </p>

            {/* Filtros + pesquisa */}
            <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div role="group" aria-label="Filtrar por público" className="flex flex-wrap gap-2">
                {FILTER_TABS.map((tab) => {
                  const isActive = audience === tab.id
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setAudience(tab.id)}
                      className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold motion-reduce:transition-none ${
                        isActive
                          ? 'border-gold bg-gold text-coffee'
                          : 'border-gold/60 bg-transparent text-ivory hover:border-gold hover:bg-gold-faint hover:text-gold-light'
                      }`}
                    >
                      {tab.label}
                    </button>
                  )
                })}
              </div>
              <div className="relative w-full lg:max-w-xs">
                <label htmlFor="conteudos-search" className="sr-only">
                  Pesquisar por palavra-chave
                </label>
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ivory/70"
                />
                <input
                  id="conteudos-search"
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Pesquisar por palavra-chave…"
                  className="w-full rounded-full border border-gold/60 bg-coffee-deep/60 py-2 pl-9 pr-4 text-sm text-ivory placeholder:text-ivory/50 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/40"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Grade de cartões */}
        <section aria-label="Lista de conteúdos gratuitos" className="py-12 sm:py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            {contents === null ? (
              <div className="flex items-center justify-center py-20 text-gold" role="status">
                <Loader2 aria-hidden="true" className="h-8 w-8 animate-spin" />
                <span className="sr-only">A carregar conteúdos…</span>
              </div>
            ) : filtered.length === 0 ? (
              <p className="py-16 text-center text-lead-muted">
                Nenhum conteúdo encontrado para esta seleção.
              </p>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filtered.map((content) => (
                  <ContentCard key={content.id} content={content} />
                ))}
              </div>
            )}
          </div>
        </section>
      </main>
      <FooterTrustBar />
    </div>
  )
}
