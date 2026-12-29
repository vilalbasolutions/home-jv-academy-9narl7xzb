import { useEffect, useState } from 'react'
import pb from '@/lib/pocketbase/client'
import { useAuth } from '@/hooks/use-auth'
import { useToast } from '@/hooks/use-toast'
import { getErrorMessage } from '@/lib/pocketbase/errors'
import { getAuthRole } from '@/services/jvFinancialService'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Loader2, Save, ShieldAlert, CheckCircle2 } from 'lucide-react'
import { JV_SETTINGS_DEFAULTS, type JvSettings } from '@/services/jvSettingsService'
import { formatEur, pointsToEur } from '@/lib/jvPoints'
import { cn } from '@/lib/utils'

/**
 * Formulário editável "Pontos & Indicações" (Parte 2A) — aba Pontos de
 * /admin/configuracoes. Lê e grava os 9 campos numéricos de regras em
 * jv_settings; a escrita é restrita a super_admin (regra da coleção) —
 * financeiro/docente recebem 403 e o estado de erro é exibido.
 */

const NUM_FIELDS = [
  'pointsPer100PtsEur',
  'pointsPerEurSpent',
  'bonusSignupPoints',
  'bonusCourseCompletePoints',
  'bonusReviewPoints',
  'bonusReferralPoints',
  'referralWelcomeDiscountEur',
  'maxRedeemSharePercent',
  'pointsValidityDays',
] as const

type NumField = (typeof NUM_FIELDS)[number]

const FIELD_META: Record<NumField, { label: string; step: number; min: number }> = {
  pointsPer100PtsEur: {
    label: 'Cada 100 Pontos JV equivalem a (€)',
    step: 0.01,
    min: 0.01,
  },
  pointsPerEurSpent: { label: 'Pontos ganhos por cada 1€ gasto', step: 1, min: 0 },
  bonusSignupPoints: { label: 'Pontos ao criar conta', step: 1, min: 0 },
  bonusCourseCompletePoints: {
    label: 'Pontos ao concluir 100% de um curso',
    step: 1,
    min: 0,
  },
  bonusReviewPoints: { label: 'Pontos ao avaliar um curso', step: 1, min: 0 },
  bonusReferralPoints: {
    label: 'Pontos creditados a quem indica (após 1ª compra do amigo)',
    step: 1,
    min: 0,
  },
  referralWelcomeDiscountEur: {
    label: 'Desconto de Boas-Vindas (€) para o amigo indicado',
    step: 0.01,
    min: 0,
  },
  maxRedeemSharePercent: {
    label: 'Limite máximo de desconto (%) permitido com pontos no checkout',
    step: 1,
    min: 1,
  },
  pointsValidityDays: { label: 'Validade dos pontos em dias', step: 1, min: 0 },
}

