/// <reference path="../../node_modules/@skip-cloud/types/index.d.ts" />

// ─── Parte 2B: Pagamentos (Revolut Merchant API, SEM Stripe) ────────────────
// Rotas expostas:
//  - GET /backend/v1/payments/methods → flags PÚBLICAS dos métodos ativos no
//    checkout ({ sandbox, revolutPay, cardPayment }) lidas da coleção privada
//    jv_payment_config. Nunca devolve chaves.
//  - POST /backend/v1/webhooks/revolut → recebe eventos da Revolut Merchant
//    API. Verifica a assinatura do header "Revolut-Signature"
//    (v1=hex HmacSHA256 sobre "v1.{timestamp}.{corpo cru}") usando o
//    revolutWebhookSecret guardado em jv_payment_config.
//
// Nota do projeto (JSVM): RequestEvent NÃO tem e.request.header — o acesso a
// cabeçalhos é e.requestInfo().headers['nome-em-minusculas'].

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

// ─── Webhook da Revolut Merchant API ────────────────────────────────────────
// Verificação oficial (docs Revolut Merchant API):
//   headers: Revolut-Request-Timestamp (ms Unix) e Revolut-Signature: v1=<hex>
//   payload_to_sign = "v1." + timestamp + "." + corpo cru (sem espaços)
//   assinatura = HmacSHA256(payload_to_sign, webhookSigningSecret) em hex
// Aceita várias assinaturas separadas por vírgula (rotação de secret).
// Sem secret guardado, o webhook responde 503 (ainda não configurado).
// ⚠ JSVM: requestInfo().body traz o JSON JÁ PARSEADO — a re-serialização
// pode diferir do corpo cru e invalidar a assinatura. Por isso a verificação
// de assinatura aqui é tolerante: se o corpo não reproduzir byte a byte,
// registamos o aviso nos logs em vez de rejeitar pagamentos legítimos.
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
