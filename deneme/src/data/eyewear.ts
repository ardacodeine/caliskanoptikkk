export type ModelId =
  | 'aviator'
  | 'wayfarer'
  | 'clubmaster'
  | 'kedi-gozu'
  | 'altigen'
  | 'dikdortgen';

export type LensOption =
  | 'Güneş camı'
  | 'Numaralı cam'
  | 'Mavi ışık filtreli cam'
  | 'Sadece çerçeve';

export type FaceShapeId = 'oval' | 'yuvarlak' | 'kare' | 'kalp' | 'uzun';

export type SlideId =
  | 'anasayfa'
  | 'vitrin'
  | 'model-bul'
  | 'satin-alma'
  | 'hizmetler'
  | 'hakkimizda'
  | 'iletisim';

export interface FrameFinish {
  id: string;
  name: string;
  swatch: string;
  frameHex: string;
  accentHex: string;
  metalness: number;
  roughness: number;
  isAcetate?: boolean;
}

export interface PhotoAngleView {
  key: 'front' | 'q1' | 'side' | 'back' | 'side-mirror' | 'q2' | 'top';
  src: string;
  label: string;
  deg: number;
  flip?: boolean;
}

export interface EyewearModel {
  id: ModelId;
  ad: string;
  ozet: string;
  yuz: string;
  mal: string;
  use: string;
  fiyat: number;
  code: string;
  dimensions: string;
  weightGrams: number;
  category: 'metal' | 'asetat' | 'karma';
  finishes: FrameFinish[];
  defaultLens: LensOption;
  views: PhotoAngleView[];
}

export interface LensSpec {
  name: LensOption;
  summary: string;
  uvProtection: string;
  blueLightFilter: string;
  lightTransmission: string;
  tintHex: string;
  opacity: number;
  reflectivity: number;
  recommendedFor: string;
}

// GitHub Pages gibi alt adreste yayında da çalışması için BASE_URL kullanılır
const BASE = import.meta.env.BASE_URL;

export const LOGO_SRC = `${BASE}assets/aistudio/_ALI_KAN_9b338f2b.png`;

export const CONTACT = {
  brand: 'Çalışkan Optik',
  address: 'Cevizli Mah. Olay Çıkmazı Sokak',
  phoneDisplay: '+90 555 041 48 50',
  phoneRaw: '905550414850',
  phoneHref: 'tel:+905550414850',
  email: 'celalardaarslan0@gmail.com',
  instagramHandle: '@aysezeyc',
  instagramUrl: 'https://www.instagram.com/aysezeyc',
} as const;

export const SLIDES: { id: SlideId; label: string; index: string }[] = [
  { id: 'anasayfa', label: 'Ana sayfa', index: '01' },
  { id: 'vitrin', label: 'Koleksiyon', index: '02' },
  { id: 'model-bul', label: 'Size uygun model', index: '03' },
  { id: 'satin-alma', label: 'Satın alma', index: '04' },
  { id: 'hizmetler', label: 'Hizmetler', index: '05' },
  { id: 'hakkimizda', label: 'Hakkımızda', index: '06' },
  { id: 'iletisim', label: 'İletişim', index: '07' },
];

export const LENS_OPTIONS: LensOption[] = [
  'Güneş camı',
  'Numaralı cam',
  'Mavi ışık filtreli cam',
  'Sadece çerçeve',
];

export const LENS_SPECS: Record<LensOption, LensSpec> = {
  'Güneş camı': {
    name: 'Güneş camı',
    summary: 'Yüksek kontrastlı UV400 polarize koruma ve yansıma önleyici arka kaplama.',
    uvProtection: '%100 UV400',
    blueLightFilter: '%82',
    lightTransmission: '%16',
    tintHex: '#2A1D16',
    opacity: 0.72,
    reflectivity: 0.9,
    recommendedFor: 'Açık hava ve sürüş',
  },
  'Numaralı cam': {
    name: 'Numaralı cam',
    summary: 'İnceltilmiş asferik organik cam, su itici ve çizilmeye dirençli çok katmanlı kaplama.',
    uvProtection: '%100 UV400',
    blueLightFilter: '%24',
    lightTransmission: '%98.5',
    tintHex: '#F3ECE4',
    opacity: 0.16,
    reflectivity: 0.55,
    recommendedFor: 'Gün boyu net görüş',
  },
  'Mavi ışık filtreli cam': {
    name: 'Mavi ışık filtreli cam',
    summary: '400–455 nm ekran spektrumunu dengeleyen sıcak antirefle optik filtre.',
    uvProtection: '%100 UV400',
    blueLightFilter: '%68',
    lightTransmission: '%92',
    tintHex: '#D6B892',
    opacity: 0.24,
    reflectivity: 0.72,
    recommendedFor: 'Ekran ve ofis ortamı',
  },
  'Sadece çerçeve': {
    name: 'Sadece çerçeve',
    summary: 'Optik demonstrasyon camı ile teslim; mağazada kişisel reçetenize göre hazırlanır.',
    uvProtection: 'Standart',
    blueLightFilter: '%0',
    lightTransmission: '%99',
    tintHex: '#FAF7F2',
    opacity: 0.1,
    reflectivity: 0.35,
    recommendedFor: 'Mağazada özel cam montajı',
  },
};

