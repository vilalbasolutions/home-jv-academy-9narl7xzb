import pb from '@/lib/pocketbase/client'

/** Fallback estático usado quando o banco não responde (nunca deixar filtros vazios). */
export const FALLBACK_AUDIENCES: Audience[] = [
  { id: 'advogados', nome: 'Sou Advogado(a)', slug: 'advogados', ativo: true, ordem: 1 },
  { id: 'imigrantes', nome: 'Sou Imigrante', slug: 'imigrantes', ativo: true, ordem: 2 },
  { id: 'familia-maes', nome: 'Família & Mães', slug: 'familia-maes', ativo: true, ordem: 3 },
]

/** Público-alvo da coleção `audiences` (editável no /admin). */
export interface Audience {
  id: string
  nome: string
  slug: string
  ativo: boolean
  ordem: number
  created?: string
  updated?: string
}

export type AudienceInput = Pick<Audience, 'nome' | 'slug'> &
  Partial<Pick<Audience, 'ativo' | 'ordem'>>

/** Normaliza um nome em slug (ex.: "Família & Mães" → "familia-maes"). */
export function slugify(value: string): string {
  return String(value)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

/** Lista todos os públicos (no /admin) ou apenas os ativos (no site público). */
export async function listAudiences(activeOnly = false): Promise<Audience[]> {
  const res = await pb.collection('audiences').getFullList({
    sort: 'ordem,created',
    filter: activeOnly ? 'ativo = true' : '',
  })
  return res as unknown as Audience[]
}

export async function createAudience(input: AudienceInput): Promise<Audience> {
  return (await pb.collection('audiences').create({
    nome: input.nome,
    slug: input.slug,
    ativo: input.ativo ?? true,
    ordem: input.ordem ?? 99,
  })) as unknown as Audience
}

export async function updateAudience(id: string, data: Partial<AudienceInput>): Promise<Audience> {
  return (await pb.collection('audiences').update(id, data)) as unknown as Audience
}

export async function deleteAudience(id: string): Promise<void> {
  await pb.collection('audiences').delete(id)
}

/** Persiste a nova ordem (1, 2, 3…) a partir da posição de cada item na lista. */
export async function reorderAudiences(ordered: Pick<Audience, 'id' | 'ordem'>[]): Promise<void> {
  await Promise.all(
    ordered.map((item, index) => pb.collection('audiences').update(item.id, { ordem: index + 1 })),
  )
}
