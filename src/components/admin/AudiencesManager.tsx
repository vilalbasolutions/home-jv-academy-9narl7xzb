import { useCallback, useEffect, useState } from 'react'
import { ArrowDown, ArrowUp, Eye, EyeOff, Loader2, Pencil, Plus, Trash2, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import {
  createAudience,
  deleteAudience,
  listAudiences,
  reorderAudiences,
  slugify,
  updateAudience,
  type Audience,
} from '@/services/audiencesService'
import { useToast } from '@/hooks/use-toast'

/**
 * Gestor de Públicos-Alvo (coleção `audiences`) — opção "Públicos & Categorias"
 * dentro de Sistema & Configurações no /admin. Criar, editar nome, reordenar,
 * ativar/ocultar e excluir. Os públicos ocultos saem dos filtros do site.
 */
export function AudiencesManager() {
  const [items, setItems] = useState<Audience[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [newNome, setNewNome] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editNome, setEditNome] = useState('')
  const { toast } = useToast()

  const refresh = useCallback(async () => {
    try {
      const list = await listAudiences(false)
      setItems(list)
    } catch {
      toast({
        title: 'Erro ao carregar públicos',
        description: 'Não foi possível ler a lista do banco. Tente novamente.',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }, [toast])

  useEffect(() => {
    refresh()
  }, [refresh])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    const nome = newNome.trim()
    if (!nome) return
    setSaving(true)
    try {
      await createAudience({ nome, slug: slugify(nome), ativo: true, ordem: 99 })
      setNewNome('')
      toast({ title: 'Público criado', description: `“${nome}” já aparece nos filtros.` })
      await refresh()
    } catch (err) {
      const message = (err as { response?: { message?: string } })?.response?.message
      toast({
        title: 'Não foi possível criar',
        description: message ?? 'Verifique o nome e tente novamente.',
        variant: 'destructive',
      })
    } finally {
      setSaving(false)
    }
  }

  const startEdit = (item: Audience) => {
    setEditingId(item.id)
    setEditNome(item.nome)
  }

  const cancelEdit = () => {
    setEditingId(null)
    setEditNome('')
  }

  const saveEdit = async () => {
    if (!editingId) return
    const nome = editNome.trim()
    if (!nome) return
    setSaving(true)
    try {
      await updateAudience(editingId, { nome, slug: slugify(nome) })
      toast({ title: 'Público atualizado' })
      cancelEdit()
      await refresh()
    } catch (err) {
      const message = (err as { response?: { message?: string } })?.response?.message
      toast({
        title: 'Não foi possível salvar',
        description: message ?? 'Tente novamente.',
        variant: 'destructive',
      })
    } finally {
      setSaving(false)
    }
  }

  const toggleAtivo = async (item: Audience) => {
    setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, ativo: !i.ativo } : i)))
    try {
      await updateAudience(item.id, { ativo: !item.ativo })
      toast({
        title: item.ativo ? 'Público oculto' : 'Público ativo',
        description: item.ativo
          ? `“${item.nome}” saiu dos filtros do site.`
          : `“${item.nome}” voltou aos filtros do site.`,
      })
    } catch {
      setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, ativo: item.ativo } : i)))
      toast({ title: 'Não foi possível alterar', variant: 'destructive' })
    }
  }

  const move = async (index: number, direction: -1 | 1) => {
    const target = index + direction
    if (target < 0 || target >= items.length) return
    const next = [...items]
    const [moved] = next.splice(index, 1)
    next.splice(target, 0, moved)
    setItems(next)
    try {
      await reorderAudiences(next.map((item, i) => ({ id: item.id, ordem: i + 1 })))
      setItems(next)
    } catch {
      toast({ title: 'Não foi possível reordenar', variant: 'destructive' })
      await refresh()
    }
  }

  const handleDelete = async (item: Audience) => {
    if (!window.confirm(`Excluir o público “${item.nome}”? Esta ação não pode ser desfeita.`))
      return
    setSaving(true)
    try {
      await deleteAudience(item.id)
      toast({ title: 'Público excluído', description: `“${item.nome}” foi removido.` })
      await refresh()
    } catch (err) {
      const message = (err as { response?: { message?: string } })?.response?.message
      toast({
        title: 'Não foi possível excluir',
        description: message ?? 'Ele pode estar em uso por cursos ou conteúdos.',
        variant: 'destructive',
      })
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12 text-[#D4933B]" role="status">
        <Loader2 aria-hidden="true" className="h-7 w-7 animate-spin" />
        <span className="sr-only">A carregar públicos…</span>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h3 className="font-serif text-xl font-bold text-[#452C26]">Públicos &amp; Categorias</h3>
        <p className="text-sm text-[#452C26]/70">
          Públicos-alvo usados nos filtros da Home, do Catálogo e dos Conteúdos Gratuitos.
        </p>
      </header>

      {/* Criar novo público */}
      <form
        onSubmit={handleCreate}
        className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3 bg-white rounded-xl border border-[#D4933B]/25 p-4"
      >
        <div className="flex-1 space-y-1.5">
          <Label htmlFor="novo-publico-nome" className="text-sm text-[#452C26]">
            Novo público
          </Label>
          <Input
            id="novo-publico-nome"
            value={newNome}
            onChange={(e) => setNewNome(e.target.value)}
            placeholder="Ex.: Estudantes de Direito"
            maxLength={80}
            autoComplete="off"
          />
        </div>
        <Button
          type="submit"
          disabled={saving || !newNome.trim()}
          className="bg-[#1E6F50] hover:bg-[#175A42] text-white h-10 sm:h-[42px] rounded-lg"
        >
          {saving ? (
            <Loader2 aria-hidden="true" className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Plus className="mr-1.5 h-4 w-4" />
          )}
          Criar
        </Button>
      </form>

      {/* Lista */}
      {items.length === 0 ? (
        <p className="rounded-xl border border-dashed border-[#D4933B]/40 bg-[#FAF8F5] p-8 text-center text-sm text-[#452C26]/70">
          Nenhum público cadastrado ainda. Crie o primeiro acima.
        </p>
      ) : (
        <ul className="space-y-2.5" aria-label="Lista de públicos">
          {items.map((item, index) => (
            <li
              key={item.id}
              className="flex flex-wrap items-center gap-3 bg-white rounded-xl border border-[#452C26]/10 px-4 py-3 shadow-sm"
            >
              {editingId === item.id ? (
                <>
                  <div className="flex-1 min-w-[200px]">
                    <Label htmlFor={`editar-publico-${item.id}`} className="sr-only">
                      Nome do público
                    </Label>
                    <Input
                      id={`editar-publico-${item.id}`}
                      value={editNome}
                      onChange={(e) => setEditNome(e.target.value)}
                      maxLength={80}
                      autoComplete="off"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') saveEdit()
                        if (e.key === 'Escape') cancelEdit()
                      }}
                    />
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    onClick={saveEdit}
                    disabled={saving || !editNome.trim()}
                    className="bg-[#1E6F50] hover:bg-[#175A42] text-white rounded-lg"
                  >
                    Salvar
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={cancelEdit}
                    aria-label="Cancelar edição"
                    className="text-[#452C26]/70"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </>
              ) : (
                <>
                  <div className="flex-1 min-w-[160px]">
                    <span className="font-semibold text-[#452C26]">{item.nome}</span>
                    <span className="ml-2 text-[11px] text-[#452C26]/50 font-mono">
                      /{item.slug}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      onClick={() => move(index, -1)}
                      disabled={index === 0}
                      aria-label={`Mover ${item.nome} para cima`}
                      className="h-8 w-8 text-[#452C26]/70 hover:text-[#452C26]"
                    >
                      <ArrowUp className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      onClick={() => move(index, 1)}
                      disabled={index === items.length - 1}
                      aria-label={`Mover ${item.nome} para baixo`}
                      className="h-8 w-8 text-[#452C26]/70 hover:text-[#452C26]"
                    >
                      <ArrowDown className="h-4 w-4" />
                    </Button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <Switch
                      id={`ativo-${item.id}`}
                      checked={item.ativo}
                      onCheckedChange={() => toggleAtivo(item)}
                      aria-label={item.ativo ? `Ocultar ${item.nome}` : `Ativar ${item.nome}`}
                    />
                    <Label
                      htmlFor={`ativo-${item.id}`}
                      className="flex items-center gap-1 text-xs text-[#452C26]/70 cursor-pointer"
                    >
                      {item.ativo ? (
                        <>
                          <Eye className="h-3.5 w-3.5" /> Ativo
                        </>
                      ) : (
                        <>
                          <EyeOff className="h-3.5 w-3.5" /> Oculto
                        </>
                      )}
                    </Label>
                  </div>

                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    onClick={() => startEdit(item)}
                    aria-label={`Editar ${item.nome}`}
                    className="h-8 w-8 text-[#D4933B] hover:text-[#BE7F2F]"
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    onClick={() => handleDelete(item)}
                    aria-label={`Excluir ${item.nome}`}
                    className="h-8 w-8 text-[#B03A2E] hover:text-[#8C2D23]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </>
              )}
            </li>
          ))}
        </ul>
      )}

      <p className="text-xs text-[#452C26]/60">
        Ocultar não exclui: públicos ocultos continuam associados aos cursos, mas saem de todos os
        filtros do site.
      </p>
    </div>
  )
}
