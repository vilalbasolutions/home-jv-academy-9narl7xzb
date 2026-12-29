/// <reference path="../../node_modules/@skip-cloud/types/index.d.ts" />

// ─── Alerta financeiro: pedido pago pendente de faturação ───────────────────
// Sempre que um pedido jv_orders é gravado com status "pendente_faturacao"
// (pedido pago aguardando faturação manual), envia um e-mail administrativo
// para o endereço em jv_settings.financeNotificationEmail.
//   - O e-mail é lido SEMPRE no servidor (nunca vem do cliente).
//   - Campo vazio → não envia (apenas registra em log).
//   - Falha de envio nunca bloqueia a criação do pedido (catch + log).
//
// Toda a lógica vive DENTRO do callback — sem funções globais compartilhadas
// (limitação do JSVM do PocketBase nesta versão do Skip Cloud).

onRecordAfterCreateSuccess((e) => {
  try {
    const order = e.record
    const status = order.getString('status')
    if (status !== 'pendente_faturacao') {
      return
    }

    // ── helpers locais (dentro do callback) ────────────────────────────────
    const jvEscapeHtml = (s) =>
      String(s == null ? '' : s)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')

    // Destinatário: financeNotificationEmail gravado em jv_settings (singleton).
    let recipient = ''
    try {
      const rec = $app.findFirstRecordByFilter('jv_settings', "id != ''")
      recipient = (rec.getString('financeNotificationEmail') || '').trim()
    } catch (_) {
      recipient = ''
    }

    if (recipient === '') {
      console.log(
        '[jv_alerts] Pedido pago pendente de faturação sem financeNotificationEmail configurado — alerta não enviado. Pedido: ' +
          order.id,
      )
      return
    }

    const courseTitle = order.getString('course_title') || order.getString('course_slug')
    const amountEur = Number(order.getFloat('amount_eur') || 0).toFixed(2)
    const customerName = order.getString('customer_name')
    const customerNif = order.getString('customer_nif')
    const paymentMethod = order.getString('payment_method')
    const orderId = order.id

    const html =
      '<div style="font-family:Georgia,serif;color:#452C26;max-width:560px">' +
      '<h2 style="color:#452C26;margin:0 0 4px">Novo pedido pago pendente de faturação</h2>' +
      '<p style="color:#1E6F50;font-weight:bold;margin:0 0 16px">Ação necessária: emitir fatura no painel Financeiro.</p>' +
      '<table style="border-collapse:collapse;width:100%;font-size:14px">' +
      '<tr><td style="padding:6px 8px;color:#8A7A6D;width:160px">Pedido</td><td style="padding:6px 8px"><strong>' +
      jvEscapeHtml(orderId) +
      '</strong></td></tr>' +
      '<tr><td style="padding:6px 8px;color:#8A7A6D">Curso</td><td style="padding:6px 8px">' +
      jvEscapeHtml(courseTitle) +
      '</td></tr>' +
      '<tr><td style="padding:6px 8px;color:#8A7A6D">Valor pago</td><td style="padding:6px 8px"><strong>' +
      amountEur +
      ' &euro;</strong></td></tr>' +
      '<tr><td style="padding:6px 8px;color:#8A7A6D">Cliente</td><td style="padding:6px 8px">' +
      jvEscapeHtml(customerName) +
      (customerNif ? ' &middot; NIF ' + jvEscapeHtml(customerNif) : '') +
      '</td></tr>' +
      '<tr><td style="padding:6px 8px;color:#8A7A6D">Pagamento</td><td style="padding:6px 8px">' +
      jvEscapeHtml(paymentMethod) +
      '</td></tr>' +
      '</table>' +
      '<p style="font-size:12px;color:#8A7A6D;margin-top:16px">Mensagem automática da plataforma JV - Academy (jv_settings.financeNotificationEmail).</p>' +
      '</div>'

    try {
      const message = new MailerMessage({
        from: {
          address: $app.settings().meta.senderAddress,
          name: $app.settings().meta.senderName,
        },
        to: [{ address: recipient }],
        subject: 'Novo pedido pago pendente de faturação — ' + courseTitle,
        html: html,
      })
      $app.newMailClient().send(message)
      console.log(
        '[jv_alerts] Alerta de faturação enviado para ' + recipient + ' (pedido ' + orderId + ')',
      )
    } catch (err) {
      // Envio de e-mail nunca quebra o fluxo de compra.
      console.log('[jv_alerts] Falha ao enviar alerta de faturação: ' + err)
    }
  } finally {
    e.next()
  }
}, 'jv_orders')
