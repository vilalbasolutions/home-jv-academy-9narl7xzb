import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { AdminTopBar } from '@/components/admin/AdminTopBar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/hooks/use-toast'
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Film,
  Lightbulb,
  ListOrdered,
  Plus,
  Trash2,
  Video,
  Sparkles,
  BookOpen,
} from 'lucide-react'

interface ScriptItem {
  id: string
  title: string
  audience: string
  format: 'Reels/Shorts' | 'Vídeo Longo YouTube' | 'Aula Exclusiva'
  status: 'ideia' | 'roteirizado' | 'gravado' | 'editado' | 'publicado'
  hook: string
  development: string
  cta: string
  scheduledDate: string
}

interface MindmapNode {
  id: string
  category: string
  topic: string
  notes: string
}

const STORAGE_KEY_SCRIPTS = 'jv_studio_scripts_v1'
const STORAGE_KEY_MINDMAP = 'jv_studio_mindmap_v1'

const DEFAULT_SCRIPTS: ScriptItem[] = [
  {
    id: 'script-1',
    title: '3 Erros Graves no Pedido de Visto D7 / D8',
    audience: 'Imigrantes',
    format: 'Vídeo Longo YouTube',
    status: 'roteirizado',
    hook: 'Quem está a aplicar para o visto em Portugal conhece estes 3 detalhes na documentação financeira que reprovam o pedido de imediato.',
    development:
      '1. Extratos bancários sem carimbo ou certificação formal.\n2. Não comprovação de rendimentos passivos contínuos.\n3. Falta de contrato de arrendamento registado nas Finanças.',
    cta: 'Descarregue o nosso guia gratuito de imigração ou consulte a Formação Completa na JV - Academy.',
    scheduledDate: '2026-01-15',
  },
  {
    id: 'script-2',
    title: 'Advocacia em Portugal: Como Homologar Diploma sem Travar',
    audience: 'Advogados',
    format: 'Reels/Shorts',
    status: 'gravado',
    hook: 'Quer advogar em Portugal mas tem medo da burocracia da Ordem dos Advogados?',
    development:
      'Mostre passo a passo: certidão de reciprocidade, documentos apostilados e inscrição no Conselho Regional.',
    cta: 'Comente "ORDEM" para receber o checklist de homologação.',
    scheduledDate: '2026-01-18',
  },
  {
    id: 'script-3',
    title: 'Pensão de Alimentos Internacional e Guarda Transfronteiriça',
    audience: 'Família & Mães',
    format: 'Vídeo Longo YouTube',
    status: 'ideia',
    hook: 'O pai da criança vive noutro país da UE e não paga a pensão? A Convenção de Haia protege esse direito.',
    development:
      'Explicação da cobrança via Direção-Geral da Administração da Justiça (DGAJ) e cooperação judicial internacional.',
    cta: 'Partilhe este vídeo com outra mãe que passa por isso e subscreva o canal.',
    scheduledDate: '2026-01-22',
  },
]

const DEFAULT_MINDMAP: MindmapNode[] = [
  {
    id: 'map-1',
    category: 'Imigração & Nacionalidade',
    topic: 'Vistos de Residência e Cidadania Portuguesa',
    notes:
      'Pilares: Visto D7 (Aposentados/Rendimentos), D8 (Nómadas Digitais), D2 (Empreendedores) e atribuição de nacionalidade por tempo de residência.',
  },
  {
    id: 'map-2',
    category: 'Prática Jurídica Internacional',
    topic: 'Homologação e Exercício Profissional em Portugal',
    notes:
      'Pilares: Inscrição na OA (Ordem dos Advogados), Direito Fiscal para estrangeiros, NIF e representação tributária.',
  },
  {
    id: 'map-3',
    category: 'Direito da Família Transfronteiriço',
    topic: 'Guarda, Divórcio e Pensão Internacional',
    notes:
      'Pilares: Regulamentos Europeus Bruxelas II-ter, Convenção de Haia de 1980 e 2007, alimentos além-fronteiras.',
  },
  {
    id: 'map-4',
    category: 'Estratégia de Captação e Conteúdo',
    topic: 'Funil de Conteúdo Orgânico',
    notes:
      'Pilares: Shorts/Reels para topo de funil (dúvidas rápidas), YouTube para autoridade e conversão direta para os Cursos da JV - Academy.',
  },
]

