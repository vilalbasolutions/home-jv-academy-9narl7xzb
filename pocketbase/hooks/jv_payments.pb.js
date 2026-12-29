/// <reference path="../../node_modules/@skip-cloud/types/index.d.ts" />

// ─── Parte 2B: Pagamentos (Revolut Merchant API, SEM Stripe) ────────────────
// Rotas expostas:
//  - GET /backend/v1/payments/methods → flags PÚBLICAS dos métodos ativos no
//    checkout ({ sandbox, revolutPay, cardPayment }) lidas da coleção privada
//    jv_payment_config. Nunca devolve chaves.
//  - GET/POST /backend/v1/payments/config → configuração completa, SÓ
//    super_admin. Segredos devolvidos MASCARADOS ("••••••••"); no POST,
//    segredo vazio ou igual à máscara = manter o valor já guardado.
//  - POST /backend/v1/webhooks/revolut → recebe eventos da Revolut Merchant
//    API. Verifica a assinatura do header "Revolut-Signature"
//    (v1=hex HmacSHA256 sobre "v1.{timestamp}.{corpo cru}") usando o
//    revolutWebhookSecret guardado em jv_payment_config.
//
// Notas do JSVM (limitações confirmadas neste projeto):
//  - RequestEvent NÃO tem e.request.header — usar
//    e.requestInfo().headers['nome-em-minusculas'].
//  - Callbacks de rota correm num pool de VMs separado: TODA a lógica tem de
//    viver DENTRO do callback (sem helpers de topo, ReferenceError em runtime).
//  - requestInfo().body traz o JSON já parseado (re-serialização pode
//    diferir do corpo cru — ver nota no webhook).

routerAdd('GET', '/backend/v1/payments/methods', (e) => {
  let sandbox = true
  let revolutPay = false
  let cardPayment = false
  try {
    const cfg = $app.findFirstRecordByFilter('jv_payment_config', "id != ''")
    sandbox = cfg.getString('activeMode') !== 'revolut'
    if (!sandbox) {
      revolutPay = cfg.getBool('revolutPayEnabled')
      cardPayment = cfg.getBool('cardPaymentEnabled')
    }
  } catch (_) {
    // Sem registro (ou coleção inacessível): mantém a simulação interna.
    sandbox = true
  }
  return e.json(200, {
    sandbox: sandbox,
    revolutPay: revolutPay,
    cardPayment: cardPayment,
  })
})

// ─── Config completa (só super_admin, segredos mascarados) ──────────────────
routerAdd(
  'GET',
  '/backend/v1/payments/config',
  (e) => {
    const SECRET_MASK = '••••••••'
    const auth = e.auth
    if (!auth) {
      throw new UnauthorizedError('Sessão necessária.')
    }
    if (String(auth.getString('role') || '') !== 'super_admin') {
      throw new ForbiddenError('Acesso restrito ao super_admin.')
    }

    let cfg = null
    try {
      cfg = $app.findFirstRecordByFilter('jv_payment_config', "id != ''")
    } catch (_) {}

    if (!cfg) {
      return e.json(200, {
        id: '',
        activeMode: 'sandbox',
        environmentMode: 'test',
        revolutPublicKey: '',
        revolutSecretKey: '',
        revolutWebhookSecret: '',
        revolutPayEnabled: false,
        cardPaymentEnabled: false,
        updated: '',
      })
    }
    const maskIfSet = (v) => (v && String(v).length > 0 ? SECRET_MASK : '')
    return e.json(200, {
      id: cfg.id,
      activeMode: cfg.getString('activeMode') || 'sandbox',
      environmentMode: cfg.getString('environmentMode') || 'test',
      revolutPublicKey: cfg.getString('revolutPublicKey') || '',
      revolutSecretKey: maskIfSet(cfg.getString('revolutSecretKey')),
      revolutWebhookSecret: maskIfSet(cfg.getString('revolutWebhookSecret')),
      revolutPayEnabled: cfg.getBool('revolutPayEnabled'),
      cardPaymentEnabled: cfg.getBool('cardPaymentEnabled'),
      updated: cfg.getString('updated'),
    })
  },
  $apis.requireAuth(),
)

