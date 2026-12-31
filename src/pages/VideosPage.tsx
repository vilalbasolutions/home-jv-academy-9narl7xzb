import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Play } from 'lucide-react'
import { Header } from '@/components/Header'
import { FooterTrustBar } from '@/components/FooterTrustBar'
import { usePlatformSettings } from '@/hooks/use-platform-settings'
import {
  JV_VIDEO_AREAS,
  listPublicVideos,
  videoFileUrl,
  type JvVideo,
} from '@/services/jvVideosService'

/**
 * /videos — aba de contacto gratuito com a coordenação.
 *
 * Os vídeos são servidos pelo próprio Skip (MP4/WEBM), não por um player
 * externo: quem chega vê o conteúdo sem sair do site e sem entregar dados a
 * terceiros. A grelha só mostra o que estiver publicado e marcado com
 * `publicado = true`; se não houver nada, a página diz isso em vez de inventar.
 *
 * O bloco de captação de e-mail usa os textos de `jv_settings`
 * (leadMagnetTitle / leadMagnetText) para não ficar preso no código.
 */

type Filtro = 'Todas' | (typeof JV_VIDEO_AREAS)[number]

export function VideosPage() {
  const settings = usePlatformSettings()
  const [videos, setVideos] = useState<JvVideo[]>([])
  const [loading, setLoading] = useState(true)
  const [erro, setErro] = useState(false)
  const [filtro, setFiltro] = useState<Filtro>('Todas')
  const [aTocar, setATocar] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setErro(false)
    try {
      setVideos(await listPublicVideos())
    } catch {
      setErro(true)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  useEffect(() => {
    document.title = 'Vídeos | JV - Academy'
  }, [])

  const areasPresentes = useMemo(() => {
    const set = new Set<string>()
    for (const v of videos) if (v.area) set.add(v.area)
    return JV_VIDEO_AREAS.filter((a) => set.has(a))
  }, [videos])

  const destaque = useMemo(() => videos.find((v) => v.destaque) ?? videos[0] ?? null, [videos])

  const lista = useMemo(() => {
    const base = videos.filter((v) => v.id !== destaque?.id || videos.length === 0)
    if (filtro === 'Todas') return base
    return base.filter((v) => v.area === filtro)
  }, [videos, filtro, destaque])

  const leadTitle = settings.leadMagnetTitle.trim() || 'Receba um vídeo novo por semana'
  const leadText =
    settings.leadMagnetText.trim() ||
    'Um vídeo curto por semana com a leitura prática de um tema de Família, Imigração ou Criminal. Sem ruído, sem publicidade.'

  return (
    <div className="flex min-h-dvh flex-col bg-[#FAF7F2] text-[#2B211E]">
      <Header />
      <main id="main" className="flex-1">
        {/* Cabeçalho editorial */}
        <section className="border-b border-[#503030]/[0.16] bg-[#3B2621] px-5 py-14 text-[#F7F1E7] sm:px-10 lg:px-14 lg:py-20">
          <div className="mx-auto max-w-[1240px]">
            <div className="text-[10px] font-medium uppercase tracking-[0.28em] text-[#DC9D42]">
              Conteúdo aberto
            </div>
            <h1 className="mt-3 max-w-[720px] font-serif text-[30px] leading-[1.14] sm:text-[42px] lg:text-[48px]">
              Antes de se inscrever, veja como trabalhamos
            </h1>
            <p className="mt-4 max-w-[560px] text-[13px] font-light leading-[1.8] text-[#F7F1E7]/70 sm:text-[14px]">
              Vídeos curtos sobre Família, Imigração e Criminal, conduzidos pela Dra. Jacqueline
              Jabour Vilalba. Ficam aqui, no site, sem sair para outra plataforma.
            </p>
          </div>
        </section>

        <section className="px-5 py-12 sm:px-10 lg:px-14 lg:py-16">
          <div className="mx-auto max-w-[1240px]">
            {loading ? (
              <p className="py-16 text-center text-sm text-[#7C736B]">A carregar os vídeos…</p>
            ) : erro ? (
              <div className="border border-[#503030]/[0.16] bg-white px-6 py-10 text-center">
                <p className="font-serif text-[18px] text-[#503030]">
                  Não foi possível carregar os vídeos
                </p>
                <p className="mt-2 text-[12.5px] text-[#7C736B]">
                  Tente novamente dentro de instantes.
                </p>
                <button
                  type="button"
                  onClick={() => void load()}
                  className="mt-4 border-b border-[#DC9D42] pb-0.5 text-[11px] uppercase tracking-[0.16em] text-[#503030]"
                >
                  Tentar de novo
                </button>
              </div>
            ) : videos.length === 0 ? (
              <div className="border border-dashed border-[#503030]/[0.22] px-6 py-16 text-center">
                <Play className="mx-auto h-7 w-7 text-[#DC9D42]" aria-hidden="true" />
                <p className="mt-3 font-serif text-[19px] text-[#503030]">
                  Os primeiros vídeos estão a ser preparados
                </p>
                <p className="mx-auto mt-2 max-w-md text-[12.5px] leading-relaxed text-[#7C736B]">
                  Enquanto isso, conheça as formações ou fale com a coordenação.
                </p>
                <div className="mt-5 flex flex-wrap items-center justify-center gap-4">
                  <Link
                    to="/cursos"
                    className="inline-flex items-center rounded-[2px] bg-[#3B2621] px-6 py-3 text-[10.5px] font-medium uppercase tracking-[0.16em] text-[#FBF8F4]"
                  >
                    Ver formações
                  </Link>
                  <Link
                    to="/"
                    className="border-b border-[#FAF7F2]/0 pb-0.5 text-[10.5px] uppercase tracking-[0.14em] text-[#503030] underline underline-offset-4"
                  >
                    Voltar à página inicial
                  </Link>
                </div>
              </div>
            ) : (
              <>
                {/* Destaque */}
                {destaque ? (
                  <div className="mb-12 grid grid-cols-1 gap-8 lg:grid-cols-[1.35fr_.65fr] lg:items-center">
                    <div className="relative aspect-video w-full overflow-hidden rounded-[3px] border border-[#DC9D42]/40 bg-[#1E120F]">
                      {aTocar === destaque.id ? (
                        <video
                          src={videoFileUrl(destaque.id, destaque.video) ?? undefined}
                          poster={videoFileUrl(destaque.id, destaque.poster) ?? undefined}
                          controls
                          autoPlay
                          playsInline
                          className="h-full w-full object-contain"
                        >
                          O seu navegador não suporta a reprodução de vídeo.
                        </video>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setATocar(destaque.id)}
                          className="group relative block h-full w-full"
                          aria-label={`Reproduzir o vídeo: ${destaque.titulo}`}
                        >
                          {videoFileUrl(destaque.id, destaque.poster) ? (
                            <img
                              src={videoFileUrl(destaque.id, destaque.poster) as string}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <span className="flex h-full w-full items-center justify-center bg-[#3B2621]">
                              <Play className="h-10 w-10 text-[#DC9D42]" aria-hidden="true" />
                            </span>
                          )}
                          <span className="absolute inset-0 flex items-center justify-center bg-[#1E120F]/25 transition-colors group-hover:bg-[#1E120F]/10">
                            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#DC9D42] text-[#3B2621] shadow-lg">
                              <Play className="ml-1 h-6 w-6" aria-hidden="true" />
                            </span>
                          </span>
                        </button>
                      )}
                    </div>

                    <div>
                      <div className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#DC9D42]">
                        {destaque.area || 'Em destaque'}
                        {destaque.duracao ? ` · ${destaque.duracao}` : ''}
                      </div>
                      <h2 className="mt-2.5 font-serif text-[24px] leading-[1.22] text-[#503030] sm:text-[28px]">
                        {destaque.titulo}
                      </h2>
                      {destaque.descricao ? (
                        <p className="mt-3 text-[13px] leading-[1.75] text-[#7C736B]">
                          {destaque.descricao}
                        </p>
                      ) : null}
                      <Link
                        to="/cursos"
                        className="mt-5 inline-flex items-center gap-2 border-b border-[#DC9D42] pb-1 text-[10.5px] font-medium uppercase tracking-[0.16em] text-[#503030] transition-colors hover:text-[#DC9D42]"
                      >
                        Ver as formações
                      </Link>
                    </div>
                  </div>
                ) : null}

                {/* Filtros por área */}
                {areasPresentes.length > 1 ? (
                  <div className="mb-6 flex flex-wrap items-center gap-2 border-b border-[#503030]/[0.16] pb-5">
                    {(['Todas', ...areasPresentes] as Filtro[]).map((a) => (
                      <button
                        key={a}
                        type="button"
                        onClick={() => setFiltro(a)}
                        aria-pressed={filtro === a}
                        className={
                          filtro === a
                            ? 'rounded-full border border-[#DC9D42] bg-[#DC9D42] px-3.5 py-1.5 text-[11px] font-semibold text-[#3B2621]'
                            : 'rounded-full border border-[#503030]/[0.22] bg-transparent px-3.5 py-1.5 text-[11px] font-medium text-[#503030] transition-colors hover:border-[#DC9D42]'
                        }
                      >
                        {a}
                      </button>
                    ))}
                  </div>
                ) : null}

                {/* Grelha */}
                {lista.length === 0 ? (
                  <p className="py-12 text-center text-sm text-[#7C736B]">
                    Nenhum vídeo nesta área por agora.
                  </p>
                ) : (
                  <ul role="list" className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {lista.map((v) => {
                      const poster = videoFileUrl(v.id, v.poster)
                      return (
                        <li
                          key={v.id}
                          className="group overflow-hidden rounded-[3px] border border-[#503030]/[0.16] bg-white"
                        >
                          <div className="relative aspect-video w-full overflow-hidden bg-[#1E120F]">
                            {aTocar === v.id ? (
                              <video
                                src={videoFileUrl(v.id, v.video) ?? undefined}
                                poster={poster ?? undefined}
                                controls
                                autoPlay
                                playsInline
                                className="h-full w-full object-contain"
                              >
                                O seu navegador não suporta a reprodução de vídeo.
                              </video>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setATocar(v.id)}
                                className="relative block h-full w-full"
                                aria-label={`Reproduzir o vídeo: ${v.titulo}`}
                              >
                                {poster ? (
                                  <img
                                    src={poster}
                                    alt=""
                                    loading="lazy"
                                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                                  />
                                ) : (
                                  <span className="flex h-full w-full items-center justify-center">
                                    <Play className="h-8 w-8 text-[#DC9D42]" aria-hidden="true" />
                                  </span>
                                )}
                                <span className="absolute inset-0 flex items-center justify-center bg-[#1E120F]/20 transition-colors group-hover:bg-[#1E120F]/8">
                                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#DC9D42]/95 text-[#3B2621] shadow-md">
                                    <Play className="ml-0.5 h-5 w-5" aria-hidden="true" />
                                  </span>
                                </span>
                                {v.duracao ? (
                                  <span className="pointer-events-none absolute bottom-2 right-2 rounded bg-[#1E120F]/80 px-1.5 py-0.5 text-[10px] font-medium text-[#FBF8F4]">
                                    {v.duracao}
                                  </span>
                                ) : null}
                              </button>
                            )}
                          </div>
                          <div className="px-4 py-3.5">
                            {v.area ? (
                              <div className="text-[9.5px] font-medium uppercase tracking-[0.2em] text-[#DC9D42]">
                                {v.area}
                              </div>
                            ) : null}
                            <h3 className="mt-1.5 line-clamp-2 font-serif text-[16px] leading-[1.3] text-[#503030]">
                              {v.titulo}
                            </h3>
                            {v.descricao ? (
                              <p className="mt-1.5 line-clamp-2 text-[11.5px] leading-relaxed text-[#7C736B]">
                                {v.descricao}
                              </p>
                            ) : null}
                          </div>
                        </li>
                      )
                    })}
                  </ul>
                )}
              </>
            )}
          </div>
        </section>

        {/* Captação de e-mail */}
        <section className="border-y border-[#503030]/[0.16] bg-[#F2ECE3] px-5 py-12 sm:px-10 lg:px-14">
          <div className="mx-auto flex max-w-[1240px] flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-[560px]">
              <h2 className="font-serif text-[22px] leading-[1.24] text-[#503030] sm:text-[26px]">
                {leadTitle}
              </h2>
              <p className="mt-2 text-[12.5px] leading-[1.75] text-[#7C736B]">{leadText}</p>
            </div>
            <Link
              to="/cursos"
              className="inline-flex shrink-0 items-center rounded-[2px] border border-[#3B2621] bg-[#3B2621] px-6 py-3.5 text-[10.5px] font-medium uppercase tracking-[0.16em] text-[#FBF8F4] transition-colors hover:bg-[#503030]"
            >
              Conhecer as formações
            </Link>
          </div>
        </section>
      </main>
      <FooterTrustBar />
    </div>
  )
}

export default VideosPage
