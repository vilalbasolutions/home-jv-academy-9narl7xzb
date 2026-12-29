/// <reference path="../../node_modules/@skip-cloud/types/index.d.ts" />

/// ─── Central de Controle — contagens reais para os chips dos cartões ──────
///
/// GET /backend/v1/admin/stats (apenas super_admin):
/// devolve as contagens reais do banco usados nos chips da Central de
/// Controle (/admin): pedidos pendentes de fatura, cursos, aulas, conteúdos
/// publicados, públicos ativos e administradores (role = super_admin).
/// Nunca devolve valores inventados: tudo vem de countRecords no momento.
/// Toda a lógica vive DENTRO do callback (limitação do JSVM).

routerAdd('GET', '/backend/v1/admin/stats', (e) => {
  const auth = e.requestInfo().auth
  const callerRole = auth ? String(auth.getString('role') || '') : ''
  if (callerRole !== 'super_admin') {
    throw new ForbiddenError('Acesso restrito ao super admin.')
  }

  const countOrZero = (collection, filter, params) => {
    try {
      if (filter && params) return $app.countRecords(collection, filter, params)
      if (filter) return $app.countRecords(collection, filter)
      return $app.countRecords(collection)
    } catch (err) {
      console.log('[jv_admin_stats] Falha ao contar ' + collection + ': ' + err)
      return 0
    }
  }

  const counts = {
    pendingOrders: countOrZero('jv_orders', 'status = {:st}', { st: 'pendente_faturacao' }),
    courses: countOrZero('jv_courses'),
    lessons: countOrZero('jv_lessons'),
    contents: countOrZero('free_contents', 'status = {:st}', { st: 'publicado' }),
    audiences: countOrZero('audiences', 'ativo = true'),
    admins: countOrZero('users', 'role = {:r}', { r: 'super_admin' }),
  }

  return e.json(200, { counts: counts })
})
