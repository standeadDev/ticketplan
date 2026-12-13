export type TravelModality = 'all' | 'passagens' | 'hoteis' | 'pacotes';

export interface HeroShowcaseCard {
  id: string;
  country: string;
  image: string;
  alt: string;
  delay: number;
  sizeClass: string;
}

export interface HotDeal {
  id: string;
  title: string;
  duration: string;
  stay: string;
  price: number;
  originalPrice: number;
  country: string;
  image: string;
  imageAlt: string;
  category: 'packages' | 'last-minute' | 'family';
  modalities: Exclude<TravelModality, 'all'>[];
  highlights: string[];
}

export interface DestinationItem {
  id: string;
  country: string;
  landmark: string;
  image: string;
  imageAlt: string;
  description?: string;
  featured?: boolean;
  startingPrice: number;
  bestSeason: string;
}

export interface FeatureItem {
  id: string;
  title: string;
  description: string;
  icon: 'shield' | 'layers' | 'zap' | 'award';
}

export function getRealDiscountLabel(price: number, originalPrice: number): string {
  if (originalPrice <= price || originalPrice <= 0) return '';
  const pct = Math.round(((originalPrice - price) / originalPrice) * 100);
  return `-${pct}%`;
}

export const HERO_SHOWCASE_CARDS: HeroShowcaseCard[] = [
  {
    id: 'hero-frame-1',
    country: 'França',
    image: '/src/assets/images/card_paris_franca_1797199048525.jpg',
    alt: 'Torre Eiffel às margens do Rio Sena em Paris, França, ao pôr do sol',
    delay: 0.06,
    sizeClass:
      'h-[80px] rounded-[14px] border border-white/25 bg-neutral-950 sm:h-[210px] sm:rounded-[18px] lg:h-[245px]',
  },
  {
    id: 'hero-frame-2',
    country: 'Índia',
    image: '/src/assets/images/card_taj_mahal_india_1797199048314.jpg',
    alt: 'Taj Mahal em Agra, Índia, refletido no espelho d’água ao amanhecer',
    delay: 0.12,
    sizeClass:
      'h-[104px] rounded-[16px] border border-white/40 bg-neutral-950 sm:h-[265px] sm:rounded-[20px] lg:h-[305px]',
  },
  {
    id: 'hero-frame-3',
    country: 'Turquia',
    image: '/src/assets/images/card_istambul_turquia_1797199047997.jpg',
    alt: 'Mesquita Azul e horizonte histórico de Istambul, Turquia, no crepúsculo',
    delay: 0.18,
    sizeClass:
      'h-[80px] rounded-[14px] border border-white/25 bg-neutral-950 sm:h-[210px] sm:rounded-[18px] lg:h-[245px]',
  },
];