export function EstudioProducaoPage() {
  const { toast } = useToast()
  const [activeTab, setActiveTab] = useState<'roteiros' | 'mapamental'>('roteiros')

  // Roteiros
  const [scripts, setScripts] = useState<ScriptItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_SCRIPTS)
      return saved ? JSON.parse(saved) : DEFAULT_SCRIPTS
    } catch {
      return DEFAULT_SCRIPTS
    }
  })

  // Novo Roteiro Modal/Form
  const [showNewScript, setShowNewScript] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [newAudience, setNewAudience] = useState('Imigrantes')
  const [newFormat, setNewFormat] = useState<
    'Reels/Shorts' | 'Vídeo Longo YouTube' | 'Aula Exclusiva'
  >('Vídeo Longo YouTube')
  const [newHook, setNewHook] = useState('')
  const [newDevelopment, setNewDevelopment] = useState('')
  const [newCta, setNewCta] = useState('')
  const [newDate, setNewDate] = useState('')

  // Mapa Mental
  const [nodes, setNodes] = useState<MindmapNode[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_MINDMAP)
      return saved ? JSON.parse(saved) : DEFAULT_MINDMAP
    } catch {
      return DEFAULT_MINDMAP
    }
  })

  // Novo Nó
  const [showNewNode, setShowNewNode] = useState(false)
  const [newCategory, setNewCategory] = useState('')
  const [newTopic, setNewTopic] = useState('')
  const [newNotes, setNewNotes] = useState('')

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_SCRIPTS, JSON.stringify(scripts))
    } catch {
      /* intentionally ignored */
    }
  }, [scripts])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_MINDMAP, JSON.stringify(nodes))
    } catch {
      /* intentionally ignored */
    }
  }, [nodes])

  const handleAddScript = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTitle.trim()) {
      toast({
        title: 'Título obrigatório',
        description: 'Dê um título ao roteiro ou à gravação.',
        variant: 'destructive',
      })
      return
    }
    const item: ScriptItem = {
      id: `script-${Date.now()}`,
      title: newTitle.trim(),
      audience: newAudience,
      format: newFormat,
      status: 'ideia',
      hook: newHook.trim(),
      development: newDevelopment.trim(),
      cta: newCta.trim(),
      scheduledDate: newDate || new Date().toISOString().split('T')[0],
    }
    setScripts([item, ...scripts])
    setNewTitle('')
    setNewHook('')
    setNewDevelopment('')
    setNewCta('')
    setNewDate('')
    setShowNewScript(false)
    toast({
      title: 'Roteiro guardado!',
      description: 'Planeamento adicionado à pauta do Estúdio.',
    })
  }

  const handleDeleteScript = (id: string) => {
    setScripts((prev) => prev.filter((s) => s.id !== id))
    toast({ title: 'Roteiro removido.' })
  }

  const handleStatusChange = (id: string, status: ScriptItem['status']) => {
    setScripts((prev) => prev.map((s) => (s.id === id ? { ...s, status } : s)))
  }

  const handleAddNode = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTopic.trim()) {
      toast({
        title: 'Tópico obrigatório',
        description: 'Indique o tema central do mapa mental.',
        variant: 'destructive',
      })
      return
    }
    const node: MindmapNode = {
      id: `map-${Date.now()}`,
      category: newCategory.trim() || 'Geral',
      topic: newTopic.trim(),
      notes: newNotes.trim(),
    }
    setNodes([...nodes, node])
    setNewCategory('')
    setNewTopic('')
    setNewNotes('')
    setShowNewNode(false)
    toast({
      title: 'Eixo temático criado!',
      description: 'Novo tópico registado no Mapa Mental.',
    })
  }

  const handleDeleteNode = (id: string) => {
    setNodes((prev) => prev.filter((n) => n.id !== id))
    toast({ title: 'Eixo temático removido.' })
  }

  return (
    <div className="flex min-h-dvh flex-col bg-[#FAF8F5]">
      <AdminTopBar />
      <main id="main" className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-8 sm:px-6 lg:py-10">
        {/* Navegação de regresso e cabeçalho */}
        <header className="mb-6">
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#D4933B] hover:text-[#452C26]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Central de Controle
          </Link>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="inline-flex items-center gap-1.5 rounded-full bg-[#D4933B]/15 px-3 py-0.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#8A6A1F]">
                <Film className="h-3 w-3" aria-hidden="true" />
                Estúdio de Gravação &amp; Conteúdo
              </p>
              <h1 className="jv-admin-brand mt-2 text-3xl font-bold text-[#452C26] sm:text-4xl">
                Estúdio de Produção
              </h1>
              <p className="mt-1 text-sm text-[#452C26]/70">
                Mapa mental temático, cronograma de gravações e estrutura de roteiros (Gancho,
                Desenvolvimento e CTA).
              </p>
            </div>

            {/* Alternador de abas */}
            <div className="flex rounded-xl border border-[#D4933B]/30 bg-white p-1 shadow-sm">
              <button
                type="button"
                onClick={() => setActiveTab('roteiros')}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all ${
                  activeTab === 'roteiros'
                    ? 'bg-[#452C26] text-[#FAF8F5]'
                    : 'text-[#452C26]/70 hover:text-[#452C26]'
                }`}
              >
                <Video className="h-3.5 w-3.5" aria-hidden="true" />
                Roteiros de Gravação ({scripts.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('mapamental')}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all ${
                  activeTab === 'mapamental'
                    ? 'bg-[#452C26] text-[#FAF8F5]'
                    : 'text-[#452C26]/70 hover:text-[#452C26]'
                }`}
              >
                <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
                Mapa Mental &amp; Temas ({nodes.length})
              </button>
            </div>
          </div>
        </header>

        {/* ABA: ROTEIROS */}
        {activeTab === 'roteiros' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-[#452C26]">Pauta e Roteiros Semanais</h2>
                <p className="text-xs text-[#452C26]/60">
                  Estrutura validada para vídeos de autoridade e conteúdos curtos com alta retenção.
                </p>
              </div>
              <Button
                type="button"
                onClick={() => setShowNewScript(!showNewScript)}
                className="bg-[#1E6F50] text-white hover:bg-[#175A42]"
              >
                <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
                {showNewScript ? 'Fechar Formulário' : 'Novo Roteiro'}
              </Button>
            </div>

            {/* Formulário Novo Roteiro */}
            {showNewScript && (
              <form
                onSubmit={handleAddScript}
                className="space-y-4 rounded-2xl border border-[#D4933B]/30 bg-white p-6 shadow-sm"
              >
                <h3 className="text-base font-bold text-[#452C26]">Criar Novo Roteiro de Vídeo</h3>
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="sm:col-span-2 space-y-1.5">
                    <Label htmlFor="script-title">Título do Vídeo / Assunto Central *</Label>
                    <Input
                      id="script-title"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      placeholder="Ex: Como evitar o cancelamento do Visto D7"
                      required
                      className="border-[#D4933B]/30"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="script-date">Data Prevista de Gravação</Label>
                    <Input
                      id="script-date"
                      type="date"
                      value={newDate}
                      onChange={(e) => setNewDate(e.target.value)}
                      className="border-[#D4933B]/30"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="script-audience">Público-Alvo</Label>
                    <select
                      id="script-audience"
                      value={newAudience}
                      onChange={(e) => setNewAudience(e.target.value)}
                      className="h-10 w-full rounded-md border border-[#D4933B]/30 bg-white px-3 py-2 text-sm text-[#452C26] focus:outline-none focus:ring-2 focus:ring-[#D4933B]"
                    >
                      <option value="Imigrantes">Imigrantes</option>
                      <option value="Advogados">Advogados</option>
                      <option value="Família & Mães">Família &amp; Mães</option>
                      <option value="Público Geral">Público Geral</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="script-format">Formato</Label>
                    <select
                      id="script-format"
                      value={newFormat}
                      onChange={(e) => setNewFormat(e.target.value as any)}
                      className="h-10 w-full rounded-md border border-[#D4933B]/30 bg-white px-3 py-2 text-sm text-[#452C26] focus:outline-none focus:ring-2 focus:ring-[#D4933B]"
                    >
                      <option value="Vídeo Longo YouTube">Vídeo Longo YouTube (10-15 min)</option>
                      <option value="Reels/Shorts">Reels/Shorts (Até 90s)</option>
                      <option value="Aula Exclusiva">Aula Exclusiva da Plataforma</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="script-hook">1. Gancho / Abertura (Primeiros 5 segundos)</Label>
                  <Textarea
                    id="script-hook"
                    rows={2}
                    value={newHook}
                    onChange={(e) => setNewHook(e.target.value)}
                    placeholder="Frase de impacto que prende a atenção imediata e define a dor ou benefício..."
                    className="border-[#D4933B]/30"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="script-dev">2. Desenvolvimento / Pontos Principais</Label>
                  <Textarea
                    id="script-dev"
                    rows={4}
                    value={newDevelopment}
                    onChange={(e) => setNewDevelopment(e.target.value)}
                    placeholder="Tópico 1: ...&#10;Tópico 2: ...&#10;Tópico 3: ..."
                    className="border-[#D4933B]/30"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="script-cta">3. Chamada para Ação (CTA Final)</Label>
                  <Input
                    id="script-cta"
                    value={newCta}
                    onChange={(e) => setNewCta(e.target.value)}
                    placeholder="Ex: Conheça os cursos da JV - Academy no link da bio..."
                    className="border-[#D4933B]/30"
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <Button type="submit" className="bg-[#1E6F50] text-white hover:bg-[#175A42]">
                    Gravar Roteiro na Pauta
                  </Button>
                  <Button type="button" variant="outline" onClick={() => setShowNewScript(false)}>
                    Cancelar
                  </Button>
                </div>
              </form>
            )}

            {/* Lista de Roteiros */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {scripts.map((script) => (
                <article
                  key={script.id}
                  className="flex flex-col justify-between rounded-xl border border-[#D4933B]/25 bg-white p-5 shadow-sm"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D4933B]/15 pb-3">
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-[#D4933B]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#8A6A1F]">
                          {script.audience}
                        </span>
                        <span className="rounded-full bg-[#452C26]/10 px-2.5 py-0.5 text-[11px] font-medium text-[#452C26]">
                          {script.format}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-[#452C26]/60">
                        <Calendar className="h-3 w-3" aria-hidden="true" />
                        <span>{script.scheduledDate || 'Sem data'}</span>
                      </div>
                    </div>

                    <h3 className="mt-3 text-base font-bold text-[#452C26]">{script.title}</h3>

                    <div className="mt-3 space-y-2 text-xs">
                      {script.hook && (
                        <div className="rounded-lg bg-[#FAF8F5] p-2.5 border-l-2 border-[#D4933B]">
                          <span className="font-bold text-[#452C26]">🎯 Gancho: </span>
                          <span className="text-[#452C26]/80">{script.hook}</span>
                        </div>
                      )}
                      {script.development && (
                        <div className="rounded-lg bg-[#FAF8F5] p-2.5 border-l-2 border-[#1E6F50]">
                          <span className="font-bold text-[#452C26]">📋 Desenvolvimento: </span>
                          <p className="mt-1 whitespace-pre-line text-[#452C26]/80">
                            {script.development}
                          </p>
                        </div>
                      )}
                      {script.cta && (
                        <div className="rounded-lg bg-[#FAF8F5] p-2.5 border-l-2 border-[#452C26]">
                          <span className="font-bold text-[#452C26]">📢 Chamada para Ação: </span>
                          <span className="text-[#452C26]/80">{script.cta}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#D4933B]/15 pt-3">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-semibold text-[#452C26]">Estado:</span>
                      <select
                        aria-label={`Estado do roteiro ${script.title}`}
                        value={script.status}
                        onChange={(e) => handleStatusChange(script.id, e.target.value as any)}
                        className="rounded-md border border-[#D4933B]/30 bg-white px-2 py-1 text-xs font-semibold text-[#452C26]"
                      >
                        <option value="ideia">💡 Ideia</option>
                        <option value="roteirizado">✍️ Roteirizado</option>
                        <option value="gravado">🎬 Gravado</option>
                        <option value="editado">✂️ Editado</option>
                        <option value="publicado">✅ Publicado</option>
                      </select>
                    </div>

                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteScript(script.id)}
                      className="text-red-700 hover:bg-red-50 hover:text-red-800 text-xs"
                      aria-label={`Eliminar roteiro ${script.title}`}
                    >
                      <Trash2 className="mr-1 h-3 w-3" aria-hidden="true" />
                      Remover
                    </Button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* ABA: MAPA MENTAL */}
        {activeTab === 'mapamental' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-[#452C26]">
                  Mapa Mental &amp; Eixos Temáticos
                </h2>
                <p className="text-xs text-[#452C26]/60">
                  Visão estruturada dos grandes temas jurídicos que alimentam os cursos e conteúdos
                  da JV - Academy.
                </p>
              </div>
              <Button
                type="button"
                onClick={() => setShowNewNode(!showNewNode)}
                className="bg-[#1E6F50] text-white hover:bg-[#175A42]"
              >
                <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
                {showNewNode ? 'Fechar Formulário' : 'Novo Eixo Temático'}
              </Button>
            </div>

            {/* Formulário Novo Eixo */}
            {showNewNode && (
              <form
                onSubmit={handleAddNode}
                className="space-y-4 rounded-2xl border border-[#D4933B]/30 bg-white p-6 shadow-sm"
              >
                <h3 className="text-base font-bold text-[#452C26]">Novo Eixo Temático / Tópico</h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="node-category">Categoria / Área do Direito *</Label>
                    <Input
                      id="node-category"
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                      placeholder="Ex: Direito da Imigração, Família, Prática Forense..."
                      required
                      className="border-[#D4933B]/30"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="node-topic">Tópico Central *</Label>
                    <Input
                      id="node-topic"
                      value={newTopic}
                      onChange={(e) => setNewTopic(e.target.value)}
                      placeholder="Ex: Atribuição de Nacionalidade Sefardita e Filiação"
                      required
                      className="border-[#D4933B]/30"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="node-notes">Subtópicos, Pilares e Ideias de Aulas</Label>
                  <Textarea
                    id="node-notes"
                    rows={3}
                    value={newNotes}
                    onChange={(e) => setNewNotes(e.target.value)}
                    placeholder="Descreva os conceitos-chave, artigos de lei ou casos práticos que se ramificam a partir deste tópico..."
                    className="border-[#D4933B]/30"
                  />
                </div>
                <div className="flex gap-2 pt-1">
                  <Button type="submit" className="bg-[#1E6F50] text-white hover:bg-[#175A42]">
                    Guardar no Mapa
                  </Button>
                  <Button type="button" variant="outline" onClick={() => setShowNewNode(false)}>
                    Cancelar
                  </Button>
                </div>
              </form>
            )}

            {/* Grelha de Eixos Temáticos */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {nodes.map((node) => (
                <div
                  key={node.id}
                  className="flex flex-col justify-between rounded-xl border border-[#D4933B]/30 bg-white p-5 shadow-sm transition-all hover:border-[#D4933B]/70"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#D4933B]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#8A6A1F]">
                        <BookOpen className="h-3 w-3" aria-hidden="true" />
                        {node.category}
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteNode(node.id)}
                        aria-label={`Remover eixo ${node.topic}`}
                        className="h-7 w-7 text-[#452C26]/40 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </Button>
                    </div>

                    <h3 className="mt-3 text-base font-bold text-[#452C26]">{node.topic}</h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#452C26]/80 whitespace-pre-line">
                      {node.notes}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-[#D4933B]/15 pt-3 text-[11px] text-[#452C26]/60">
                    <span className="inline-flex items-center gap-1">
                      <Sparkles className="h-3 w-3 text-[#D4933B]" aria-hidden="true" />
                      Ativo na esteira de produção
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
