migrate(
  (app) => {
    const collection = new Collection({
      name: 'course_videos',
      type: 'base',
      listRule: '',
      viewRule: '',
      createRule: null,
      updateRule: null,
      deleteRule: null,
      fields: [
        { name: 'slug', type: 'text', required: true, min: 1, max: 120, pattern: '^[a-z0-9-]+$' },
        { name: 'video_url', type: 'url', required: false },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: ['CREATE UNIQUE INDEX idx_course_videos_slug ON course_videos (slug)'],
    })
    app.save(collection)
  },
  (app) => {
    const collection = app.findCollectionByNameOrId('course_videos')
    app.delete(collection)
  },
)
