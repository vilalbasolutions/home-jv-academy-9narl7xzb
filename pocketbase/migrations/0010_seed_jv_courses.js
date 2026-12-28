/// <reference path="../../node_modules/@skip-cloud/types/index.d.ts" />

// 0010 — FASE 2 (frontend): seed idempotente dos cursos estáticos
// (src/data/courses-data.ts) na coleção jv_courses, com os módulos em jv_modules.
// Idempotente: só cria quando o slug não existe; nunca sobrescreve edições feitas
// no editor do /admin.

const COURSES_SEED = [
  {
    slug: 'cpcj-direito-de-familia',
    titulo: 'CPCJ – Direito de Família',
    formato: 'Formação Completa',
    publicosSlugs: ['advogados', 'familia-maes'],
    preco_eur: 1497,
    carga_horaria: 64,
    subtitulo_vendas:
      'Do processo de jurisdição voluntária ao contencioso familiar: artigo por artigo, com minutas e casos reais.',
    beneficios: [
      'Aplicar o CPCJ às ações de família: competência, legitimidade e procedimento comum',
      'Elaborar petições iniciais de alimentos, guarda e regulamentação do exercício paternal',
      'Conduzir processos de jurisdição voluntária e incidentes de suspensão das diligências',
      'Dominar as medidas cautelares urgentes no litígio familiar (provisórias e inaudita altera parte)',
      'Calcular alimentos com base na tabela portuguesa e fundamentar pedidos de revisão',
      'Produzir minutas processuais padronizadas, prontas para uso na vara de família',
    ],
    modulos: [
      'Módulo 1 — Fundamentos do CPCJ aplicado à Família',
      'Módulo 2 — Responsabilidade Parental e Regulamentação',
      'Módulo 3 — Alimentos e Guarda',
      'Módulo 4 — Execução e Recursos',
    ],
  },
  {
    slug: 'regulacao-parental-direito-de-familia',
    titulo: 'Regulação Parental – Direito de Família',
    formato: 'Formação Completa',
    publicosSlugs: ['advogados', 'familia-maes'],
    preco_eur: 1197,
    carga_horaria: 48,
    subtitulo_vendas:
      'Planos de parentalidade, residência alternada e resolução de conflitos com foco no superior interesse da criança.',
    beneficios: [
      'Estruturar planos de parentalidade completos, ajustados a cada configuração familiar',
      'Compreender critérios judiciais de residência alternada e guarda partilhada',
      'Peticionar alterações de residência e pedidos de autorização judicial',
      'Conduzir negociação extrajudicial e mediação antes do litígio',
      'Lidar com alienação parental e incumprimento de acordos com argumentação técnica',
    ],
    modulos: [
      'Módulo 1 — Responsabilidade Parental no Régime Geral',
      'Módulo 2 — Residência e Convivências',
      'Módulo 3 — Conflito e Superior Interesse da Criança',
      'Módulo 4 — Atualização e Mediação',
    ],
  },
  {
    slug: 'acoes-judiciais-direito-de-familia',
    titulo: 'Ações Judiciais – Direito de Família',
    formato: 'Formação Completa',
    publicosSlugs: ['advogados'],
    preco_eur: 1897,
    carga_horaria: 72,
    subtitulo_vendas:
      'Divórcio, alimentos, guarda e paternidade: tramitação forense completa, da petição inicial à sentença.',
    beneficios: [
      'Escolher o procedimento adequado para cada ação familiar (comum, especial, jurisdição voluntária)',
      'Produzir peças processuais robustas: petição inicial, articulado probatório e alegações finais',
      'Gerir a fase de discussão e julgamento: testemunhas, peritagens e documentos',
      'Recorrer com estratégia: apelação, agravo e reclamação nos casos familiares',
      'Definir honorários com critérios profissionais e comunicação transparente com o cliente',
    ],
    modulos: [
      'Módulo 1 — Ações de Divórcio e Separação',
      'Módulo 2 — Ações de Alimentos e Guarda',
      'Módulo 3 — Investigação de Paternidade e Filiação',
      'Módulo 4 — Julgamento e Recursos',
    ],
  },
  {
    slug: 'transcricoes-direito-de-familia',
    titulo: 'Transcrições – Direito de Família',
    formato: 'Formação Completa',
    publicosSlugs: ['advogados', 'imigrantes'],
    preco_eur: 797,
    carga_horaria: 36,
    subtitulo_vendas:
      'Casamentos, nascimentos e divórcios celebrados no estrangeiro: passo a passo da Conservatória ao registo.',
    beneficios: [
      'Preparar processos de transcrição de casamento celebrado no estrangeiro',
      'Transcrever assentos de nascimento de filhos de portugueses no estrangeiro',
      'Reconhecer em Portugal divórcios e alterações de estado civil decretados no estrangeiro',
      'Apostilar e traduzir documentos estrangeiros sem erros que geram indeferimento',
      'Tratar processos pendentes na Conservatória e reagir a despachos de aperfeiçoamento',
    ],
    modulos: [
      'Módulo 1 — Fundamentos do Registo Civil',
      'Módulo 2 — Transcrição de Casamento',
      'Módulo 3 — Nascimentos e Filiação',
      'Módulo 4 — Divórcios e Alterações Posteriores',
    ],
  },
  {
    slug: 'habilitacoes-direito-de-familia',
    titulo: 'Habilitações – Direito de Família',
    formato: 'Formação Completa',
    publicosSlugs: ['advogados'],
    preco_eur: 647,
    carga_horaria: 28,
    subtitulo_vendas:
      'Autorizações judiciais e habilitação legal de menores para heranças e atos sobre bens, sem erros.',
    beneficios: [
      'Saber quando a habilitação legal de menores é exigida e qual o tribunal competente',
      'Peticionar autorização judicial para o pai vender bens do filho menor',
      'Conduzir processos de habilitação em inventários e partilhas',
      'Preparar documentos e provas de rendimentos e património exigidos pelo juiz',
      'Acompanhar diligências na Conservatória e evitar indeferimentos comuns',
    ],
    modulos: [
      'Módulo 1 — Enquadramento da Habilitação Legal',
      'Módulo 2 — Autorizações Judiciais na Prática',
      'Módulo 3 — Inventários e Partilhas',
    ],
  },
  {
    slug: 'guia-pratico-formulario-visto-residencia',
    titulo: 'Guia Prático: Preenchimento de Formulário de Visto / Residência',
    formato: 'Guia Rápido',
    publicosSlugs: ['imigrantes'],
    preco_eur: 297,
    carga_horaria: 12,
    subtitulo_vendas:
      'Campo por campo, com exemplos reais: visto D7, D8, trabalho e autorização de residência AIMA sem indeferimentos.',
    beneficios: [
      'Preencher corretamente o formulário de pedido de visto (consulado) e de residência (AIMA)',
      'Escolher o tipo de visto certo: D7, D8, trabalho, estudo ou reagrupamento familiar',
      'Reunir e organizar a documentação exigida por tipo de pedido',
      'Comunicar mudanças de endereço, emprego e estado civil às autoridades',
      'Reagir a recusas e prazos: recursos e reenvio sem perder tempo',
    ],
    modulos: [
      'Módulo 1 — Escolher o Pedido Certo',
      'Módulo 2 — Formulário de Visto, Campo por Campo',
      'Módulo 3 — Autorização de Residência AIMA',
      'Módulo 4 — Recusas e Recursos',
    ],
  },
]

