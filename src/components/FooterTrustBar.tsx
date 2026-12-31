import React from 'react'
import { Link } from 'react-router-dom'
import { Youtube, Instagram, Linkedin, Mail } from 'lucide-react'
import { usePlatformSettings } from '@/hooks/use-platform-settings'

/**
 * Rodapé público — Etapa Final B lê `jv_settings`:
 * footerSlogan, fiscalInfo, supportEmail e ícones de redes sociais
 * (YouTube/Instagram/LinkedIn) que só aparecem com URL configurado.
 * Sem configuração, mantém o conteúdo de confiança e legais padrão.
 */

const SOCIALS = [
  { key: 'youtubeUrl', label: 'YouTube', Icon: Youtube },
  { key: 'instagramUrl', label: 'Instagram', Icon: Instagram },
  { key: 'linkedinUrl', label: 'LinkedIn', Icon: Linkedin },
] as const

export const FooterTrustBar: React.FC = () => {
  const settings = usePlatformSettings()
  const platformName = settings.platformName.trim() || 'JV - Academy'
  const coordinator = settings.coordinatorName.trim() || 'Dra. Jacqueline Jabour Vilalba'
  const slogan = settings.footerSlogan.trim()
  const fiscal = settings.fiscalInfo.trim()
  const supportEmail = settings.supportEmail.trim()

  const socialLinks = SOCIALS.filter(({ key }) => settings[key].trim() !== '')

  return (
    <footer className="w-full bg-[#FAF8F5] border-t border-[#D4933B]/20 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Slogan configurável (ou barra de confiança padrão quando vazio) */}
        <div className="flex items-center justify-center text-center">
          <p className="text-sm sm:text-base text-[#2D3748] font-medium leading-relaxed max-w-4xl">
            {slogan || (
              <>
                <span className="text-[#DC9D42] font-bold">·</span>{' '}
                <span className="font-semibold text-[#503030]">
                  Minutas e modelos usados em tribunal
                </span>{' '}
                <span className="text-[#DC9D42] mx-2 font-bold">·</span> Acesso imediato, sem prazo{' '}
                <span className="text-[#DC9D42] mx-2 font-bold">·</span> Dúvidas respondidas na sala
              </>
            )}
          </p>
        </div>

        {/* Bloco institucional: fiscal + suporte + redes + legais */}
        {(fiscal || supportEmail || socialLinks.length > 0) && (
          <div className="mt-6 pt-6 border-t border-[#452C26]/10 grid gap-6 sm:grid-cols-3 items-start">
            {/* Fiscal */}
            {fiscal && (
              <div className="text-xs text-[#2D3748]/85 leading-relaxed whitespace-pre-line text-center sm:text-left">
                {fiscal}
              </div>
            )}

            {/* Suporte */}
            {supportEmail && (
              <div className="flex items-center justify-center gap-2 text-xs text-[#2D3748]/85 sm:justify-start">
                <Mail className="w-3.5 h-3.5 text-[#D4933B]" aria-hidden="true" />
                <a
                  href={`mailto:${supportEmail}`}
                  className="font-medium underline underline-offset-2 hover:text-[#452C26] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4933B] rounded"
                >
                  {supportEmail}
                </a>
              </div>
            )}

            {/* Redes sociais — apenas as com URL configurado */}
            <div className="flex items-center justify-center gap-3 sm:justify-end">
              {socialLinks.map(({ key, label, Icon }) => (
                <a
                  key={key}
                  href={settings[key].trim()}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${label} de ${platformName} (abre em nova aba)`}
                  className="w-9 h-9 rounded-full border border-[#D4933B]/40 bg-[#D4933B]/10 flex items-center justify-center text-[#D4933B] hover:bg-[#D4933B]/20 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4933B]"
                >
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Legais + linha discreta de rodapé */}
        <div className="mt-6 pt-6 border-t border-[#452C26]/10 flex flex-col sm:flex-row items-center justify-between text-xs text-[#2D3748]/75 gap-3 text-center sm:text-left">
          <div className="flex items-center gap-2">
            <span className="font-serif font-bold text-[#452C26]">{platformName}</span>
            <span>— Coordenação: {coordinator}</span>
          </div>
          <nav className="flex items-center gap-4" aria-label="Links legais">
            <Link
              to="/privacidade"
              className="underline underline-offset-2 hover:text-[#452C26] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4933B] rounded"
            >
              Política de Privacidade
            </Link>
            <Link
              to="/termos"
              className="underline underline-offset-2 hover:text-[#452C26] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4933B] rounded"
            >
              Termos de Uso
            </Link>
          </nav>
          <div className="flex items-center gap-4">
            <span>Conexão segura (HTTPS)</span>
            <span>© {new Date().getFullYear()} Todos os direitos reservados.</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