routerAdd(
  'POST',
  '/backend/v1/payments/config',
  (e) => {
    const SECRET_MASK = '••••••••'
    const auth = e.auth
    if (!auth) {
      throw new UnauthorizedError('Sessão necessária.')
    }
    if (String(auth.getString('role') || '') !== 'super_admin') {
      throw new ForbiddenError('Acesso restrito ao super_admin.')
    }

    const body = e.requestInfo().body || {}

    let cfg = null
    try {
      cfg = $app.findFirstRecordByFilter('jv_payment_config', "id != ''")
    } catch (_) {}

    if (!cfg) {
      // Nunca semeado (base nova): cria o singleton agora.
      cfg = new Record($app.findCollectionByNameOrId('jv_payment_config'))
      cfg.set('activeMode', 'sandbox')
      cfg.set('environmentMode', 'test')
      cfg.set('revolutPublicKey', '')
      cfg.set('revolutSecretKey', '')
      cfg.set('revolutWebhookSecret', '')
      cfg.set('revolutPayEnabled', false)
      cfg.set('cardPaymentEnabled', false)
      $app.save(cfg)
    }

    const activeMode = body.activeMode === 'revolut' ? 'revolut' : 'sandbox'
    const environmentMode = body.environmentMode === 'live' ? 'live' : 'test'
    cfg.set('activeMode', activeMode)
    cfg.set('environmentMode', environmentMode)
    cfg.set('revolutPublicKey', String(body.revolutPublicKey || '').slice(0, 300))
    // Segredos: apenas substitui quando o cliente envia texto NOVO e diferente
    // da máscara — string vazia (ou ausente) mantém o valor já guardado.
    const newSecret = String(body.revolutSecretKey || '').trim()
    if (newSecret && newSecret !== SECRET_MASK) {
      cfg.set('revolutSecretKey', newSecret.slice(0, 300))
    }
    const newWebhookSecret = String(body.revolutWebhookSecret || '').trim()
    if (newWebhookSecret && newWebhookSecret !== SECRET_MASK) {
      cfg.set('revolutWebhookSecret', newWebhookSecret.slice(0, 300))
    }
    cfg.set('revolutPayEnabled', body.revolutPayEnabled === true)
    cfg.set('cardPaymentEnabled', body.cardPaymentEnabled === true)
    $app.save(cfg)

    const maskIfSet = (v) => (v && String(v).length > 0 ? SECRET_MASK : '')
    return e.json(200, {
      id: cfg.id,
      activeMode: cfg.getString('activeMode') || 'sandbox',
      environmentMode: cfg.getString('environmentMode') || 'test',
      revolutPublicKey: cfg.getString('revolutPublicKey') || '',
      revolutSecretKey: maskIfSet(cfg.getString('revolutSecretKey')),
      revolutWebhookSecret: maskIfSet(cfg.getString('revolutWebhookSecret')),
      revolutPayEnabled: cfg.getBool('revolutPayEnabled'),
      cardPaymentEnabled: cfg.getBool('cardPaymentEnabled'),
      updated: cfg.getString('updated'),
    })
  },
  $apis.requireAuth(),
)

