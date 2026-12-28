export type CourseProfile = 'advogado' | 'imigrante' | 'familia'

export interface Course {
  id: string
  title: string
  tag: 'FORMAÇÃO TÉCNICA' | 'DIREITO DE FAMÍLIA' | 'GUIA PRÁTICO'
  profile: CourseProfile
  profileLabel: string
  hours: number
  price: number
  installments?: string
  rating: number
  ratingCount: number
  subtitle: string
  boxTheme: {
    spineColor: string
    frontGradient: [string, string]
    accentColor: string
    badgeText: string
    iconType: 'scales' | 'family' | 'passport' | 'shield' | 'briefcase' | 'baby'
  }
}

export const COURSES_DATA: Course[] = [
  // 1. Advogados
  {
    id: 'pratica-trabalhista',
    title: 'Prática Trabalhista: Da Petição Inicial à Audiência',
    tag: 'FORMAÇÃO TÉCNICA',
    profile: 'advogado',
    profileLabel: 'Sou Advogado(a)',
    hours: 96,
    price: 2497,
    installments: 'ou 12x de R$ 249,20',
    rating: 4.9,
    ratingCount: 184,
    subtitle: 'Roteiros de audiência, peças processuais comentadas e estratégias probatórias.',
    boxTheme: {
      spineColor: '#2B1A16',
      frontGradient: ['#452C26', '#1E120F'],
      accentColor: '#D4933B',
      badgeText: 'PRÁTICA AVANÇADA',
      iconType: 'scales',
    },
  },
  {
    id: 'direito-familia-pratica',
    title: 'Direito de Família na Prática: Guarda, Alimentos e Divórcio',
    tag: 'DIREITO DE FAMÍLIA',
    profile: 'advogado',
    profileLabel: 'Sou Advogado(a)',
    hours: 80,
    price: 1997,
    installments: 'ou 12x de R$ 199,30',
    rating: 4.9,
    ratingCount: 215,
    subtitle: 'Atuação consultiva e contenciosa nas demandas mais sensíveis e rentáveis.',
    boxTheme: {
      spineColor: '#1A2332',
      frontGradient: ['#2D3748', '#1A202C'],
      accentColor: '#D4933B',
      badgeText: 'CASOS REAIS',
      iconType: 'family',
    },
  },

  // 2. Imigrantes
  {
    id: 'imigracao-portuguesa',
    title: 'Imigração Portuguesa: Regularização e Vistos Passo a Passo',
    tag: 'GUIA PRÁTICO',
    profile: 'imigrante',
    profileLabel: 'Sou Imigrante',
    hours: 40,
    price: 997,
    installments: 'ou 12x de R$ 99,50',
    rating: 4.9,
    ratingCount: 320,
    subtitle: 'D7, D8, vistos de trabalho, reagrupamento familiar e AIMA desmistificados.',
    boxTheme: {
      spineColor: '#154231',
      frontGradient: ['#1E6F50', '#103929'],
      accentColor: '#E5AF61',
      badgeText: 'GUIA COMPLETO',
      iconType: 'passport',
    },
  },
  {
    id: 'cidadania-nacionalidade',
    title: 'Cidadania e Nacionalidade: Estratégias para Imigrantes',
    tag: 'GUIA PRÁTICO',
    profile: 'imigrante',
    profileLabel: 'Sou Imigrante',
    hours: 32,
    price: 897,
    installments: 'ou 12x de R$ 89,52',
    rating: 4.9,
    ratingCount: 168,
    subtitle: 'Atribuição, aquisição por tempo de residência e documentação sem erros.',
    boxTheme: {
      spineColor: '#36221E',
      frontGradient: ['#4A2E27', '#251613'],
      accentColor: '#D4933B',
      badgeText: 'PASSO A PASSO',
      iconType: 'shield',
    },
  },

  // 3. Família & Mães
  {
    id: 'protecao-familia',
    title: 'Proteção da Família: Curatelas, Inventários e Testamento',
    tag: 'DIREITO DE FAMÍLIA',
    profile: 'familia',
    profileLabel: 'Família & Mães',
    hours: 60,
    price: 1497,
    installments: 'ou 12x de R$ 149,40',
    rating: 4.9,
    ratingCount: 142,
    subtitle: 'Blindagem e planejamento sucessório e patrimonial com segurança jurídica.',
    boxTheme: {
      spineColor: '#3B231D',
      frontGradient: ['#51322A', '#2D1B17'],
      accentColor: '#D4933B',
      badgeText: 'PATRIMÔNIO & CUIDADO',
      iconType: 'briefcase',
    },
  },
  {
    id: 'maternidade-trabalho',
    title: 'Maternidade e Trabalho: Direitos da Gestante e da Mãe',
    tag: 'GUIA PRÁTICO',
    profile: 'familia',
    profileLabel: 'Família & Mães',
    hours: 24,
    price: 597,
    installments: 'ou 12x de R$ 59,58',
    rating: 4.9,
    ratingCount: 289,
    subtitle: 'Estabilidade, licença-maternidade, retorno ao trabalho e discriminação.',
    boxTheme: {
      spineColor: '#1A3326',
      frontGradient: ['#285C46', '#142E21'],
      accentColor: '#E5AF61',
      badgeText: 'DIREITOS ESSENCIAIS',
      iconType: 'baby',
    },
  },
]
