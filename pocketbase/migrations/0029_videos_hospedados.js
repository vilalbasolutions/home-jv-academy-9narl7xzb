/// <reference path="../../node_modules/@skip-cloud/types/index.d.ts" />

// 0029 — Vídeos hospedados no próprio Skip (não YouTube) e vídeo de
// introdução de cada curso.
//
//  1. jv_settings.welcomeVideoFile / welcomeVideoPoster — ficheiro do vídeo
//     de boas-vindas da Home (público: aparece na capa para visitantes).
//     O `welcomeVideoUrl` continua a existir como alternativa por link.
//  2. jv_settings.freeVideos — pasta/lista JSON de apoio da aba de vídeos.
//  3. jv_settings.leadMagnetTitle / leadMagnetText — textos do bloco de
//     captação de e-mail da aba de vídeos gratuitos.
//  4. jv_videos — coleção pública dos vídeos gratuitos, servidos pelo storage
//     do Skip (leitura pública; escrita só pelo super_admin no painel).
//  5. jv_courses.video_intro / video_intro_titulo / video_intro_url — vídeo
//     curto de introdução do curso (público, antes de comprar).

migrate(
  (app) => {
    /* ── 1, 2, 3. jv_settings ───────────────────────────────────────────── */
    const settings = app.findCollectionByNameOrId('jv_settings')

    if (!settings.fields.getByName('welcomeVideoFile')) {
      settings.fields.add(
        new FileField({
          name: 'welcomeVideoFile',
          maxSelect: 1,
          maxSize: 524288000,
          mimeTypes: ['video/mp4', 'video/webm'],
        }),
      )
    }
    if (!settings.fields.getByName('welcomeVideoPoster')) {
      settings.fields.add(
        new FileField({
          name: 'welcomeVideoPoster',
          maxSelect: 1,
          maxSize: 5242880,
          mimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
        }),
      )
    }
    if (!settings.fields.getByName('freeVideos')) {
      settings.fields.add(new JSONField({ name: 'freeVideos', maxSize: 200000 }))
    }
    if (!settings.fields.getByName('leadMagnetTitle')) {
      settings.fields.add(new TextField({ name: 'leadMagnetTitle', max: 200 }))
    }
    if (!settings.fields.getByName('leadMagnetText')) {
      settings.fields.add(new TextField({ name: 'leadMagnetText', max: 600 }))
    }
    app.save(settings)

    /* ── 4. jv_videos ──────────────────────────────────────────────────── */
    let videosCol = null
    try {
      videosCol = app.findCollectionByNameOrId('jv_videos')
    } catch (_) {}
    if (!videosCol) {
      videosCol = new Collection({
        name: 'jv_videos',
        type: 'base',
        listRule: 'publicado = true',
        viewRule: 'publicado = true',
        createRule: null,
        updateRule: null,
        deleteRule: null,
        fields: [
          { name: 'titulo', type: 'text', required: true, max: 200 },
          { name: 'descricao', type: 'text', max: 600 },
          {
            name: 'area',
            type: 'select',
            values: ['Família', 'Imigração', 'Criminal', 'Direito em 5 minutos'],
            maxSelect: 1,
          },
          {
            name: 'video',
            type: 'file',
            maxSelect: 1,
            maxSize: 524288000,
            mimeTypes: ['video/mp4', 'video/webm'],
          },
          {
            name: 'poster',
            type: 'file',
            maxSelect: 1,
            maxSize: 5242880,
            mimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
          },
          { name: 'duracao', type: 'text', max: 20 },
          { name: 'destaque', type: 'bool' },
          { name: 'ordem', type: 'number', onlyInt: true },
          { name: 'publicado', type: 'bool' },
          { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
          { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
        ],
        indexes: ['CREATE INDEX idx_jv_videos_ordem ON jv_videos (ordem)'],
      })
      app.save(videosCol)
    }

    /* ── 5. jv_courses ─────────────────────────────────────────────────── */
    const courses = app.findCollectionByNameOrId('jv_courses')
    if (!courses.fields.getByName('video_intro')) {
      courses.fields.add(
        new FileField({
          name: 'video_intro',
          maxSelect: 1,
          maxSize: 524288000,
          mimeTypes: ['video/mp4', 'video/webm'],
        }),
      )
    }
    if (!courses.fields.getByName('video_intro_titulo')) {
      courses.fields.add(new TextField({ name: 'video_intro_titulo', max: 200 }))
    }
    if (!courses.fields.getByName('video_intro_url')) {
      courses.fields.add(new TextField({ name: 'video_intro_url', max: 500 }))
    }
    app.save(courses)
  },
  (app) => {
    try {
      app.delete(app.findCollectionByNameOrId('jv_videos'))
    } catch (_) {}

    try {
      const settings = app.findCollectionByNameOrId('jv_settings')
      for (const f of [
        'welcomeVideoFile',
        'welcomeVideoPoster',
        'freeVideos',
        'leadMagnetTitle',
        'leadMagnetText',
      ]) {
        if (settings.fields.getByName(f)) settings.fields.removeByName(f)
      }
      app.save(settings)
    } catch (_) {}

    try {
      const courses = app.findCollectionByNameOrId('jv_courses')
      for (const f of ['video_intro', 'video_intro_titulo', 'video_intro_url']) {
        if (courses.fields.getByName(f)) courses.fields.removeByName(f)
      }
      app.save(courses)
    } catch (_) {}
  },
)
