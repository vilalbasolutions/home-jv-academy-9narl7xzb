import pb from '@/lib/pocketbase/client'

/**
 * Contagens reais para os chips da Central de Controle (/admin), lidas da
 * rota server-side /backend/v1/admin/stats (só super_admin): tudo vem de
 * countRecords no banco, no momento — nenhum valor fixo.
 * Em caso de falha devolve null (a Central mostra os chips sem dados).
 */
export interface JvAdminStats {
  pendingOrders: number
  courses: number
  lessons: number
  contents: number
  audiences: number
  admins: number
}

export async function getAdminStats(): Promise<JvAdminStats | null> {
  try {
    const res = await pb.send('/backend/v1/admin/stats', { method: 'GET' })
    const c = (res as { counts?: Record<string, unknown> }).counts
    if (!c || typeof c !== 'object') return null
    const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : 0)
    return {
      pendingOrders: num(c.pendingOrders),
      courses: num(c.courses),
      lessons: num(c.lessons),
      contents: num(c.contents),
      audiences: num(c.audiences),
      admins: num(c.admins),
    }
  } catch {
    return null
  }
}
