export type Dialect = 'egyptian' | 'shami' | 'khaleeji';

export interface Country {
  code: string;
  name: string;
  nameAr: string;
  flag: string;
  dialect: Dialect;
}

export const COUNTRIES: Country[] = [
  { code: 'EG', name: 'Egypt', nameAr: 'مصر', flag: '🇪🇬', dialect: 'egyptian' },
  { code: 'SA', name: 'Saudi Arabia', nameAr: 'السعودية', flag: '🇸🇦', dialect: 'khaleeji' },
  { code: 'AE', name: 'UAE', nameAr: 'الإمارات', flag: '🇦🇪', dialect: 'khaleeji' },
  { code: 'LB', name: 'Lebanon', nameAr: 'لبنان', flag: '🇱🇧', dialect: 'shami' },
  { code: 'SY', name: 'Syria', nameAr: 'سوريا', flag: '🇸🇾', dialect: 'shami' },
  { code: 'JO', name: 'Jordan', nameAr: 'الأردن', flag: '🇯🇴', dialect: 'shami' },
  { code: 'KW', name: 'Kuwait', nameAr: 'الكويت', flag: '🇰🇼', dialect: 'khaleeji' },
  { code: 'QA', name: 'Qatar', nameAr: 'قطر', flag: '🇶🇦', dialect: 'khaleeji' },
  { code: 'BH', name: 'Bahrain', nameAr: 'البحرين', flag: '🇧🇭', dialect: 'khaleeji' },
  { code: 'OM', name: 'Oman', nameAr: 'عُمان', flag: '🇴🇲', dialect: 'khaleeji' },
  { code: 'PS', name: 'Palestine', nameAr: 'فلسطين', flag: '🇵🇸', dialect: 'shami' },
  { code: 'IQ', name: 'Iraq', nameAr: 'العراق', flag: '🇮🇶', dialect: 'khaleeji' },
];

export interface DialectStrings {
  greeting: (name: string) => string;
  morningGreeting: (name: string) => string;
  mama: string;
  baba: string;
  teta: string;
  sido: string;
  khalo: string;
  khalto: string;
  typeHint: string;
  voiceHint: string;
}

export const DIALECT_STRINGS: Record<Dialect, DialectStrings> = {
  egyptian: {
    greeting: (name) => `أهلاً يا ${name} ❤️`,
    morningGreeting: (name) => `صباح الخير يا ${name}`,
    mama: 'ماما',
    baba: 'بابا',
    teta: 'تيتا',
    sido: 'سيدو',
    khalo: 'خالو',
    khalto: 'خالتو',
    typeHint: 'اكتب لماما...',
    voiceHint: 'اضغط للتسجيل',
  },
  shami: {
    greeting: (name) => `أهلاً حبيبي ${name} ❤️`,
    morningGreeting: (name) => `صباح النور حبيبي ${name}`,
    mama: 'إمّو',
    baba: 'أبو',
    teta: 'ستو',
    sido: 'جدو',
    khalo: 'خالو',
    khalto: 'خالتو',
    typeHint: 'حكيلي...',
    voiceHint: 'دوس للتسجيل',
  },
  khaleeji: {
    greeting: (name) => `هلا يا ${name} ❤️`,
    morningGreeting: (name) => `صباحك فل يا ${name}`,
    mama: 'أمّي',
    baba: 'أبوي',
    teta: 'جدّتي',
    sido: 'جدّي',
    khalo: 'خالي',
    khalto: 'خالتي',
    typeHint: 'اكتب هنا...',
    voiceHint: 'اضغط للتسجيل',
  },
};

export interface FamilyMember {
  id: string;
  role: keyof DialectStrings;
  emoji: string;
  color: string;
  bgColor: string;
  locked: boolean;
  unread: number;
  lastMessage: string;
  lastMessageTime: string;
}

export const FAMILY_MEMBERS: FamilyMember[] = [
  {
    id: 'mama',
    role: 'mama',
    emoji: '👩‍🦳',
    color: '#C4542E',
    bgColor: '#FDE8E0',
    locked: false,
    unread: 3,
    lastMessage: 'أكلت إيه النهارده يا حبيبي؟',
    lastMessageTime: 'الآن',
  },
  {
    id: 'baba',
    role: 'baba',
    emoji: '👨‍🦳',
    color: '#6B4423',
    bgColor: '#F5E6D8',
    locked: false,
    unread: 0,
    lastMessage: 'روح نام بدري يا ابني',
    lastMessageTime: 'أمس',
  },
  {
    id: 'teta',
    role: 'teta',
    emoji: '👵',
    color: '#7A8B6F',
    bgColor: '#E8F0E4',
    locked: false,
    unread: 1,
    lastMessage: 'تعال اتغدى عندي',
    lastMessageTime: '٢ أيام',
  },
  {
    id: 'sido',
    role: 'sido',
    emoji: '👴',
    color: '#D4A574',
    bgColor: '#FBF0E0',
    locked: true,
    unread: 0,
    lastMessage: '',
    lastMessageTime: '',
  },
  {
    id: 'khalto',
    role: 'khalto',
    emoji: '👩',
    color: '#9B6B47',
    bgColor: '#F5E8DC',
    locked: true,
    unread: 0,
    lastMessage: '',
    lastMessageTime: '',
  },
  {
    id: 'khalo',
    role: 'khalo',
    emoji: '👨',
    color: '#7A8B6F',
    bgColor: '#E8F0E4',
    locked: true,
    unread: 0,
    lastMessage: '',
    lastMessageTime: '',
  },
];

export interface ChatMessage {
  id: string;
  text: string;
  isUser: boolean;
  time: string;
  isVoice?: boolean;
  duration?: string;
}

export const SAMPLE_MESSAGES: ChatMessage[] = [
  {
    id: '1',
    text: 'صباح الخير يا حبيبي ❤️ أكلت فطار؟',
    isUser: false,
    time: '٨:٠٠ ص',
  },
  {
    id: '2',
    text: 'لا ماما مش لاقي وقت',
    isUser: true,
    time: '٨:٣٠ ص',
  },
  {
    id: '3',
    text: 'ده مش صح يا ابني! الفطار أهم وجبة. اعمل بيضتين على الأقل وشوف صحتك',
    isUser: false,
    time: '٨:٣١ ص',
  },
  {
    id: '4',
    isVoice: true,
    duration: '٠:١٢',
    text: '',
    isUser: false,
    time: '٨:٣٢ ص',
  },
  {
    id: '5',
    text: 'حاضر ماما 😊',
    isUser: true,
    time: '٨:٤٥ ص',
  },
  {
    id: '6',
    text: 'ربنا يحميك يا نور عينيّ. متنساش الدواء لو عندك حاجة. وبلّغ لما توصل الشغل ✨',
    isUser: false,
    time: '٨:٤٦ ص',
  },
];
