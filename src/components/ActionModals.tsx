import React, { useState } from 'react'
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
import { CheckCircle2, GraduationCap, MessageSquare } from 'lucide-react'
import type { Course } from '@/data/courses'

interface ActionModalsProps {
  studentAreaOpen: boolean
  onCloseStudentArea: () => void
  consultantOpen: boolean
  onCloseConsultant: () => void
  enrollCourse: Course | null
  onCloseEnroll: () => void
}

export const ActionModals: React.FC<ActionModalsProps> = ({
  studentAreaOpen,
  onCloseStudentArea,
  consultantOpen,
  onCloseConsultant,
  enrollCourse,
  onCloseEnroll,
}) => {
  const [studentSubmitted, setStudentSubmitted] = useState(false)
  const [consultantSubmitted, setConsultantSubmitted] = useState(false)
  const [enrollSubmitted, setEnrollSubmitted] = useState(false)

  return (
    <>
      {/* 1. Modal Área do Aluno */}
      <Dialog
        open={studentAreaOpen}
        onOpenChange={(open) => {
          if (!open) {
            onCloseStudentArea()
            setStudentSubmitted(false)
          }
        }}
      >
        <DialogContent className="sm:max-w-md bg-white border border-[#452C26]/15 rounded-2xl p-6">
          <DialogHeader className="text-left space-y-1.5">
            <div className="w-10 h-10 rounded-xl bg-[#D4933B]/15 text-[#D4933B] flex items-center justify-center mb-1">
              <GraduationCap className="w-5 h-5" />
            </div>
            <DialogTitle className="font-serif font-bold text-2xl text-[#452C26]">
              Área do Aluno JV - Academy
            </DialogTitle>
            <DialogDescription className="text-xs sm:text-sm text-[#2D3748]">
              Acesse as suas videoaulas, certificados e materiais complementares exclusivos.
            </DialogDescription>
          </DialogHeader>

          {studentSubmitted ? (
            <div className="py-6 text-center space-y-3">
              <CheckCircle2 className="w-12 h-12 text-[#1E6F50] mx-auto" />
              <div className="font-serif font-bold text-lg text-[#452C26]">Instruções Enviadas</div>
              <p className="text-xs text-[#2D3748]">
                Se o e-mail estiver cadastrado, o link de acesso seguro à plataforma foi encaminhado
                para sua caixa de entrada.
              </p>
              <Button
                type="button"
                onClick={() => {
                  setStudentSubmitted(false)
                  onCloseStudentArea()
                }}
                className="bg-[#452C26] text-white hover:bg-[#36221E] w-full"
              >
                Fechar
              </Button>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                setStudentSubmitted(true)
              }}
              className="space-y-4 pt-2"
            >
              <div className="space-y-1.5 text-left">
                <Label htmlFor="student-email" className="text-xs font-semibold text-[#452C26]">
                  E-mail de Matrícula
                </Label>
                <Input
                  id="student-email"
                  type="email"
                  required
                  placeholder="seu.email@exemplo.com"
                  autoComplete="email"
                  className="rounded-xl border-[#D4933B]/40 focus-visible:ring-[#D4933B]"
                />
              </div>

              <div className="space-y-1.5 text-left">
                <Label htmlFor="student-password" className="text-xs font-semibold text-[#452C26]">
                  Senha
                </Label>
                <Input
                  id="student-password"
                  type="password"
                  required
                  placeholder="••••••••"
                  autoComplete="current-password"
                  className="rounded-xl border-[#D4933B]/40 focus-visible:ring-[#D4933B]"
                />
              </div>

              <Button
                type="submit"
                className="w-full bg-[#D4933B] hover:bg-[#BE7F2F] text-[#1E120F] font-bold rounded-xl h-11"
              >
                Entrar na Plataforma
              </Button>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* 2. Modal Falar com Consultor */}
      <Dialog
        open={consultantOpen}
        onOpenChange={(open) => {
          if (!open) {
            onCloseConsultant()
            setConsultantSubmitted(false)
          }
        }}
      >
        <DialogContent className="sm:max-w-md bg-white border border-[#452C26]/15 rounded-2xl p-6">
          <DialogHeader className="text-left space-y-1.5">
            <div className="w-10 h-10 rounded-xl bg-[#452C26] text-[#D4933B] flex items-center justify-center mb-1">
              <MessageSquare className="w-5 h-5" />
            </div>
            <DialogTitle className="font-serif font-bold text-2xl text-[#452C26]">
              Falar com Consultor Pedagógico
            </DialogTitle>
            <DialogDescription className="text-xs sm:text-sm text-[#2D3748]">
              Tire dúvidas sobre as ementas, condições para escritórios ou escolha da formação
              ideal.
            </DialogDescription>
          </DialogHeader>

          {consultantSubmitted ? (
            <div className="py-6 text-center space-y-3">
              <CheckCircle2 className="w-12 h-12 text-[#1E6F50] mx-auto" />
              <div className="font-serif font-bold text-lg text-[#452C26]">
                Solicitação Recebida!
              </div>
              <p className="text-xs text-[#2D3748]">
                Nossa equipe de consultoria entrará em contato em até 2 horas úteis pelo WhatsApp ou
                e-mail informado.
              </p>
              <Button
                type="button"
                onClick={() => {
                  setConsultantSubmitted(false)
                  onCloseConsultant()
                }}
                className="bg-[#452C26] text-white hover:bg-[#36221E] w-full"
              >
                Concluir
              </Button>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                setConsultantSubmitted(true)
              }}
              className="space-y-4 pt-2"
            >
              <div className="space-y-1.5 text-left">
                <Label htmlFor="consultant-name" className="text-xs font-semibold text-[#452C26]">
                  Nome Completo
                </Label>
                <Input
                  id="consultant-name"
                  type="text"
                  required
                  placeholder="Seu nome"
                  autoComplete="name"
                  className="rounded-xl border-[#D4933B]/40 focus-visible:ring-[#D4933B]"
                />
              </div>

              <div className="space-y-1.5 text-left">
                <Label htmlFor="consultant-tel" className="text-xs font-semibold text-[#452C26]">
                  WhatsApp / Telefone
                </Label>
                <Input
                  id="consultant-tel"
                  type="tel"
                  required
                  placeholder="(11) 99999-9999"
                  inputMode="numeric"
                  autoComplete="tel"
                  className="rounded-xl border-[#D4933B]/40 focus-visible:ring-[#D4933B]"
                />
              </div>

              <div className="space-y-1.5 text-left">
                <Label
                  htmlFor="consultant-interest"
                  className="text-xs font-semibold text-[#452C26]"
                >
                  Área de Interesse
                </Label>
                <select
                  id="consultant-interest"
                  className="w-full rounded-xl border border-[#D4933B]/40 px-3 py-2 text-sm text-[#2D3748] bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4933B]"
                  defaultValue="advogado"
                >
                  <option value="advogado">Advocacia Prática &amp; Trabalhista</option>
                  <option value="imigrante">Imigração &amp; Vistos em Portugal</option>
                  <option value="familia">Direito de Família &amp; Maternidade</option>
                  <option value="mentoria">Mentoria com a Dra. Jacqueline</option>
                </select>
              </div>

              <Button
                type="submit"
                className="w-full bg-[#1E6F50] hover:bg-[#175A42] text-white font-bold rounded-xl h-11"
              >
                Solicitar Contato
              </Button>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* 3. Modal de Inscrição / Matrícula */}
      <Dialog
        open={Boolean(enrollCourse)}
        onOpenChange={(open) => {
          if (!open) {
            onCloseEnroll()
            setEnrollSubmitted(false)
          }
        }}
      >
        <DialogContent className="sm:max-w-lg bg-white border border-[#452C26]/15 rounded-2xl p-6">
          <DialogHeader className="text-left space-y-1">
            <span className="text-[11px] font-bold text-[#D4933B] tracking-wider uppercase font-sans">
              MATRÍCULA IMEDIATA
            </span>
            <DialogTitle className="font-serif font-bold text-xl sm:text-2xl text-[#452C26]">
              {enrollCourse?.title || 'Inscrição na Formação'}
            </DialogTitle>
            <DialogDescription className="text-xs sm:text-sm text-[#2D3748]">
              Coordenação: Dra. Jacqueline Jabour Vilalba • {enrollCourse?.hours}h de conteúdo
            </DialogDescription>
          </DialogHeader>

          {enrollSubmitted ? (
            <div className="py-6 text-center space-y-3">
              <CheckCircle2 className="w-12 h-12 text-[#1E6F50] mx-auto" />
              <div className="font-serif font-bold text-lg text-[#452C26]">
                Matrícula Pré-Aprovada!
              </div>
              <p className="text-xs text-[#2D3748]">
                Enviamos para o seu e-mail o link para confirmação do pagamento seguro e ativação
                imediata da sua vaga com garantia incondicional de 7 dias.
              </p>
              <Button
                type="button"
                onClick={() => {
                  setEnrollSubmitted(false)
                  onCloseEnroll()
                }}
                className="bg-[#452C26] text-white hover:bg-[#36221E] w-full"
              >
                Concluir
              </Button>
            </div>
          ) : (
            <div className="space-y-4 pt-2">
              <div className="bg-[#FAF8F5] border border-[#D4933B]/25 rounded-xl p-3.5 flex items-center justify-between">
                <div>
                  <div className="text-xs text-[#2D3748]">Valor Promocional</div>
                  <div className="text-xl font-bold text-[#452C26]">
                    R$ {enrollCourse?.price.toLocaleString('pt-BR')}
                  </div>
                  <div className="text-[11px] text-[#2D3748]/75">{enrollCourse?.installments}</div>
                </div>
                <div className="text-right text-xs text-[#1E6F50] font-semibold bg-[#1E6F50]/10 px-3 py-1.5 rounded-lg border border-[#1E6F50]/20">
                  Acesso Imediato
                </div>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  setEnrollSubmitted(true)
                }}
                className="space-y-3 text-left"
              >
                <div className="space-y-1">
                  <Label htmlFor="enroll-name" className="text-xs font-semibold text-[#452C26]">
                    Nome do Aluno(a) para Certificado
                  </Label>
                  <Input
                    id="enroll-name"
                    type="text"
                    required
                    placeholder="Nome completo"
                    autoComplete="name"
                    className="rounded-xl border-[#D4933B]/40 focus-visible:ring-[#D4933B]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label htmlFor="enroll-email" className="text-xs font-semibold text-[#452C26]">
                      E-mail
                    </Label>
                    <Input
                      id="enroll-email"
                      type="email"
                      required
                      placeholder="seu@email.com"
                      autoComplete="email"
                      className="rounded-xl border-[#D4933B]/40 focus-visible:ring-[#D4933B]"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="enroll-tel" className="text-xs font-semibold text-[#452C26]">
                      Telefone / WhatsApp
                    </Label>
                    <Input
                      id="enroll-tel"
                      type="tel"
                      required
                      placeholder="(11) 99999-9999"
                      inputMode="numeric"
                      autoComplete="tel"
                      className="rounded-xl border-[#D4933B]/40 focus-visible:ring-[#D4933B]"
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  className="w-full bg-[#1E6F50] hover:bg-[#175A42] text-white font-bold rounded-xl h-11 mt-2"
                >
                  Confirmar e Ir para Checkout Seguro
                </Button>

                <p className="text-[11px] text-center text-[#2D3748]/75 pt-1">
                  🔒 Garantia incondicional de 7 dias • Certificação válida incluída
                </p>
              </form>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