export function PontosRulesForm({ settings }: { settings: JvSettings | null }) {
  const { toast } = useToast()
  const isAdmin = getAuthRole() === 'super_admin'

  const [values, setValues] = useState<Record<NumField, string>>(() => {
    const out = {} as Record<NumField, string>
    for (const f of NUM_FIELDS) {
      const v = settings?.[f] ?? JV_SETTINGS_DEFAULTS[f]
      out[f] = String(v)
    }
    return out
  })
  const [loading, setLoading] = useState(false)
  const [saved, setSaved] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  // Re-sincroniza quando o registro chega do servidor (ou muda).
  useEffect(() => {
    if (!settings) return
    setValues((prev) => {
      const next = { ...prev }
      for (const f of NUM_FIELDS) {
        next[f] = String(settings[f] ?? JV_SETTINGS_DEFAULTS[f])
      }
      return next
    })
  }, [settings])

  const setField = (f: NumField, value: string) => {
    setSaved(false)
    setValues((prev) => ({ ...prev, [f]: value }))
  }

  const handleSave = async () => {
    if (loading) return
    setLoading(true)
    setErrorMsg(null)
    setSaved(false)
    try {
      const rows = await pb.collection('jv_settings').getList(1, 1)
      if (rows.items.length === 0) throw new Error('Registro de configurações não encontrado.')
      const id = rows.items[0].id
      const data: Record<string, number> = {}
      for (const f of NUM_FIELDS) {
        const parsed = Number(String(values[f]).replace(',', '.'))
        if (Number.isNaN(parsed))
          throw new Error(`Valor inválido no campo "${FIELD_META[f].label}".`)
        data[f] = parsed
      }
      await pb.collection('jv_settings').update(id, data)
      setSaved(true)
      toast({
        title: 'Regras de Pontos guardadas',
        description: 'Os novos valores já estão em vigor.',
      })
    } catch (err) {
      const message = getErrorMessage(err)
      const denied = message.includes('403') || message.toLowerCase().includes('permissions')
      const finalMessage = denied
        ? 'Só super_admin pode guardar as regras de pontos.'
        : 'Não foi possível guardar as regras. Tente novamente.'
      setErrorMsg(finalMessage)
      toast({ title: 'Falha ao guardar', description: finalMessage, variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  const previewPerPoint = (() => {
    const per100 = Number(String(values.pointsPer100PtsEur).replace(',', '.')) || 0
    return per100 > 0 ? per100 / 100 : 0
  })()
  const previewRedeemShare = Number(String(values.maxRedeemSharePercent).replace(',', '.')) || 0

  return (
    <section
      aria-labelledby="pontos-rules-heading"
      className="rounded-2xl border border-[#D4933B]/30 bg-white p-5 shadow-sm sm:p-6"
    >
      <h2 id="pontos-rules-heading" className="text-lg font-bold text-[#452C26]">
        Regras de Pontos &amp; Indicações
      </h2>
      <p className="mt-1 text-xs text-[#452C26]/60">
        Estes valores alimentam o sistema de Pontos JV no servidor (checkout, cadastro, conclusão de
        curso, avaliação e indicação). Campos vazios voltam aos padrões.
      </p>

      {!isAdmin && (
        <p className="mt-4 flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-[#8a5a18]">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          Apenas super_admin pode gravar estas regras — o botão guardar está indisponível para o seu
          cargo.
        </p>
      )}

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {NUM_FIELDS.map((f) => (
          <div key={f} className="space-y-1.5">
            <Label htmlFor={`pontos-${f}`} className="text-sm font-semibold text-[#452C26]">
              {FIELD_META[f].label}
            </Label>
            <Input
              id={`pontos-${f}`}
              type="number"
              inputMode="decimal"
              step={FIELD_META[f].step}
              min={FIELD_META[f].min}
              autoComplete="off"
              disabled={!isAdmin || loading}
              value={values[f]}
              onChange={(e) => setField(f, e.target.value)}
              className="border-[#452C26]/15 focus-visible:ring-[#1E6F50]"
            />
          </div>
        ))}
      </div>

      {previewPerPoint > 0 && (
        <p className="mt-4 text-xs text-[#452C26]/70">
          Pré-visualização: 1 Ponto JV = {formatEur(previewPerPoint)} · num curso de €200, o resgate
          com pontos é limitado a {previewRedeemShare}% (
          {formatEur((200 * previewRedeemShare) / 100)} de desconto máximo).
        </p>
      )}

      {saved && (
        <p
          role="status"
          className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-[#1E6F50]"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          Regras de Pontos guardadas com sucesso.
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
          disabled={!isAdmin || loading}
          className={cn(
            'h-11 rounded-xl bg-[#1E6F50] px-6 text-sm font-semibold text-white shadow-md',
            'hover:bg-[#175A42] focus-visible:ring-[#1E6F50]',
          )}
        >
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
              A guardar…
            </>
          ) : (
            <>
              <Save className="mr-2 h-4 w-4" aria-hidden="true" />
              Guardar Regras de Pontos
            </>
          )}
        </Button>
      </div>
    </section>
  )
}
