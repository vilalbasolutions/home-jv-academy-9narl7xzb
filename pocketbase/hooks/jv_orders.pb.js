/// <reference path="../../node_modules/@skip-cloud/types/index.d.ts" />

// ─── Criação segura de pedidos (jv_orders) — TODO o cálculo no servidor ─────
// Com createRule = null na coleção, o checkout não pode gravar o pedido pelo
// SDK: esta rota server-side assume a criação e IGNORA qualquer valor
// monetário enviado pelo navegador:
//   (a) preço real do curso resolvido em jv_courses (promocional se houver);
//   (b) cupão de indicação −5,00 € só se o utilizador autenticado tem
//       referredBy válido em jv_accounts E jv_orders confirma que não existe
//       nenhum pedido pago anterior dele (1ª compra);
//   (c) saldo REAL consultado em jv_points_ledger (soma dos lançamentos),
//       resgate limitado a 25% do valor do curso e mínimo de 1,00 € cobrável
//       — os pontos são DEBITADOS (jv_points_ledger + jv_accounts) no momento
//       da criação do pedido, tudo numa transação;
//   (d) amount_eur final calculado no servidor e gravado com pontos usados,
//       desconto e referência de indicação.
//
// O frontend envia apenas courseSlug e a INTENÇÃO de usar pontos (usePoints).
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
    // INTENÇÃO de usar pontos — nenhum valor monetário do body é aceite.
    const wantsPoints = body.usePoints === true || body.usePoints === 'true'
    const round2 = (v) => Math.round(v * 100) / 100

    // ── Regras de pontos configuráveis em jv_settings (fallback = padrão) ──
    let pointsPer100PtsEur = 5
    let pointsPerEurSpent = 1
    let maxRedeemSharePercent = 25
    let referralWelcomeDiscountEur = 5
    let bonusReferralPoints = 100
    try {
      const settings = $app.findFirstRecordByFilter('jv_settings', "id != ''")
      if (settings.getFloat('pointsPer100PtsEur') > 0)
        pointsPer100PtsEur = settings.getFloat('pointsPer100PtsEur')
      if (settings.getFloat('pointsPerEurSpent') > 0)
        pointsPerEurSpent = settings.getFloat('pointsPerEurSpent')
      if (settings.getFloat('maxRedeemSharePercent') > 0)
        maxRedeemSharePercent = settings.getFloat('maxRedeemSharePercent')
      if (settings.getFloat('referralWelcomeDiscountEur') > 0)
        referralWelcomeDiscountEur = settings.getFloat('referralWelcomeDiscountEur')
      if (settings.getFloat('bonusReferralPoints') > 0)
        bonusReferralPoints = settings.getFloat('bonusReferralPoints')
    } catch (_) {}
    const pointValueEur = pointsPer100PtsEur / 100 // € que 1 ponto vale
    const maxRedeemShare = maxRedeemSharePercent / 100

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
    const priceEur = round2(precoPromo > 0 && precoPromo < precoBase ? precoPromo : precoBase)

    // ── (b) Cupão de indicação −5 €: referredBy válido + 1ª compra paga ────
    let referralEmail = ''
    let referrerAcc = null
    try {
      referrerAcc = $app.findFirstRecordByFilter('jv_accounts', 'user = {:uid}', { uid: auth.id })
      referralEmail = (referrerAcc.getString('referred_by') || '').trim().toLowerCase()
    } catch (_) {}

    let referralActive = false
    let referralCode = ''
    if (referralEmail !== '') {
      // O indicador tem de existir na base (conta de utilizador com esse e-mail).
      let referrerUser = null
      try {
        referrerUser = $app.findFirstRecordByFilter('users', 'email = {:email}', {
          email: referralEmail,
        })
      } catch (_) {}
      // 1ª compra = nenhum pedido anterior deste aluno em jv_orders.
      if (referrerUser && $app.countRecords('jv_orders', 'user = {:uid}', { uid: auth.id }) === 0) {
        referralActive = true
        // Código de indicação do indicador (auditoria no pedido).
        try {
          const refAcc = $app.findFirstRecordByFilter('jv_accounts', 'user = {:uid}', {
            uid: referrerUser.id,
          })
          referralCode = refAcc.getString('referral_code') || referralEmail
        } catch (_) {
          referralCode = referralEmail
        }
      }
    }
    // Cupão nunca zera o valor cobrado (mínimo de 1,00 € para o gateway).
    const couponEur = referralActive
      ? Math.min(referralWelcomeDiscountEur, Math.max(0, round2(priceEur - 1)))
      : 0
    const afterCouponEur = Math.max(0, round2(priceEur - couponEur))

    // ── (c) Saldo REAL em jv_points_ledger (soma dos lançamentos) ──────────
    let realPoints = 0
    const ledgerRows = $app.findRecordsByFilter(
      'jv_points_ledger',
      'user = {:uid}',
      '-created',
      500,
      0,
      { uid: auth.id },
    )
    for (let i = 0; i < ledgerRows.length; i++) {
      realPoints += ledgerRows[i].getFloat('points')
    }
    realPoints = Math.max(0, Math.floor(realPoints)) // pontos inteiros

    // Teto do resgate: % configurável do valor pós-cupão, saldo real e total.
    let pointsDiscountEur = 0
    if (wantsPoints && realPoints > 0 && afterCouponEur > 0) {
      pointsDiscountEur =
        Math.floor(
          Math.min(
            round2(afterCouponEur * maxRedeemShare),
            realPoints * pointValueEur,
            afterCouponEur,
          ) * 100,
        ) / 100
    }
    const pointsUsed = pointValueEur > 0 ? Math.round(pointsDiscountEur / pointValueEur) : 0
    const finalEur = round2(Math.max(0, afterCouponEur - pointsDiscountEur))
    // 1 € pago = N Pontos JV ganhos na compra (N configurável).
    const pointsEarned = Math.max(0, Math.round(finalEur * pointsPerEurSpent))

    // Dados fiscais (texto livre validado no cliente; NIF só dígitos).
    const nif = String(body.customerNif || '')
      .replace(/\D/g, '')
      .slice(0, 20)

    let orderId = ''

    // ── Modo Revolut Merchant API (activeMode = 'revolut') ──────────────────
    // O pedido nasce 'pending_payment' (SEM débito/crédito de pontos aqui):
    // a transação de pontos e a matrícula só acontecem quando o webhook
    // ORDER_COMPLETED confirma o pagamento. O servidor cria a encomenda na
    // Revolut e devolve a checkout_url hospedada — a secret key nunca sai
    // do servidor.
    let revolutMode = false
    let revolutSecret = ''
    let revolutEnv = 'test'
    try {
      const payCfg = $app.findFirstRecordByFilter('jv_payment_config', "id != ''")
      if (payCfg.getString('activeMode') === 'revolut') {
        revolutMode = true
        revolutEnv = payCfg.getString('environmentMode') === 'live' ? 'live' : 'test'
        revolutSecret = payCfg.getString('revolutSecretKey') || ''
      }
    } catch (_) {}

    if (revolutMode) {
      if (!revolutSecret) {
        throw new ApiError(
          503,
          'Pagamento por Revolut indisponível — configuração incompleta. Contacte o suporte.',
        )
      }

      // Pedido 'pending_payment': nenhum movimento de pontos agora.
      const rec = new Record($app.findCollectionByNameOrId('jv_orders'))
      rec.set('user', auth.id)
      rec.set('course_slug', slug)
      rec.set('course_title', course.getString('titulo'))
      rec.set('amount_eur', finalEur)
      rec.set('points_used', pointsUsed)
      rec.set('points_earned', pointsEarned)
      rec.set('status', 'pending_payment')
      rec.set(
        'customer_name',
        String(body.customerName || auth.getString('name') || '').slice(0, 200),
      )
      rec.set('customer_nif', nif)
      rec.set('customer_address', String(body.customerAddress || '').slice(0, 300))
      rec.set('payment_method', String(body.paymentMethod || 'Revolut').slice(0, 60))
      rec.set('discount_eur', round2(couponEur + pointsDiscountEur))
      rec.set('referral_code', referralActive ? referralCode : '')
      $app.save(rec)
      orderId = rec.id

      // URL de retorno do navegador: frontend + /checkout/confirmacao?order=ID.
      // O referer é enviado pelo próprio navegador (header Referer) e nunca
      // contém segredo — é apenas a página pública onde o aluno estava.
      let origin = String((e.requestInfo().headers || {})['referer'] || '')
        .replace(/([^:]+:\/\/[^/]+).*/, '$1')
        .trim()
      if (origin.indexOf('http') !== 0) {
        origin = 'https://jvacademy.pt'
      }
      const redirectUrl = origin + '/checkout/confirmacao?order=' + orderId

      // POST /api/orders na Revolut (sandbox ou produção conforme envMode).
      const apiBase =
        revolutEnv === 'live'
          ? 'https://merchant.revolut.com'
          : 'https://sandbox-merchant.revolut.com'
      let revRes = null
      try {
        revRes = $http.send({
          url: apiBase + '/api/orders',
          method: 'POST',
          headers: {
            Authorization: 'Bearer ' + revolutSecret,
            'Content-Type': 'application/json',
            'Revolut-Api-Version': '2026-10-06',
          },
          body: JSON.stringify({
            amount: Math.round(finalEur * 100),
            currency: 'EUR',
            description: course.getString('titulo'),
            customer: {
              email: (auth.getString('email') || '').trim(),
              full_name: String(body.customerName || auth.getString('name') || '').slice(0, 200),
            },
            merchant_order_data: {
              reference: orderId,
            },
            redirect_url: redirectUrl,
          }),
          timeout: 15,
        })
      } catch (err) {
        console.log('Falha Revolut (POST /api/orders): ' + err)
        throw new ApiError(
          502,
          'Não foi possível iniciar o pagamento com a Revolut. Tente novamente.',
        )
      }
      if (revRes.statusCode < 200 || revRes.statusCode >= 300) {
        console.log(
          'Revolut /api/orders devolveu ' + revRes.statusCode + ': ' + String(revRes.body || ''),
        )
        throw new ApiError(
          502,
          'A Revolut recusou a criação do pagamento. Tente novamente ou contacte o suporte.',
        )
      }

      // Guarda o id, o token e a checkout_url devolvidos pela Revolut.
      const rev = revRes.json || {}
      const revolutOrderId = String(rev.id || '')
      const publicOrder = rev.public_id ? rev.public_id : revolutOrderId
      const checkoutUrl =
        String(rev.checkout_url || '') ||
        (publicOrder ? 'https://checkout.revolut.com/payment-link/' + publicOrder : '')
      if (!revolutOrderId || !checkoutUrl) {
        console.log('Revolut /api/orders sem id/checkout_url na resposta: ' + JSON.stringify(rev))
        throw new ApiError(
          502,
          'Resposta inesperada da Revolut. Tente novamente ou contacte o suporte.',
        )
      }
      rec.set('revolut_order_id', revolutOrderId.slice(0, 100))
      rec.set('checkout_token', String(publicOrder || '').slice(0, 300))
      rec.set('checkout_url', checkoutUrl)
      $app.save(rec)

      return e.json(200, {
        id: orderId,
        course_slug: slug,
        course_title: course.getString('titulo'),
        amount_eur: finalEur,
        points_used: pointsUsed,
        points_earned: pointsEarned,
        status: 'pending_payment',
        customer_nif: nif,
        discount_eur: round2(couponEur + pointsDiscountEur),
        referral_applied: referralActive,
        referral_code: referralActive ? referralCode : '',
        balance: realPoints,
        checkout_url: checkoutUrl,
      })
    }

    // Email do comprador (necessário apenas no ramo de crédito de indicação).
    const buyerEmail = (auth.getString('email') || '').trim().toLowerCase()

    // ── Gravação atómica: pedido + débito de pontos na MESMA transação ─────
    let remainingBalance = realPoints
    $app.runInTransaction((txApp) => {
      const rec = new Record(txApp.findCollectionByNameOrId('jv_orders'))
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
      rec.set('discount_eur', round2(couponEur + pointsDiscountEur))
      rec.set('referral_code', referralActive ? referralCode : '')
      txApp.save(rec)
      orderId = rec.id

      // Débito dos pontos NO MOMENTO da criação do pedido (lançamento real).
      if (pointsUsed > 0) {
        const ledgerCol = txApp.findCollectionByNameOrId('jv_points_ledger')
        const entry = new Record(ledgerCol)
        entry.set('user', auth.id)
        entry.set('points', -pointsUsed)
        entry.set('reason', 'redeem')
        entry.set(
          'description',
          'Resgate no checkout: ' + slug + ' (−' + pointsDiscountEur.toFixed(2) + ' €)',
        )
        txApp.save(entry)

        // Saldo em jv_accounts espelha o ledger (fonte de verdade do saldo).
        let acc = null
        try {
          acc = txApp.findFirstRecordByFilter('jv_accounts', 'user = {:uid}', { uid: auth.id })
        } catch (_) {
          const accCol = txApp.findCollectionByNameOrId('jv_accounts')
          acc = new Record(accCol)
          acc.set('user', auth.id)
          acc.set('balance', 0)
          acc.set('total_earned', 0)
          acc.set('total_redeemed', 0)
          acc.set('referral_credited', false)
        }
        acc.set('balance', acc.getInt('balance') - pointsUsed)
        acc.set('total_redeemed', acc.getInt('total_redeemed') + pointsUsed)
        txApp.save(acc)
        remainingBalance = Math.max(0, acc.getInt('balance'))
      }

      // Crédito da compra (1 € pago = 1 pt) e bónus de indicação ao indicador,
      // ambos calculados e registados no SERVIDOR dentro da mesma transação.
      if (pointsEarned > 0) {
        const ledgerCol = txApp.findCollectionByNameOrId('jv_points_ledger')
        const earn = new Record(ledgerCol)
        earn.set('user', auth.id)
        earn.set('points', pointsEarned)
        earn.set('reason', 'purchase')
        earn.set(
          'description',
          'Compra do curso ' +
            slug +
            ' (' +
            finalEur.toFixed(2) +
            ' € → +' +
            pointsEarned +
            ' pts)',
        )
        txApp.save(earn)

        let buyerAcc = null
        try {
          buyerAcc = txApp.findFirstRecordByFilter('jv_accounts', 'user = {:uid}', { uid: auth.id })
        } catch (_) {
          const accCol = txApp.findCollectionByNameOrId('jv_accounts')
          buyerAcc = new Record(accCol)
          buyerAcc.set('user', auth.id)
          buyerAcc.set('balance', 0)
          buyerAcc.set('total_earned', 0)
          buyerAcc.set('total_redeemed', 0)
          buyerAcc.set('referral_credited', false)
        }
        buyerAcc.set('balance', buyerAcc.getInt('balance') + pointsEarned)
        buyerAcc.set('total_earned', buyerAcc.getInt('total_earned') + pointsEarned)
        txApp.save(buyerAcc)
        remainingBalance = Math.max(0, buyerAcc.getInt('balance'))
      }

      // +100 pts ao indicador na 1ª compra do indicado (antifraude de e-mail).
      if (referralActive && referrerAcc && !referrerAcc.getBool('referral_credited')) {
        referrerAcc.set('referral_credited', true)
        referrerAcc.set('referral_credited_at', new Date().toISOString())
        txApp.save(referrerAcc)
        if (buyerEmail !== referralEmail) {
          try {
            const referrerUser = $app.findFirstRecordByFilter('users', 'email = {:email}', {
              email: referralEmail,
            })
            const ledgerCol = txApp.findCollectionByNameOrId('jv_points_ledger')
            const bonus = new Record(ledgerCol)
            bonus.set('user', referrerUser.id)
            bonus.set('points', bonusReferralPoints)
            bonus.set('reason', 'referral')
            bonus.set('description', 'Indicação confirmada: 1ª compra do(a) indicado(a)')
            txApp.save(bonus)

            let refAccBal = null
            try {
              refAccBal = txApp.findFirstRecordByFilter('jv_accounts', 'user = {:uid}', {
                uid: referrerUser.id,
              })
            } catch (_) {
              const accCol = txApp.findCollectionByNameOrId('jv_accounts')
              refAccBal = new Record(accCol)
              refAccBal.set('user', referrerUser.id)
              refAccBal.set('balance', 0)
              refAccBal.set('total_earned', 0)
              refAccBal.set('total_redeemed', 0)
              refAccBal.set('referral_credited', false)
            }
            refAccBal.set('balance', refAccBal.getInt('balance') + bonusReferralPoints)
            refAccBal.set('total_earned', refAccBal.getInt('total_earned') + bonusReferralPoints)
            txApp.save(refAccBal)
          } catch (err) {
            console.log('Indicador não creditado: ' + referralEmail + ' — ' + err)
          }
        } else {
          console.log('Indicação bloqueada por auto-indicação (e-mail igual).')
        }
      }
    })

    return e.json(200, {
      id: orderId,
      course_slug: slug,
      course_title: course.getString('titulo'),
      amount_eur: finalEur,
      points_used: pointsUsed,
      points_earned: pointsEarned,
      status: 'pendente_faturacao',
      customer_nif: nif,
      discount_eur: round2(couponEur + pointsDiscountEur),
      referral_applied: referralActive,
      referral_code: referralActive ? referralCode : '',
      balance: remainingBalance,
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