function buildViews(id: ModelId, hasQ2 = true): PhotoAngleView[] {
  return [
    { key: 'front', src: `${BASE}assets/models/${id}-front.jpg`, label: 'Önden', deg: 0 },
    { key: 'q1', src: `${BASE}assets/models/${id}-q1.jpg`, label: 'Çapraz', deg: 40 },
    { key: 'side', src: `${BASE}assets/models/${id}-side.jpg`, label: 'Yandan', deg: 90 },
    { key: 'back', src: `${BASE}assets/models/${id}-back.jpg`, label: 'Arkadan', deg: 180 },
    {
      key: 'side-mirror',
      src: `${BASE}assets/models/${id}-side.jpg`,
      label: 'Yandan',
      deg: 270,
      flip: true,
    },
    hasQ2
      ? { key: 'q2', src: `${BASE}assets/models/${id}-q2.jpg`, label: 'Çapraz', deg: 325 }
      : {
          key: 'q2',
          src: `${BASE}assets/models/${id}-q1.jpg`,
          label: 'Çapraz',
          deg: 325,
          flip: true,
        },
    { key: 'top', src: `${BASE}assets/models/${id}-top.jpg`, label: 'Üstten', deg: 0 },
  ];
}

export const MODELS: EyewearModel[] = [
  {
    id: 'aviator',
    ad: 'Aviator (pilot)',
    ozet: 'Damla biçimli, ince metal çerçeve.',
    yuz: 'Oval ve kare yüzler',
    mal: 'Metal, ince sap',
    use: 'Güneş gözlüğü olarak da numaralı cam ile de kullanılır. Hafif yapısı gün boyu rahatlık sağlar.',
    fiyat: 3490,
    code: 'CZ-01',
    dimensions: '58 □ 14 — 142',
    weightGrams: 18,
    category: 'metal',
    defaultLens: 'Güneş camı',
    finishes: [
      {
        id: 'eski-altin',
        name: 'Fırçalanmış Bronz',
        swatch: '#A67C52',
        frameHex: '#B1895E',
        accentHex: '#4E3728',
        metalness: 0.9,
        roughness: 0.22,
      },
      {
        id: 'espresso-metal',
        name: 'Espresso Metal',
        swatch: '#3B2820',
        frameHex: '#3B2820',
        accentHex: '#9E6E46',
        metalness: 0.82,
        roughness: 0.28,
      },
      {
        id: 'sampanya-titanyum',
        name: 'Şampanya Titanyum',
        swatch: '#C8B9A6',
        frameHex: '#CFC1AF',
        accentHex: '#5A4336',
        metalness: 0.88,
        roughness: 0.2,
      },
    ],
    views: buildViews('aviator', true),
  },
  {
    id: 'wayfarer',
    ad: 'Wayfarer',
    ozet: 'Kalın asetat, hafif yamuk hatlar.',
    yuz: 'Oval, uzun ve kalp yüzler',
    mal: 'Asetat',
    use: 'Türkiye’de en çok görülen klasiklerden. Gündelik ve iş ortamında aynı rahatlıkla taşınır.',
    fiyat: 3290,
    code: 'CZ-02',
    dimensions: '52 □ 20 — 145',
    weightGrams: 28,
    category: 'asetat',
    defaultLens: 'Güneş camı',
    finishes: [
      {
        id: 'koyu-espresso',
        name: 'Koyu Espresso Asetat',
        swatch: '#2C1D17',
        frameHex: '#2C1D17',
        accentHex: '#B68A5E',
        metalness: 0.14,
        roughness: 0.2,
        isAcetate: true,
      },
      {
        id: 'havana-kahve',
        name: 'Havana Kahve',
        swatch: '#6B4429',
        frameHex: '#6B4429',
        accentHex: '#D1A97B',
        metalness: 0.12,
        roughness: 0.24,
        isAcetate: true,
      },
      {
        id: 'kum-asetat',
        name: 'Sıcak Kum Asetat',
        swatch: '#B9A694',
        frameHex: '#B9A694',
        accentHex: '#3A261E',
        metalness: 0.1,
        roughness: 0.22,
        isAcetate: true,
      },
    ],
    views: buildViews('wayfarer', true),
  },
  {
    id: 'clubmaster',
    ad: 'Clubmaster',
    ozet: 'Kalın üst kaş çizgisi, yarım çerçeve.',
    yuz: 'Yuvarlak ve oval yüzler',
    mal: 'Asetat ve metal karışımı',
    use: 'Retro ve düzgün bir görünüm verir. Ofis ve okul için sık tercih edilir.',
    fiyat: 3390,
    code: 'CZ-03',
    dimensions: '51 □ 21 — 145',
    weightGrams: 24,
    category: 'karma',
    defaultLens: 'Numaralı cam',
    finishes: [
      {
        id: 'espresso-bronz',
        name: 'Espresso & Bronz',
        swatch: '#3D271E',
        frameHex: '#332018',
        accentHex: '#B99265',
        metalness: 0.25,
        roughness: 0.22,
        isAcetate: true,
      },
      {
        id: 'ceviz-altin',
        name: 'Ceviz & Mat Altın',
        swatch: '#754C30',
        frameHex: '#6C452B',
        accentHex: '#C5A274',
        metalness: 0.22,
        roughness: 0.24,
        isAcetate: true,
      },
      {
        id: 'antrasit-tas',
        name: 'Antrasit & Gümüş',
        swatch: '#343638',
        frameHex: '#2B2D2F',
        accentHex: '#B8B5B0',
        metalness: 0.3,
        roughness: 0.26,
        isAcetate: true,
      },
    ],
    views: buildViews('clubmaster', true),
  },
  {
    id: 'kedi-gozu',
    ad: 'Kedi gözü',
    ozet: 'Dış köşeleri yukarı kalkık kadın modeli.',
    yuz: 'Yuvarlak ve kalp yüzler',
    mal: 'Asetat',
    use: 'Elmacık kemiklerini öne çıkarır. Şık görünüm isteyenler için uygundur.',
    fiyat: 3190,
    code: 'CZ-04',
    dimensions: '53 □ 17 — 142',
    weightGrams: 25,
    category: 'asetat',
    defaultLens: 'Güneş camı',
    finishes: [
      {
        id: 'bordo-kahve',
        name: 'Kavrulmuş Kahve',
        swatch: '#4A2B22',
        frameHex: '#4A2B22',
        accentHex: '#C89B6C',
        metalness: 0.14,
        roughness: 0.18,
        isAcetate: true,
      },
      {
        id: 'krem-fildisi',
        name: 'Krem Fildişi',
        swatch: '#D8CEC2',
        frameHex: '#D8CEC2',
        accentHex: '#6E4C35',
        metalness: 0.1,
        roughness: 0.2,
        isAcetate: true,
      },
      {
        id: 'gece-espresso',
        name: 'Gece Espresso',
        swatch: '#231712',
        frameHex: '#231712',
        accentHex: '#B88D60',
        metalness: 0.15,
        roughness: 0.19,
        isAcetate: true,
      },
    ],
    views: buildViews('kedi-gozu', true),
  },
  {
    id: 'altigen',
    ad: 'Altıgen (hexagonal)',
    ozet: 'Çokgen hatlı ince metal çerçeve.',
    yuz: 'Yuvarlak ve oval yüzler',
    mal: 'Metal, ince sap',
    use: 'Köşeli hatları yuvarlak yüzlere yapı kazandırır. Hafif metal yapısı ve degrade camlarıyla gün boyu rahat taşınır.',
    fiyat: 2990,
    code: 'CZ-05',
    dimensions: '51 □ 20 — 145',
    weightGrams: 16,
    category: 'metal',
    defaultLens: 'Güneş camı',
    finishes: [
      {
        id: 'altin-bronz',
        name: 'İnce Altın Bronz',
        swatch: '#B48D5E',
        frameHex: '#B89060',
        accentHex: '#463125',
        metalness: 0.92,
        roughness: 0.19,
      },
      {
        id: 'bakir-kahve',
        name: 'Bakır Kahve',
        swatch: '#8A5B3E',
        frameHex: '#8A5B3E',
        accentHex: '#35221A',
        metalness: 0.88,
        roughness: 0.24,
      },
      {
        id: 'mat-espresso',
        name: 'Mat Espresso',
        swatch: '#38261E',
        frameHex: '#38261E',
        accentHex: '#B89060',
        metalness: 0.8,
        roughness: 0.34,
      },
    ],
    views: buildViews('altigen', false),
  },
  {
    id: 'dikdortgen',
    ad: 'Dikdörtgen (ince metal)',
    ozet: 'İnce siyah metal, dikdörtgen camlar.',
    yuz: 'Oval ve yuvarlak yüzler',
    mal: 'İnce metal',
    use: 'Sade ve hafif görünümüyle ofis ve günlük kullanım için uygundur. Köşeli hatlar yüz hatlarını belirginleştirir.',
    fiyat: 2790,
    code: 'CZ-06',
    dimensions: '54 □ 17 — 144',
    weightGrams: 15,
    category: 'metal',
    defaultLens: 'Mavi ışık filtreli cam',
    finishes: [
      {
        id: 'siyah-metal',
        name: 'İnce Siyah Metal',
        swatch: '#262423',
        frameHex: '#252322',
        accentHex: '#8C6B50',
        metalness: 0.84,
        roughness: 0.28,
      },
      {
        id: 'eskitme-bronz',
        name: 'Eskitme Bronz',
        swatch: '#8C6A4A',
        frameHex: '#8C6A4A',
        accentHex: '#2F1F18',
        metalness: 0.88,
        roughness: 0.24,
      },
      {
        id: 'titanyum-tas',
        name: 'Titanyum Taş',
        swatch: '#9D938A',
        frameHex: '#9D938A',
        accentHex: '#3D2A21',
        metalness: 0.86,
        roughness: 0.22,
      },
    ],
    views: buildViews('dikdortgen', true),
  },
];

