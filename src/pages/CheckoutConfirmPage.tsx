import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { CheckCircle2, Copy, Check, Loader2 } from 'lucide-react'
import pb from '@/lib/pocketbase/client'
import { useAuth } from '@/hooks/use-auth'
import { toast } from '@/hooks/use-toast'
import { PartyBurst } from '@/components/PartyBurst'
import { FooterTrustBar } from '@/components/FooterTrustBar'
import { Header } from '@/components/Header'
import type { JvOrder } from '@/services/jvOrdersService'
import { getOrder, listOrdersByUser } from '@/services/jvOrdersService'

/**
 * Página de Confirmação de Compra (/checkout/confirmacao) — lado do aluno,
 * domínio público. Recebe o pedido recém-pago via ?order=<id> ou cai para o
 * último pedido do aluno logado. Sem sessão ou sem pedido: redireciona
 * limpo para /area-do-aluno. Convite por WhatsApp 100% RGPD: nenhum dado
 * de terceiros é recolhido — só o link público do próprio aluno é partilhado.
 */

const REFERRAL_BASE = 'jvacademy.pt/?ref='
const WA_PHONE = '' // wa.me sem número = escolha do contacto pelo remetente

function useReferralCode(enabled: boolean) {
  const [code, setCode] = useState<string | null>(null)
  useEffect(() => {
    if (!enabled) return
    let active = true
    pb.send<{ code: string }>('/backend/v1/jv/referral-code', { method: 'GET' })
      .then((res) => {
        if (active) setCode(res.code)
      })
      .catch(() => {
        if (active) setCode(null)
      })
    return () => {
      active = false
    }
  }, [enabled])
  return code
}

function useCopy(text: string | null) {
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    if (!copied) return
    const t = window.setTimeout(() => setCopied(false), 2200)
    return () => window.clearTimeout(t)
  }, [copied])
  const copy = async () => {
    if (!text) return
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      const ta = document.createElement('textarea')
      ta.value = text
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.select()
      try {
        document.execCommand('copy')
      } catch {
        /* ignora — usuário pode copiar manualmente */
      }
      document.body.removeChild(ta)
    }
    setCopied(true)
    toast({ title: 'Link copiado!', description: 'Envie-o aos amigos e ganhe +100 Pontos JV.' })
  }
  return { copied, copy }
}

