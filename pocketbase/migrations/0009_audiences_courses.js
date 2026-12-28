/// <reference path="../../node_modules/@skip-cloud/types/index.d.ts" />

// 0009 — Etapa de autonomia admin + blindagem da sala de aula:
//  1. "audiences"     — públicos-alvo dinâmicos (editáveis no /admin).
//  2. "jv_courses"    — cursos no banco (espelham o modelo estático + campos de editor).
//  3. "jv_modules"    — módulos do curso (relação com jv_courses).
//  4. "jv_lessons"    — aulas (vídeo: arquivo interno OU link externo, apoio, PDFs).
//  5. "jv_enrollments"— matrículas (aluno ↔ curso) que validam acesso à mídia.
//  6. "jv_media"      — mídia interna PRIVADA (leitura só via URL assinada em pb_hooks).
//  7. users.session_token — sessão única anti-rateio.
//  8. Seed idempotente dos 3 públicos existentes.

const AUDIENCES_SEED = [
  { nome: 'Sou Advogado(a)', slug: 'advogados', ordem: 1 },
  { nome: 'Sou Imigrante', slug: 'imigrantes', ordem: 2 },
  { nome: 'Família & Mães', slug: 'familia-maes', ordem: 3 },
]

const slugify = (s) =>
  String(s)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

