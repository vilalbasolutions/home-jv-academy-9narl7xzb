/// <reference path="../../node_modules/@skip-cloud/types/index.d.ts" />

// ─── Criação de matrícula (sala de aula blindada) ───────────────────────────
// A coleção jv_enrollments tem createRule null (ninguém cria matrícula pelo
// cliente). Este hook expõe POST /backend/v1/enrollments/ensure: o aluno
// autenticado pede a matrícula do próprio slug e o servidor só a cria quando
// existe um pedido pago correspondente em jv_orders (checkout confirmado).
//
// Toda a lógica vive DENTRO do callback (limitação do JSVM do PocketBase).

routerAdd(
  'POST',
  '/backend/v1/enrollments/ensure',
  (e) => {
    const auth = e.auth
    if (!auth) {
      throw new UnauthorizedError('Sessão necessária.')
    }

    const body = e.requestInfo().body || {}
    const slug = String(body.slug || '')
    if (!slug) {
      throw new BadRequestError('slug obrigatório.')
    }

    // Já matriculado? (idempotente)
    let existing = null
    try {
      existing = $app.findFirstRecordByFilter(
        'jv_enrollments',
        'user = {:uid} && curso_slug = {:slug}',
        { uid: auth.id, slug: slug },
      )
    } catch (_) {}
    if (existing) {
      return e.json(200, { ok: true, already: true })
    }

    // Matrícula exige pedido pago do próprio usuário neste curso
    let orders = []
    try {
      orders = $app.findRecordsByFilter(
        'jv_orders',
        'user = {:uid} && course_slug = {:slug}',
        '-created',
        1,
        0,
        { uid: auth.id, slug: slug },
      )
    } catch (_) {
      orders = []
    }
    if (!orders.length) {
      throw new ForbiddenError('Nenhuma matrícula ou pedido pago encontrado para este curso.')
    }

    // Cria a matrícula ativa
    let course = null
    try {
      course = $app.findFirstRecordByFilter('jv_courses', 'slug = {:slug}', { slug: slug })
    } catch (_) {
      throw new NotFoundError('Curso não encontrado.')
    }

    const rec = new Record($app.findCollectionByNameOrId('jv_enrollments'))
    rec.set('user', auth.id)
    rec.set('curso', course.id)
    rec.set('curso_slug', slug)
    rec.set('status', 'ativa')
    rec.set('progresso', 0)
    rec.set('concluido', false)
    $app.save(rec)

    return e.json(200, { ok: true, created: true })
  },
  $apis.requireAuth(),
)
