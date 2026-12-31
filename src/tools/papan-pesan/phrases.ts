// Ready-made emergency phrases in one file: every phrase in every language.
// Translations are short and plain; a reader who knows a language should
// check its line before relying on it. Add a language by adding a LANGS row
// and one key to each phrase.

export interface Lang {
  /** key used in PHRASES */
  code: string
  /** BCP-47 tag handed to speechSynthesis */
  speech: string
  /** name in its own language */
  name: string
  rtl?: boolean
}

export const LANGS: Lang[] = [
  { code: 'id', speech: 'id-ID', name: 'Indonesia' },
  { code: 'en', speech: 'en-US', name: 'English' },
  { code: 'ar', speech: 'ar-SA', name: 'العربية', rtl: true },
  { code: 'ja', speech: 'ja-JP', name: '日本語' },
  { code: 'zh', speech: 'zh-CN', name: '中文' },
  { code: 'es', speech: 'es-ES', name: 'Español' },
  { code: 'fr', speech: 'fr-FR', name: 'Français' },
  { code: 'de', speech: 'de-DE', name: 'Deutsch' },
]

export interface Phrase {
  id: string
  text: Record<string, string>
}

export const PHRASES: Phrase[] = [
  {
    id: 'ambulance',
    text: {
      id: 'Tolong panggil ambulans',
      en: 'Please call an ambulance',
      ar: 'من فضلك اتصل بالإسعاف',
      ja: '救急車を呼んでください',
      zh: '请叫救护车',
      es: 'Por favor, llame a una ambulancia',
      fr: 'Appelez une ambulance, s’il vous plaît',
      de: 'Bitte rufen Sie einen Krankenwagen',
    },
  },
  {
    id: 'police',
    text: {
      id: 'Tolong panggil polisi',
      en: 'Please call the police',
      ar: 'من فضلك اتصل بالشرطة',
      ja: '警察を呼んでください',
      zh: '请报警',
      es: 'Por favor, llame a la policía',
      fr: 'Appelez la police, s’il vous plaît',
      de: 'Bitte rufen Sie die Polizei',
    },
  },
  {
    id: 'help',
    text: {
      id: 'Saya butuh bantuan',
      en: 'I need help',
      ar: 'أحتاج إلى مساعدة',
      ja: '助けが必要です',
      zh: '我需要帮助',
      es: 'Necesito ayuda',
      fr: 'J’ai besoin d’aide',
      de: 'Ich brauche Hilfe',
    },
  },
  {
    id: 'doctor',
    text: {
      id: 'Saya butuh dokter',
      en: 'I need a doctor',
      ar: 'أحتاج إلى طبيب',
      ja: '医者が必要です',
      zh: '我需要医生',
      es: 'Necesito un médico',
      fr: 'J’ai besoin d’un médecin',
      de: 'Ich brauche einen Arzt',
    },
  },
  {
    id: 'allergy',
    text: {
      id: 'Saya punya alergi berat',
      en: 'I have a severe allergy',
      ar: 'لدي حساسية شديدة',
      ja: '重いアレルギーがあります',
      zh: '我有严重过敏',
      es: 'Tengo una alergia grave',
      fr: 'J’ai une allergie grave',
      de: 'Ich habe eine schwere Allergie',
    },
  },
  {
    id: 'deaf',
    text: {
      id: 'Saya tuli. Tolong tulis atau tunjukkan.',
      en: 'I am deaf. Please write or show me.',
      ar: 'أنا أصم. من فضلك اكتب أو أشر لي.',
      ja: '耳が聞こえません。書くか、見せてください。',
      zh: '我是聋人。请写下来或比划给我看。',
      es: 'Soy sordo. Por favor, escriba o muéstreme.',
      fr: 'Je suis sourd. Écrivez ou montrez-moi, s’il vous plaît.',
      de: 'Ich bin gehörlos. Bitte schreiben oder zeigen Sie es mir.',
    },
  },
  {
    id: 'mute',
    text: {
      id: 'Saya tidak bisa bicara',
      en: 'I cannot speak',
      ar: 'لا أستطيع الكلام',
      ja: '話すことができません',
      zh: '我不能说话',
      es: 'No puedo hablar',
      fr: 'Je ne peux pas parler',
      de: 'Ich kann nicht sprechen',
    },
  },
  {
    id: 'hospital',
    text: {
      id: 'Di mana rumah sakit terdekat?',
      en: 'Where is the nearest hospital?',
      ar: 'أين أقرب مستشفى؟',
      ja: '近くの病院はどこですか？',
      zh: '最近的医院在哪里？',
      es: '¿Dónde está el hospital más cercano?',
      fr: 'Où est l’hôpital le plus proche ?',
      de: 'Wo ist das nächste Krankenhaus?',
    },
  },
  {
    id: 'lost',
    text: {
      id: 'Saya tersesat',
      en: 'I am lost',
      ar: 'لقد تهت',
      ja: '道に迷いました',
      zh: '我迷路了',
      es: 'Estoy perdido',
      fr: 'Je suis perdu',
      de: 'Ich habe mich verirrt',
    },
  },
  {
    id: 'water',
    text: {
      id: 'Saya butuh air minum',
      en: 'I need drinking water',
      ar: 'أحتاج إلى ماء للشرب',
      ja: '飲み水が必要です',
      zh: '我需要饮用水',
      es: 'Necesito agua potable',
      fr: 'J’ai besoin d’eau potable',
      de: 'Ich brauche Trinkwasser',
    },
  },
  {
    id: 'understand',
    text: {
      id: 'Saya tidak mengerti bahasa ini',
      en: 'I do not understand this language',
      ar: 'لا أفهم هذه اللغة',
      ja: 'この言葉がわかりません',
      zh: '我听不懂这种语言',
      es: 'No entiendo este idioma',
      fr: 'Je ne comprends pas cette langue',
      de: 'Ich verstehe diese Sprache nicht',
    },
  },
  {
    id: 'slow',
    text: {
      id: 'Tolong bicara pelan-pelan',
      en: 'Please speak slowly',
      ar: 'من فضلك تحدث ببطء',
      ja: 'ゆっくり話してください',
      zh: '请说慢一点',
      es: 'Por favor, hable despacio',
      fr: 'Parlez lentement, s’il vous plaît',
      de: 'Bitte sprechen Sie langsam',
    },
  },
]

/** The installed voice for a BCP-47 tag (exact region first, then same language), or null. */
export function voiceFor<V extends { lang: string }>(voices: V[], tag: string): V | null {
  const want = tag.toLowerCase().replace('_', '-')
  const base = want.split('-')[0]
  const norm = (v: V) => v.lang.toLowerCase().replace('_', '-')
  return voices.find((v) => norm(v) === want) ?? voices.find((v) => norm(v).split('-')[0] === base) ?? null
}

/** Largest size in [lo, hi] for which `fits(size)` holds (binary search; `fits` must be monotone). */
export function fitSize(fits: (size: number) => boolean, lo: number, hi: number): number {
  let a = lo
  let b = hi
  while (b - a > 1) {
    const mid = Math.floor((a + b) / 2)
    if (fits(mid)) a = mid
    else b = mid
  }
  return fits(b) ? b : a
}