export const HOT_DEALS: HotDeal[] = [
  {
    id: 'roma-italia',
    title: 'Roma, Itália',
    duration: '5 dias / 4 noites',
    stay: 'Hotel confortável | Café da manhã',
    price: 499,
    originalPrice: 699,
    country: 'Itália',
    image: '/src/assets/images/card_roma_coliseu_italia_1797199048106.jpg',
    imageAlt: 'Coliseu de Roma, Itália, iluminado pela luz dourada do pôr do sol',
    category: 'packages',
    modalities: ['passagens', 'hoteis', 'pacotes'],
    highlights: [
      'Acesso prioritário ao Coliseu e Fórum Romano',
      'Hospedagem central bem avaliada com café da manhã',
      'Comparação transparente de voos e estadia sem taxas ocultas',
    ],
  },
  {
    id: 'piramides-egito',
    title: 'Pirâmides do Egito',
    duration: '4 dias / 3 noites',
    stay: 'Hotel 5 estrelas | Café da manhã',
    price: 399,
    originalPrice: 599,
    country: 'Egito',
    image: '/src/assets/images/card_piramides_egito_1797199046672.jpg',
    imageAlt: 'Grandes Pirâmides de Gizé no Egito durante o entardecer no deserto',
    category: 'last-minute',
    modalities: ['hoteis', 'pacotes'],
    highlights: [
      'Passeio guiado ao Planalto de Gizé e Esfinge',
      'Hotel 5 estrelas no Cairo com café da manhã incluso',
      'Cancelamento flexível e suporte completo ao viajante',
    ],
  },
  {
    id: 'taj-mahal-india',
    title: 'Taj Mahal, Índia',
    duration: '3 dias / 2 noites',
    stay: 'Hotel confortável | Café da manhã',
    price: 299,
    originalPrice: 599,
    country: 'Índia',
    image: '/src/assets/images/card_taj_mahal_india_1797199048314.jpg',
    imageAlt: 'Taj Mahal em Agra, Índia, refletido na piscina principal',
    category: 'family',
    modalities: ['passagens', 'pacotes'],
    highlights: [
      'Entrada programada no início da manhã ao Taj Mahal',
      'Hotel confortável em Agra com café da manhã diário',
      'Translado privativo e opções econômicas de voo',
    ],
  },
  {
    id: 'istambul-turquia',
    title: 'Istambul, Turquia',
    duration: '5 dias / 4 noites',
    stay: 'Hotel 4 estrelas | Café da manhã',
    price: 499,
    originalPrice: 699,
    country: 'Turquia',
    image: '/src/assets/images/card_istambul_turquia_1797199047997.jpg',
    imageAlt: 'Mesquita Azul e Bósforo em Istambul, Turquia, ao entardecer',
    category: 'packages',
    modalities: ['passagens', 'hoteis', 'pacotes'],
    highlights: [
      'Roteiro por Santa Sofia, Mesquita Azul e Grande Bazar',
      'Passeio de barco pelo Bósforo ao entardecer',
      'Hotel 4 estrelas em Sultanahmet com café da manhã',
    ],
  },
  {
    id: 'paris-franca',
    title: 'Paris, França',
    duration: '4 dias / 3 noites',
    stay: 'Hotel confortável | Café da manhã',
    price: 549,
    originalPrice: 749,
    country: 'França',
    image: '/src/assets/images/card_paris_franca_1797199048525.jpg',
    imageAlt: 'Torre Eiffel e Rio Sena em Paris, França, ao pôr do sol',
    category: 'packages',
    modalities: ['passagens', 'hoteis', 'pacotes'],
    highlights: [
      'Passagem aérea e hospedagem perto da Torre Eiffel',
      'Passeio panorâmico pelo Rio Sena',
      'Café da manhã francês incluso na diária',
    ],
  },
  {
    id: 'bangkok-tailandia',
    title: 'Bangkok, Tailândia',
    duration: '6 dias / 5 noites',
    stay: 'Hotel 5 estrelas | Café da manhã',
    price: 459,
    originalPrice: 629,
    country: 'Tailândia',
    image: '/src/assets/images/card_bangkok_tailandia_1797199049946.jpg',
    imageAlt: 'Templo Wat Arun à beira do Rio Chao Phraya em Bangkok, Tailândia',
    category: 'family',
    modalities: ['hoteis', 'pacotes'],
    highlights: [
      'Visita guiada ao Templo Wat Arun e Grande Palácio',
      'Hotel 5 estrelas à beira do rio em Bangkok',
      'Café da manhã diário e traslado aeroporto-hotel',
    ],
  },
];

export const FEATURED_DESTINATION: DestinationItem = {
  id: 'paquistao-hiran-minar',
  country: 'PAQUISTÃO',
  landmark: 'Hiran Minar',
  image: '/src/assets/images/dest_paquistao_hiran_minar_1797199217524.jpg',
  imageAlt: 'Complexo histórico Hiran Minar em Sheikhupura, Paquistão, ao pôr do sol',
  description:
    'Explore paisagens incríveis, culturas fascinantes e destinos que merecem estar no seu roteiro.',
  featured: true,
  startingPrice: 349,
  bestSeason: 'Outubro – Março',
};

