import type { GrammarCategory, GrammarLesson, GrammarLevel } from '../types/grammar';
import { A1_PART1_LESSONS } from './a1/part1_nomen_pronomen';
import { A1_PART2_LESSONS } from './a1/part2_verben';
import { A1_PART3_LESSONS } from './a1/part3_kasus_praep_satzbau';
import { A1_PART4_LESSONS } from './a1/part4_neg_adj_konj_adv';
import { A1_PART5_LESSONS } from './a1/part5_zahlen_fragewoerter';
import { A2_PART1_LESSONS } from './a2/part1_nomen_pronomen';
import { A2_PART2_LESSONS } from './a2/part2_verben';
import { A2_PART3_LESSONS } from './a2/part3_kasus_adjektive';
import { A2_PART4_LESSONS } from './a2/part4_praepositionen';
import { A2_PART5_LESSONS } from './a2/part5_nebensaetze';
import { A2_PART6_LESSONS } from './a2/part6_konjunktionen_satzbau';
import { A2_PART7_LESSONS } from './a2/part7_adverbien_negation_wortbildung';

export interface GrammarSectionMeta {
  order: number;
  labelArabic: string;
  labelGerman: string;
  shortDesc: string;
}

export const A1_SECTIONS_ORDER: GrammarCategory[] = [
  'nomen_artikel',
  'pronomen',
  'verben',
  'kasus',
  'praepositionen',
  'satzbau',
  'negation',
  'adjektive',
  'konjunktionen',
  'adverbien',
  'zahlen_zeit',
  'fragewoerter',
];

export const A2_SECTIONS_ORDER: GrammarCategory[] = [
  'nomen_artikel',
  'pronomen',
  'verben',
  'kasus',
  'adjektive',
  'praepositionen',
  'nebensaetze',
  'konjunktionen',
  'satzbau',
  'adverbien',
  'negation',
  'wortbildung',
];

export const GRAMMAR_SECTIONS_ORDER: GrammarCategory[] = A1_SECTIONS_ORDER;

export const GRAMMAR_SECTIONS_BY_LEVEL: Record<GrammarLevel, GrammarCategory[]> = {
  A1: A1_SECTIONS_ORDER,
  A2: A2_SECTIONS_ORDER,
};

export const GRAMMAR_CATEGORY_META: Record<GrammarCategory, GrammarSectionMeta> = {
  nomen_artikel: {
    order: 1,
    labelArabic: 'الأسماء وأدوات التعريف',
    labelGerman: 'Nomen und Artikel',
    shortDesc: 'جنس الاسم، أدوات التعريف والتنكير والنفي، المفرد والجمع، والكتابة بحرف كبير.',
  },
  pronomen: {
    order: 2,
    labelArabic: 'الضمائر',
    labelGerman: 'Pronomen',
    shortDesc: 'الضمائر الشخصية في الرفع والنصب والداتيف، وأدوات الملكية والإشارة.',
  },
  verben: {
    order: 3,
    labelArabic: 'الأفعال',
    labelGerman: 'Verben',
    shortDesc: 'المصدر والمضارع، الأفعال الناقصة والمنفصلة والانعكاسية، والأمر، والماضي Perfekt و Präteritum.',
  },
  kasus: {
    order: 4,
    labelArabic: 'الحالات الإعرابية',
    labelGerman: 'Kasus',
    shortDesc: 'حالات Nominativ و Akkusativ و Dativ وتصريف الأدوات والملكية خلالها.',
  },
  praepositionen: {
    order: 5,
    labelArabic: 'حروف الجر',
    labelGerman: 'Präpositionen',
    shortDesc: 'حروف الجر مع النصب والداتيف، الحروف ثنائية الحالة، حروف المكان والزمان والدمج.',
  },
  satzbau: {
    order: 6,
    labelArabic: 'تكوين الجمل',
    labelGerman: 'Satzbau',
    shortDesc: 'الفعل في الموقع الثاني، الإطار الفعلي، التقديم، الأسئلة، والأمر، وترتيب الكلمات.',
  },
  negation: {
    order: 7,
    labelArabic: 'النفي',
    labelGerman: 'Negation',
    shortDesc: 'النفي باستخدام nicht و kein وموقع nicht والرد بـ Ja, Nein, Doch.',
  },
  adjektive: {
    order: 8,
    labelArabic: 'الصفات',
    labelGerman: 'Adjektive',
    shortDesc: 'الصفات الخبرية والحالية، أساسيات التصريف، المقارنة والتفضيل، والتعبير بـ gern.',
  },
  konjunktionen: {
    order: 9,
    labelArabic: 'أدوات الربط',
    labelGerman: 'Konjunktionen',
    shortDesc: 'ربط الجمل والكلمات باستخدام und, oder, aber, denn, sondern.',
  },
  adverbien: {
    order: 10,
    labelArabic: 'الظروف',
    labelGerman: 'Adverbien',
    shortDesc: 'ظروف الزمان والمكان والطريقة والتكرار وظروف الدرجة مثل sehr و zu.',
  },
  zahlen_zeit: {
    order: 11,
    labelArabic: 'الأعداد والوقت',
    labelGerman: 'Zahlen und Zeit',
    shortDesc: 'الأعداد الأصلية والترتيبية، الساعة، التاريخ، الكميات، والتعبيرات الزمنية.',
  },
  fragewoerter: {
    order: 12,
    labelArabic: 'أدوات الاستفهام',
    labelGerman: 'Fragewörter',
    shortDesc: 'جميع أدوات السؤال في A1 من Wer و Was و Wo حتى Welcher و Wen و Wem.',
  },
  nebensaetze: {
    order: 7,
    labelArabic: 'الجمل الفرعية',
    labelGerman: 'Nebensätze',
    shortDesc: 'بناء الجمل التابعة بالروابط السببية والزمنية والشرطية والوصول والمصدرية.',
  },
  wortbildung: {
    order: 12,
    labelArabic: 'تكوين الكلمات',
    labelGerman: 'Wortbildung',
    shortDesc: 'البادئات واللواحق، نحت الأسماء والصفات، الأفعال المركبة، وأسماء التصغير.',
  },
};

