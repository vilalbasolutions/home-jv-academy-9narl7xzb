/// <reference path="../../node_modules/@skip-cloud/types/index.d.ts" />

// ─── Criação segura de pedidos (jv_orders) ─────────────────────────────────
// Com createRule = null na coleção, o checkout não pode mais gravar o pedido
// diretamente pelo SDK: esta rota server-side assume a criação. O preço é
// resolvido NO SERVIDOR a partir de jv_courses (slug + preço efetivo), o
// utilizador é sempre o da sessão e os campos fiscais vêm apenas como texto.
//
// Os pontos usados/creditados e o cupão de indicação continuam calculados no
// cliente (que já os valida) e gravados no pedido para auditoria — a rota
// limita-se a não aceitar valores inconsistentes com o preço do servidor.
//
// Toda a lógica vive DENTRO do callback (limitação do JSVM do PocketBase).

routerAdd(
  'POST',
  '/backend/v1/orders/create',
  (e) => {
    const auth = e.auth
    if (!auth) {
      throw new UnauthorizedError('Sessão necessária.')
    }

    const body = e.requestInfo().body || {}
    const slug = String(body.courseSlug || '').trim()
    if (!slug) {
      throw new BadRequestError('Curso em falta.')
    }

    // Curso publicado resolve título e preço efetivo (promo quando existir).
    let course = null
    try {
      course = $app.findFirstRecordByFilter('jv_courses', 'slug = {:slug} && publicado = true', {
        slug: slug,
      })
    } catch (_) {
      throw new NotFoundError('Curso não encontrado.')
    }

    const precoBase = course.getFloat('preco_eur') || 0
    const precoPromo = course.getFloat('preco_promocional_eur')
    const priceEur = precoPromo > 0 && precoPromo < precoBase ? precoPromo : precoBase

    // Valores enviados pelo checkout (pontos/cupão) — apenas para auditoria.
    const discountEur = Math.max(0, Number(body.discountEur) || 0)
    if (discountEur > priceEur) {
      throw new BadRequestError('Desconto maior que o preço do curso.')
    }
    const finalEur = Math.max(0, priceEur - discountEur)
    const pointsUsed = Math.max(0, Math.round(Number(body.pointsUsed) || 0))
    const pointsEarned = Math.max(0, Math.round(finalEur)) // 1 € pago = 1 Ponto JV

    // Dados fiscais (texto livre validado no cliente; NIF só dígitos).
    const nif = String(body.customerNif || '')
      .replace(/\D/g, '')
      .slice(0, 20)

    const rec = new Record($app.findCollectionByNameOrId('jv_orders'))
    rec.set('user', auth.id)
    rec.set('course_slug', slug)
    rec.set('course_title', course.getString('titulo'))
    rec.set('amount_eur', finalEur)
    rec.set('points_used', pointsUsed)
    rec.set('points_earned', pointsEarned)
    rec.set('status', 'pendente_faturacao')
    rec.set(
      'customer_name',
      String(body.customerName || auth.getString('name') || '').slice(0, 200),
    )
    rec.set('customer_nif', nif)
    rec.set('customer_address', String(body.customerAddress || '').slice(0, 300))
    rec.set(
      'payment_method',
      String(body.paymentMethod || 'Cartão de crédito (simulado)').slice(0, 60),
    )
    rec.set('discount_eur', discountEur)
    rec.set(
      'referral_code',
      String(body.referralCode || '')
        .trim()
        .toUpperCase()
        .slice(0, 20),
    )
    $app.save(rec)

    return e.json(200, {
      id: rec.id,
      course_slug: slug,
      course_title: rec.getString('course_title'),
      amount_eur: finalEur,
      points_used: pointsUsed,
      points_earned: pointsEarned,
      status: 'pendente_faturacao',
      customer_nif: nif,
      discount_eur: discountEur,
      referral_code: rec.getString('referral_code'),
    })
  },
  $apis.requireAuth(),
)

// ─── Emissão de fatura (só super_admin / financeiro) ───────────────────────
// Marca o pedido como "Fatura Emitida", grava o número e — opcionalmente — o
// PDF enviado pela secretaria. Substitui o update direto pelo SDK (a coleção
// tem updateRule null).
routerAdd(
  'POST',
  '/backend/v1/orders/invoice',
  (e) => {
    const auth = e.auth
    if (!auth) {
      throw new UnauthorizedError('Sessão necessária.')
    }
    const role = String(auth.getString('role') || '')
    if (role !== 'super_admin' && role !== 'financeiro') {
      throw new ForbiddenError('Acesso restrito à equipa financeira.')
    }

    let orderId = ''
    let invoiceNumber = ''
    let uploadedFile = null
    if (e.request.contentType().indexOf('multipart/form-data') >= 0) {
      orderId = String(e.request.formValue('orderId') || '')
      invoiceNumber = String(e.request.formValue('invoiceNumber') || '')
      const files = e.findUploadedFiles('invoicePdf')
      uploadedFile = files.length > 0 ? files[0] : null
    } else {
      const body = e.requestInfo().body || {}
      orderId = String(body.orderId || '')
      invoiceNumber = String(body.invoiceNumber || '')
    }
    if (!orderId) {
      throw new BadRequestError('Pedido em falta.')
    }

    let order = null
    try {
      order = $app.findRecordById('jv_orders', orderId)
    } catch (_) {
      throw new NotFoundError('Pedido não encontrado.')
    }

    order.set('status', 'fatura_emitida')
    order.set('invoice_number', invoiceNumber.slice(0, 60))
    order.set('invoiced_at', new Date().toISOString())
    if (uploadedFile) {
      order.set('invoice_pdf', uploadedFile)
    }
    $app.save(order)

    return e.json(200, { ok: true, status: 'fatura_emitida' })
  },
  $apis.requireAuth(),
)