migrate(
  (app) => {
    // Índice de públicos por slug (evita reconsultar dentro do ciclo)
    const audiencesBySlug = {}
    try {
      const all = app.findRecordsByFilter('audiences', '', '', 200, 0)
      for (const a of all) {
        audiencesBySlug[a.getString('slug')] = a.id
      }
    } catch (_) {}

    for (const seed of COURSES_SEED) {
      let existing = null
      try {
        existing = app.findFirstRecordByFilter('jv_courses', 'slug = {:slug}', { slug: seed.slug })
      } catch (_) {}
      if (existing) continue // nunca sobrescrever edições do editor

      const col = app.findCollectionByNameOrId('jv_courses')
      const rec = new Record(col)
      rec.set('titulo', seed.titulo)
      rec.set('slug', seed.slug)
      rec.set('formato', seed.formato)
      rec.set('preco_eur', seed.preco_eur)
      rec.set('carga_horaria', seed.carga_horaria)
      rec.set('publicado', true)
      rec.set('subtitulo_vendas', seed.subtitulo_vendas)
      rec.set('beneficios', seed.beneficios)
      rec.set('bonus', [])
      rec.set('faq', [])
      rec.set('certificado_ativo', true)
      rec.set(
        'certificado_texto',
        'Certificado de Conclusão concedido a {nome_aluno} pela conclusão integral do curso {titulo_curso}, com {carga_horaria} horas de conteúdo, sob coordenação da Dra. Jacqueline Jabour Vilalba — JV - Academy.',
      )

      const publicoIds = []
      for (const s of seed.publicosSlugs) {
        if (audiencesBySlug[s]) publicoIds.push(audiencesBySlug[s])
      }
      if (publicoIds.length > 0) rec.set('publicos', publicoIds)
      app.save(rec)

      // Módulos do curso (ordem 1..n)
      const modulesCol = app.findCollectionByNameOrId('jv_modules')
      let ordem = 1
      for (const titulo of seed.modulos) {
        const m = new Record(modulesCol)
        m.set('curso', rec.id)
        m.set('titulo', titulo)
        m.set('ordem', ordem)
        app.save(m)
        ordem++
      }
    }
  },
  (app) => {
    // Down: remove os registros semeados aqui (e os módulos órfãos que ficarem).
    for (const seed of COURSES_SEED) {
      let rec = null
      try {
        rec = app.findFirstRecordByFilter('jv_courses', 'slug = {:slug}', { slug: seed.slug })
      } catch (_) {}
      if (rec) {
        try {
          app.delete(rec)
        } catch (_) {}
      }
    }
    try {
      const orphans = app.findRecordsByFilter('jv_modules', 'curso = ""', '', 500, 0)
      for (const o of orphans) app.delete(o)
    } catch (_) {}
  },
)