export function CheckoutConfirmPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const orderParam = searchParams.get('order')
  const cursoParam = searchParams.get('curso')

  const [order, setOrder] = useState<JvOrder | null>(null)
  const [loading, setLoading] = useState(true)

  const firstName = useMemo(() => {
    const n = user?.name?.trim() || user?.email?.split('@')[0] || ''
    return n ? n.split(/\s+/)[0] : ''
  }, [user])

  useEffect(() => {
    if (!pb.authStore.isValid || !user) {
      navigate('/area-do-aluno', { replace: true })
      return
    }
    let active = true
    setLoading(true)
    ;(async () => {
      try {
        if (orderParam) {
          const rec = await pb.collection('jv_orders').getOne(orderParam)
          if (rec.user !== user.id) throw new Error('pedido de outro aluno')
          if (active) setOrder(rec as unknown as JvOrder)
        } else {
          // Fallback: último pedido pago do aluno logado (qualquer curso) —
          // e, se veio ?curso=<slug> (falha no crédito de pontos), filtrar por esse
          const orders = await listOrdersByUser(user.id)
          const picked = cursoParam
            ? (orders.find((o) => o.course_slug === cursoParam) ?? orders[0] ?? null)
            : (orders[0] ?? null)
          if (active) setOrder(picked)
        }
      } catch {
        if (active) setOrder(null)
      } finally {
        if (active) setLoading(false)
      }
    })()
    return () => {
      active = false
    }
  }, [user, orderParam, cursoParam, navigate])

  // ── Modo Revolut: pedido 'pending_payment' → polling a cada 2 s ───────────
  // O aluno regressa da Hosted Checkout Page da Revolut para esta página. O
  // pagamento pode demorar alguns segundos a ser confirmado pelo webhook
  // ORDER_COMPLETED: enquanto isso, mostramos o ecrã "A confirmar…" e
  // consultamos o estado do pedido de 2 em 2 segundos (máx. ~3 min). Quando
  // vira 'paid', a celebração dispara (PartyBurst é montado só então).
  const [awaitingPayment, setAwaitingPayment] = useState(false)
  useEffect(() => {
    if (!order || order.status !== 'pending_payment') {
      setAwaitingPayment(false)
      return
    }
    let active = true
    setAwaitingPayment(true)
    const deadline = Date.now() + 180_000
    const tick = async () => {
      if (!orderParam) return
      try {
        const fresh = await getOrder(orderParam)
        if (!active) return
        if (fresh && fresh.status !== 'pending_payment') {
          setOrder(fresh)
          setAwaitingPayment(false)
          return
        }
      } catch {
        /* rede instável: tenta de novo no próximo tick */
      }
      if (Date.now() < deadline) {
        timer = window.setTimeout(tick, 2000)
      } else if (active) {
        setAwaitingPayment(false)
      }
    }
    let timer = window.setTimeout(tick, 2000)
    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [order, orderParam])

  // 'paid' (Revolut) ou qualquer estado legacy já faturável = pagamento concluído.
  const paid =
    order?.status === 'paid' ||
    order?.status === 'pendente_faturacao' ||
    order?.status === 'fatura_emitida'
  const pointsEarned = order?.points_earned ?? 0
  // Em 'paid' a fatura ainda não foi emitida (emissão manual com NIF); nos
  // estados legacy mantém-se o significado anterior da pílula.
  const pendingInvoice =
    order?.status === 'paid' || (order?.status ?? 'pendente_faturacao') !== 'fatura_emitida'
  const awaitingOrder = !loading && !order && !awaitingPayment
  const show = !loading && !!order && !awaitingPayment

  useEffect(() => {
    if (awaitingOrder) navigate('/area-do-aluno', { replace: true })
  }, [awaitingOrder, navigate])

  const referralCode = useReferralCode(show)
  const referralLink = referralCode ? `${REFERRAL_BASE}${referralCode}` : null
  const { copied, copy } = useCopy(referralLink)

  const waMessage = referralLink
    ? `Olá! Acabei de me matricular num curso da JV - Academy 🎓 Recomendo vivamente — com o meu link ganha 5,00 € de desconto imediato na sua primeira matrícula: ${referralLink}`
    : ''
  const waHref = `https://wa.me/${WA_PHONE}?text=${encodeURIComponent(waMessage)}`

  return (
    <div className="flex min-h-dvh flex-col bg-[#FAF8F5]">
      {paid && <PartyBurst />}
      <Header />
      <main className="flex flex-1 items-center justify-center px-4 py-10 sm:py-14">
        {loading || awaitingPayment ? (
          <div
            className="flex flex-col items-center gap-4 text-[#452C26]/80"
            role="status"
            aria-live="polite"
          >
            <Loader2 className="h-7 w-7 animate-spin text-[#D4933B]" aria-hidden="true" />
            <p className="text-center">
              {loading
                ? 'A preparar a sua celebração…'
                : 'A confirmar o seu pagamento com a Revolut…'}
            </p>
            {!loading && (
              <p className="max-w-sm text-center text-sm text-[#452C26]/60">
                Não feche esta janela — assim que a Revolut confirmar o pagamento, o acesso é
                liberado automaticamente.
              </p>
            )}
          </div>
        ) : order ? (
          <article
            className="animate-fade-in-up mx-auto w-full max-w-xl rounded-3xl border border-[#D4933B]/30 bg-white p-6 text-center shadow-[0_24px_60px_-24px_rgba(69,44,38,0.28)] sm:p-10"
            aria-labelledby="confirm-title"
          >
            {/* Selo verde-esmeralda */}
            <p className="mx-auto inline-flex items-center gap-2 rounded-full bg-[#1E6F50] px-5 py-2 text-sm font-semibold tracking-wide text-white shadow-sm">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />🎉 MATRÍCULA CONFIRMADA •
              BEM-VINDO(A) À JV - ACADEMY!
            </p>

            {/* Título serifado */}
            <h1
              id="confirm-title"
              className="mt-6 font-serif text-3xl font-semibold leading-tight text-[#452C26] sm:text-4xl"
            >
              Parabéns pela sua conquista, {firstName || 'aluno'}!
            </h1>

            {/* Subtítulo: curso + pílula de pontos */}
            <p className="mt-4 text-base text-[#452C26]/80">
              A sua matrícula no curso{' '}
              <strong className="font-semibold text-[#452C26]">{order.course_title}</strong> está
              confirmada e a sala de aula já está liberada para você.
            </p>
            <div className="mt-5 flex justify-center">
              <span className="inline-flex flex-wrap items-center justify-center gap-x-2 rounded-full border border-[#D4933B]/40 bg-[#D4933B]/10 px-4 py-1.5 text-sm font-semibold text-[#452C26]">
                <span>
                  +{pointsEarned}{' '}
                  {order.status === 'paid' ? 'Pontos JV a creditar' : 'Pontos JV creditados'}
                </span>
                <span aria-hidden="true" className="text-[#D4933B]">
                  •
                </span>
                <span>{pendingInvoice ? 'Fatura em emissão' : 'Faturação concluída'}</span>
              </span>
            </div>

            {/* CTA */}
            <div className="mt-8">
              <Link
                to={`/curso/${order.course_slug}/aula`}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1E6F50] px-8 py-4 text-base font-semibold text-white shadow-md transition-colors hover:bg-[#16583F] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E6F50] sm:w-auto"
              >
                Começar a Assistir Agora →
              </Link>
            </div>

            {/* Faixa de indicação — fundo champanhe claro, RGPD-friendly */}
            <section
              className="mt-9 rounded-2xl border border-[#D4933B]/25 bg-[#FBF3E4] p-5 text-left sm:p-6"
              aria-labelledby="referral-title"
            >
              <h2
                id="referral-title"
                className="text-center text-base font-bold leading-snug text-[#452C26] sm:text-lg"
              >
                🎁 Partilhe esta alegria com colegas e ganhe +100 Pontos JV (5,00 €) por cada amigo!
              </h2>
              <p className="mt-2 text-center text-sm leading-relaxed text-[#452C26]/80">
                Envie o seu convite exclusivo pelo WhatsApp. O seu amigo ganha 5,00 € de desconto
                imediato na primeira matrícula e você recebe +100 Pontos JV assim que a inscrição
                for confirmada.
              </p>

              <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  readOnly
                  aria-label="Link exclusivo de indicação"
                  value={referralLink ?? ''}
                  placeholder="A gerar o seu link exclusivo…"
                  className="min-w-0 flex-1 rounded-lg border border-[#D4933B]/40 bg-white px-3 py-2.5 text-sm text-[#452C26] shadow-inner focus:outline-none focus:ring-2 focus:ring-[#D4933B]/50"
                />
                <button
                  type="button"
                  onClick={copy}
                  disabled={!referralLink}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#D4933B] px-5 py-2.5 text-sm font-semibold text-[#452C26] shadow-sm transition-colors hover:bg-[#c08232] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4933B] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4" aria-hidden="true" /> Copiado!
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" aria-hidden="true" /> Copiar Link
                    </>
                  )}
                </button>
              </div>

              <div className="mt-4 text-center">
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-disabled={!referralLink}
                  className={`inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1E6F50] px-6 py-3.5 text-base font-semibold text-white shadow-md transition-colors hover:bg-[#16583F] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E6F50] sm:w-auto ${
                    !referralLink ? 'pointer-events-none opacity-60' : ''
                  }`}
                >
                  <WhatsAppIcon className="h-5 w-5" aria-hidden="true" />
                  Enviar Convite no WhatsApp (1 Clique)
                </a>
                <p className="mt-3 text-xs text-[#452C26]/60">
                  Conformidade RGPD: partilhamos apenas o seu link público — nenhum contacto do seu
                  amigo é recolhido por nós.
                </p>
              </div>
            </section>
          </article>
        ) : null}
      </main>
      <FooterTrustBar />
    </div>
  )
}

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.347-.347.52-.52.174-.174.232-.298.347-.497.115-.198.058-.371-.03-.52-.086-.148-.66-1.59-.905-2.178-.24-.576-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.263.489 1.694.625.712.227 1.36.195 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.29.173-1.414-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.375a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.464 3.488" />
    </svg>
  )
}

export default CheckoutConfirmPage