export const A2_CATEGORY_META_OVERRIDES: Partial<Record<GrammarCategory, GrammarSectionMeta>> = {
  nomen_artikel: {
    order: 1,
    labelArabic: 'الأسماء وأدوات التعريف',
    labelGerman: 'Nomen und Artikel',
    shortDesc: 'تصريف الأسماء الضعيفة (N-Deklination)، ملكية أسماء العلم، الأسماء المركبة، والاشتقاق والتحويل.',
  },
  pronomen: {
    order: 2,
    labelArabic: 'الضمائر',
    labelGerman: 'Pronomen',
    shortDesc: 'الضمائر الانعكاسية في النصب والداتيف، ضمائر الملكية والوصل والتبادلية والبدائل النحوية.',
  },
  verben: {
    order: 3,
    labelArabic: 'الأفعال والأزمنة',
    labelGerman: 'Verben und Zeitformen',
    shortDesc: 'التوسع في Perfekt و Präteritum والمستقبل Futur I، المصادر بـ zu، الصيغة الافتراضية Konjunktiv II، والمبني للمجهول.',
  },
  kasus: {
    order: 4,
    labelArabic: 'الحالات الإعرابية',
    labelGerman: 'Kasus',
    shortDesc: 'التمييز الدقيق بين Akkusativ و Dativ، أساسيات Genitiv، وترتيب المفعولين داخل الجملة.',
  },
  adjektive: {
    order: 5,
    labelArabic: 'الصفات',
    labelGerman: 'Adjektive',
    shortDesc: 'التصريف الكامل للصفات بعد أدوات التعريف والتنكير وبدون أداة، والمقارنة والتفضيل المتقدم.',
  },
  praepositionen: {
    order: 6,
    labelArabic: 'حروف الجر',
    labelGerman: 'Präpositionen',
    shortDesc: 'توسيع الحروف ثنائية الحالة، الحروف الزمنية والمكانية المتقدمة، وحروف الجر مع Genitiv.',
  },
  nebensaetze: {
    order: 7,
    labelArabic: 'الجمل الفرعية',
    labelGerman: 'Nebensätze',
    shortDesc: 'الجمل الفرعية مع weil, dass, wenn, als, obwohl, damit وجمل الوصل في الرفع والنصب والداتيف.',
  },
  konjunktionen: {
    order: 8,
    labelArabic: 'أدوات الربط',
    labelGerman: 'Konjunktionen und Konnektoren',
    shortDesc: 'الروابط الظرفية والسببية (deshalb, trotzdem) والروابط المزدوجة مثل sowohl... als auch و weder... noch.',
  },
  satzbau: {
    order: 9,
    labelArabic: 'تركيب الجمل',
    labelGerman: 'Satzbau',
    shortDesc: 'تفاعل الجملة الرئيسية والفرعية، قاعدة TeKaMoLo، التقديم في Vorfeld، وترتيب الضمائر والمصادر.',
  },
  adverbien: {
    order: 10,
    labelArabic: 'الظروف',
    labelGerman: 'Adverbien',
    shortDesc: 'الظروف الضميرية da-/wo-، ظروف الاتجاه hin و her، والظروف الزمنية والربطية وجسيمات التخفيف.',
  },
  negation: {
    order: 11,
    labelArabic: 'النفي',
    labelGerman: 'Negation',
    shortDesc: 'التعبيرات النفيية المتقدمة: noch nicht, nicht mehr, kein... mehr, niemand, nichts, nirgendwo ونفي الجملة.',
  },
  wortbildung: {
    order: 12,
    labelArabic: 'تكوين الكلمات',
    labelGerman: 'Wortbildung',
    shortDesc: 'البادئات واللواحق الشائعة، تكوين الأسماء والصفات، الأفعال القابلة وغير القابلة للانفصال، والتصغير بـ -chen/-lein.',
  },
};

