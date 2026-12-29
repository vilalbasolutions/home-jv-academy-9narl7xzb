/// <reference path="../../node_modules/@skip-cloud/types/index.d.ts" />

/// Migração 0021 — Etapa B das configurações editáveis: campos numéricos das
/// REGRAS DE PONTOS JV na coleção singleton `jv_settings` (parte 2A).
///
/// Regras vigentes respeitadas como SEMEA (e como fallback nos hooks):
///   100 pts = €5 · 1 pt por € gasto · +20 cadastro · +30 conclusão ·
///   +20 avaliação · +100 indicação (1ª compra do indicado) · resgate 25% ·
///   boas-vindas do indicado €5 · validade dos pontos 180 dias.
///
/// Idempotente: guarda-cláusula `fields.getByName` em cada campo e seed que
/// só preenche valores vazios (nunca sobrescreve valores já guardados).
migrate(
  (app) => {
    const col = app.findCollectionByNameOrId('jv_settings')

    const addNumber = (name, min, max) => {
      if (!col.fields.getByName(name)) {
        col.fields.add(new NumberField({ name: name, min: min, max: max }))
      }
    }

    addNumber('pointsPer100PtsEur', 0.01, 1000)
    addNumber('pointsPerEurSpent', 0, 10000)
    addNumber('bonusSignupPoints', 0, 100000)
    addNumber('bonusCourseCompletePoints', 0, 100000)
    addNumber('bonusReviewPoints', 0, 100000)
    addNumber('bonusReferralPoints', 0, 100000)
    addNumber('referralWelcomeDiscountEur', 0, 10000)
    addNumber('maxRedeemSharePercent', 0, 100)
    addNumber('pointsValidityDays', 0, 36500)
    app.save(col)

    // ── Seed idempotente: só preenche quando o campo está vazio ────────────
    const rows = app.findRecordsByFilter('jv_settings', '', '', 10, 0)
    const seedIfEmpty = (rec, field, value) => {
      if (rec.getFloat(field) === 0) {
        rec.set(field, value)
        app.save(rec)
      }
    }
    for (let i = 0; i < rows.length; i++) {
      const rec = rows[i]
      seedIfEmpty(rec, 'pointsPer100PtsEur', 5)
      seedIfEmpty(rec, 'pointsPerEurSpent', 1)
      seedIfEmpty(rec, 'bonusSignupPoints', 20)
      seedIfEmpty(rec, 'bonusCourseCompletePoints', 30)
      seedIfEmpty(rec, 'bonusReviewPoints', 20)
      seedIfEmpty(rec, 'bonusReferralPoints', 100)
      seedIfEmpty(rec, 'referralWelcomeDiscountEur', 5)
      seedIfEmpty(rec, 'maxRedeemSharePercent', 25)
      seedIfEmpty(rec, 'pointsValidityDays', 180)
    }
  },
  (app) => {
    try {
      const col = app.findCollectionByNameOrId('jv_settings')
      for (const name of [
        'pointsPer100PtsEur',
        'pointsPerEurSpent',
        'bonusSignupPoints',
        'bonusCourseCompletePoints',
        'bonusReviewPoints',
        'bonusReferralPoints',
        'referralWelcomeDiscountEur',
        'maxRedeemSharePercent',
        'pointsValidityDays',
      ]) {
        const f = col.fields.getByName(name)
        if (f) col.fields.removeByName(name)
      }
      app.save(col)
    } catch (_) {
      // coleção já inexistente — nada a reverter
    }
  },
)
