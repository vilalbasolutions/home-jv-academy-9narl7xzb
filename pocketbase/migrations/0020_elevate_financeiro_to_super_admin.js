/**
 * 0020 — Eleva a conta financeiro@jvadvocacia.pt a super_admin.
 *
 * A dona da plataforma entrou no Controle e pediu a página total de módulos,
 * incluindo Configurações — que exige o cargo super_admin (leitura e escrita
 * da coleção jv_settings continuam exclusivas de super_admin). A migração é
 * idempotente: em base vazia não encontra o utilizador e sai sem fazer nada.
 * NUNCA toca em senha nem no flag requires_password_change.
 */
migrate(
  (app) => {
    let record
    try {
      record = app.findFirstRecordByData('users', 'email', 'financeiro@jvadvocacia.pt')
    } catch (_) {
      console.log('0020: utilizador financeiro@jvadvocacia.pt não existe — nada a fazer.')
      return
    }
    if (record.getString('role') === 'super_admin') {
      console.log('0020: conta já é super_admin — nada a fazer.')
      return
    }
    record.set('role', 'super_admin')
    app.save(record)
    console.log('0020: financeiro@jvadvocacia.pt promovida a super_admin.')
  },
  (app) => {
    // Reverte apenas se a conta existir e estiver como super_admin.
    try {
      const record = app.findFirstRecordByData('users', 'email', 'financeiro@jvadvocacia.pt')
      if (record.getString('role') === 'super_admin') {
        record.set('role', 'financeiro')
        app.save(record)
      }
    } catch (_) {
      // Sem o utilizador, nada a reverter.
    }
  },
)