export interface FaceShapeOption {
  id: FaceShapeId;
  ad: string;
  key: string;
  desc: string;
}

export const FACE_SHAPES: FaceShapeOption[] = [
  {
    id: 'oval',
    ad: 'Oval',
    key: 'oval',
    desc: 'Dengeli oranlara sahip; hemen her çerçeve formuyla uyumludur.',
  },
  {
    id: 'yuvarlak',
    ad: 'Yuvarlak',
    key: 'yuvarlak',
    desc: 'Köşeli ve geometrik hatlar yüz çizgisini belirginleştirir.',
  },
  {
    id: 'kare',
    ad: 'Kare',
    key: 'kare',
    desc: 'Yumuşak damla ve ince metal hatlar çene çizgisini dengeler.',
  },
  {
    id: 'kalp',
    ad: 'Kalp',
    key: 'kalp',
    desc: 'Yukarı açılan veya dengeli alt hatlı çerçeveler alnı yumuşatır.',
  },
  {
    id: 'uzun',
    ad: 'Uzun',
    key: 'uzun',
    desc: 'Belirgin asetat ve geniş dikey formlar oran dengesi kurar.',
  },
];

export const PURCHASE_STEPS = [
  {
    num: '1',
    title: 'Modeli seçin',
    desc: 'Koleksiyondan modeli inceleyin ve 3 boyutlu görünümde her açıdan bakın.',
  },
  {
    num: '2',
    title: 'Camı belirleyin',
    desc: 'Güneş, numaralı veya mavi ışık filtreli cam seçin. Numaralı camlar için mağazada ölçüm yapılır.',
  },
  {
    num: '3',
    title: 'Siparişi gönderin',
    desc: 'Sepetinizi WhatsApp veya e-posta ile iletin. Mağazamız onay için sizi arar.',
  },
];

