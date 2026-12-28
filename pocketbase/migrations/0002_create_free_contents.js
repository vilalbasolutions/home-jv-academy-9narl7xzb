migrate(
  (app) => {
    const contents = new Collection({
      name: 'free_contents',
      type: 'base',
      // Leitura pública; escrita aberta por agora (etapa sem login)
      listRule: '',
      viewRule: '',
      createRule: '',
      updateRule: '',
      deleteRule: '',
      fields: [
        { name: 'title', type: 'text', required: true, min: 3, max: 180 },
        {
          name: 'slug',
          type: 'text',
          required: true,
          min: 3,
          max: 140,
          pattern: '^[a-z0-9-]+$',
        },
        {
          name: 'audience',
          type: 'select',
          required: true,
          values: ['advogados', 'imigrantes', 'familia-maes'],
          maxSelect: 1,
        },
        { name: 'youtube_url', type: 'text', required: true, min: 8, max: 300 },
        { name: 'summary', type: 'text', required: true, min: 10, max: 400 },
        { name: 'article', type: 'editor', required: true, maxSize: 120000 },
        { name: 'related_course_slug', type: 'text', required: false, max: 120 },
        {
          name: 'status',
          type: 'select',
          required: false,
          values: ['rascunho', 'publicado'],
          maxSelect: 1,
        },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: [
        'CREATE UNIQUE INDEX idx_free_contents_slug ON free_contents (slug)',
        'CREATE INDEX idx_free_contents_audience ON free_contents (audience)',
        'CREATE INDEX idx_free_contents_created ON free_contents (created DESC)',
      ],
    })
    app.save(contents)

    const comments = new Collection({
      name: 'content_comments',
      type: 'base',
      // Leitura pública; escrita aberta por agora (etapa sem login)
      listRule: '',
      viewRule: '',
      createRule: '',
      updateRule: '',
      deleteRule: '',
      fields: [
        {
          name: 'content',
          type: 'relation',
          required: true,
          collectionId: contents.id,
          maxSelect: 1,
          cascadeDelete: true,
        },
        { name: 'author_name', type: 'text', required: true, min: 2, max: 80 },
        { name: 'message', type: 'text', required: true, min: 2, max: 2000 },
        { name: 'official_reply', type: 'text', required: false, max: 2000 },
        { name: 'replied_at', type: 'date', required: false },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: ['CREATE INDEX idx_content_comments_content ON content_comments (content)'],
    })
    app.save(comments)
  },
  (app) => {
    try {
      app.delete(app.findCollectionByNameOrId('content_comments'))
    } catch (_) {}
    try {
      app.delete(app.findCollectionByNameOrId('free_contents'))
    } catch (_) {}
  },
)
