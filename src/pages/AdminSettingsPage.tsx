import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AdminTopBar } from '@/components/admin/AdminTopBar'
import { AudiencesManager } from '@/components/admin/AudiencesManager'
import { PontosRulesForm } from '@/components/admin/PontosRulesForm'
import { PagamentosRevolutPanel } from '@/components/admin/PagamentosRevolutPanel'
import {
  SettingsCard,
  SettingsImageUpload,
  SettingsText,
  SettingsTextarea,
  SettingsVideoUpload,
} from '@/components/admin/SettingsFields'
import { Button } from '@/components/ui/button'
import { useToast } from '@/hooks/use-toast'
import { getErrorMessage } from '@/lib/pocketbase/errors'
import { useAuth } from '@/hooks/use-auth'
import { getAuthRole } from '@/services/jvFinancialService'
import {
  getPlatformSettings,
  savePlatformSettings,
  type JvSettings,
  type JvSettingsFileField,
} from '@/services/jvSettingsService'
import { ArrowLeft, Loader2, Save, TriangleAlert } from 'lucide-react'

/**
 * Etapa A — /admin/configuracoes: tela administrativa da aba
 * "Identidade & Home" sobre a coleção singleton jv_settings. O item do menu
 * só aparece para super_admin, que é também o único cargo autorizado a
 * gravar (regra de escrita da coleção). Os valores ainda não alimentam o
 * site público — isso é a Etapa B.
 */

/** Ficheiros escolhidos mas ainda não gravados (null = não tocar). */
type PendingFiles = Record<JvSettingsFileField, File | null>

const EMPTY_PENDING: PendingFiles = {
  logoFile: null,
  heroPortraitFile: null,
  fallbackCourseCover: null,
  welcomeVideoFile: null,
  welcomeVideoPoster: null,
}

const LOADING_VIEW = (
  <div className="flex min-h-dvh flex-col bg-[#FAF8F5]">
    <AdminTopBar />
    <div className="flex flex-1 items-center justify-center" role="status">
      <Loader2 className="h-8 w-8 animate-spin text-[#D4933B]" aria-hidden="true" />
      <span className="sr-only">A carregar configurações…</span>
    </div>
  </div>
)

const DENIED_VIEW = (
  <div className="flex min-h-dvh flex-col bg-[#FAF8F5]">
    <AdminTopBar />
    <main className="mx-auto flex w-full max-w-[900px] flex-1 flex-col items-center justify-center gap-3 px-4 py-16 text-center">
      <TriangleAlert className="h-8 w-8 text-[#D4933B]" aria-hidden="true" />
      <h1 className="text-2xl font-bold text-[#452C26]">Acesso Restrito</h1>
      <p className="max-w-md text-sm text-[#452C26]/70">
        Apenas o cargo <strong>super_admin</strong> pode ver e gravar as configurações da
        plataforma.
      </p>
    </main>
  </div>
)

