import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Header } from '@/components/Header'
import { FooterTrustBar } from '@/components/FooterTrustBar'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Course3DBox } from '@/components/Course3DBox'
import { findCourseBySlug, type Course } from '@/data/courses'
import { useToast } from '@/hooks/use-toast'
import { useAuth } from '@/hooks/use-auth'
import { getJvAccount, type JvAccount } from '@/services/jvPointsService'
import {
  formatEur,
  formatPoints,
  pointsToEur,
  maxRedeemEur,
  pointValueEurOf,
  rulesFromSettings,
} from '@/lib/jvPoints'
import { usePlatformSettings } from '@/hooks/use-platform-settings'
import { Coins, ShieldCheck, Loader2, Lock, Gift, TicketPercent } from 'lucide-react'
import { createOrder, listOrdersByUser, type CreateOrderResult } from '@/services/jvOrdersService'
import { getStoredReferral, clearStoredReferral } from '@/lib/referralCapture'
import { REFERRAL_COUPON_LABEL, REFERRAL_MIN_EUR } from '@/lib/jvPoints'
import { getErrorMessage } from '@/lib/pocketbase/errors'
import {
  getPublicPaymentMethods,
  type PaymentMethodsPublic,
} from '@/services/jvPaymentConfigService'
import { CreditCard, Zap } from 'lucide-react'