export function getGrammarSectionMeta(level: GrammarLevel, category: GrammarCategory): GrammarSectionMeta {
  if (level === 'A2' && A2_CATEGORY_META_OVERRIDES[category]) {
    return A2_CATEGORY_META_OVERRIDES[category]!;
  }
  return GRAMMAR_CATEGORY_META[category];
}

export const GRAMMAR_LEVEL_LABELS: Record<GrammarLevel, string> = {
  A1: 'A1 · المنهج التأسيسي الشامل',
  A2: 'A2 · التوسع وبناء الجمل المركبة',
};

export interface GrammarLevelComparisonRow {
  topicArabic: string;
  a1Summary: string;
  a2Summary: string;
}

export const A1_VS_A2_COMPARISON: GrammarLevelComparisonRow[] = [
  {
    topicArabic: 'الأزمنة',
    a1Summary: 'Präsens، أساسيات Perfekt، و Präteritum مع sein / haben',
    a2Summary: 'التوسع في Perfekt، و Präteritum للأفعال الشائعة والناقصة، وزمن المستقبل Futur I',
  },
  {
    topicArabic: 'الحالات الإعرابية',
    a1Summary: 'Nominativ، Akkusativ، Dativ بشكل أساسي وتدريجي',
    a2Summary: 'إتقان التمييز بين Akkusativ و Dativ مع ترتيب المفعولين وأساسيات Genitiv',
  },
  {
    topicArabic: 'الصفات',
    a1Summary: 'الصفات الخبرية البسيطة بدون تصريف ومقدمة للمقارنة',
    a2Summary: 'التصريف الكامل للصفات في كل الحالات (مع أداة معرفة، نكرة، وبدون أداة) والمقارنة المتقدمة',
  },
  {
    topicArabic: 'الجمل',
    a1Summary: 'جمل بسيطة ومركبة بربط مباشر (und, aber, denn)',
    a2Summary: 'الجمل الفرعية الكاملة (weil, dass, wenn, als, obwohl) وجمل الوصل Relativsätze',
  },
  {
    topicArabic: 'الأفعال',
    a1Summary: 'أفعال ناقصة، منفصلة، وأفعال انعكاسية أساسية',
    a2Summary: 'أفعال مرتبطة بحروف جر ثابتة، مصدر مع zu وبدون zu، و استخدامات werden و lassen',
  },
  {
    topicArabic: 'المبني للمجهول',
    a1Summary: 'غير موجود في منهج A1',
    a2Summary: 'أساسيات المبني للمجهول في المضارع (Passiv im Präsens: werden + Partizip II)',
  },
  {
    topicArabic: 'Konjunktiv II',
    a1Summary: 'غير موجود عدا صيغة الطلب البسيطة (möchten)',
    a2Summary: 'التمني والطلب المهذب والافتراض باستخدام hätte و wäre و würde والأفعال الناقصة',
  },
  {
    topicArabic: 'أدوات الربط',
    a1Summary: 'روابط أساسية بدون تغيير ترتيب الفعل (ADUSO)',
    a2Summary: 'روابط ظرفية تقلب الفعل (deshalb, trotzdem) وروابط مزدوجة (sowohl... als auch...)',
  },
];

export const GRAMMAR_LESSONS: GrammarLesson[] = [
  ...A1_PART1_LESSONS,
  ...A1_PART2_LESSONS,
  ...A1_PART3_LESSONS,
  ...A1_PART4_LESSONS,
  ...A1_PART5_LESSONS,
  ...A2_PART1_LESSONS,
  ...A2_PART2_LESSONS,
  ...A2_PART3_LESSONS,
  ...A2_PART4_LESSONS,
  ...A2_PART5_LESSONS,
  ...A2_PART6_LESSONS,
  ...A2_PART7_LESSONS,
];

export function getGrammarLessonsByLevel(level: GrammarLevel): GrammarLesson[] {
  return GRAMMAR_LESSONS.filter((lesson) => lesson.level === level);
}

