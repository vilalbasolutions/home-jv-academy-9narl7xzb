/// <reference path="../../node_modules/@skip-cloud/types/index.d.ts" />

/// Migração 0017 — Etapa A das configurações editáveis: coleção singleton
/// `jv_settings` com um único registro de configurações da plataforma.
///
/// Regras: leitura pública (list/view = ""); escrita (create/update/delete)
/// restrita EXCLUSIVAMENTE ao cargo super_admin (users.role).
/// O registro padrão é semeado de forma idempotente (só cria se não existir).
migrate(
  (app) => {
    // Já existe? (idempotência defensiva em replays)
    let col
    try {
      col = app.findCollectionByNameOrId('jv_settings')
    } catch (_) {
      col = null
    }

    if (!col) {
      col = new Collection({
        name: 'jv_settings',
        type: 'base',
        listRule: '',
        viewRule: '',
        createRule: '@request.auth.id != "" && @request.auth.role = "super_admin"',
        updateRule: '@request.auth.id != "" && @request.auth.role = "super_admin"',
        deleteRule: '@request.auth.id != "" && @request.auth.role = "super_admin"',
        fields: [
          // ── Dados da Marca ──────────────────────────────────────────────
          { name: 'platformName', type: 'text', max: 120 },
          { name: 'coordinatorName', type: 'text', max: 160 },
          { name: 'footerSlogan', type: 'text', max: 300 },
          { name: 'fiscalInfo', type: 'text', max: 500 },
          { name: 'privacyPolicyText', type: 'text', maxSize: 60000 },
          { name: 'termsOfUseText', type: 'text', maxSize: 60000 },

          // ── Contactos & Redes ───────────────────────────────────────────
          { name: 'whatsappNumber', type: 'text', max: 40 },
          { name: 'whatsappDefaultMessage', type: 'text', max: 300 },
          { name: 'supportEmail', type: 'email' },
          { name: 'financeNotificationEmail', type: 'email' },
          { name: 'youtubeUrl', type: 'url' },
          { name: 'instagramUrl', type: 'url' },
          { name: 'linkedinUrl', type: 'url' },

          // ── Home & Mídia ────────────────────────────────────────────────
          {
            name: 'logoFile',
            type: 'file',
            maxSelect: 1,
            maxSize: 5242880,
            mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'],
          },
          {
            name: 'heroPortraitFile',
            type: 'file',
            maxSelect: 1,
            maxSize: 10485760,
            mimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
          },
          {
            name: 'fallbackCourseCover',
            type: 'file',
            maxSelect: 1,
            maxSize: 10485760,
            mimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
          },
          { name: 'heroBadgeText', type: 'text', max: 160 },
          { name: 'heroTitle', type: 'text', max: 300 },
          { name: 'heroSubtitle', type: 'text', maxSize: 2000 },
          { name: 'welcomeVideoUrl', type: 'url' },
          { name: 'welcomeTitle', type: 'text', max: 300 },
          { name: 'welcomeText', type: 'text', maxSize: 8000 },

          { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
          { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
        ],
      })
      app.save(col)
    }

    // ── Seed idempotente do registro singleton ─────────────────────────────
    const existing = app.findRecordsByFilter('jv_settings', '', '', 1, 0)
    if (existing.length === 0) {
      const record = new Record(app.findCollectionByNameOrId('jv_settings'))
      record.set('platformName', 'JV - Academy')
      record.set('coordinatorName', 'Dra. Jacqueline Jabour Vilalba')
      record.set('footerSlogan', '')
      record.set('fiscalInfo', '')
      record.set('privacyPolicyText', '')
      record.set('termsOfUseText', '')
      record.set('whatsappNumber', '')
      record.set('whatsappDefaultMessage', '')
      record.set('supportEmail', '')
      record.set('financeNotificationEmail', '')
      record.set('youtubeUrl', '')
      record.set('instagramUrl', '')
      record.set('linkedinUrl', '')
      record.set('heroBadgeText', '')
      record.set('heroTitle', '')
      record.set('heroSubtitle', '')
      record.set('welcomeVideoUrl', '')
      record.set('welcomeTitle', '')
      record.set('welcomeText', '')
      app.save(record)
    }
  },
  (app) => {
    try {
      const col = app.findCollectionByNameOrId('jv_settings')
      app.delete(col)
    } catch (_) {
      // coleção já inexistente — nada a reverter
    }
  },
)
