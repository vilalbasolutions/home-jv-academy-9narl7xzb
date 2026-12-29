import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { useToast } from '@/hooks/use-toast'
import {
  getPaymentConfig,
  savePaymentConfig,
  PAYMENT_SECRET_MASK,
  type JvPaymentConfig,
  type PaymentActiveMode,
  type PaymentEnvironmentMode,
} from '@/services/jvPaymentConfigService'
import { CheckCircle2, Copy, Eye, EyeOff, Loader2, Save, ShieldAlert } from 'lucide-react'
import { cn } from '@/lib/utils'

/**
 * Painel "API de Pagamentos & Revolut" (Parte 2B) — aba pagamentos de
 * /admin/configuracoes. Lê e grava a coleção PRIVADA singleton
 * jv_payment_config (regras só para super_admin). A secret key e o webhook
 * secret nunca voltam ao cliente: depois de guardados, o painel mostra
 * apenas a máscara "••••••••".
 */

const BACKEND_URL = import.meta.env.VITE_POCKETBASE_URL as string
const WEBHOOK_PATH = '/backend/v1/webhooks/revolut'

const MODE_OPTIONS: { value: PaymentActiveMode; label: string; description: string }[] = [
  {
    value: 'sandbox',
    label: 'Modo Simulação Interno (Sandbox)',
    description:
      'Checkout em ambiente de demonstração: nenhum valor é cobrado e nenhum dado de cartão é transmitido.',
  },
  {
    value: 'revolut',
    label: 'Revolut Merchant API',
    description:
      'Cobranças reais via Revolut: os métodos ativos abaixo passam a valer no checkout público.',
  },
]

const ENV_OPTIONS: { value: PaymentEnvironmentMode; label: string }[] = [
  { value: 'test', label: 'Teste (Sandbox Revolut)' },
  { value: 'live', label: 'Produção (Real)' },
]

