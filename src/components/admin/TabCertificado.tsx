import { Award } from 'lucide-react'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import type { CourseFormState } from '@/services/jvCourseAdminService'

const TEXTO_PADRAO =
  'Certificamos que o(a) aluno(a) concluiu integralmente este curso e demonstrou proficiência nos conteúdos nele abordados.'

/** Aba 4 — certificado automático PDF ao concluir 100% + texto personalizado. */
export function TabCertificado({
  form,
  onChange,
}: {
  form: CourseFormState
  onChange: (patch: Partial<CourseFormState>) => void
}) {
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between rounded-xl border border-[#452C26]/15 bg-[#FAF8F5] px-4 py-3">
        <div>
          <Label htmlFor="cert-ativo" className="text-[#452C26]">
            {form.certificado_ativo ? 'Certificado automático ativo' : 'Certificado desativado'}
          </Label>
          <p className="text-xs text-[#452C26]/60">
            {form.certificado_ativo
              ? 'O certificado PDF é emitido automaticamente quando o aluno atinge 100% do curso.'
              : 'Ative para emitir certificado PDF ao concluir 100% do curso.'}
          </p>
        </div>
        <Switch
          id="cert-ativo"
          checked={form.certificado_ativo}
          onCheckedChange={(checked) => onChange({ certificado_ativo: checked })}
          aria-label="Emitir certificado automaticamente"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="cert-texto" className="text-[#452C26]">
          Texto personalizado do certificado
        </Label>
        <Textarea
          id="cert-texto"
          rows={5}
          value={form.certificado_texto}
          onChange={(e) => onChange({ certificado_texto: e.target.value })}
          placeholder={TEXTO_PADRAO}
          className="text-sm"
          disabled={!form.certificado_ativo}
        />
        <p className="text-xs text-[#452C26]/60">
          Deixe em branco para usar o texto padrão. O nome do aluno, o título do curso e a data são
          adicionados automaticamente.
        </p>
      </div>

      {/* Pré-visualização estática */}
      <div className="rounded-xl border-4 border-double border-[#D4933B] bg-white p-6 text-center">
        <Award className="mx-auto h-10 w-10 text-[#D4933B]" aria-hidden="true" />
        <p className="mt-2 text-xs uppercase tracking-[0.25em] text-[#452C26]/60">
          Certificado de Conclusão
        </p>
        <p className="jv-admin-brand mt-3 text-lg text-[#452C26]">
          {form.certificado_texto || TEXTO_PADRAO}
        </p>
        <p className="mt-3 text-sm font-semibold text-[#1E6F50]">JV — Academy</p>
        {!form.certificado_ativo && (
          <p className="mt-2 text-xs text-[#B03A2E]">Pré-visualização — emissão desativada</p>
        )}
      </div>
    </div>
  )
}