export const TOP_DESTINATIONS: DestinationItem[] = [
  {
    id: 'india-taj-mahal',
    country: 'ÍNDIA',
    landmark: 'Taj Mahal',
    image: '/src/assets/images/card_taj_mahal_india_1797199048314.jpg',
    imageAlt: 'Taj Mahal em Agra, Índia',
    startingPrice: 299,
    bestSeason: 'Novembro – Fevereiro',
  },
  {
    id: 'franca-torre-eiffel',
    country: 'FRANÇA',
    landmark: 'Torre Eiffel',
    image: '/src/assets/images/card_paris_franca_1797199048525.jpg',
    imageAlt: 'Torre Eiffel em Paris, França',
    startingPrice: 549,
    bestSeason: 'Abril – Outubro',
  },
  {
    id: 'turquia-santa-sofia',
    country: 'TURQUIA',
    landmark: 'Santa Sofia',
    image: '/src/assets/images/card_istambul_turquia_1797199047997.jpg',
    imageAlt: 'Santa Sofia e horizonte de Istambul, Turquia',
    startingPrice: 449,
    bestSeason: 'Abril – Novembro',
  },
  {
    id: 'italia-coliseu',
    country: 'ITÁLIA',
    landmark: 'Coliseu',
    image: '/src/assets/images/card_roma_coliseu_italia_1797199048106.jpg',
    imageAlt: 'Coliseu em Roma, Itália',
    startingPrice: 499,
    bestSeason: 'Maio – Setembro',
  },
  {
    id: 'canada-torre-cn',
    country: 'CANADÁ',
    landmark: 'Torre CN',
    image: '/src/assets/images/dest_canada_torre_cn_1797199217979.jpg',
    imageAlt: 'Torre CN e horizonte de Toronto, Canadá, ao pôr do sol',
    startingPrice: 599,
    bestSeason: 'Junho – Setembro',
  },
  {
    id: 'tailandia-wat-arun',
    country: 'TAILÂNDIA',
    landmark: 'Templo Wat Arun',
    image: '/src/assets/images/card_bangkok_tailandia_1797199049946.jpg',
    imageAlt: 'Templo Wat Arun em Bangkok, Tailândia',
    startingPrice: 429,
    bestSeason: 'Novembro – Março',
  },
];

export const EXTRA_DESTINATIONS: DestinationItem[] = [
  {
    id: 'japao-monte-fuji',
    country: 'JAPÃO',
    landmark: 'Monte Fuji',
    image: '/src/assets/images/dest_japao_monte_fuji_1797199217621.jpg',
    imageAlt: 'Monte Fuji refletido no lago ao pôr do sol, Japão',
    startingPrice: 799,
    bestSeason: 'Março – Maio',
  },
  {
    id: 'grecia-santorini',
    country: 'GRÉCIA',
    landmark: 'Santorini',
    image: '/src/assets/images/dest_grecia_santorini_1797199218721.jpg',
    imageAlt: 'Vila de Oia em Santorini, Grécia, ao entardecer',
    startingPrice: 649,
    bestSeason: 'Maio – Outubro',
  },
  {
    id: 'peru-machu-picchu',
    country: 'PERU',
    landmark: 'Machu Picchu',
    image: '/src/assets/images/dest_peru_machu_picchu_1797199218434.jpg',
    imageAlt: 'Cidadela inca de Machu Picchu nos Andes, Peru',
    startingPrice: 729,
    bestSeason: 'Abril – Outubro',
  },
  {
    id: 'suica-alpes',
    country: 'SUÍÇA',
    landmark: 'Alpes de Zermatt',
    image: '/src/assets/images/dest_suica_alpes_1797199219471.jpg',
    imageAlt: 'Monte Matterhorn e vila alpina de Zermatt, Suíça',
    startingPrice: 849,
    bestSeason: 'Dezembro – Março',
  },
];

export const WHY_TRAVEL_FEATURES: FeatureItem[] = [
  {
    id: 'melhores-precos',
    title: 'Melhores preços',
    description: 'Compare opções e encontre ofertas que cabem no seu bolso.',
    icon: 'shield',
  },
  {
    id: 'tudo-em-um-lugar',
    title: 'Tudo em um só lugar',
    description: 'Pesquise passagens, hotéis e viagens sem perder tempo.',
    icon: 'layers',
  },
  {
    id: 'busca-rapida',
    title: 'Busca rápida e fácil',
    description: 'Encontre opções e compare preços em poucos cliques.',
    icon: 'zap',
  },
  {
    id: 'escolha-confianca',
    title: 'Escolha com confiança',
    description: 'Mais informações para decidir onde e como viajar.',
    icon: 'award',
  },
];