export function PagamentosRevolutPanel() {
  const { toast } = useToast()

  const [config, setConfig] = useState<JvPaymentConfig | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  // Segredos digitados (nunca pré-preenchidos com o valor real guardado).
  const [secretKeyInput, setSecretKeyInput] = useState('')
  const [webhookSecretInput, setWebhookSecretInput] = useState('')
  const [showSecretKey, setShowSecretKey] = useState(false)
  const [showWebhookSecret, setShowWebhookSecret] = useState(false)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    let active = true
    getPaymentConfig()
      .then((cfg) => {
        if (active) setConfig(cfg)
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const patch = (partial: Partial<JvPaymentConfig>) => {
    setSaved(false)
    setConfig((prev) => (prev ? { ...prev, ...partial } : prev))
  }

  const webhookUrl = `${BACKEND_URL.replace(/\/$/, '')}${WEBHOOK_PATH}`

  const copyWebhookUrl = async () => {
    try {
      await navigator.clipboard.writeText(webhookUrl)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      toast({
        title: 'Não foi possível copiar',
        description: 'Copie manualmente o endereço exibido.',
        variant: 'destructive',
      })
    }
  }

  const handleSave = async () => {
    if (!config || saving) return
    setSaving(true)
    setErrorMsg(null)
    setSaved(false)
    try {
      const savedCfg = await savePaymentConfig(config.id, {
        activeMode: config.activeMode,
        environmentMode: config.environmentMode,
        revolutPublicKey: config.revolutPublicKey,
        // "" = manter o segredo já guardado no servidor.
        revolutSecretKey: secretKeyInput,
        revolutWebhookSecret: webhookSecretInput,
        revolutPayEnabled: config.revolutPayEnabled,
        cardPaymentEnabled: config.cardPaymentEnabled,
      })
      setConfig(savedCfg)
      // Campos limpos + máscara: o segredo real nunca volta ao cliente.
      setSecretKeyInput('')
      setWebhookSecretInput('')
      setShowSecretKey(false)
      setShowWebhookSecret(false)
      setSaved(true)
      toast({
        title: 'Configurações Revolut guardadas',
        description: 'A configuração de pagamentos já está em vigor.',
      })
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err)
      const denied = message.includes('403') || message.toLowerCase().includes('permissions')
      const finalMessage = denied
        ? 'Só super_admin pode guardar as configurações de pagamento.'
        : 'Não foi possível guardar a configuração. Tente novamente.'
      setErrorMsg(finalMessage)
      toast({ title: 'Falha ao guardar', description: finalMessage, variant: 'destructive' })
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <section className="flex items-center justify-center rounded-2xl border border-[#D4933B]/30 bg-white p-10 shadow-sm">
        <Loader2 className="h-6 w-6 animate-spin text-[#D4933B]" aria-hidden="true" />
        <span className="sr-only">A carregar configurações de pagamento…</span>
      </section>
    )
  }

  const cfg = config ?? {
    id: '',
    activeMode: 'sandbox' as PaymentActiveMode,
    environmentMode: 'test' as PaymentEnvironmentMode,
    revolutPublicKey: '',
    revolutSecretKey: '',
    revolutWebhookSecret: '',
    revolutPayEnabled: false,
    cardPaymentEnabled: false,
  }

  const isRevolutMode = cfg.activeMode === 'revolut'

  return (
    <section
      aria-labelledby="pagamentos-revolut-heading"
      className="rounded-2xl border border-[#D4933B]/30 bg-white p-5 shadow-sm sm:p-6"
    >
      <h2 id="pagamentos-revolut-heading" className="text-lg font-bold text-[#452C26]">
        API de Pagamentos &amp; Revolut
      </h2>
      <p className="mt-1 text-xs text-[#452C26]/60">
        Configuração EXCLUSIVA da Revolut Merchant API. A Secret Key e o Webhook Secret ficam
        guardados no servidor e nunca são exibidos novamente — apenas a máscara.
      </p>

      {/* ── Cartão 1 · Modo de Operação ──────────────────────────────────── */}
      <fieldset className="mt-5 rounded-xl border border-[#D4933B]/30 bg-[#FAF8F5]/60 p-4">
        <legend className="px-1 text-sm font-bold text-[#452C26]">
          Cartão 1 · Modo de Operação
        </legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {MODE_OPTIONS.map((opt) => (
            <label
              key={opt.value}
              className={cn(
                'flex cursor-pointer items-start gap-3 rounded-xl border bg-white p-3 text-sm transition',
                cfg.activeMode === opt.value
                  ? 'border-[#1E6F50] ring-2 ring-[#1E6F50]/30'
                  : 'border-[#452C26]/15 hover:border-[#D4933B]/60',
              )}
            >
              <input
                type="radio"
                name="payment-active-mode"
                value={opt.value}
                checked={cfg.activeMode === opt.value}
                onChange={() => patch({ activeMode: opt.value })}
                className="mt-1 h-4 w-4 accent-[#1E6F50]"
              />
              <span>
                <span className="block font-semibold text-[#452C26]">{opt.label}</span>
                <span className="mt-0.5 block text-xs text-[#452C26]/60">{opt.description}</span>
              </span>
              <span className="sr-only">{`Selecionar ${opt.label}`}</span>
            </label>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#452C26]/10 bg-white p-3">
          <Label htmlFor="revolut-env-switch" className="text-sm font-semibold text-[#452C26]">
            Ambiente Revolut:{' '}
            <span className="font-bold text-[#1E6F50]">
              {ENV_OPTIONS.find((o) => o.value === cfg.environmentMode)?.label}
            </span>
          </Label>
          <div className="flex items-center gap-3">
            <span className="text-xs text-[#452C26]/60">
              {cfg.environmentMode === 'test' ? 'Teste' : 'Produção'}
            </span>
            <Switch
              id="revolut-env-switch"
              checked={cfg.environmentMode === 'live'}
              onCheckedChange={(v) => patch({ environmentMode: v ? 'live' : 'test' })}
            />
          </div>
        </div>
      </fieldset>

      {/* ── Cartão 2 · Credenciais Revolut Business ──────────────────────── */}
      <fieldset className="mt-4 rounded-xl border border-[#D4933B]/30 bg-[#FAF8F5]/60 p-4">
        <legend className="px-1 text-sm font-bold text-[#452C26]">
          Cartão 2 · Credenciais Revolut Business
        </legend>

        <div className="space-y-1.5">
          <Label htmlFor="revolut-public-key" className="text-sm font-semibold text-[#452C26]">
            Revolut Public Key
          </Label>
          <Input
            id="revolut-public-key"
            type="text"
            autoComplete="off"
            value={cfg.revolutPublicKey}
            onChange={(e) => patch({ revolutPublicKey: e.target.value })}
            placeholder="pk_…"
            className="border-[#452C26]/15 focus-visible:ring-[#1E6F50]"
          />
        </div>

        <div className="mt-4 space-y-1.5">
          <Label htmlFor="revolut-secret-key" className="text-sm font-semibold text-[#452C26]">
            Revolut Secret Key
          </Label>
          <div className="flex items-center gap-2">
            <Input
              id="revolut-secret-key"
              type={showSecretKey ? 'text' : 'password'}
              autoComplete="new-password"
              value={secretKeyInput}
              onChange={(e) => {
                setSecretKeyInput(e.target.value)
                setSaved(false)
              }}
              placeholder={cfg.revolutSecretKey ? PAYMENT_SECRET_MASK : 'sk_…'}
              className="border-[#452C26]/15 focus-visible:ring-[#1E6F50]"
            />
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label={showSecretKey ? 'Ocultar Secret Key' : 'Mostrar Secret Key'}
              onClick={() => setShowSecretKey((v) => !v)}
              className="shrink-0 border-[#452C26]/15 text-[#452C26] hover:bg-[#452C26]/5"
            >
              {showSecretKey ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </Button>
          </div>
          {cfg.revolutSecretKey === PAYMENT_SECRET_MASK && !secretKeyInput && (
            <p className="text-[11px] text-[#452C26]/60">
              Já guardado no servidor ({PAYMENT_SECRET_MASK}). Deixe vazio para manter.
            </p>
          )}
        </div>

        <div className="mt-4 space-y-1.5">
          <Label htmlFor="revolut-webhook-secret" className="text-sm font-semibold text-[#452C26]">
            Revolut Webhook Secret
          </Label>
          <div className="flex items-center gap-2">
            <Input
              id="revolut-webhook-secret"
              type={showWebhookSecret ? 'text' : 'password'}
              autoComplete="new-password"
              value={webhookSecretInput}
              onChange={(e) => {
                setWebhookSecretInput(e.target.value)
                setSaved(false)
              }}
              placeholder={cfg.revolutWebhookSecret ? PAYMENT_SECRET_MASK : 'whsec_…'}
              className="border-[#452C26]/15 focus-visible:ring-[#1E6F50]"
            />
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label={showWebhookSecret ? 'Ocultar Webhook Secret' : 'Mostrar Webhook Secret'}
              onClick={() => setShowWebhookSecret((v) => !v)}
              className="shrink-0 border-[#452C26]/15 text-[#452C26] hover:bg-[#452C26]/5"
            >
              {showWebhookSecret ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </Button>
          </div>
          {cfg.revolutWebhookSecret === PAYMENT_SECRET_MASK && !webhookSecretInput && (
            <p className="text-[11px] text-[#452C26]/60">
              Já guardado no servidor ({PAYMENT_SECRET_MASK}). Deixe vazio para manter.
            </p>
          )}
        </div>

        {/* URL de webhook copiável */}
        <div className="mt-4 space-y-1.5">
          <Label htmlFor="revolut-webhook-url" className="text-sm font-semibold text-[#452C26]">
            URL de Webhook do sistema (cole no painel Revolut Business)
          </Label>
          <div className="flex items-center gap-2">
            <Input
              id="revolut-webhook-url"
              type="url"
              readOnly
              value={webhookUrl}
              className="border-[#452C26]/15 bg-[#FAF8F5] font-mono text-xs focus-visible:ring-[#1E6F50]"
            />
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Copiar URL de webhook"
              onClick={copyWebhookUrl}
              className="shrink-0 border-[#452C26]/15 text-[#452C26] hover:bg-[#452C26]/5"
            >
              {copied ? (
                <CheckCircle2 className="h-4 w-4 text-[#1E6F50]" aria-hidden="true" />
              ) : (
                <Copy className="h-4 w-4" aria-hidden="true" />
              )}
            </Button>
          </div>
          <p className="text-[11px] text-[#452C26]/60">
            Aponte os eventos de pagamento da Revolut para este endereço — a assinatura é validada
            com o Webhook Secret acima.
          </p>
        </div>
      </fieldset>

      {/* ── Cartão 3 · Métodos Ativos no Checkout ────────────────────────── */}
      <fieldset className="mt-4 rounded-xl border border-[#D4933B]/30 bg-[#FAF8F5]/60 p-4">
        <legend className="px-1 text-sm font-bold text-[#452C26]">
          Cartão 3 · Métodos Ativos no Checkout
        </legend>
        <p className="text-xs text-[#452C26]/60">
          No modo Simulação Interna o checkout mantém a simulação atual. No modo Revolut Merchant
          API, apenas os métodos marcados aqui aparecem no checkout público.
        </p>
        <div className="mt-3 space-y-3">
          <div className="flex items-center justify-between gap-3 rounded-xl border border-[#452C26]/10 bg-white p-3">
            <span className="text-sm font-semibold text-[#452C26]">
              Revolut Pay (1 Clique)
              <span className="block text-xs font-normal text-[#452C26]/60">
                Botão de pagamento expresso da Revolut no checkout.
              </span>
            </span>
            <Switch
              id="revolut-pay-switch"
              checked={cfg.revolutPayEnabled}
              onCheckedChange={(v) => patch({ revolutPayEnabled: v })}
              aria-label="Ativar Revolut Pay (1 Clique) no checkout"
            />
          </div>
          <div className="flex items-center justify-between gap-3 rounded-xl border border-[#452C26]/10 bg-white p-3">
            <span className="text-sm font-semibold text-[#452C26]">
              Cartão de Crédito / Débito (via Revolut)
              <span className="block text-xs font-normal text-[#452C26]/60">
                Formulário de cartão processado pela Revolut Merchant API.
              </span>
            </span>
            <Switch
              id="card-payment-switch"
              checked={cfg.cardPaymentEnabled}
              onCheckedChange={(v) => patch({ cardPaymentEnabled: v })}
              aria-label="Ativar Cartão de Crédito / Débito via Revolut no checkout"
            />
          </div>
        </div>
      </fieldset>

      {/* ── Estado + botão guardar ───────────────────────────────────────── */}
      {saved && (
        <p
          role="status"
          className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-[#1E6F50]"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          Configurações Revolut guardadas com sucesso.
        </p>
      )}
      {errorMsg && (
        <p
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          {errorMsg}
        </p>
      )}

      <div className="mt-6 flex items-center gap-3">
        <Button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="h-11 rounded-xl bg-[#1E6F50] px-6 text-sm font-semibold text-white shadow-md hover:bg-[#175A42] focus-visible:ring-[#1E6F50]"
        >
          {saving ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
              A guardar…
            </>
          ) : (
            <>
              <Save className="mr-2 h-4 w-4" aria-hidden="true" />
              Guardar Configurações Revolut
            </>
          )}
        </Button>
      </div>
    </section>
  )
}