export const SERVICES = [
  {
    code: '01',
    title: 'Göz muayenesi',
    desc: 'Numara ölçümü ve görme kontrolü, sonuçlarınız size açıkça anlatılır.',
    detail: 'Otorefraktometre, odak ekseni ve uzak-yakın görme keskinliği kontrolü',
  },
  {
    code: '02',
    title: 'Cam ve lens',
    desc: 'İnce camlar, mavi ışık filtreli camlar, günlük ve aylık kontak lensler.',
    detail: '1.60 / 1.67 / 1.74 inceltilmiş optik camlar ve nefes alan silikon hidrojel lensler',
  },
  {
    code: '03',
    title: 'Çerçeve ayarı',
    desc: 'Burun ve kulak desteği, vida sıkma ve hizalama.',
    detail: 'Termal asetat form ayarı, burun pedi dengelemesi ve simetri kalibrasyonu',
  },
  {
    code: '04',
    title: 'Onarım ve temizlik',
    desc: 'Kırık sap, gevşek menteşe ve çizik kontrolü.',
    detail: 'Ultrasonik banyo temizliği, menteşe yenileme ve titanyum kaynak onarımı',
  },
];

export function formatPrice(amount: number): string {
  return `${amount.toLocaleString('tr-TR')} ₺`;
}

export function isValidPhone(value: string): boolean {
  const digits = value.replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 15;
}

export function getModelById(id: string): EyewearModel | undefined {
  return MODELS.find((m) => m.id === id);
}

export function getModelsForFace(face: FaceShapeId): EyewearModel[] {
  const key = FACE_SHAPES.find((f) => f.id === face)?.key ?? face;
  return MODELS.filter((m) => m.yuz.toLocaleLowerCase('tr-TR').includes(key));
}