migrate(
  (app) => {
    let jvCoursesId = null
    try {
      jvCoursesId = app.findCollectionByNameOrId('jv_courses').id
    } catch (_) {}

    // ── 1. audiences ──────────────────────────────────────────────────────
    let audiencesCol = null
    try {
      audiencesCol = app.findCollectionByNameOrId('audiences')
    } catch (_) {}
    if (!audiencesCol) {
      audiencesCol = new Collection({
        name: 'audiences',
        type: 'base',
        // Listagem pública (alimenta os filtros do site); escrita só no /admin (superuser/pb_hooks)
        listRule: 'ativo = true',
        viewRule: 'ativo = true',
        createRule: null,
        updateRule: null,
        deleteRule: null,
        fields: [
          { name: 'nome', type: 'text', required: true, max: 80 },
          { name: 'slug', type: 'text', required: true, max: 80 },
          { name: 'ativo', type: 'bool' },
          { name: 'ordem', type: 'number', onlyInt: true },
          { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
          { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
        ],
        indexes: ['CREATE UNIQUE INDEX idx_audiences_slug ON audiences (slug)'],
      })
      app.save(audiencesCol)
    }

    // Seed idempotente dos públicos (roda sempre que a migração sobe)
    for (const seed of AUDIENCES_SEED) {
      let existing = null
      try {
        existing = app.findFirstRecordByFilter('audiences', 'slug = {:slug}', { slug: seed.slug })
      } catch (_) {}
      if (!existing) {
        const rec = new Record(app.findCollectionByNameOrId('audiences'))
        rec.set('nome', seed.nome)
        rec.set('slug', seed.slug)
        rec.set('ativo', true)
        rec.set('ordem', seed.ordem)
        app.save(rec)
      }
    }

    // ── 2. jv_courses ─────────────────────────────────────────────────────
    let coursesCol = null
    try {
      coursesCol = app.findCollectionByNameOrId('jv_courses')
    } catch (_) {}
    if (!coursesCol) {
      coursesCol = new Collection({
        name: 'jv_courses',
        type: 'base',
        // Público lê cursos publicados; admin (superuser/pb_hooks) escreve no editor.
        listRule: 'publicado = true',
        viewRule: 'publicado = true',
        createRule: null,
        updateRule: null,
        deleteRule: null,
        fields: [
          { name: 'titulo', type: 'text', required: true, max: 200 },
          { name: 'slug', type: 'text', required: true, max: 200 },
          {
            name: 'capa',
            type: 'file',
            maxSelect: 1,
            maxSize: 5242880,
            mimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
          },
          {
            name: 'publicos',
            type: 'relation',
            collectionId: audiencesCol.id,
            maxSelect: 99,
          },
          {
            name: 'formato',
            type: 'select',
            values: ['Formação Completa', 'Guia Rápido'],
            maxSelect: 1,
          },
          { name: 'preco_eur', type: 'number' },
          { name: 'preco_promocional_eur', type: 'number' },
          { name: 'carga_horaria', type: 'number', onlyInt: true },
          { name: 'publicado', type: 'bool' },
          // Aba Vendas
          {
            name: 'video_vendas',
            type: 'file',
            maxSelect: 1,
            maxSize: 524288000,
            mimeTypes: ['video/mp4', 'video/webm'],
          },
          { name: 'video_vendas_url', type: 'text', max: 500 },
          { name: 'subtitulo_vendas', type: 'text', max: 400 },
          { name: 'descricao_html', type: 'text', max: 20000 },
          { name: 'beneficios', type: 'json' },
          { name: 'bonus', type: 'json' },
          { name: 'faq', type: 'json' },
          // Aba Certificado
          { name: 'certificado_ativo', type: 'bool' },
          { name: 'certificado_texto', type: 'text', max: 2000 },
          { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
          { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
        ],
        indexes: ['CREATE UNIQUE INDEX idx_jv_courses_slug ON jv_courses (slug)'],
      })
      app.save(coursesCol)
      jvCoursesId = coursesCol.id
    }

    // ── 3. jv_modules ─────────────────────────────────────────────────────
    try {
      app.findCollectionByNameOrId('jv_modules')
    } catch (_) {
      const modules = new Collection({
        name: 'jv_modules',
        type: 'base',
        // Módulos são lidos junto com o curso público (mesma regra)
        listRule: 'curso.publicado = true',
        viewRule: 'curso.publicado = true',
        createRule: null,
        updateRule: null,
        deleteRule: null,
        fields: [
          {
            name: 'curso',
            type: 'relation',
            required: true,
            collectionId: jvCoursesId,
            maxSelect: 1,
            cascadeDelete: true,
          },
          { name: 'titulo', type: 'text', required: true, max: 200 },
          { name: 'ordem', type: 'number', onlyInt: true },
          { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        ],
        indexes: ['CREATE INDEX idx_jv_modules_curso ON jv_modules (curso, ordem)'],
      })
      app.save(modules)
    }

    // ── 4. jv_media (coleção privada: sem regras públicas) ────────────────
    // Criada ANTES de jv_lessons, que referencia o seu id.
    try {
      app.findCollectionByNameOrId('jv_media')
    } catch (_) {
      const media = new Collection({
        name: 'jv_media',
        type: 'base',
        // NENHUMA regra de leitura pública: o acesso é só via pb_hooks (URL assinada).
        listRule: null,
        viewRule: null,
        createRule: null,
        updateRule: null,
        deleteRule: null,
        fields: [
          {
            name: 'curso',
            type: 'relation',
            collectionId: jvCoursesId,
            maxSelect: 1,
          },
          { name: 'curso_slug', type: 'text', max: 200 },
          { name: 'tipo', type: 'select', values: ['video', 'pdf'], maxSelect: 1 },
          { name: 'arquivo', type: 'file', required: true, maxSelect: 1, maxSize: 524288000 },
          { name: 'nome_original', type: 'text', max: 200 },
          { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        ],
      })
      app.save(media)
    }

    // ── 5. jv_lessons ─────────────────────────────────────────────────────
    try {
      app.findCollectionByNameOrId('jv_lessons')
    } catch (_) {
      const lessons = new Collection({
        name: 'jv_lessons',
        type: 'base',
        // A sala de aula exige matrícula ativa: leitura só via pb_hooks (URL assinada)
        listRule: '@request.auth.id != "" && modulo.curso.publicado = true',
        viewRule: '@request.auth.id != "" && modulo.curso.publicado = true',
        createRule: null,
        updateRule: null,
        deleteRule: null,
        fields: [
          {
            name: 'modulo',
            type: 'relation',
            required: true,
            collectionId: app.findCollectionByNameOrId('jv_modules').id,
            maxSelect: 1,
            cascadeDelete: true,
          },
          { name: 'titulo', type: 'text', required: true, max: 200 },
          { name: 'ordem', type: 'number', onlyInt: true },
          // Origem do vídeo: arquivo interno (jv_media) OU link externo
          {
            name: 'video_origem',
            type: 'select',
            values: ['arquivo', 'link'],
            maxSelect: 1,
          },
          {
            name: 'video_media',
            type: 'relation',
            collectionId: app.findCollectionByNameOrId('jv_media').id,
            maxSelect: 1,
          },
          { name: 'video_url', type: 'url' },
          { name: 'texto_apoio', type: 'text', max: 20000 },
          // PDFs anexos da aula (também servidos só via jv_media assinada)
          {
            name: 'pdfs_media',
            type: 'relation',
            collectionId: app.findCollectionByNameOrId('jv_media').id,
            maxSelect: 99,
          },
          { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        ],
        indexes: ['CREATE INDEX idx_jv_lessons_modulo ON jv_lessons (modulo, ordem)'],
      })
      app.save(lessons)
    }

    // ── 5. jv_enrollments ─────────────────────────────────────────────────
    try {
      app.findCollectionByNameOrId('jv_enrollments')
    } catch (_) {
      const enrollments = new Collection({
        name: 'jv_enrollments',
        type: 'base',
        // O aluno lê a própria matrícula; acesso à mídia é validado no pb_hooks.
        listRule: '@request.auth.id != "" && user = @request.auth.id',
        viewRule: '@request.auth.id != "" && user = @request.auth.id',
        createRule: null,
        updateRule: null,
        deleteRule: null,
        fields: [
          {
            name: 'user',
            type: 'relation',
            required: true,
            collectionId: '_pb_users_auth_',
            maxSelect: 1,
            cascadeDelete: true,
          },
          {
            name: 'curso',
            type: 'relation',
            required: true,
            collectionId: jvCoursesId,
            maxSelect: 1,
          },
          { name: 'curso_slug', type: 'text', max: 200 },
          { name: 'status', type: 'select', values: ['ativa', 'cancelada'], maxSelect: 1 },
          { name: 'progresso', type: 'number', onlyInt: true },
          { name: 'concluido', type: 'bool' },
          { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
          { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
        ],
        indexes: ['CREATE UNIQUE INDEX idx_jv_enroll_user_curso ON jv_enrollments (user, curso)'],
      })
      app.save(enrollments)
    }

    // ── 6. jv_media (coleção privada: sem regras públicas) ────────────────
    try {
      app.findCollectionByNameOrId('jv_media')
    } catch (_) {
      const media = new Collection({
        name: 'jv_media',
        type: 'base',
        // NENHUMA regra de leitura pública: o acesso é só via pb_hooks (URL assinada).
        listRule: null,
        viewRule: null,
        createRule: null,
        updateRule: null,
        deleteRule: null,
        fields: [
          {
            name: 'curso',
            type: 'relation',
            collectionId: jvCoursesId,
            maxSelect: 1,
          },
          { name: 'curso_slug', type: 'text', max: 200 },
          { name: 'tipo', type: 'select', values: ['video', 'pdf'], maxSelect: 1 },
          { name: 'arquivo', type: 'file', required: true, maxSelect: 1, maxSize: 524288000 },
          { name: 'nome_original', type: 'text', max: 200 },
          { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        ],
      })
      app.save(media)
    }

    // ── 7. users.session_token (sessão única anti-rateio) ─────────────────
    const users = app.findCollectionByNameOrId('users')
    if (!users.fields.getByName('session_token')) {
      users.fields.add(new TextField({ name: 'session_token', max: 100 }))
      app.save(users)
    }
  },
  (app) => {
    // Down: apagar as coleções criadas aqui; reverter o campo de sessão.
    for (const name of [
      'jv_media',
      'jv_lessons',
      'jv_modules',
      'jv_enrollments',
      'jv_courses',
      'audiences',
    ]) {
      try {
        app.delete(app.findCollectionByNameOrId(name))
      } catch (_) {}
    }
    try {
      const users = app.findCollectionByNameOrId('users')
      if (users.fields.getByName('session_token')) {
        users.fields.removeByName('session_token')
        app.save(users)
      }
    } catch (_) {}
  },
)
