/// <reference path="../pb_data/types.d.ts" />

/**
 * Normaliza o campo `article` dos conteúdos semeados para texto simples com
 * marcação leve (## título, - lista, **negrito**), renderizado em JSX no site
 * (sem HTML de banco de dados injetado no DOM). Idempotente.
 */
migrate(
  (app) => {
    const articles = {
      'peticao-inicial-alimentos-checklist': [
        '## Por que tantas iniciais de alimentos são julgadas ineptas',
        'Na prática de consultoria que mantenho com escritórios de família, a maior parte das emendas determinadas pelo juízo nas ações de alimentos nasce dos mesmos sete equívocos. O primeiro é a ausência de prova documental mínima do **vínculo de parentesco** — certidão de nascimento, caderneta ou mesmo a indicação segura do registro civil quando o reconhecimento ainda é objeto da própria ação.',
        '## O checklist dos sete pontos',
        '- Qualificação completa e endereço do alimentante, com indicativo de meio de localização',
        '- Prova do vínculo de parentesco',
        '- Comprovação da necessidade do alimentando, ainda que por elementos indiciários',
        '- Demonstração da possibilidade do alimentante, ainda que estimada',
        '- Pedido expresso de alimentos **provisórios**, com justificativa do binômio necessidade x possibilidade',
        '- Opção pelo rito adequado e indicação clara do valor pretendido',
        '- Instrução com comprovantes de despesas ordinárias e extraordinárias',
        'Quando o escritório padroniza esse roteiro, a taxa de liminar concedida no primeiro despacho sobe de forma visível — e o cliente percebe o resultado antes da primeira audiência.',
        '## Próximo passo',
        'Na formação completa, aprofundamos cada ponto com modelos editáveis testados em juízo e a estratégia de fixação, revisão e execução do valor quando há inadimplência.',
      ].join('\n\n'),
      'regularizacao-residencia-portugal-2025': [
        '## O que mudou na regularização',
        'Portugal reorganizou por completo o caminho da autorização de residência: o regime da manifestação de interesse foi encerrado e a análise passou a concentrar-se nos balcões da **AIMA** (Agência para a Integração, Migrações e Asilo). Quem já tinha processo em curso precisa acompanhar as notificações com atenção redobrada.',
        '## Documentos e agendamentos',
        'Na prática, o seu processo gira em torno de três blocos:',
        '- **Identidade e nacionalidade** — passaporte, certidões e apostilamento quando exigido',
        '- **Meio de vida** — contrato de trabalho, recibos de vencimento ou atividade empresarial',
        '- **Alojamento** — contrato de arrendamento ou declaração de hospedagem com termo de responsabilidade',
        'Mantenha sempre uma cópia digital de tudo e confira as validades antes de qualquer agendamento. Os erros mais comuns que vejo nos atendimentos são datas de emissão fora do prazo exigido, traduções sem a devida certificação e o desconhecimento de que a expiração temporária do título, dentro do próprio processo, não exclui o estrangeiro do pedido.',
        '## Próximo passo',
        'O guia prático de imigração reúne esse passo a passo em vídeo, com formulários e checklists atualizados a cada mudança legislativa.',
      ].join('\n\n'),
      'guarda-compartilhada-maes-perguntas': [
        '## 1. Guarda compartilhada significa não ver meu filho?',
        'Não. A guarda diz respeito às **decisões** da vida do filho — escola, saúde, viagens — e não ao tempo de convivência. Mesmo na guarda compartilhada, o direito de convivência deve ser regulado com base no melhor interesse da criança, e a rotina real pode seguir majoritariamente com a mãe.',
        '## 2. A mãe tem prioridade na guarda?',
        'A lei não privilegia a mãe automaticamente: privilegia quem efetivamente cuida. Por isso, documentar a rotina que você sustenta — escola, consultas, alimentação — é o que sustenta a regulação da convivência que protege o filho.',
        '## 3. Como fica a pensão alimentícia?',
        'O valor considera a necessidade do filho e a possibilidade de quem paga — nunca é um percentual automático do salário. O importante é que cubra as despesas ordinárias (casa, alimentação, escola) e as extras (remédios, vestuário, lazer), proporcionalmente à realidade dos dois lares.',
        '## 4. E se ele não pagar?',
        'Há caminhos céleres: a execução com pedido de prisão civil e o desconto direto em folha. A inadimplência reiterada gera nome negativo e, em certos casos, a retenção do próprio passaporte do devedor.',
        '## 5. Onde aprofundar?',
        'O guia para mães reúne esses cinco pontos com roteiros de conversa, modelos de requerimento e a preparação para cada etapa do processo.',
      ].join('\n\n'),
    }

    for (const [slug, article] of Object.entries(articles)) {
      try {
        const record = app.findFirstRecordByFilter('free_contents', "slug = '" + slug + "'")
        if (record && record.getString('article') !== article) {
          record.set('article', article)
          app.save(record)
        }
      } catch (_) {}
    }
  },
  (app) => {
    // Reversão não aplicável: normalização de formato de dados semeada
  },
)