export function AdminSettingsPage() {
  const { user, loading: authLoading } = useAuth()
  const { toast } = useToast()
  const [settings, setSettings] = useState<JvSettings | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const pendingFiles = useRef<PendingFiles>({ ...EMPTY_PENDING })

  const isSuperAdmin = user ? getAuthRole() === 'super_admin' : false

  // ?tab= (vindo da Central de Controle) destaca e rola até a secção pedida.
  const [searchParams] = useSearchParams()
  const activeTab = searchParams.get('tab') ?? ''
  const isReady = !loading && settings !== null

  useEffect(() => {
    if (!activeTab || !isReady) return
    const target = document.getElementById(activeTab)
    if (!target) return
    // Pequeno timeout para garantir que o layout renderizou por completo
    const timer = setTimeout(() => {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
    }, 50)
    return () => clearTimeout(timer)
  }, [activeTab, isReady])

  const highlightClass = (key: string) =>
    activeTab === key
      ? 'rounded-2xl ring-2 ring-[#D4933B] ring-offset-4 ring-offset-[#FAF8F5] transition-all'
      : undefined

  const load = useCallback(async () => {
    setLoading(true)
    try {
      setSettings(await getPlatformSettings())
      pendingFiles.current = { ...EMPTY_PENDING }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const setText = (key: keyof Omit<JvSettings, 'id' | 'updated'>, value: string) => {
    setSettings((prev) => (prev ? { ...prev, [key]: value } : prev))
  }

  const pickFile = (field: JvSettingsFileField, file: File | null) => {
    pendingFiles.current = { ...pendingFiles.current, [field]: file }
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!settings || !isSuperAdmin) return
    setSaving(true)
    setSaveError(null)
    try {
      const {
        id: _id,
        updated: _updated,
        logoFile: _l,
        heroPortraitFile: _h,
        fallbackCourseCover: _c,
        welcomeVideoFile: _v,
        welcomeVideoPoster: _p,
        ...text
      } = settings
      const saved = await savePlatformSettings(settings.id, text, pendingFiles.current)
      setSettings(saved)
      pendingFiles.current = { ...EMPTY_PENDING }
      toast({
        title: 'Configurações guardadas!',
        description: 'As definições da plataforma foram gravadas com sucesso.',
      })
    } catch (err) {
      const message = getErrorMessage(err)
      setSaveError(message)
      toast({
        title: 'Erro ao gravar',
        description: message,
        variant: 'destructive',
      })
    } finally {
      setSaving(false)
    }
  }

  if (authLoading || loading) return LOADING_VIEW
  if (!user || !isSuperAdmin) return DENIED_VIEW
  if (!settings) return LOADING_VIEW

  const s = settings

  return (
    <div className="flex min-h-dvh flex-col bg-[#FAF8F5]">
      <AdminTopBar />
      <main className="mx-auto w-full max-w-[900px] flex-1 px-4 py-8 sm:px-6 lg:py-12">
        <header className="mb-6">
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#D4933B] hover:text-[#452C26]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Módulos do Controle
          </Link>
          <h1 className="mt-2 text-3xl font-bold text-[#452C26] sm:text-4xl">
            Configurações da Plataforma
          </h1>
          <p className="mt-1 text-sm text-[#452C26]/70">
            Identidade da marca, contactos e textos da página inicial — guardados no registo único
            de configurações.
          </p>
        </header>

        <form onSubmit={handleSave} className="space-y-5 pb-28">
          <div id="identidade" className={highlightClass('identidade')}>
            {/* Cartão 1: Identidade da Marca & Rodapé Legal */}
            <SettingsCard
              title="Identidade da Marca & Rodapé Legal"
              description="Nome exibido da plataforma, coordenadora e informações legais do rodapé."
            >
              <SettingsText
                id="platformName"
                label="Nome da plataforma"
                value={s.platformName}
                onChange={(v) => setText('platformName', v)}
                placeholder="JV - Academy"
              />
              <SettingsText
                id="coordinatorName"
                label="Nome da coordenadora"
                value={s.coordinatorName}
                onChange={(v) => setText('coordinatorName', v)}
                placeholder="Dra. Jacqueline Jabour Vilalba"
              />
              <SettingsText
                id="footerSlogan"
                label="Slogan do rodapé"
                value={s.footerSlogan}
                onChange={(v) => setText('footerSlogan', v)}
              />
              <SettingsText
                id="fiscalInfo"
                label="NIF e morada comercial"
                value={s.fiscalInfo}
                onChange={(v) => setText('fiscalInfo', v)}
              />
              <SettingsTextarea
                id="privacyPolicyText"
                label="Política de Privacidade"
                value={s.privacyPolicyText}
                onChange={(v) => setText('privacyPolicyText', v)}
                rows={6}
              />
              <SettingsTextarea
                id="termsOfUseText"
                label="Termos de Uso"
                value={s.termsOfUseText}
                onChange={(v) => setText('termsOfUseText', v)}
                rows={6}
              />
            </SettingsCard>
          </div>

          {/* Cartão 2: Contactos, WhatsApp & Redes Sociais */}
          <SettingsCard
            title="Contactos, WhatsApp & Redes Sociais"
            description="Canais de apoio ao aluno e perfis oficiais nas redes sociais."
          >
            <SettingsText
              id="whatsappNumber"
              label="Número do WhatsApp"
              value={s.whatsappNumber}
              onChange={(v) => setText('whatsappNumber', v)}
              placeholder="+351 900 000 000"
              type="tel"
            />
            <SettingsText
              id="whatsappDefaultMessage"
              label="Mensagem padrão do WhatsApp"
              value={s.whatsappDefaultMessage}
              onChange={(v) => setText('whatsappDefaultMessage', v)}
              placeholder="Olá! Vim pelo site da JV - Academy."
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <SettingsText
                id="supportEmail"
                label="E-mail de Suporte"
                value={s.supportEmail}
                onChange={(v) => setText('supportEmail', v)}
                placeholder="suporte@jvacademy.pt"
                type="email"
              />
              <SettingsText
                id="financeNotificationEmail"
                label="E-mail de Alertas Financeiros"
                value={s.financeNotificationEmail}
                onChange={(v) => setText('financeNotificationEmail', v)}
                placeholder="financeiro@jvacademy.pt"
                type="email"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <SettingsText
                id="youtubeUrl"
                label="URL do YouTube"
                value={s.youtubeUrl}
                onChange={(v) => setText('youtubeUrl', v)}
                placeholder="https://youtube.com/@…"
                type="url"
              />
              <SettingsText
                id="instagramUrl"
                label="URL do Instagram"
                value={s.instagramUrl}
                onChange={(v) => setText('instagramUrl', v)}
                placeholder="https://instagram.com/…"
                type="url"
              />
              <SettingsText
                id="linkedinUrl"
                label="URL do LinkedIn"
                value={s.linkedinUrl}
                onChange={(v) => setText('linkedinUrl', v)}
                placeholder="https://linkedin.com/in/…"
                type="url"
              />
            </div>
          </SettingsCard>

          {/* Cartão 3: Textos, Imagens & Vídeo da Página Inicial */}
          <SettingsCard
            title="Textos, Imagens & Vídeo da Página Inicial"
            description="Logótipo, retrato do banner, capa padrão dos cursos e textos de abertura."
          >
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <SettingsImageUpload
                  id="logoFile"
                  label="Logótipo"
                  currentFilename={s.logoFile}
                  recordId={s.id}
                  previewAlt="Logótipo atual da plataforma"
                  onPick={(file) => pickFile('logoFile', file)}
                />
                <p className="text-xs text-[#2D3748]/70">
                  Tamanho recomendado: 320 × 90 px (Formato PNG transparente ou SVG).
                </p>
              </div>
              <div>
                <SettingsImageUpload
                  id="heroPortraitFile"
                  label="Retrato do Banner"
                  currentFilename={s.heroPortraitFile}
                  recordId={s.id}
                  previewAlt="Retrato atual do banner principal"
                  onPick={(file) => pickFile('heroPortraitFile', file)}
                />
                <p className="text-xs text-[#2D3748]/70">
                  Tamanho recomendado: 600 × 750 px • Proporção 4:5 (Envie em PNG com fundo
                  transparente para integração perfeita).
                </p>
              </div>
              <div>
                <SettingsImageUpload
                  id="fallbackCourseCover"
                  label="Capa Padrão de Cursos"
                  currentFilename={s.fallbackCourseCover}
                  recordId={s.id}
                  previewAlt="Capa padrão atual dos cursos"
                  onPick={(file) => pickFile('fallbackCourseCover', file)}
                />
                <p className="text-xs text-[#2D3748]/70">
                  Tamanho recomendado: 1280 × 720 px • Proporção 16:9 (JPG, PNG ou WEBP).
                </p>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <SettingsText
                id="heroBadgeText"
                label="Texto do Distintivo do Banner"
                value={s.heroBadgeText}
                onChange={(v) => setText('heroBadgeText', v)}
              />
              <SettingsText
                id="heroTitle"
                label="Título do Banner Hero"
                value={s.heroTitle}
                onChange={(v) => setText('heroTitle', v)}
              />
            </div>
            <SettingsTextarea
              id="heroSubtitle"
              label="Subtítulo do Banner Hero"
              value={s.heroSubtitle}
              onChange={(v) => setText('heroSubtitle', v)}
              rows={3}
            />
            <SettingsVideoUpload
              id="welcomeVideoFile"
              label="Vídeo de Boas-Vindas (ficheiro no Skip)"
              currentFilename={s.welcomeVideoFile}
              recordId={s.id}
              onPick={(file) => pickFile('welcomeVideoFile', file)}
              hint="MP4 ou WEBM, até 500 MB. O vídeo fica hospedado no próprio Skip e é reproduzido na Home — recomendado: 12 minutos, 1080p, som limpo."
            />
            <SettingsImageUpload
              id="welcomeVideoPoster"
              label="Imagem de capa do vídeo (opcional)"
              currentFilename={s.welcomeVideoPoster}
              recordId={s.id}
              previewAlt="Imagem de capa do vídeo de boas-vindas"
              onPick={(file) => pickFile('welcomeVideoPoster', file)}
            />
            <p className="text-xs text-[#452C26]/60">
              Se preferir um link externo (YouTube/Vimeo), preencha o campo abaixo. O ficheiro tem
              prioridade sobre o link.
            </p>
            <SettingsText
              id="welcomeVideoUrl"
              label="Alternativa: link do vídeo de boas-vindas"
              value={s.welcomeVideoUrl}
              onChange={(v) => setText('welcomeVideoUrl', v)}
              placeholder="https://youtube.com/watch?v=…"
              type="url"
            />
            <SettingsText
              id="welcomeTitle"
              label="Título de Boas-Vindas"
              value={s.welcomeTitle}
              onChange={(v) => setText('welcomeTitle', v)}
            />
            <SettingsTextarea
              id="welcomeText"
              label="Texto de Boas-Vindas"
              value={s.welcomeText}
              onChange={(v) => setText('welcomeText', v)}
              rows={5}
            />
            <SettingsText
              id="leadMagnetTitle"
              label="Título do bloco de captação de e-mail (aba Vídeos)"
              value={s.leadMagnetTitle}
              onChange={(v) => setText('leadMagnetTitle', v)}
              placeholder="Receba um vídeo novo por semana"
            />
            <SettingsTextarea
              id="leadMagnetText"
              label="Texto do bloco de captação de e-mail"
              value={s.leadMagnetText}
              onChange={(v) => setText('leadMagnetText', v)}
              rows={3}
            />
          </SettingsCard>

          {/* Barra de guardar fixa ao fundo */}
          <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#D4933B]/30 bg-white/95 backdrop-blur">
            <div className="mx-auto flex w-full max-w-[900px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
              <div className="min-w-0 text-xs">
                {saveError ? (
                  <p role="alert" className="font-semibold text-red-700">
                    {saveError}
                  </p>
                ) : (
                  <p className="text-[#452C26]/60">
                    Grava tudo no registro único de configurações da plataforma.
                  </p>
                )}
              </div>
              <Button
                type="submit"
                disabled={saving}
                className="h-11 bg-[#1E6F50] px-6 text-white hover:bg-[#175A42] focus-visible:ring-[#1E6F50]"
              >
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    A gravar…
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" aria-hidden="true" />
                    Guardar Configurações da Plataforma
                  </>
                )}
              </Button>
            </div>
          </div>
        </form>

        <div className="mt-6 space-y-5">
          <div id="publicos" className={highlightClass('publicos')}>
            <AudiencesManager />
          </div>
          <div id="pontos" className={highlightClass('pontos')}>
            <PontosRulesForm settings={settings} />
          </div>
          <div id="pagamentos" className={highlightClass('pagamentos')}>
            <PagamentosRevolutPanel />
          </div>
        </div>
      </main>
    </div>
  )
}