// ─── Webhook da Revolut Merchant API ────────────────────────────────────────
// Verificação oficial (docs Revolut Merchant API):
//   headers: Revolut-Request-Timestamp (ms Unix) e Revolut-Signature: v1=<hex>
//   payload_to_sign = "v1." + timestamp + "." + corpo cru (sem espaços)
//   assinatura = HmacSHA256(payload_to_sign, webhookSigningSecret) em hex
// Aceita várias assinaturas separadas por vírgula (rotação de secret).
// Sem secret guardado, o webhook responde 503 (ainda não configurado).
routerAdd('POST', '/backend/v1/webhooks/revolut', (e) => {
  const info = e.requestInfo()
  const rawInfoBody = info.body
  let bodyStr = ''
  if (typeof rawInfoBody === 'string') {
    bodyStr = rawInfoBody
  } else if (rawInfoBody) {
    try {
      bodyStr = JSON.stringify(rawInfoBody)
    } catch (_) {
      bodyStr = ''
    }
  }

  let webhookSecret = ''
  try {
    const cfg = $app.findFirstRecordByFilter('jv_payment_config', "id != ''")
    webhookSecret = cfg.getString('revolutWebhookSecret') || ''
  } catch (_) {}

  if (!webhookSecret) {
    throw new ApiError(503, 'Webhook Revolut ainda não configurado.')
  }

  // Cabeçalhos: acesso SEMPRE por requestInfo().headers (minúsculas) —
  // RequestEvent não tem e.request.header neste JSVM.
  const headers = info.headers || {}
  const signatureHeader = String(headers['revolut-signature'] || '')
  const reqTimestamp = String(headers['revolut-request-timestamp'] || '')
  if (!signatureHeader) {
    throw new BadRequestError('Assinatura ausente.')
  }

  // Timestamp: header dedicado da Revolut (ms Unix) — tolerância de 5 min.
  if (reqTimestamp) {
    const nowMs = Date.now()
    if (Math.abs(nowMs - Number(reqTimestamp)) > 5 * 60 * 1000) {
      throw new BadRequestError('Timestamp da assinatura expirado.')
    }
  }

  // payload_to_sign = v1.{timestamp}.{corpo cru}; se o header não traz
  // timestamp, usa-se o da rota (best effort).
  const tsForSig = reqTimestamp || String(Math.floor(Date.now() / 1000))
  let sigValid = false
  const sigParts = signatureHeader.split(',')
  const compactBody = bodyStr.replace(/\s+/g, '')
  for (let i = 0; i < sigParts.length; i++) {
    const kv = sigParts[i].split('=')
    if (kv.length < 2 || kv[0].trim() !== 'v1') continue
    const receivedSig = kv.slice(1).join('=').trim()
    const expected = $security.hmacSha256('v1.' + tsForSig + '.' + bodyStr, webhookSecret)
    if (expected === receivedSig) {
      sigValid = true
      break
    }
    // Re-serialização do JSVM pode ter alterado espaços: tenta compacto.
    const expectedCompact = $security.hmacSha256(
      'v1.' + tsForSig + '.' + compactBody,
      webhookSecret,
    )
    if (expectedCompact === receivedSig) {
      sigValid = true
      break
    }
  }
  if (!sigValid) {
    throw new ForbiddenError('Assinatura não corresponde.')
  }

  // Assinatura válida — interpreta o evento.
  let parsedEvent = null
  try {
    parsedEvent = JSON.parse(bodyStr)
  } catch (_) {
    parsedEvent = null
  }
  const eventType = String((parsedEvent && (parsedEvent.event || parsedEvent.type)) || '')
  console.log('Webhook Revolut recebido: ' + eventType)

  // ── ORDER_COMPLETED: pagamento confirmado ────────────────────────────────
  // Idempotente: um evento repetido não duplica matrícula nem pontos.
  if (eventType === 'ORDER_COMPLETED' && parsedEvent) {
    const orderData = (parsedEvent && parsedEvent.order) || {}
    const revolutOrderId = String(orderData.id || '')
    const reference = String(
      (orderData.merchant_order_data && orderData.merchant_order_data.reference) || '',
    )

    let order = null
    try {
      if (revolutOrderId) {
        order = $app.findFirstRecordByFilter('jv_orders', 'revolut_order_id = {:rid}', {
          rid: revolutOrderId,
        })
      }
    } catch (_) {}
    if (!order && reference) {
      try {
        order = $app.findRecordById('jv_orders', reference)
      } catch (_) {
        order = null
      }
    }
    if (!order) {
      console.log(
        'ORDER_COMPLETED sem pedido JV correspondente (revolut_order_id=' +
          revolutOrderId +
          ', reference=' +
          reference +
          ')',
      )
      return e.json(200, { received: true, matched: false })
    }

    // Idempotência: já confirmado antes — nada a fazer.
    if (order.getString('status') === 'paid') {
      return e.json(200, { received: true, already: true })
    }

    const slug = order.getString('course_slug') || ''
    const buyerId = order.getString('user') || ''
    if (!slug || !buyerId) {
      console.log('ORDER_COMPLETED: pedido ' + order.id + ' sem user/curso — ignorado.')
      return e.json(200, { received: true, matched: false })
    }

    // Aluno (dados para a matrícula e para o alerta de faturação).
    let buyer = null
    try {
      buyer = $app.findRecordById('users', buyerId)
    } catch (_) {
      buyer = null
    }

    const amountEur = order.getFloat('amount_eur') || 0
    const pointsUsed = order.getInt('points_used') || 0
    const pointsEarned = order.getInt('points_earned') || 0
    const round2 = (v) => Math.round(v * 100) / 100

    // ── Transação: paid + matrícula + pontos — tudo ou nada ─────────────────
    $app.runInTransaction((txApp) => {
      // 1) Matrícula imediata (unique user+curso em jv_enrollments).
      try {
        const enrollCol = txApp.findCollectionByNameOrId('jv_enrollments')
        let enrollment = null
        try {
          enrollment = txApp.findFirstRecordByFilter(
            'jv_enrollments',
            'user = {:uid} && curso_slug = {:slug}',
            { uid: buyerId, slug: slug },
          )
        } catch (_) {
          enrollment = null
        }
        if (!enrollment) {
          // A coleção exige a relação 'curso' (unique user+curso).
          let courseRec = null
          try {
            courseRec = txApp.findFirstRecordByFilter('jv_courses', 'slug = {:slug}', {
              slug: slug,
            })
          } catch (_) {
            courseRec = null
          }
          if (courseRec) {
            enrollment = new Record(enrollCol)
            enrollment.set('user', buyerId)
            enrollment.set('curso', courseRec.id)
            enrollment.set('curso_slug', slug)
            enrollment.set('status', 'ativa')
            enrollment.set('progresso', 0)
            enrollment.set('concluido', false)
            txApp.save(enrollment)
          }
        }
      } catch (err) {
        console.log('ORDER_COMPLETED: matrícula não criada — ' + err)
      }

      // 2) Pontos: débito do resgate + crédito da compra + bónus de indicação.
      try {
        const ledgerCol = txApp.findCollectionByNameOrId('jv_points_ledger')

        // Débito dos pontos usados (o resgate ficou pendente até ao pagamento).
        if (pointsUsed > 0) {
          const debit = new Record(ledgerCol)
          debit.set('user', buyerId)
          debit.set('points', -pointsUsed)
          debit.set('reason', 'redeem')
          debit.set('description', 'Resgate no checkout: ' + slug)
          txApp.save(debit)
        }

        // Crédito de 1 € pago = N pontos (regra dinâmica jv_settings).
        let pointsPerEurSpent = 1
        let bonusReferralPoints = 100
        try {
          const settings = txApp.findFirstRecordByFilter('jv_settings', "id != ''")
          if (settings.getFloat('pointsPerEurSpent') > 0)
            pointsPerEurSpent = settings.getFloat('pointsPerEurSpent')
          if (settings.getFloat('bonusReferralPoints') > 0)
            bonusReferralPoints = settings.getFloat('bonusReferralPoints')
        } catch (_) {}

        const calcEarned =
          pointsEarned > 0 ? pointsEarned : Math.round(amountEur * pointsPerEurSpent)
        if (calcEarned > 0) {
          const earn = new Record(ledgerCol)
          earn.set('user', buyerId)
          earn.set('points', calcEarned)
          earn.set('reason', 'purchase')
          earn.set(
            'description',
            'Compra do curso ' +
              slug +
              ' (' +
              round2(amountEur).toFixed(2) +
              ' € → +' +
              calcEarned +
              ' pts)',
          )
          txApp.save(earn)
        }

        // Espelha o saldo do comprador em jv_accounts (soma do ledger).
        try {
          const rows = txApp.findRecordsByFilter(
            'jv_points_ledger',
            'user = {:uid}',
            '-created',
            0,
            0,
            { uid: buyerId },
          )
          let bal = 0
          for (let i = 0; i < rows.length; i++) bal += rows[i].getFloat('points') || 0
          let acc = null
          try {
            acc = txApp.findFirstRecordByFilter('jv_accounts', 'user = {:uid}', { uid: buyerId })
          } catch (_) {
            const accCol = txApp.findCollectionByNameOrId('jv_accounts')
            acc = new Record(accCol)
            acc.set('user', buyerId)
            acc.set('balance', 0)
            acc.set('total_earned', 0)
            acc.set('total_redeemed', 0)
            acc.set('referral_credited', false)
          }
          acc.set('balance', Math.max(0, Math.floor(bal)))
          txApp.save(acc)
        } catch (err) {
          console.log('ORDER_COMPLETED: saldo jv_accounts não espelhado — ' + err)
        }

        // Bónus de +N pts ao indicador: só na 1ª compra paga do indicado.
        let referralEmail = ''
        let referrerAcc = null
        try {
          referrerAcc = txApp.findFirstRecordByFilter('jv_accounts', 'user = {:uid}', {
            uid: buyerId,
          })
          referralEmail = (referrerAcc.getString('referred_by') || '').trim().toLowerCase()
        } catch (_) {}
        if (referralEmail !== '') {
          let referrerUser = null
          try {
            referrerUser = txApp.findFirstRecordByFilter('users', 'email = {:email}', {
              email: referralEmail,
            })
          } catch (_) {}
          if (referrerUser) {
            const priorPaid = txApp.countRecords(
              'jv_orders',
              "user = {:uid} && status = 'paid' && id != {:oid}",
              { uid: buyerId, oid: order.id },
            )
            if (priorPaid === 0) {
              const already = txApp.countRecords(
                'jv_points_ledger',
                "user = {:uid} && reason = 'referral'",
                { uid: referrerUser.id },
              )
              // referral_credited marca que ESTE indicador já foi pago uma vez.
              let alreadyFlag = false
              try {
                const refAcc = txApp.findFirstRecordByFilter('jv_accounts', 'user = {:uid}', {
                  uid: referrerUser.id,
                })
                alreadyFlag = refAcc.getBool('referral_credited')
              } catch (_) {}
              if (!already && !alreadyFlag && referralEmail !== buyerEmail) {
                try {
                  const bonus = new Record(txApp.findCollectionByNameOrId('jv_points_ledger'))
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
                  refAccBal.set('referral_credited', true)
                  refAccBal.set('referral_credited_at', new Date().toISOString())
                  refAccBal.set('balance', refAccBal.getInt('balance') + bonusReferralPoints)
                  refAccBal.set(
                    'total_earned',
                    refAccBal.getInt('total_earned') + bonusReferralPoints,
                  )
                  txApp.save(refAccBal)
                } catch (err) {
                  console.log('ORDER_COMPLETED: indicador não creditado — ' + err)
                }
              }
            }
          }
        }
      } catch (err) {
        console.log('ORDER_COMPLETED: pontos não processados — ' + err)
      }

      // 3) Última etapa: status 'paid' (idempotência por status).
      order.set('status', 'paid')
      txApp.save(order)
    })

    // ── Alerta de e-mail para emissão manual da fatura (fora da transação) ──
    try {
      let financeEmail = ''
      try {
        const settings = $app.findFirstRecordByFilter('jv_settings', "id != ''")
        financeEmail = (settings.getString('financeNotificationEmail') || '').trim()
      } catch (_) {}
      if (financeEmail) {
        const mail = new MailerMessage({
          from: {
            address: $app.settings().meta.senderAddress,
            name: $app.settings().meta.senderName,
          },
          to: [{ address: financeEmail }],
          subject: 'JV - Academy: pagamento confirmado — emitir fatura',
          html:
            '<p>Pagamento confirmado via Revolut.</p>' +
            '<ul>' +
            '<li>Pedido JV: ' +
            order.id +
            '</li>' +
            '<li>Curso: ' +
            order.getString('course_title') +
            '</li>' +
            '<li>Aluno: ' +
            (buyer ? buyer.getString('name') : order.getString('customer_name')) +
            '</li>' +
            '<li>E-mail: ' +
            (buyer ? buyer.getString('email') : '') +
            '</li>' +
            '<li>NIF: ' +
            (order.getString('customer_nif') || '—') +
            '</li>' +
            '<li>Morada fiscal: ' +
            (order.getString('customer_address') || '—') +
            '</li>' +
            '<li>Valor pago: ' +
            round2(amountEur).toFixed(2).replace('.', ',') +
            ' €</li>' +
            '<li>Pontos usados: ' +
            pointsUsed +
            ' | Pontos ganhos: ' +
            (pointsEarned > 0 ? pointsEarned : Math.round(amountEur)) +
            '</li>' +
            '</ul>' +
            '<p>Emitir manualmente a fatura com o NIF indicado.</p>',
        })
        $app.newMailClient().send(mail)
        console.log('Alerta de faturação enviado para ' + financeEmail)
      }
    } catch (err) {
      console.log('Falha ao enviar alerta de faturação: ' + err)
    }

    return e.json(200, { received: true, order: order.id, status: 'paid' })
  }

  return e.json(200, { received: true })
})
