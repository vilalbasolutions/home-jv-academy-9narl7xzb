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

  // Assinatura válida — regista o evento (auditoria mínima nos logs).
  let eventType = ''
  try {
    const parsed = JSON.parse(bodyStr)
    eventType = String(parsed.event || parsed.type || '')
  } catch (_) {}
  console.log('Webhook Revolut recebido: ' + eventType)

  return e.json(200, { received: true })
})
