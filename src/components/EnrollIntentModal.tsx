import React, { useEffect, useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { CheckCircle2, GraduationCap } from 'lucide-react'

interface EnrollIntentModalProps {
  open: boolean
  onClose: () => void
  courseTitle: string
  coursePrice: number
  jvPoints: number
}

/**
 * Modal de intenção de matrícula da página de detalhes do curso.
 * Segue o mesmo padrão visual/estrutural dos modais do ActionModals
 * (Dialog + formulário + estado de confirmação), reutilizado aqui.
 */
export const EnrollIntentModal: React.FC<EnrollIntentModalProps> = ({
  open,
  onClose,
  courseTitle,
  coursePrice,
  jvPoints,
}) => {
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    if (!open) setSubmitted(false)
  }, [open])

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (!o) onClose()
      }}
    >
      <DialogContent className="sm:max-w-md bg-white border border-[#452C26]/15 rounded-2xl p-6">
        <DialogHeader className="text-left space-y-1">
          <div className="w-10 h-10 rounded-xl bg-[#1E6F50]/10 text-[#1E6F50] flex items-center justify-center mb-1">
            <GraduationCap className="w-5 h-5" aria-hidden="true" />
          </div>
          <span className="text-[11px] font-bold text-[#D4933B] tracking-wider uppercase font-sans">
            MATRÍCULA IMEDIATA
          </span>
          <DialogTitle className="font-serif font-bold text-xl sm:text-2xl text-[#452C26]">
            {courseTitle}
          </DialogTitle>
          <DialogDescription className="text-xs sm:text-sm text-[#2D3748]">
            Confirme seus dados para garantir sua vaga com acesso imediato.
          </DialogDescription>
        </DialogHeader>

        {submitted ? (
          <div className="py-6 text-center space-y-3">
            <CheckCircle2 className="w-12 h-12 text-[#1E6F50] mx-auto" aria-hidden="true" />
            <div className="font-serif font-bold text-lg text-[#452C26]">Vaga Pré-Reservada!</div>
            <p className="text-xs text-[#2D3748]">
              Enviamos para o seu e-mail o link de confirmação do pagamento seguro. Sua vaga fica
              reservada por 24h e você ainda acumula +{jvPoints} pontos JV ao concluir o curso.
            </p>
            <Button
              type="button"
              onClick={() => {
                setSubmitted(false)
                onClose()
              }}
              className="bg-[#452C26] text-white hover:bg-[#36221E] w-full rounded-xl"
            >
              Concluir
            </Button>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault()
              setSubmitted(true)
            }}
            className="space-y-4 pt-2 text-left"
          >
            <div className="bg-[#FAF8F5] border border-[#D4933B]/25 rounded-xl p-3.5 flex items-center justify-between">
              <div>
                <div className="text-xs text-[#2D3748]">Valor Promocional</div>
                <div className="text-xl font-bold text-[#452C26]">
                  R$ {coursePrice.toLocaleString('pt-BR')}
                </div>
              </div>
              <div className="text-right text-xs text-[#1E6F50] font-semibold bg-[#1E6F50]/10 px-3 py-1.5 rounded-lg border border-[#1E6F50]/20">
                Acesso Imediato
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="enroll-intent-name" className="text-xs font-semibold text-[#452C26]">
                Nome do Aluno(a) para Certificado
              </Label>
              <Input
                id="enroll-intent-name"
                type="text"
                required
                placeholder="Nome completo"
                autoComplete="name"
                className="rounded-xl border-[#D4933B]/40 focus-visible:ring-[#D4933B]"
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="enroll-intent-email" className="text-xs font-semibold text-[#452C26]">
                E-mail
              </Label>
              <Input
                id="enroll-intent-email"
                type="email"
                required
                placeholder="seu@email.com"
                autoComplete="email"
                className="rounded-xl border-[#D4933B]/40 focus-visible:ring-[#D4933B]"
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="enroll-intent-tel" className="text-xs font-semibold text-[#452C26]">
                Telefone / WhatsApp
              </Label>
              <Input
                id="enroll-intent-tel"
                type="tel"
                required
                placeholder="(11) 99999-9999"
                inputMode="numeric"
                autoComplete="tel"
                className="rounded-xl border-[#D4933B]/40 focus-visible:ring-[#D4933B]"
              />
            </div>

            <Button
              type="submit"
              className="w-full bg-[#1E6F50] hover:bg-[#175A42] text-white font-bold rounded-xl h-11 mt-1"
            >
              Confirmar Intenção de Matrícula
            </Button>

            <p className="text-[11px] text-center text-[#2D3748]/75 pt-1">
              🔒 Garantia incondicional de 7 dias • Certificado de Conclusão incluído
            </p>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
