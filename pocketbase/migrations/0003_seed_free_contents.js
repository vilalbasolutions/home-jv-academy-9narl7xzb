migrate(
  (app) => {
    const contentsCol = app.findCollectionByNameOrId('free_contents')
    const commentsCol = app.findCollectionByNameOrId('content_comments')

    // Upsert idempotente: não duplica quando a migração é reaplicada
    const findRecord = (col, filter, params) => {
      try {
        return app.findFirstRecordByFilter(col.name, filter, params)
      } catch (_) {
        return null
      }
    }

    const seeds = [
      {
        slug: 'peticao-inicial-alimentos-checklist',
        title: 'Petição inicial de alimentos: o checklist que evita inépcia',
        audience: 'advogados',
        youtube_url: 'https://www.youtube.com/watch?v=qYiHBQWnU9c',
        summary:
          'Os 7 pontos de atenção na petição inicial de alimentos — da prova dos vínculos à fixação de alimentos provisórios — para evitar a inépcia e acelerar a concessão liminar.',
        related_course_slug: 'formacao-direito-familia',
        article: [
          '<h2>Por que tantas iniciais de alimentos são julgadas ineptas</h2>',
          '<p>Na prática de consultoria que mantenho com escritórios de família, a maior parte das emendas determinadas pelo juízo nas ações de alimentos nasce dos mesmos sete equívocos. O primeiro é a ausência de prova documental mínima do <strong>vínculo de parentesco</strong> — certidão de nascimento, caderneta ou mesmo a indicação segura do registro civil quando o reconhecimento ainda é objeto da própria ação.</p>',
          '<h2>O checklist dos sete pontos</h2>',
          '<p>1. Qualificação completa e endereço do alimentante, com indicativo de meio de localização; 2. Prova do vínculo; 3. Comprovação da necessidade do alimentando, ainda que por elementos indiciários; 4. Demonstração da possibilidade do alimentante, ainda que estimada; 5. Pedido expresso de alimentos <em>provisórios</em>, com justificativa do binômio; 6. Opção pelo rito adequado e indicação do valor; 7. Instrução com comprovantes de despesas ordinárias e extraordinárias.</p>',
          '<p>Quando o escritório padroniza esse roteiro, a taxa de liminar concedida no primeiro despacho sobe de forma visível — e o cliente percebe o resultado antes da primeira audiência.</p>',
          '<h2>Próximo passo</h2>',
          '<p>Na formação completa, aprofundamos cada ponto com modelos editáveis testados em juízo e a estratégia de fixação e revisão do valor, incluindo a execução quando há inadimplência.</p>',
        ].join('\n'),
        status: 'publicado',
      },
      {
        slug: 'regularizacao-residencia-portugal-2025',
        title: 'Regularização de residência em Portugal: o novo cenário',
        audience: 'imigrantes',
        youtube_url: 'https://www.youtube.com/watch?v=o3HHA46cKTc',
        summary:
          'Como funciona a regularização pela AIMA depois das mudanças na Lei da Nacionalidade e do Estrangeiro: prazos, agendamentos, documentos exigidos e os erros que travam o processo.',
        related_course_slug: 'guia-imigracao-portugal',
        article: [
          '<h2>O que mudou na regularização</h2>',
          '<p>Portugal reorganizou por completo o caminho da autorização de residência: o regime da manifestação de interesse foi encerrado e a análise passou a concentrar-se nos balcões da <strong>AIMA</strong> (Agência para a Integração, Migrações e Asilo). Quem já tinha processo em curso precisa acompanhar notificações com atenção redobrada.</p>',
          '<h2>Documentos e agendamentos</h2>',
          '<p>Na prática, o seu processo gira em torno de três blocos: <strong>identidade e nacionalidade</strong> (passaporte, certidões, com apostilamento quando exigido), <strong>meio de vida</strong> (contrato de trabalho, recibos de vencimento, atividade empresarial) e <strong>alojamento</strong> (contrato de arrendamento ou declaração de hospedagem com termo de responsabilidade). Mantenha sempre uma cópia digital de tudo e confira as validades antes de qualquer agendamento.</p>',
          '<p>Os erros mais comuns que vejo nos atendimentos são datas de emissão fora do prazo exigido, traduções sem a devida certificação e o desconhecimento de que a expiração temporária do título, dentro do próprio processo, não exclui o estrangeiro do pedido.</p>',
          '<h2>Próximo passo</h2>',
          '<p>O guia prático de imigração reúne esse passo a passo em vídeo, com formulários e checklists atualizados a cada mudança legislativa.</p>',
        ].join('\n'),
        status: 'publicado',
      },
      {
        slug: 'guarda-compartilhada-maes-perguntas',
        title: 'Guarda compartilhada e os direitos da mãe: 5 respostas diretas',
        audience: 'familia-maes',
        youtube_url: 'https://www.youtube.com/watch?v=x9h7hXQ2CRI',
        summary:
          'Guarda compartilhada significa não ver o filho? A mãe tem prioridade? Como fica a pensão? Cinco respostas claras para as dúvidas que mais recebo de mães em processo de separação.',
        related_course_slug: 'guia-maes-guarda-e-pensao',
        article: [
          '<h2>1. Guarda compartilhada significa não ver meu filho?</h2>',
          '<p>Não. A guarda diz respeito às <strong>decisões</strong> da vida do filho — escola, saúde, viagens — e não ao tempo de convivência. Mesmo na guarda compartilhada, o direito de convivência deve ser regulado com base no melhor interesse da criança, e a rotina real pode seguir majoritariamente com a mãe.</p>',
          '<h2>2. A mãe tem prioridade na guarda?</h2>',
          '<p>A lei não privilegia a mãe automaticamente: privilegia quem efetivamente cuida. Por isso, documentar a rotina que você sustenta — escola, consultas, alimentação — é o que sustenta a regulação da convivência que protege o filho.</p>',
          '<h2>3. Como fica a pensão alimentícia?</h2>',
          '<p>O valor considera a necessidade do filho e a possibilidade de quem paga — nunca é um percentual automático de salário. O importante é que cubra as despesas ordinárias (casa, alimentação, escola) e extras (remédios, vestuário, lazer), proporcionalmente à realidade dos dois lares.</p>',
          '<h2>4. E se ele não pagar?</h2>',
          '<p>Há caminhos céleres: a execução com pedido de prisão civil e o desconto direto em folha. A inadimplência reiterada gera nome negativo e, em certos casos, a retenção do próprio passaporte do devedor.</p>',
          '<h2>5. Onde aprofundar?</h2>',
          '<p>O guia para mães reúne esses cinco pontos com roteiros de conversa, modelos de requerimento e a preparação para cada etapa do processo.</p>',
        ].join('\n'),
        status: 'publicado',
      },
    ]

    const savedIds = {}

    for (const s of seeds) {
      if (findRecord(contentsCol, 'slug = {:slug}', { slug: s.slug })) continue
      const record = new Record(contentsCol)
      record.set('title', s.title)
      record.set('slug', s.slug)
      record.set('audience', s.audience)
      record.set('youtube_url', s.youtube_url)
      record.set('summary', s.summary)
      record.set('article', s.article)
      record.set('related_course_slug', s.related_course_slug)
      record.set('status', 'publicado')
      app.save(record)
      savedIds[s.slug] = record.id
    }

    // Comentários de exemplo (idempotentes)
    const seedComments = [
      {
        slug: 'peticao-inicial-alimentos-checklist',
        author_name: 'Renata Almeida',
        message:
          'Dra. Jacqueline, no caso de reconhecimento de paternidade cumulado na própria ação, o senhor recomenda instruir já com a certidão de nascimento ou aguardar o reconhecimento?',
        official_reply:
          'Renata, instrua desde logo com a certidão de nascimento e, quando o reconhecimento for cumulado, junte também a prova indiciária do vínculo. Isso sustenta a liminar de alimentos provisórios mesmo antes da conclusão do reconhecimento.',
      },
      {
        slug: 'regularizacao-residencia-portugal-2025',
        author_name: 'Carlos Menezes',
        message:
          'Minha carteira expirou enquanto aguardo o agendamento na AIMA. Preciso pedir nova marcação ou o pedido continua válido?',
        official_reply:
          'Carlos, o pedido permanece válido enquanto a análise estiver em curso — a expiração temporária do título não o afasta do processo. Guarde o comprovante de submissão e leve-o a qualquer atendimento presencial.',
      },
      {
        slug: 'guarda-compartilhada-maes-perguntas',
        author_name: 'Fernanda Lopes',
        message:
          'Se a guarda ficar compartilhada, ele pode impedir a mudança de cidade com o meu filho?',
        official_reply: null,
      },
    ]

    for (const c of seedComments) {
      const parentId =
        savedIds[c.slug] || findRecord(contentsCol, 'slug = {:slug}', { slug: c.slug })?.id
      if (!parentId) continue
      if (
        findRecord(commentsCol, 'content = {:id} && author_name = {:name}', {
          id: parentId,
          name: c.author_name,
        })
      )
        continue
      const record = new Record(commentsCol)
      record.set('content', parentId)
      record.set('author_name', c.author_name)
      record.set('message', c.message)
      if (c.official_reply) {
        record.set('official_reply', c.official_reply)
        record.set('replied_at', new Date().toISOString())
      }
      app.save(record)
    }
  },
  (app) => {
    const slugs = [
      'peticao-inicial-alimentos-checklist',
      'regularizacao-residencia-portugal-2025',
      'guarda-compartilhada-maes-perguntas',
    ]
    for (const slug of slugs) {
      try {
        const record = app.findFirstRecordByFilter('free_contents', 'slug = {:slug}', { slug })
        if (record) app.delete(record)
      } catch (_) {}
    }
  },
)