export function CheckoutPage() {
  const { cursoId } = useParams()
  const navigate = useNavigate()
  const { toast } = useToast()
  const course: Course | undefined = useMemo(() => findCourseBySlug(cursoId ?? ''), [cursoId])
  const { user, loading: authLoading } = useAuth()
  const platformSettings = usePlatformSettings()
  const pointsRules = rulesFromSettings(platformSettings)
  const pointValueEur = pointValueEurOf(pointsRules)
  const [account, setAccount] = useState<JvAccount | null>(null)
  const [hasPreviousPurchase, setHasPreviousPurchase] = useState(false)
  const [referralCode, setReferralCode] = useState<string | null>(null)
  const [referralServerApplied, setReferralServerApplied] = useState(false)
  const [applyPoints, setApplyPoints] = useState(false)
  const [processing, setProcessing] = useState(false)
  const [payMethods, setPayMethods] = useState<PaymentMethodsPublic>({
    sandbox: true,
    revolutPay: false,
    cardPayment: false,
  })

  // Métodos de pagamento ativos lidos do SERVIDOR (flags apenas — a secret
  // key e o webhook secret nunca chegam ao cliente). Em sandbox mantém a
  // simulação interna; no modo Revolut só os métodos ativos aparecem.
  useEffect(() => {
    let active = true
    getPublicPaymentMethods()
      .then((m) => {
        if (active) setPayMethods(m)
      })
      .catch(() => undefined)
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    let active = true
    if (!user) {
      setAccount(null)
      setHasPreviousPurchase(false)
      return
    }
    getJvAccount(user.id)
      .then((acc) => {
        if (active) setAccount(acc)
      })
      .catch(() => undefined)
    // Cupão só vale para a PRIMEIRA compra do aluno indicado.
    listOrdersByUser(user.id)
      .then((orders) => {
        if (active) setHasPreviousPurchase(orders.length > 0)
      })
      .catch(() => undefined)
    return () => {
      active = false
    }
  }, [user])

  // Código de indicação guardado pela captura global (?ref=). A CONFIRMAÇÃO
  // do cupão é sempre do servidor (referral_applied na resposta do pedido).
  useEffect(() => {
    const stored = getStoredReferral()
    setReferralCode(stored?.code ?? null)
  }, [])

  if (!course) {
    return (
      <div className="min-h-dvh bg-[#FAF8F5]">
        <Header />
        <main className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
          <h1 className="font-serif text-2xl font-bold text-[#452C26]">Curso não encontrado</h1>
          <p className="text-sm text-[#2D3748]">
            Verifique o endereço ou volte ao catálogo de formações.
          </p>
          <Button asChild className="bg-[#1E6F50] hover:bg-[#175A42] text-white">
            <Link to="/cursos">Ver catálogo</Link>
          </Button>
        </main>
        <FooterTrustBar />
      </div>
    )
  }

  // ── PRÉ-VISUALIZAÇÃO ESTIMADA (apenas para exibição) ─────────────────────
  // O valor COBRADO é sempre o calculado pelo servidor na criação do pedido:
  // aqui repetimos as mesmas regras (cupão de indicação configurável na 1ª
  // compra, pontos limitados à % configurada do pós-cupão, mínimo de 1,00 €
  // cobrável) para o resumo não surpreender o aluno.
  const priceEur = course?.price ?? 0
  const balance = account?.balance ?? 0
  const referralCouponActive = !!referralCode && !hasPreviousPurchase
  const couponEur = referralCouponActive
    ? Math.min(pointsRules.referralWelcomeDiscountEur, Math.max(0, priceEur - REFERRAL_MIN_EUR))
    : 0
  const afterReferralEur = Math.max(REFERRAL_MIN_EUR, priceEur - couponEur)
  // Desconto de pontos: limitado à % configurada do pós-cupão, ao saldo e ao total.
  const pointsDiscountEur = applyPoints
    ? Math.min(
        maxRedeemEur(afterReferralEur, pointsRules),
        pointsToEur(balance, pointsRules),
        afterReferralEur,
      )
    : 0
  const discountMaxEur = maxRedeemEur(afterReferralEur, pointsRules)
  const finalEur = Math.max(0, afterReferralEur - pointsDiscountEur)
  const pointsUsed = pointValueEur > 0 ? Math.floor(pointsDiscountEur / pointValueEur) : 0
  const pointsEarned = Math.max(0, Math.round(finalEur)) // 1 € pago = 1 Ponto JV
  const remainingPoints = Math.max(0, balance - pointsUsed)

  // Métodos exibidos: sandbox = simulação interna (cartão demonstração);
  // modo Revolut = apenas os ativos marcados no painel de configurações.
  const isRevolutMode = !payMethods.sandbox
  const showRevolutPay = isRevolutMode && payMethods.revolutPay
  const showCardPayment = isRevolutMode && payMethods.cardPayment
  const noMethodsAvailable = isRevolutMode && !payMethods.revolutPay && !payMethods.cardPayment
  const payMethodLabel = !isRevolutMode
    ? 'Cartão de crédito (simulado)'
    : showCardPayment
      ? 'Cartão de crédito/débito (via Revolut)'
      : 'Revolut Pay'

  const handlePay = async () => {
    if (processing) return
    setProcessing(true)
    try {
      const nifEl = document.getElementById('nif') as HTMLInputElement | null
      const nif = nifEl?.value.replace(/\D/g, '') ?? ''
      if (nif && !/^\d{9}$/.test(nif)) {
        toast({
          title: 'NIF inválido',
          description: 'O NIF português deve ter exatamente 9 dígitos.',
          variant: 'destructive',
        })
        setProcessing(false)
        return
      }
      if (user) {
        // Pedido "Pendente de Faturação Manual" visível no /admin. O SERVIDOR
        // calcula preço, cupão e pontos e debita/credita — nenhum valor
        // monetário do navegador é aceite.
        const order = (await createOrder({
          courseSlug: course.slug,
          usePoints: applyPoints,
          customerName: user.name || user.email,
          customerNif: nif || undefined,
          paymentMethod: payMethodLabel,
        })) as CreateOrderResult
        if (order.referral_applied) {
          setReferralServerApplied(true)
          // Cupão de indicação consumido nesta compra.
          clearStoredReferral()
          setReferralCode(null)
        }
        if (typeof order.balance === 'number') {
          setAccount((prev) => (prev ? { ...prev, balance: order.balance as number } : prev))
        }
        // Modo Revolut: o servidor devolve a checkout_url hospedada (Hosted
        // Checkout Page). Redireciona o aluno — a secret key nunca chega aqui.
        if (order.checkout_url) {
          window.location.href = order.checkout_url
          return
        }
        // Página de confirmação festiva recebe o pedido recém-pago
        navigate(`/checkout/confirmacao?order=${order.id}`, { replace: true })
        return
      }
      // Sem sessão: cai no portão de autenticação da área do aluno
      navigate('/area-do-aluno', { replace: true })
    } catch (err) {
      // Falha na criação do pedido (rede, sessão, curso): avisa o aluno em vez
      // de o levar a uma confirmação de pedido que não existe.
      console.error('Falha ao criar pedido', err)
      toast({
        title: 'Não foi possível concluir o pedido',
        description: getErrorMessage(err),
        variant: 'destructive',
      })
    } finally {
      setProcessing(false)
    }
  }

  return (
    <div className="min-h-dvh bg-[#FAF8F5]">
      <Header />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
        <nav aria-label="Trilha de navegação" className="text-xs text-[#2D3748]/70 mb-6">
          <Link to="/cursos" className="hover:text-[#D4933B]">
            Cursos
          </Link>
          <span className="mx-2">/</span>
          <Link to={`/curso/${course.slug}`} className="hover:text-[#D4933B]">
            {course.title}
          </Link>
          <span className="mx-2">/</span>
          <span className="font-semibold text-[#452C26]">Checkout</span>
        </nav>

        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#452C26]">
          Finalizar matrícula
        </h1>
        <p className="mt-2 text-sm text-[#2D3748] max-w-2xl">
          Revise o pedido, escolha o método de pagamento, aplique seus Pontos JV (se quiser) e
          confirme. O acesso é liberado imediatamente após o pagamento.
        </p>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
          {/* Coluna esquerda: curso + dados */}
          <div className="lg:col-span-3 space-y-8">
            <section
              aria-labelledby="resumo-curso"
              className="rounded-2xl border border-[#452C26]/10 bg-white p-6 shadow-sm"
            >
              <h2 id="resumo-curso" className="font-serif text-xl font-bold text-[#452C26] mb-4">
                Seu curso
              </h2>
              <div className="flex items-center gap-4">
                <div className="w-28 shrink-0 rounded-xl bg-gradient-to-b from-[#FAF8F5] to-[#F0E6D8] border border-[#F0E6D8] p-3">
                  <Course3DBox course={course} />
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#D4933B]">
                    {course.tag}
                  </p>
                  <h3 className="font-serif text-lg font-bold text-[#452C26] leading-snug">
                    {course.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#2D3748]">
                    {course.hours}h de conteúdo certificado
                  </p>
                </div>
              </div>
            </section>

            <section
              aria-labelledby="dados-pagamento"
              className="rounded-2xl border border-[#452C26]/10 bg-white p-6 shadow-sm"
            >
              <h2 id="dados-pagamento" className="font-serif text-xl font-bold text-[#452C26] mb-4">
                Dados de pagamento
              </h2>
              <div className="space-y-4">
                {/* NIF é sempre pedido (vai para a fatura). */}
                <div className="grid gap-2">
                  <Label htmlFor="nif">NIF (para a fatura)</Label>
                  <Input
                    id="nif"
                    name="nif"
                    inputMode="numeric"
                    autoComplete="off"
                    placeholder="123456789"
                    maxLength={9}
                  />
                </div>

                {noMethodsAvailable ? (
                  <p
                    role="alert"
                    className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-[#8a5a18]"
                  >
                    Nenhum método de pagamento está ativo neste momento. Contacte o suporte da
                    JV&nbsp;-&nbsp;Academy.
                  </p>
                ) : (
                  <>
                    {showRevolutPay && (
                      <div className="rounded-xl border border-[#1E6F50]/30 bg-[#1E6F50]/5 p-4">
                        <div className="flex items-center gap-2">
                          <Zap className="h-4 w-4 text-[#1E6F50]" aria-hidden="true" />
                          <span className="text-sm font-bold text-[#452C26]">
                            Revolut Pay (1 Clique)
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-[#2D3748]/80">
                          Pagamento expresso processado pela Revolut Merchant API.
                        </p>
                      </div>
                    )}
                    {showCardPayment && (
                      <div className="rounded-xl border border-[#1E6F50]/30 bg-[#1E6F50]/5 p-4 space-y-4">
                        <div>
                          <div className="flex items-center gap-2">
                            <CreditCard className="h-4 w-4 text-[#1E6F50]" aria-hidden="true" />
                            <span className="text-sm font-bold text-[#452C26]">
                              Cartão de Crédito / Débito (via Revolut)
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-[#2D3748]/80">
                            Os dados do cartão são processados pela Revolut Merchant API.
                          </p>
                        </div>
                        <div className="grid gap-2">
                          <Label htmlFor="cc-name">Nome no cartão</Label>
                          <Input
                            id="cc-name"
                            name="cc-name"
                            autoComplete="cc-name"
                            placeholder="Como impresso no cartão"
                          />
                        </div>
                        <div className="grid gap-2">
                          <Label htmlFor="cc-number">Número do cartão</Label>
                          <Input
                            id="cc-number"
                            name="cc-number"
                            inputMode="numeric"
                            autoComplete="cc-number"
                            placeholder="0000 0000 0000 0000"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="grid gap-2">
                            <Label htmlFor="cc-exp">Validade</Label>
                            <Input
                              id="cc-exp"
                              name="cc-exp"
                              inputMode="numeric"
                              autoComplete="cc-exp"
                              placeholder="MM/AA"
                            />
                          </div>
                          <div className="grid gap-2">
                            <Label htmlFor="cc-csc">CVV</Label>
                            <Input
                              id="cc-csc"
                              name="cc-csc"
                              inputMode="numeric"
                              autoComplete="cc-csc"
                              placeholder="123"
                            />
                          </div>
                        </div>
                      </div>
                    )}
                    {!isRevolutMode && (
                      <div className="rounded-xl border border-[#452C26]/10 bg-[#FAF8F5] p-4 space-y-4">
                        <div>
                          <div className="flex items-center gap-2">
                            <Lock className="h-4 w-4 text-[#1E6F50]" aria-hidden="true" />
                            <span className="text-sm font-bold text-[#452C26]">
                              Cartão de crédito (simulação interna)
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-[#2D3748]/80">
                            Modo sandbox: nenhum valor é cobrado e nenhum dado de cartão é
                            transmitido ou armazenado.
                          </p>
                        </div>
                        <div className="grid gap-2">
                          <Label htmlFor="cc-name">Nome no cartão</Label>
                          <Input
                            id="cc-name"
                            name="cc-name"
                            autoComplete="cc-name"
                            placeholder="Como impresso no cartão"
                          />
                        </div>
                        <div className="grid gap-2">
                          <Label htmlFor="cc-number">Número do cartão</Label>
                          <Input
                            id="cc-number"
                            name="cc-number"
                            inputMode="numeric"
                            autoComplete="cc-number"
                            placeholder="0000 0000 0000 0000"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="grid gap-2">
                            <Label htmlFor="cc-exp">Validade</Label>
                            <Input
                              id="cc-exp"
                              name="cc-exp"
                              inputMode="numeric"
                              autoComplete="cc-exp"
                              placeholder="MM/AA"
                            />
                          </div>
                          <div className="grid gap-2">
                            <Label htmlFor="cc-csc">CVV</Label>
                            <Input
                              id="cc-csc"
                              name="cc-csc"
                              inputMode="numeric"
                              autoComplete="cc-csc"
                              placeholder="123"
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </>
                )}

                <p className="flex items-center gap-2 text-xs text-[#2D3748]/80">
                  <Lock className="h-3.5 w-3.5 text-[#1E6F50]" aria-hidden="true" />
                  Pagamento seguro{' '}
                  {isRevolutMode ? 'via Revolut Merchant API' : '(ambiente de demonstração)'}.
                </p>
              </div>
            </section>
          </div>

          {/* Coluna direita: resumo sticky */}
          <aside
            aria-labelledby="resumo-pedido"
            className="lg:col-span-2 lg:sticky lg:top-24 space-y-6"
          >
            <div className="rounded-2xl border border-[#452C26]/10 bg-white p-6 shadow-md space-y-4">
              <h2 id="resumo-pedido" className="font-serif text-xl font-bold text-[#452C26]">
                Resumo do pedido
              </h2>

              <dl className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-[#2D3748]">Valor do curso</dt>
                  <dd className="font-semibold text-[#452C26]">{formatEur(priceEur)}</dd>
                </div>
                {referralCouponActive && (
                  <div className="flex justify-between text-[#1E6F50]">
                    <dt className="flex items-center gap-1.5">
                      <TicketPercent className="h-3.5 w-3.5" aria-hidden="true" />
                      {REFERRAL_COUPON_LABEL} (−5,00&nbsp;€)
                    </dt>
                    <dd className="font-semibold">−{formatEur(couponEur)}</dd>
                  </div>
                )}
                {referralCouponActive && (
                  <p className="flex items-start gap-1.5 text-[11px] text-[#1E6F50]/90">
                    <Gift className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
                    Cupão de indicação aplicado automaticamente — válido apenas na sua primeira
                    compra.
                  </p>
                )}
                {applyPoints && pointsDiscountEur > 0 && (
                  <div className="flex justify-between text-[#1E6F50]">
                    <dt>Desconto (Pontos JV)</dt>
                    <dd className="font-semibold">−{formatEur(pointsDiscountEur)}</dd>
                  </div>
                )}
                <div className="flex justify-between border-t border-[#FAF8F5] pt-2 text-base">
                  <dt className="font-bold text-[#452C26]">Total</dt>
                  <dd className="font-bold text-[#452C26]">{formatEur(finalEur)}</dd>
                </div>
              </dl>

              {/* Caixa de Pontos JV */}
              <div className="rounded-xl border border-[#D4933B]/40 bg-[#D4933B]/10 p-4 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Coins className="h-4 w-4 text-[#D4933B]" aria-hidden="true" />
                    <span className="text-sm font-bold text-[#452C26]">Pontos JV</span>
                  </div>
                  <span className="text-xs font-semibold text-[#452C26]">
                    {authLoading
                      ? '…'
                      : user
                        ? `Saldo: ${formatPoints(balance)}`
                        : 'Entre para usar pontos'}
                  </span>
                </div>
                <p className="text-xs text-[#452C26]/90">
                  <strong>
                    {pointsRules.pointsPer100PtsEur} Pontos JV ={' '}
                    {formatEur(pointsRules.pointsPer100PtsEur)}
                  </strong>{' '}
                  de desconto (cada ponto vale {formatEur(pointValueEur)}).
                </p>
                <div className="flex items-center justify-between gap-3">
                  <Label htmlFor="apply-points" className="text-xs font-medium text-[#452C26]">
                    Aplicar meus pontos como desconto
                  </Label>
                  <Switch
                    id="apply-points"
                    checked={applyPoints}
                    onCheckedChange={setApplyPoints}
                    disabled={!user || balance <= 0}
                  />
                </div>
                {applyPoints && (
                  <div className="space-y-1 text-xs text-[#452C26]/90">
                    <p>
                      Desconto aplicado: <strong>−{formatEur(pointsDiscountEur)}</strong> (
                      {formatPoints(pointsUsed)} resgatados)
                    </p>
                    <p>
                      Restam <strong>{formatPoints(remainingPoints)}</strong> na sua conta.
                    </p>
                    {pointsToEur(balance, pointsRules) > discountMaxEur && (
                      <p className="text-[11px] text-[#8a5a18]">
                        Limitado a {pointsRules.maxRedeemSharePercent}% do valor a pagar após o
                        cupão — o excedente permanece no seu saldo.
                      </p>
                    )}
                  </div>
                )}
                <p className="text-[11px] text-[#2D3748]/80 flex items-start gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#1E6F50]" aria-hidden="true" />
                  Resgate máximo de {formatEur(discountMaxEur)} ({pointsRules.maxRedeemSharePercent}
                  % de {formatEur(afterReferralEur)}) — nunca há compra a custo zero.
                </p>
              </div>

              {/* Ganho de pontos pela compra */}
              <p className="rounded-xl bg-[#1E6F50]/10 border border-[#1E6F50]/25 px-4 py-3 text-xs text-[#1E6F50] font-medium">
                Esta compra credita <strong>{formatPoints(pointsEarned)}</strong> na sua conta (1 €
                pago = 1 Ponto JV).
              </p>

              {user ? (
                <Button
                  type="button"
                  onClick={handlePay}
                  disabled={processing || noMethodsAvailable}
                  className="w-full h-12 bg-[#1E6F50] hover:bg-[#175A42] text-white font-semibold rounded-xl shadow-md"
                >
                  {processing ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
                      Processando…
                    </>
                  ) : noMethodsAvailable ? (
                    'Pagamento indisponível'
                  ) : (
                    `Pagar ${formatEur(finalEur)}${showRevolutPay ? ' com Revolut Pay' : ''}`
                  )}
                </Button>
              ) : (
                <Button
                  type="button"
                  onClick={() => navigate('/cursos')}
                  className="w-full h-12 bg-[#1E6F50] hover:bg-[#175A42] text-white font-semibold rounded-xl shadow-md"
                >
                  Entrar para finalizar a compra
                </Button>
              )}

              <p className="text-center text-[11px] text-[#2D3748]/70">
                Garantia incondicional de 7 dias.
              </p>
            </div>
          </aside>
        </div>
      </main>
      <FooterTrustBar />
    </div>
  )
}
