import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { usePlatformSettings } from '@/hooks/use-platform-settings'

/**
 * Páginas legais /privacidade e /termos — Etapa Final B:
 * leem `privacyPolicyText` / `termsOfUseText` de jv_settings.
 * Fallback: textos legais padrão, sempre que o campo estiver vazio.
 */

export const DEFAULT_PRIVACY_TEXT = `A sua privacidade é importante para nós. Esta Política de Privacidade explica como recolhemos, usamos e protegemos os seus dados pessoais quando utiliza a nossa plataforma.

1. DADOS RECOLHIDOS — recolhemos apenas os dados necessários à prestação do serviço: nome, e-mail, telefone, dados de faturação e histórico de compras e de acesso às aulas.

2. FINALIDADE — os dados são usados para gerir a sua conta e matrículas, emitir certificados e faturas, prestar suporte e cumprir obrigações legais e fiscais.

3. PARTILHA — não vendemos nem partilhamos os seus dados com terceiros para fins de marketing. Partilhamos apenas o necessário com processadores de pagamento e prestadores de serviço contratados, sempre sob obrigação de confidencialidade.

4. SEGURANÇA — aplicamos medidas técnicas e organizacionais adequadas para proteger os seus dados contra acesso não autorizado, perda ou alteração indevida.

5. OS SEUS DIREITOS — pode solicitar a qualquer momento o acesso, a retificação, a eliminação ou a portabilidade dos seus dados, bem como revogar o consentimento, contactando-nos pelos meios indicados no rodapé do site.

6. CONSERVAÇÃO — conservamos os dados enquanto durar a relação contratual e pelo prazo legal aplicável, nomeadamente em matéria fiscal.

7. ATUALIZAÇÕES — esta política pode ser atualizada; a versão vigente estará sempre disponível nesta página.`

export const DEFAULT_TERMS_TEXT = `Bem-vindo. Estes Termos de Uso regulam a utilização da plataforma e a aquisição dos nossos cursos e formações.

1. OBJETO — a plataforma disponibiliza cursos online na área jurídica, com aulas em vídeo, materiais de apoio e certificado de conclusão.

2. MATRÍCULA E ACESSO — a matrícula concede acesso pessoal e intransmissível ao curso adquirido, pelo período indicado na página do curso. É proibida a partilha de credenciais e a gravação ou redistribuição do conteúdo.

3. PAGAMENTO — os preços são os exibidos na página de cada curso, no momento da compra, e incluem os impostos aplicáveis. O acesso é liberado após a confirmação do pagamento.

4. DIREITO DE ARREPENDIMENTO — em conformidade com a legislação de defesa do consumidor, pode cancelar a compra e solicitar o reembolso integral no prazo de 7 dias corridos a contar da confirmação do pagamento, desde que menos de 30% do curso tenha sido consumido.

5. CERTIFICADOS — o certificado é emitido automaticamente após a conclusão de 100% das aulas, com a carga horária indicada.

6. PROPRIEDADE INTELECTUAL — todo o conteúdo (aulas, materiais, modelos e marca) é propriedade da plataforma e protegido por lei. É vedada a reprodução total ou parcial sem autorização escrita.

7. LIMITAÇÃO DE RESPONSABILIDADE — o conteúdo tem finalidade formativa e não substitui consulta jurídica personalizada.

8. FORO — aplica-se a legislação vigente; fica eleito o foro do domicílio do consumidor para dirimir eventuais controvérsias.`

interface LegalPageProps {
  kind: 'privacy' | 'terms'
}

const TITLES = {
  privacy: 'Política de Privacidade',
  terms: 'Termos de Uso',
} as const

export const LegalPage: React.FC<LegalPageProps> = ({ kind }) => {
  const settings = usePlatformSettings()
  const configured = (
    kind === 'privacy' ? settings.privacyPolicyText : settings.termsOfUseText
  ).trim()
  const body = configured || (kind === 'privacy' ? DEFAULT_PRIVACY_TEXT : DEFAULT_TERMS_TEXT)

  useEffect(() => {
    document.title = `${TITLES[kind]} — ${settings.platformName.trim() || 'JV - Academy'}`
  }, [kind, settings.platformName])

  return (
    <main className="min-h-dvh bg-[#FAF8F5] text-[#2D3748]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <nav aria-label="Navegação estrutural" className="mb-6 text-xs text-[#452C26]/60">
          <Link
            to="/"
            className="underline underline-offset-2 hover:text-[#452C26] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4933B] rounded"
          >
            Início
          </Link>
          <span className="mx-2" aria-hidden="true">
            /
          </span>
          <span aria-current="page">{TITLES[kind]}</span>
        </nav>

        <h1 className="font-serif font-bold text-3xl sm:text-4xl text-[#452C26] tracking-tight mb-2">
          {TITLES[kind]}
        </h1>
        <p className="text-sm text-[#452C26]/70 mb-8">
          {settings.platformName.trim() || 'JV - Academy'} · Última atualização a{' '}
          {new Date().toLocaleDateString('pt-PT')}
        </p>

        <article className="space-y-4 text-sm sm:text-[15px] leading-relaxed whitespace-pre-line">
          {body}
        </article>

        <div className="mt-10 pt-6 border-t border-[#452C26]/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#2D3748]/75">
          <span>
            {settings.fiscalInfo.trim() ||
              `${settings.platformName.trim() || 'JV - Academy'} — Coordenação: ${
                settings.coordinatorName.trim() || 'Dra. Jacqueline Jabour Vilalba'
              }`}
          </span>
          <nav className="flex items-center gap-4" aria-label="Outras páginas legais">
            {kind !== 'privacy' && (
              <Link
                to="/privacidade"
                className="underline underline-offset-2 hover:text-[#452C26] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4933B] rounded"
              >
                Política de Privacidade
              </Link>
            )}
            {kind !== 'terms' && (
              <Link
                to="/termos"
                className="underline underline-offset-2 hover:text-[#452C26] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4933B] rounded"
              >
                Termos de Uso
              </Link>
            )}
          </nav>
        </div>
      </div>
    </main>
  )
}

export const PrivacyPage: React.FC = () => <LegalPage kind="privacy" />
export const TermsPage: React.FC = () => <LegalPage kind="terms" />
