import type { Course } from './courses'

export const COURSES_DATA: Course[] = [
  // 1. CPCJ — Direito de Família
  {
    id: 'cpcj-direito-familia',
    slug: 'cpcj-direito-de-familia',
    title: 'CPCJ – Direito de Família',
    shortTitle: 'CPCJ – Família',
    tag: 'DIREITO DE FAMÍLIA',
    profiles: ['advogado', 'familia-maes'],
    profileLabel: 'Advogados e Família & Mães',
    format: 'formacao-completa',
    category: 'Direito de Família',
    objective:
      'Dominar o Código Processual Civil na vertente do Direito de Família: dos incidentes de regulamentação provisória às ações de alimentos, guarda e responsabilidade parental, com peças prontas e estratégia processual comentada.',
    subtitle:
      'Do processo de jurisdição voluntária ao contencioso familiar: artigo por artigo, com minutas e casos reais.',
    hours: 64,
    level: 'Intermediário',
    price: 1497,
    installments: 'ou 12x de R$ 149,40',
    rating: 4.9,
    ratingCount: 186,
    pointsJV: 150,
    learn: [
      'Aplicar o CPCJ às ações de família: competência, legitimidade e procedimento comum',
      'Elaborar petições iniciais de alimentos, guarda e regulamentação do exercício paternal',
      'Conduzir processos de jurisdição voluntária e incidentes de suspensão das diligências',
      'Dominar as medidas cautelares urgentes no litígio familiar (provisórias e inaudita altera parte)',
      'Calcular alimentos com base na tabela portuguesa e fundamentar pedidos de revisão',
      'Produzir minutas processuais padronizadas, prontas para uso na vara de família',
    ],
    modules: [
      {
        title: 'Módulo 1 — Fundamentos do CPCJ aplicado à Família',
        lessons: [
          { title: 'Tribunal de família e menores: organização e competência territorial' },
          { title: 'Citação, notificações e prazos no processo especial de família' },
          {
            title: 'Minuta: petição inicial de alimentos (modelo comentado)',
            hasPdf: true,
            pdfLabel: 'Minuta em PDF incluída',
          },
        ],
      },
      {
        title: 'Módulo 2 — Responsabilidade Parental e Regulamentação',
        lessons: [
          { title: 'Regulamentação provisória: quando pedir e como instruir o pedido' },
          { title: 'Audiência de conciliação e mediação familiar no CPCJ' },
          {
            title: 'Minuta: pedido de regulamentação do exercício paternal',
            hasPdf: true,
            pdfLabel: 'Minuta em PDF incluída',
          },
        ],
      },
      {
        title: 'Módulo 3 — Alimentos e Guarda',
        lessons: [
          { title: 'Fixação, revisão e cessação de alimentos: cálculo e prova de rendimentos' },
          { title: 'Guarda partilhada vs. residência alternada: parâmetros práticos' },
          {
            title: 'Checklist: documentos para instrução do pedido de alimentos',
            hasPdf: true,
            pdfLabel: 'Checklist em PDF incluída',
          },
        ],
      },
      {
        title: 'Módulo 4 — Execução e Recursos',
        lessons: [
          { title: 'Execução de alimentos e prisão por alimentos em incumprimento' },
          { title: 'Apelação e reclamação no litígio de família: prazos e alegações' },
          { title: 'Estudo de caso: da sentença ao trânsito em julgado' },
        ],
      },
    ],
    reviews: [
      {
        studentName: 'Marta S.',
        profile: 'advogado',
        stars: 5,
        comment:
          'As minutas comentadas valeram o investimento sozinhas. Ganhei confiança para assumir varas de família e já venci a primeira audição de conciliação.',
      },
      {
        studentName: 'Rui P.',
        profile: 'advogado',
        stars: 5,
        comment:
          'Explicação clara do processo de regulamentação provisória — parte que sempre me intimidou. A Dra. Jacqueline responde às dúvidas rapidamente.',
      },
      {
        studentName: 'Sofia C.',
        profile: 'familia-maes',
        stars: 4,
        comment:
          'Como mãe em processo judicial, finalmente entendi o que cada passo significa. Linguagem acessível sem perder rigor.',
      },
    ],
    boxTheme: {
      spineColor: '#2B1A16',
      frontGradient: ['#452C26', '#1E120F'],
      accentColor: '#D4933B',
      badgeText: 'FORMAÇÃO COMPLETA',
      iconType: 'scales',
    },
    teacherBio:
      'Advogada com atuação dedicada ao Direito de Família e Sucessões, coordenadora acadêmica da JV - Academy. Especialista em processos de responsabilidade parental, alimentos e jurisdição voluntária, une a prática forense diária à didática objetiva que já formou centenas de colegas e famílias.',
  },

  // 2. Regulação Parental — Direito de Família
  {
    id: 'regulacao-parental-familia',
    slug: 'regulacao-parental-direito-de-familia',
    title: 'Regulação Parental – Direito de Família',
    shortTitle: 'Regulação Parental',
    tag: 'DIREITO DE FAMÍLIA',
    profiles: ['advogado', 'familia-maes'],
    profileLabel: 'Advogados e Família & Mães',
    format: 'formacao-completa',
    category: 'Direito de Família',
    objective:
      'Construir planos de parentalidade sólidos e defensáveis em tribunal: do exercício das responsabilidades parentais à residência alternada, com foco no superior interesse da criança e na resolução pacífica dos conflitos.',
    subtitle:
      'Planos de parentalidade, residência alternada e resolução de conflitos com foco no superior interesse da criança.',
    hours: 48,
    level: 'Intermediário',
    price: 1197,
    installments: 'ou 12x de R$ 119,40',
    rating: 4.8,
    ratingCount: 142,
    pointsJV: 120,
    learn: [
      'Estruturar planos de parentalidade completos, ajustados a cada configuração familiar',
      'Compreender critérios judiciais de residência alternada e guarda partilhada',
      'Peticionar alterações de residência e pedidos de autorização judicial',
      'Conduzir negociação extrajudicial e mediação antes do litígio',
      'Lidar com alienação parental e incumprimento de acordos com argumentação técnica',
    ],
    modules: [
      {
        title: 'Módulo 1 — Responsabilidade Parental no Régime Geral',
        lessons: [
          { title: 'Quadro legal: atributos da responsabilidade parental e limites' },
          { title: 'Acordos de regulamentação: forma, homologação e alteração' },
          {
            title: 'Minuta: acordo de regulamentação do exercício das responsabilidades parentais',
            hasPdf: true,
            pdfLabel: 'Minuta em PDF incluída',
          },
        ],
      },
      {
        title: 'Módulo 2 — Residência e Convivências',
        lessons: [
          { title: 'Residência alternada: vantagens, riscos e preparação do pedido' },
          { title: 'Convivências em idade escolar vs. idade pré-escolar' },
          {
            title: 'Guia: calendário de convivências (modelos de períodos)',
            hasPdf: true,
            pdfLabel: 'Guia em PDF incluída',
          },
        ],
      },
      {
        title: 'Módulo 3 — Conflito e Superior Interesse da Criança',
        lessons: [
          { title: 'Indícios de alienação parental: prova e intervenção judicial' },
          { title: 'Superação do incumprimento: medidas judiciais úteis' },
          { title: 'Estudo de caso: litígio prolongado transformado em plano acordado' },
        ],
      },
      {
        title: 'Módulo 4 — Atualização e Mediação',
        lessons: [
          { title: 'Jurisprudência recente dos tribunais de relações em matéria parental' },
          { title: 'Mediação familiar: quando aceitar, como preparar o cliente' },
          {
            title: 'Checklist: encaminhamento do cliente para mediação com segurança',
            hasPdf: true,
            pdfLabel: 'Checklist em PDF incluída',
          },
        ],
      },
    ],
    reviews: [
      {
        studentName: 'Ana L.',
        profile: 'advogado',
        stars: 5,
        comment:
          'O módulo sobre residência alternada mudou a forma como estrutura os meus pedidos. Já obtive duas homologações com o plano modelo.',
      },
      {
        studentName: 'Carla M.',
        profile: 'familia-maes',
        stars: 5,
        comment:
          'Enquanto mãe, entendi finalmente como funciona a mediação e o que esperar do tribunal. Recomendo a outras famílias.',
      },
      {
        studentName: 'Tiago F.',
        profile: 'advogado',
        stars: 4,
        comment:
          'Excelente conteúdo, seria ainda melhor com mais casos práticos de tribunais do interior. Ainda assim, o guia de calendários é ouro.',
      },
    ],
    boxTheme: {
      spineColor: '#1F3A2E',
      frontGradient: ['#2E5240', '#173026'],
      accentColor: '#E5AF61',
      badgeText: 'PLANOS DE PARENTALIDADE',
      iconType: 'family',
    },
    teacherBio:
      'Advogada e coordenadora acadêmica da JV - Academy, especialista em responsabilidade parental, mediação familiar e planos de parentalidade. Conduz famílias e colegas de profissão por acordos e litígios com foco no superior interesse da criança, com linguagem clara e estratégia comprovada em tribunal.',
  },

  // 3. Ações Judiciais — Direito de Família
  {
    id: 'acoes-judiciais-familia',
    slug: 'acoes-judiciais-direito-de-familia',
    title: 'Ações Judiciais – Direito de Família',
    shortTitle: 'Ações Judiciais',
    tag: 'DIREITO DE FAMÍLIA',
    profiles: ['advogado'],
    profileLabel: 'Advogados',
    format: 'formacao-completa',
    category: 'Direito de Família',
    objective:
      'Dominar a tramitação de ações de divórcio, alimentos, guarda e investigação de paternidade na prática forense portuguesa: da escolha do procedimento certo à sustentação de teses em audiência final.',
    subtitle:
      'Divórcio, alimentos, guarda e paternidade: tramitação forense completa, da petição inicial à sentença.',
    hours: 72,
    level: 'Avançado',
    price: 1897,
    installments: 'ou 12x de R$ 189,30',
    rating: 4.9,
    ratingCount: 98,
    pointsJV: 180,
    learn: [
      'Escolher o procedimento adequado para cada ação familiar (comum, especial, jurisdição voluntária)',
      'Produzir peças processuais robustas: petição inicial, articulado probatório e alegações finais',
      'Gerir a fase de discussão e julgamento: testemunhas, peritagens e documentos',
      'Recorrer com estratégia: apelação, agravo e reclamação nos casos familiares',
      'Definir honorários com critérios profissionais e comunicação transparente com o cliente',
    ],
    modules: [
      {
        title: 'Módulo 1 — Ações de Divórcio e Separação',
        lessons: [
          { title: 'Divórcio por mútuo consentimento vs. sem consentimento: escolha estratégica' },
          { title: 'Partilha de bens e compensação por contribuições económicas' },
          {
            title: 'Minuta: petição inicial de divórcio sem consentimento',
            hasPdf: true,
            pdfLabel: 'Minuta em PDF incluída',
          },
        ],
      },
      {
        title: 'Módulo 2 — Ações de Alimentos e Guarda',
        lessons: [
          { title: 'Contestação, impugnação e alteração da situação de vida do menor' },
          { title: 'Prova testemunhal e peritagem psicológica: como pedir e usar' },
          {
            title: 'Minuta: articulado probatório em ação de guarda',
            hasPdf: true,
            pdfLabel: 'Minuta em PDF incluída',
          },
        ],
      },
      {
        title: 'Módulo 3 — Investigação de Paternidade e Filiação',
        lessons: [
          { title: 'Ações de filiação: legitimidade, prazo e prova genética' },
          { title: 'Efeitos do reconhecimento: apelidos, alimentos e sucessões' },
          { title: 'Estudo de caso: contestação genética no tribunal de família' },
        ],
      },
      {
        title: 'Módulo 4 — Julgamento e Recursos',
        lessons: [
          { title: 'Audiência final: técnica de sustentação oral e resposta à réplica' },
          { title: 'Apelação em família: fundamentação e crítica da prova' },
          {
            title: 'Checklist: controlo de prazos e peças obrigatórias por fase do processo',
            hasPdf: true,
            pdfLabel: 'Checklist em PDF incluída',
          },
        ],
      },
    ],
    reviews: [
      {
        studentName: 'Bruno A.',
        profile: 'advogado',
        stars: 5,
        comment:
          'A formação mais completa em litígio familiar que já fiz. Os modelos de articulado probatório são prontamente utilizáveis.',
      },
      {
        studentName: 'Helena R.',
        profile: 'advogado',
        stars: 5,
        comment:
          'A Dra. Jacqueline desmonta cada fase com calma e detalhe. Senti-me preparada para a minha primeira audiência final de divórcio.',
      },
    ],
    boxTheme: {
      spineColor: '#3B231D',
      frontGradient: ['#51322A', '#2D1B17'],
      accentColor: '#D4933B',
      badgeText: 'LITÍGIO FORENSE',
      iconType: 'shield',
    },
    teacherBio:
      'Advogada contenciosa com larga experiência em ações de divórcio, alimentos, guarda e filiação, coordenadora acadêmica da JV - Academy. Domina a tramitação forense completa — da petição inicial à audiência final — e ensina a técnica de sustentação oral e produção de peças que resiste ao crivo judicial.',
  },

  // 4. Transcrições — Direito de Família
  {
    id: 'transcricoes-familia',
    slug: 'transcricoes-direito-de-familia',
    title: 'Transcrições – Direito de Família',
    shortTitle: 'Transcrições',
    tag: 'DIREITO DE FAMÍLIA',
    profiles: ['advogado', 'imigrante'],
    profileLabel: 'Advogados e Imigrantes',
    format: 'formacao-completa',
    category: 'Direito de Família',
    objective:
      'Dominar a transcrição de registos civis estrangeiros em Portugal: casamentos, nascimentos e divórcios celebrados no estrangeiro, com passo a passo da Conservatória, do apostilamento à conclusão do registo.',
    subtitle:
      'Casamentos, nascimentos e divórcios celebrados no estrangeiro: passo a passo da Conservatória ao registo.',
    hours: 36,
    level: 'Iniciante',
    price: 797,
    installments: 'ou 12x de R$ 79,50',
    rating: 4.8,
    ratingCount: 204,
    pointsJV: 90,
    learn: [
      'Preparar processos de transcrição de casamento celebrado no estrangeiro',
      'Transcrever assentos de nascimento de filhos de portugueses no estrangeiro',
      'Reconhecer em Portugal divórcios e alterações de estado civil decretados no estrangeiro',
      'Apostilar e traduzir documentos estrangeiros sem erros que geram indeferimento',
      'Tratar processos pendentes na Conservatória e reagir a despachos de aperfeiçoamento',
    ],
    modules: [
      {
        title: 'Módulo 1 — Fundamentos do Registo Civil',
        lessons: [
          { title: 'Conservatórias do Registo Civil: onde cada processo tramita' },
          { title: 'Apostila de Haia e tradução certificada: requisitos e armadilhas' },
          {
            title: 'Guia: lista de documentos por tipo de transcrição',
            hasPdf: true,
            pdfLabel: 'Guia em PDF incluída',
          },
        ],
      },
      {
        title: 'Módulo 2 — Transcrição de Casamento',
        lessons: [
          { title: 'Transcrição de casamento religioso e de casamento celebrado no estrangeiro' },
          { title: 'Instrução do processo e acompanhamento do despacho do conservador' },
          {
            title: 'Minuta: requerimento de transcrição de assento de casamento',
            hasPdf: true,
            pdfLabel: 'Minuta em PDF incluída',
          },
        ],
      },
      {
        title: 'Módulo 3 — Nascimentos e Filiação',
        lessons: [
          { title: 'Transcrição de nascimento no estrangeiro: interesse para nacionalidade' },
          { title: 'Registo de filiação e efeitos no estatuto do imigrante' },
          {
            title: 'Checklist: instruções de nascimento com dupla certificação',
            hasPdf: true,
            pdfLabel: 'Checklist em PDF incluída',
          },
        ],
      },
      {
        title: 'Módulo 4 — Divórcios e Alterações Posteriores',
        lessons: [
          { title: 'Reconhecimento de divórcio estrangeiro: requisitos e tramitação' },
          { title: 'Processos pendentes: como desbloquear e apelar' },
          { title: 'Estudo de caso: transcrição com divergência de nomes' },
        ],
      },
    ],
    reviews: [
      {
        studentName: 'Diego M.',
        profile: 'imigrante',
        stars: 5,
        comment:
          'Consegui transcrever meu casamento de São Paulo sem advogado, seguindo o guia. Passei na Conservatória de primeira.',
      },
      {
        studentName: 'Inês T.',
        profile: 'advogado',
        stars: 5,
        comment:
          'Excelente para quem atende imigrantes. A lista de documentos por tipo de transcrição já virou material padrão no meu escritório.',
      },
      {
        studentName: 'Paulo V.',
        profile: 'imigrante',
        stars: 4,
        comment:
          'Muito bom conteúdo. Gostaria de mais exemplos para países fora da Convenção de Haia, mas o material resolveu meu processo.',
      },
    ],
    boxTheme: {
      spineColor: '#15332B',
      frontGradient: ['#1E6F50', '#0F3A29'],
      accentColor: '#E5AF61',
      badgeText: 'REGISTO & DOCUMENTOS',
      iconType: 'passport',
    },
    teacherBio:
      'Advogada especialista em Registo Civil e transcrições de atos estrangeiros, coordenadora acadêmica da JV - Academy. Orienta imigrantes e colegas de profissão pelos processos da Conservatória — casamentos, nascimentos e divórcios celebrados no estrangeiro — com o passo a passo que evita indeferimentos comuns.',
  },

  // 5. Habilitações — Direito de Família
  {
    id: 'habilitacoes-familia',
    slug: 'habilitacoes-direito-de-familia',
    title: 'Habilitações – Direito de Família',
    shortTitle: 'Habilitações',
    tag: 'DIREITO DE FAMÍLIA',
    profiles: ['advogado'],
    profileLabel: 'Advogados',
    format: 'formacao-completa',
    category: 'Direito de Família',
    objective:
      'Conduzir processos de habilitação legal de menores e incapazes (heranças, venda de bens, autorizações judiciais) com segurança: dos requisitos da petição às diligências na Conservatória e no tribunal.',
    subtitle:
      'Autorizações judiciais e habilitação legal de menores para heranças e atos sobre bens, sem erros.',
    hours: 28,
    level: 'Intermediário',
    price: 647,
    installments: 'ou 12x de R$ 64,50',
    rating: 4.7,
    ratingCount: 76,
    pointsJV: 70,
    learn: [
      'Saber quando a habilitação legal de menores é exigida e qual o tribunal competente',
      'Peticionar autorização judicial para o pai vender bens do filho menor',
      'Conduzir processos de habilitação em inventários e partilhas',
      'Preparar documentos e provas de rendimentos e património exigidos pelo juiz',
      'Acompanhar diligências na Conservatória e evitar indeferimentos comuns',
    ],
    modules: [
      {
        title: 'Módulo 1 — Enquadramento da Habilitação Legal',
        lessons: [
          { title: 'Quando a intervenção judicial é obrigatória: casos típicos' },
          { title: 'Requisitos e peças do processo de habilitação de menores' },
          {
            title: 'Minuta: requerimento de habilitação legal para venda de imóvel',
            hasPdf: true,
            pdfLabel: 'Minuta em PDF incluída',
          },
        ],
      },
      {
        title: 'Módulo 2 — Autorizações Judiciais na Prática',
        lessons: [
          { title: 'Venda, oneração e locação de bens de menores: pedidos e fundamentos' },
          { title: 'Aceitação de herança com benefício de inventário para menores' },
          {
            title: 'Checklist: documentos de prova de rendimentos exigidos pelo juiz',
            hasPdf: true,
            pdfLabel: 'Checklist em PDF incluída',
          },
        ],
      },
      {
        title: 'Módulo 3 — Inventários e Partilhas',
        lessons: [
          { title: 'Habilitação no inventário: papel do cabeça de casal e do advogado' },
          { title: 'Diligências na Conservatória e indeferimentos frequentes' },
          { title: 'Estudo de caso: partilha com três menores herdeiros' },
        ],
      },
    ],
    reviews: [
      {
        studentName: 'Rita N.',
        profile: 'advogado',
        stars: 5,
        comment:
          'Processo de habilitação que ia desmoronando no meu escritório foi resolvido com a minuta e o checklist do curso.',
      },
      {
        studentName: 'Jorge D.',
        profile: 'advogado',
        stars: 4,
        comment:
          'Conteúdo objetivo e direto ao ponto. Faltou apenas mais jurisprudência das relações, mas resolve 95% dos casos práticos.',
      },
    ],
    boxTheme: {
      spineColor: '#36221E',
      frontGradient: ['#4A2E27', '#251613'],
      accentColor: '#D4933B',
      badgeText: 'AUTORIZAÇÕES JUDICIAIS',
      iconType: 'briefcase',
    },
    teacherBio:
      'Advogada com prática consolidada em habilitações legais, autorizações judiciais e inventários envolvendo menores, coordenadora acadêmica da JV - Academy. Ensina a instruir pedidos à prova de indeferimento, com as minutas e os documentos que o juiz espera receber em cada fase.',
  },

  // 6. Guia Prático: Formulário de Visto / Residência
  {
    id: 'guia-formulario-visto-residencia',
    slug: 'guia-pratico-formulario-visto-residencia',
    title: 'Guia Prático: Preenchimento de Formulário de Visto / Residência',
    shortTitle: 'Guia Visto / Residência',
    tag: 'GUIA PRÁTICO',
    profiles: ['imigrante'],
    profileLabel: 'Imigrantes',
    format: 'guia-rapido',
    category: 'Imigração & Vistos',
    objective:
      'Preencher os formulários de pedido de visto e de autorização de residência na AIMA sem erros que atrasam meses: campo por campo, com exemplos reais, lista de documentos e o que fazer quando o sistema trava.',
    subtitle:
      'Campo por campo, com exemplos reais: visto D7, D8, trabalho e autorização de residência AIMA sem indeferimentos.',
    hours: 12,
    level: 'Iniciante',
    price: 297,
    installments: 'ou 3x de R$ 99,00',
    rating: 4.9,
    ratingCount: 412,
    pointsJV: 40,
    learn: [
      'Preencher corretamente o formulário de pedido de visto (consulado) e de residência (AIMA)',
      'Escolher o tipo de visto certo: D7, D8, trabalho, estudo ou reagrupamento familiar',
      'Reunir e organizar a documentação exigida por tipo de pedido',
      'Comunicar mudanças de endereço, emprego e estado civil às autoridades',
      'Reagir a recusas e prazos: recursos e reenvio sem perder tempo',
    ],
    modules: [
      {
        title: 'Módulo 1 — Escolher o Pedido Certo',
        lessons: [
          { title: 'Visto de residência vs. visto de trabalho vs. reagrupamento' },
          { title: 'D7 e D8: requisitos de rendimentos e alojamento' },
          {
            title: 'Guia: quadro comparativo de vistos portugueses',
            hasPdf: true,
            pdfLabel: 'Guia em PDF incluída',
          },
        ],
      },
      {
        title: 'Módulo 2 — Formulário de Visto, Campo por Campo',
        lessons: [
          { title: 'Preenchimento guiado do formulário do consulado (VFS/consulado)' },
          { title: 'Erros mais comuns: nomes, datas, finalidades e declarações' },
          {
            title: 'Exemplo: formulário D7 preenchido com anotações',
            hasPdf: true,
            pdfLabel: 'Exemplo em PDF incluída',
          },
        ],
      },
      {
        title: 'Módulo 3 — Autorização de Residência AIMA',
        lessons: [
          { title: 'Pedir autorização de residência: plataforma, agendamento e taxas' },
          { title: 'Documentos comprovativos por situação (trabalho, estudo, família)' },
          {
            title: 'Checklist: documentos AIMA por tipo de pedido',
            hasPdf: true,
            pdfLabel: 'Checklist em PDF incluída',
          },
        ],
      },
      {
        title: 'Módulo 4 — Recusas e Recursos',
        lessons: [
          { title: 'O que fazer quando o pedido é recusado ou indeferido' },
          { title: 'Prazos, recursos administrativos e preparação do novo pedido' },
          { title: 'Estudo de caso: recusa por falta de comprovativo de alojamento' },
        ],
      },
    ],
    reviews: [
      {
        studentName: 'Juliana B.',
        profile: 'imigrante',
        stars: 5,
        comment:
          'Fiz meu pedido D7 sozinha seguindo o guia campo por campo. Aprovado em 3 semanas sem nenhum pedido de correção.',
      },
      {
        studentName: 'Marcelo O.',
        profile: 'imigrante',
        stars: 5,
        comment:
          'O checklist da AIMA é sensacional — sabia exatamente o que levar ao agendamento. Economizei meses de idas e vindas.',
      },
      {
        studentName: 'Fernanda K.',
        profile: 'imigrante',
        stars: 5,
        comment:
          'Material direto, sem enrolação. A parte de reagrupamento familiar resolveu o caso da minha filha menor.',
      },
      {
        studentName: 'Eduardo S.',
        profile: 'imigrante',
        stars: 4,
        comment:
          'Muito prático. Seria útil atualizar a parte de taxas anualmente, mas o passo a passo continua correto.',
      },
    ],
    boxTheme: {
      spineColor: '#0F2C24',
      frontGradient: ['#175A42', '#0A3527'],
      accentColor: '#E5AF61',
      badgeText: 'GUIA RÁPIDO',
      iconType: 'passport',
    },
    teacherBio:
      'Advogada especialista em imigração e vistos para Portugal, coordenadora acadêmica da JV - Academy. Guia imigrantes campo a campo pelos formulários de visto e de autorização de residência na AIMA, com exemplos reais e as respostas certas quando o pedido trava ou é recusado.',
  },
]
