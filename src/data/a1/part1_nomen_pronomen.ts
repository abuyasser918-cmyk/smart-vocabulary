import type { GrammarLesson } from '../../types/grammar';

export const A1_PART1_LESSONS: GrammarLesson[] = [
  // ==================== SECTION 1: NOMEN UND ARTIKEL (8) ====================
  {
    id: 'a1_01_genus',
    order: 1,
    level: 'A1',
    category: 'nomen_artikel',
    titleArabic: 'جنس الاسم: مذكر، مؤنث، محايد',
    titleGerman: 'Genus',
    summaryArabic: 'كل اسم في اللغة الألمانية ينتمي إلى أحد ثلاثة أجناس نحوية: مذكر (Maskulin)، مؤنث (Feminin)، أو محايد (Neutral).',
    keyFormula: 'der (مذكر · أزرق)  |  die (مؤنث · وردي)  |  das (محايد · أخضر)',
    explanationPoints: [
      {
        heading: 'الجنس النحوي لا يطابق العربية دائماً',
        body: 'في الألمانية، الشمس مؤنثة (die Sonne) والقمر مذكر (der Mond) والطفل محايد (das Kind). لذلك احفظ الاسم مع أداته منذ البداية.',
      },
      {
        heading: 'نهايات تساعدك على معرفة الجنس',
        body: 'المذكر غالباً ينتهي بـ -er (للمهن)، -ling، -ig، -or، كما أن الأيام والشهور والفصول مذكرة. المؤنث غالباً ينتهي بـ -ung, -heit, -keit, -schaft, -tät, -ion. المحايد ينتهي بـ -chen, -lein, -ment, -um.',
      },
      {
        heading: 'الأسماء المركبة تأخذ جنس الكلمة الأخيرة',
        body: 'في الكلمات المركبة مثل das Wörterbuch (قاموس) المكونة من Wörter + das Buch، يأخذ الاسم بأكمله أداة الكلمة الأخيرة (das).',
      },
    ],
    tables: [
      {
        titleArabic: 'أشهر الدلائل لمعرفة جنس الاسم في الألمانية',
        headers: ['الجنس النحوي', 'الأداة', 'دلائل ونهايات شائعة', 'أمثلة'],
        rows: [
          [
            { text: 'مذكر (Maskulin)', articleHint: 'der' },
            { text: 'der', articleHint: 'der', highlight: true },
            { text: 'الأيام، الشهور، الفصول، المهن -er، النهايات -ling / -or' },
            { text: 'der Montag, der Lehrer, der Motor', articleHint: 'der' },
          ],
          [
            { text: 'مؤنث (Feminin)', articleHint: 'die' },
            { text: 'die', articleHint: 'die', highlight: true },
            { text: 'النهايات -ung, -heit, -keit, -schaft, -tät, -tion' },
            { text: 'die Wohnung, die Freiheit, die Musik', articleHint: 'die' },
          ],
          [
            { text: 'محايد (Neutral)', articleHint: 'das' },
            { text: 'das', articleHint: 'das', highlight: true },
            { text: 'التصغير -chen / -lein، النهايات -ment, -um، المصادر كأسماء' },
            { text: 'das Mädchen, das Zentrum, das Essen', articleHint: 'das' },
          ],
        ],
      },
    ],
    examples: [
      {
        german: 'Der Sommer ist warm, die Natur ist schön und das Meer ist blau.',
        arabic: 'الصيف دافئ، والطبيعة جميلة، والبحر أزرق.',
        highlightToken: 'Der / die / das',
        grammarNote: 'الفصول مذكرة (der Sommer)، الطبيعة مؤنثة (die Natur)، البحر محايد (das Meer).',
        articleHint: 'der',
      },
      {
        german: 'Das Mädchen liest ein Buch in der Wohnung.',
        arabic: 'الفتاة تقرأ كتاباً في الشقة.',
        highlightToken: 'Das Mädchen / die Wohnung',
        grammarNote: 'كل كلمة تنتهي بـ -chen محايدة (das Mädchen)، وكل كلمة تنتهي بـ -ung مؤنثة (die Wohnung).',
        articleHint: 'das',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Die Mädchen spielt im Garten.',
        correct: 'Das Mädchen spielt im Garten.',
        whyArabic: 'رغم أن المعنى أنثى، فإن النهاية -chen تجعل الكلمة محايدة نحوياً (das Mädchen).',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['اسم'],
      helperLabelArabic: 'أسماء من قاموسك الشخصي مصنفة بالألوان حسب جنسها',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'ما أداة الكلمة المنتهية بـ (-ung): ___ Zeitung',
        sentenceWithBlank: '___ Zeitung ist aktuell.',
        options: ['Der', 'Die', 'Das', 'Ein'],
        correctIndex: 1,
        explanationArabic: 'جميع الأسماء المنتهية بـ -ung مؤنثة وتأخذ die.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'ما جنس كلمة (das Brötchen - الخبز الصغير)؟',
        sentenceWithBlank: '___ Brötchen ist frisch.',
        options: ['der (مذكر)', 'die (مؤنث)', 'das (محايد)', 'die (جمع)'],
        correctIndex: 2,
        explanationArabic: 'النهاية -chen تجعل الاسم دائماً محايداً (das).',
      },
    ],
  },

  {
    id: 'a1_02_bestimmte_artikel',
    order: 2,
    level: 'A1',
    category: 'nomen_artikel',
    titleArabic: 'أدوات التعريف der, die, das',
    titleGerman: 'Bestimmte Artikel',
    summaryArabic: 'تقابل أدوات التعريف (der / die / das للمفرد و die للجمع) «الـ» التعريف في اللغة العربية وتُستخدم للشيء المحدد والمعروف.',
    keyFormula: 'der (مذكر)  |  die (مؤنث)  |  das (محايد)  |  die (جمع لكل الأجناس)',
    explanationPoints: [
      {
        heading: 'متى نستخدم أداة التعريف؟',
        body: 'عندما نتحدث عن شيء معروف للمتحدث والسامع، أو ذُكر سابقاً في الحديث، أو شيء فريد مثل die Sonne (الشمس).',
      },
      {
        heading: 'أداة الجمع موحدة دائماً',
        body: 'في حالة الرفع (Nominativ)، تأخذ جميع الأسماء الجمع الأداة die بغض النظر عن جنسها في المفرد.',
      },
    ],
    tables: [
      {
        titleArabic: 'أدوات التعريف في حالة الرفع (Nominativ)',
        headers: ['الجنس', 'الأداة', 'مثال مفرد', 'مثال جمع'],
        rows: [
          [{ text: 'مذكر', articleHint: 'der' }, { text: 'der', articleHint: 'der', highlight: true }, { text: 'der Tisch', articleHint: 'der' }, { text: 'die Tische', articleHint: 'plural' }],
          [{ text: 'مؤنث', articleHint: 'die' }, { text: 'die', articleHint: 'die', highlight: true }, { text: 'die Tasche', articleHint: 'die' }, { text: 'die Taschen', articleHint: 'plural' }],
          [{ text: 'محايد', articleHint: 'das' }, { text: 'das', articleHint: 'das', highlight: true }, { text: 'das Haus', articleHint: 'das' }, { text: 'die Häuser', articleHint: 'plural' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Der Bus kommt pünktlich, aber die Tür ist noch zu.',
        arabic: 'الحافلة تصل في موعدها، لكن الباب ما زال مغلقاً.',
        highlightToken: 'Der / die',
        grammarNote: 'Bus مذكر (der) و Tür مؤنث (die).',
        articleHint: 'der',
      },
      {
        german: 'Das Zimmer ist hell und die Fenster sind groß.',
        arabic: 'الغرفة مضيئة والنوافذ كبيرة.',
        highlightToken: 'Das / die',
        grammarNote: 'Zimmer مفرد محايد (das)، و Fenster هنا جمع (die) لأن الفعل sind في الجمع.',
        articleHint: 'das',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Der Haus ist groß.',
        correct: 'Das Haus ist groß.',
        whyArabic: 'كلمة Haus محايدة (das Haus) وليست مذكرة.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['اسم'],
      helperLabelArabic: 'أسماء من قاموسك بأدوات التعريف الملونة',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر أداة التعريف الصحيحة لكلمة الجمع (Bücher): ___ Bücher sind neu.',
        sentenceWithBlank: '___ Bücher sind neu.',
        options: ['Das', 'Der', 'Die', 'Ein'],
        correctIndex: 2,
        explanationArabic: 'أداة التعريف للجمع في حالة الرفع هي die دائماً.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'اختر الأداة المناسبة للمذكر (der Stuhl): ___ Stuhl ist bequem.',
        sentenceWithBlank: '___ Stuhl ist bequem.',
        options: ['Die', 'Das', 'Der', 'Eine'],
        correctIndex: 2,
        explanationArabic: 'Stuhl اسم مفرد مذكر فيأخذ der.',
      },
    ],
  },

  {
    id: 'a1_03_unbestimmte_artikel',
    order: 3,
    level: 'A1',
    category: 'nomen_artikel',
    titleArabic: 'أدوات التنكير ein, eine',
    titleGerman: 'Unbestimmte Artikel',
    summaryArabic: 'تُستخدم أداة النكرة (ein / eine) عند التحدث عن شيء غير محدد أو يُذكر لأول مرة، ولا توجد أداة نكرة للجمع.',
    keyFormula: 'ein (مذكر ومحايد)  |  eine (مؤنث)  |  لا توجد أداة نكرة للجمع',
    explanationPoints: [
      {
        heading: 'ein للمذكر والمحايد معاً',
        body: 'في حالة الرفع (Nominativ)، يشترك المذكر والمحايد في الأداة نفسها: ein Mann (رجل)، ein Kind (طفل).',
      },
      {
        heading: 'eine للمؤنث فقط',
        body: 'الاسم المؤنث يأخذ حرف -e في نهايته ليصبح eine: eine Frau (امرأة)، eine Lampe (مصباح).',
      },
      {
        heading: 'لا أداة نكرة للجمع',
        body: 'في الجمع لا نستخدم ein أو eine أبداً، بل نذكر الاسم الجمع مباشرة مثل: Das sind Bücher (هذه كتب).',
      },
    ],
    tables: [
      {
        titleArabic: 'مقارنة أدوات التنكير مع أدوات التعريف (Nominativ)',
        headers: ['الجنس', 'التعريف', 'التنكير', 'مثال'],
        rows: [
          [{ text: 'مذكر', articleHint: 'der' }, { text: 'der', articleHint: 'der' }, { text: 'ein', articleHint: 'der', highlight: true }, { text: 'ein Apfel (تفاحة)', articleHint: 'der' }],
          [{ text: 'مؤنث', articleHint: 'die' }, { text: 'die', articleHint: 'die' }, { text: 'eine', articleHint: 'die', highlight: true }, { text: 'eine Banane (موزة)', articleHint: 'die' }],
          [{ text: 'محايد', articleHint: 'das' }, { text: 'das', articleHint: 'das' }, { text: 'ein', articleHint: 'das', highlight: true }, { text: 'ein Brot (خبز)', articleHint: 'das' }],
          [{ text: 'جمع', articleHint: 'plural' }, { text: 'die', articleHint: 'plural' }, { text: '— (بدون أداة)', articleHint: 'plural', highlight: true }, { text: 'Äpfel (تفاحات)', articleHint: 'plural' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Das ist ein Handy und das ist eine Kamera.',
        arabic: 'هذا هاتف محمول وهذه كاميرا.',
        highlightToken: 'ein / eine',
        grammarNote: 'Handy محايد (ein) و Kamera مؤنث (eine).',
        articleHint: 'das',
      },
      {
        german: 'Dort stehen Stühle und Tische.',
        arabic: 'هناك توجد كراسٍ وطاولات.',
        highlightToken: 'Stühle / Tische',
        grammarNote: 'الأسماء الجمع النكرة تُذكر بدون أداة.',
        articleHint: 'plural',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Das ist ein Flasche Wasser.',
        correct: 'Das ist eine Flasche Wasser.',
        whyArabic: 'كلمة Flasche (زجاجة) مؤنثة (die Flasche) لذا تأخذ eine.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['اسم'],
      helperLabelArabic: 'أسماء من قاموسك للتدرب على استخدام ein و eine معها',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أكمل بأداة النكرة الصحيحة (die Tasse): Auf dem Tisch steht ___ Tasse.',
        sentenceWithBlank: 'Auf dem Tisch steht ___ Tasse.',
        options: ['ein', 'eine', 'der', 'einen'],
        correctIndex: 1,
        explanationArabic: 'Tasse مؤنث (die Tasse) فتأخذ eine.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'اختر الجملة الصحيحة في صيغة الجمع النكرة:',
        sentenceWithBlank: '___',
        options: ['Das sind ein Kinder.', 'Das sind eine Kinder.', 'Das sind Kinder.', 'Das ist Kinder.'],
        correctIndex: 2,
        explanationArabic: 'الجمع النكرة لا يأخذ أداة نكرة (ein/eine)، ويُستخدم معه الفعل sind.',
      },
    ],
  },

  {
    id: 'a1_04_nullartikel',
    order: 4,
    level: 'A1',
    category: 'nomen_artikel',
    titleArabic: 'الأسماء بدون أداة تعريف (Nullartikel)',
    titleGerman: 'Nullartikel',
    summaryArabic: 'تُحذف الأداة في حالات محددة في الألمانية مثل أسماء المهن والجنسيات بعد sein، والمواد غير المعدودة، والجمع النكرة، والمدن.',
    keyFormula: 'sein + مهنة/جنسية (بدون أداة)  |  المواد والسوائل غير المعدودة  |  معظم الدول والمدن',
    explanationPoints: [
      {
        heading: 'المهن والجنسيات والديانات بعد sein / werden',
        body: 'نقول: Ich bin Arzt (أنا طبيب) أو Sie ist Ärztin، وليس Ich bin ein Arzt. لكن إذا أضفنا صفة تعود الأداة: Sie ist eine gute Ärztin.',
      },
      {
        heading: 'المواد والسوائل والمشروبات غير المحددة',
        body: 'عند طلب أو وصف كمية غير محددة: Ich trinke gern Kaffee / Wasser / Milch، أو Ich esse Brot.',
      },
      {
        heading: 'أسماء العلم، المدن، ومعظم الدول',
        body: 'Berlin, Kairo, Deutschland, Ägypten تُستخدم بدون أداة (باستثناء دول قليلة مثل die Schweiz, die Türkei, die USA).',
      },
    ],
    tables: [
      {
        titleArabic: 'أهم 4 حالات يغيب فيها الحرف/الأداة (Nullartikel)',
        headers: ['الحالة', 'مثال صحيح (بدون أداة)', 'ملاحظة'],
        rows: [
          [{ text: 'المهن والجنسيات' }, { text: 'Er ist Ingenieur. / Sie ist Syrerin.' }, { text: 'إذا وُصفت بصفة تأتي الأداة: ein guter Ingenieur' }],
          [{ text: 'السوائل والمواد' }, { text: 'Ich kaufe Milch, Käse und Obst.' }, { text: 'كمية غير محددة أو جمع نكرة' }],
          [{ text: 'المدن ومعظم الدول' }, { text: 'Ich wohne in München in Deutschland.' }, { text: 'الاستثناءات مثل in der Schweiz' }],
          [{ text: 'اللغات والمواد الدراسية' }, { text: 'Wir lernen Deutsch und Mathematik.' }, { text: 'بدون أداة غالباً' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Mein Bruder ist Programmierer und arbeitet in Berlin.',
        arabic: 'أخي مبرمج ويعمل في برلين.',
        highlightToken: 'Programmierer / Berlin',
        grammarNote: 'المهنة بعد ist واسم المدينة بدون أداة.',
      },
      {
        german: 'Trinkst du Tee oder Kaffee ohne Zucker?',
        arabic: 'هل تشرب شاياً أم قهوة بدون سكر؟',
        highlightToken: 'Tee / Kaffee / Zucker',
        grammarNote: 'المشروبات والمواد غير المعدودة تأتي بدون أداة.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich bin ein Student.',
        correct: 'Ich bin Student.',
        whyArabic: 'عند التعريف بالمهنة أو الصفة الدراسية بعد sein نحذف أداة النكرة ein.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['اسم'],
      helperLabelArabic: 'أسماء من قاموسك — لاحظ المهن والمشروبات التي تأتي أحياناً بدون أداة',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر الجملة الطبيعية في التعريف بالمهنة:',
        sentenceWithBlank: 'Meine Schwester ___ .',
        options: ['ist eine Lehrerin', 'ist Lehrerin', 'ist die Lehrerin', 'hat Lehrerin'],
        correctIndex: 1,
        explanationArabic: 'المهن بعد الفعل sein تأتي بدون أداة نكرة (Nullartikel).',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'متى تعود أداة النكرة مع المهنة؟',
        sentenceWithBlank: 'Herr Weber ist ___ sehr erfahrener Arzt.',
        options: ['بدون أداة', 'ein', 'eine', 'der'],
        correctIndex: 1,
        explanationArabic: 'عند وجود صفة قبل المهنة (erfahrener) نضع أداة النكرة ein.',
      },
    ],
  },

  {
    id: 'a1_05_singular',
    order: 5,
    level: 'A1',
    category: 'nomen_artikel',
    titleArabic: 'المفرد (Singular)',
    titleGerman: 'Singular',
    summaryArabic: 'صيغة المفرد تدل على شخص واحد أو شيء واحد، ويأتي الفعل المصرف معها بصيغة المفرد (er / sie / es).',
    keyFormula: 'اسم مفرد (der / die / das) + فعل بصيغة المفرد (-t / ist / hat)',
    explanationPoints: [
      {
        heading: 'التمييز بين المفرد والجمع في الأسماء المتشابهة',
        body: 'بعض الأسماء يتطابق شكلها في المفرد والجمع (مثل der Lehrer / die Lehrer، das Zimmer / die Zimmer)، وهنا تحدد الأداة والفعل ما إذا كانت مفرداً أم جمعاً.',
      },
      {
        heading: 'أسماء تُستخدم في المفرد فقط (Singulariatantum)',
        body: 'بعض الأسماء في الألمانية لا تُجمع عادة مثل das Obst (الفاكهة)، die Milch (الحليب)، das Geld (المال)، die Zeit (الوقت في معناه العام).',
      },
    ],
    tables: [
      {
        titleArabic: 'كيف تفرق بين المفرد والجمع عند تشابه الكلمة',
        headers: ['الكلمة', 'صيغة المفرد', 'صيغة الجمع', 'العلامة الفارقة'],
        rows: [
          [{ text: 'Lehrer (معلم)' }, { text: 'Der Lehrer spricht.', articleHint: 'der' }, { text: 'Die Lehrer sprechen.', articleHint: 'plural' }, { text: 'الأداة der مقابل die والفعل -t مقابل -en' }],
          [{ text: 'Messer (سكين)' }, { text: 'Das Messer ist scharf.', articleHint: 'das' }, { text: 'Die Messer sind scharf.', articleHint: 'plural' }, { text: 'das / ist مقابل die / sind' }],
          [{ text: 'Obst (فاكهة)' }, { text: 'Das Obst ist gesund.', articleHint: 'das' }, { text: '— (مفرد فقط)' }, { text: 'تُعامل معاملة المفرد دائماً' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Das Fenster ist offen und der Computer läuft.',
        arabic: 'النافذة مفتوحة والحاسوب يعمل.',
        highlightToken: 'Das Fenster ist / der Computer läuft',
        grammarNote: 'الأسماء في المفرد تتبعها أفعال مصرفّة في المفرد (ist, läuft).',
        articleHint: 'das',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Die Obst sind sehr süß.',
        correct: 'Das Obst ist sehr süß.',
        whyArabic: 'كلمة Obst مفردة محايدة (das Obst) ولا تُستخدم بالجمع في الألمانية.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['اسم'],
      helperLabelArabic: 'أسماء من قاموسك بصيغة المفرد',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'كيف تعرف أن (Fenster) في هذه الجملة مفرد؟ Das Fenster ___ sauber.',
        sentenceWithBlank: 'Das Fenster ___ sauber.',
        options: ['sind', 'ist', 'seid', 'bin'],
        correctIndex: 1,
        explanationArabic: 'الأداة Das تدل على المفرد المحايد ولذلك نستخدم الفعل ist.',
      },
    ],
  },

  {
    id: 'a1_06_plural',
    order: 6,
    level: 'A1',
    category: 'nomen_artikel',
    titleArabic: 'الجمع (Plural)',
    titleGerman: 'Plural',
    summaryArabic: 'في الألمانية 5 نهايات رئيسية لتكوين الجمع مع أداة التعريف الموحدة die (باللون الكهرماني للجمع)، لذلك يُنصح بحفظ الجمع مع الكلمة.',
    keyFormula: 'die (للجمع دائماً)  |  النهايات الخمس: -e · -er · -(e)n · -s · (بدون نهاية / Umlaut)',
    explanationPoints: [
      {
        heading: 'الأنماط الخمسة لجمع الأسماء',
        body: '1) إضافة -e (مع أو بدون Umlaut): der Tisch → die Tische. 2) إضافة -er (+ Umlaut غالباً): das Buch → die Bücher. 3) إضافة -n / -en (شائع جداً للمؤنث): die Lampe → die Lampen. 4) إضافة -s (للكلمات الأجنبية والمنتهية بـ a/i/o/u): das Auto → die Autos. 5) بدون تغيير (غالباً المنتهية بـ -er/-el/-en): der Apfel → die Äpfel.',
      },
      {
        heading: 'تغير حرف العلة (Umlaut: a→ä, o→ö, u→ü)',
        body: 'كثير من الأسماء ذات المقطع الواحد تأخذ نقطتين فوق حرف العلة في الجمع: die Hand → die Hände، der Stuhl → die Stühle.',
      },
    ],
    tables: [
      {
        titleArabic: 'أشهر أنماط الجمع الخمسة في مستوى A1',
        headers: ['نمط الجمع', 'المفرد', 'الجمع', 'ملاحظة'],
        rows: [
          [{ text: '-e / ¨-e' }, { text: 'der Tag / der Stuhl', articleHint: 'der' }, { text: 'die Tage / die Stühle', articleHint: 'plural', highlight: true }, { text: 'شائع جداً للمذكر والمحايد' }],
          [{ text: '-er / ¨-er' }, { text: 'das Kind / das Haus', articleHint: 'das' }, { text: 'die Kinder / die Häuser', articleHint: 'plural', highlight: true }, { text: 'إذا وجد a/o/u/au يتحول إلى Umlaut' }],
          [{ text: '-n / -en' }, { text: 'die Frau / die Blume', articleHint: 'die' }, { text: 'die Frauen / die Blumen', articleHint: 'plural', highlight: true }, { text: 'القاعدة الذهبية لأغلب الأسماء المؤنثة' }],
          [{ text: '-s' }, { text: 'das Auto / das Foto', articleHint: 'das' }, { text: 'die Autos / die Fotos', articleHint: 'plural', highlight: true }, { text: 'للكلمات الحديثة والأجنبية' }],
          [{ text: 'بدون نهاية (أو Umlaut)' }, { text: 'das Zimmer / der Vater', articleHint: 'das' }, { text: 'die Zimmer / die Väter', articleHint: 'plural', highlight: true }, { text: 'أسماء تنتهي بـ -er, -en, -el, -chen' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Die Kinder spielen mit den Autos und lesen die Bücher.',
        arabic: 'الأطفال يلعبون بالسيارات ويقرؤون الكتب.',
        highlightToken: 'Kinder / Autos / Bücher',
        grammarNote: 'نماذج لأنماط الجمع المختلفة (-er, -s, ¨-er).',
        articleHint: 'plural',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich habe zwei Buchs.',
        correct: 'Ich habe zwei Bücher.',
        whyArabic: 'جمع كلمة Buch هو die Bücher وليس بإضافة -s.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['اسم'],
      helperLabelArabic: 'راجع صيغة الجمع المحفوظة مع كل اسم في قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'ما صيغة الجمع الصحيحة لكلمة (die Lampe - المصباح)؟',
        sentenceWithBlank: 'Im Zimmer hängen zwei ___.',
        options: ['Lampes', 'Lampen', 'Lämpe', 'Lamper'],
        correctIndex: 1,
        explanationArabic: 'الأسماء المؤنثة المنتهية بـ -e تُجمع دائماً بإضافة -n (Lampen).',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'ما صيغة الجمع لكلمة (das Hotel)؟',
        sentenceWithBlank: 'In der Stadt gibt es viele ___.',
        options: ['Hotelen', 'Hoteler', 'Hotels', 'Hötels'],
        correctIndex: 2,
        explanationArabic: 'الكلمات الأجنبية مثل Hotel و Taxi و Kino تُجمع بإضافة -s.',
      },
    ],
  },

  {
    id: 'a1_07_negativartikel',
    order: 7,
    level: 'A1',
    category: 'nomen_artikel',
    titleArabic: 'أدوات النفي kein, keine',
    titleGerman: 'Negativartikel',
    summaryArabic: 'نستخدم kein / keine لنفي الأسماء التي تأتي بأداة نكرة (ein/eine) أو بدون أداة (مثل الجمع والمواد غير المعدودة).',
    keyFormula: 'ein → kein  |  eine → keine  |  جمع/بدون أداة → keine  |  نصب المذكر → keinen',
    explanationPoints: [
      {
        heading: 'نفس تصريف أداة النكرة مع ميزة للجمع',
        body: 'أينما كنت ستضع ein ضع kein، وأينما كنت ستضع eine ضع keine. وفي الجمع (حيث لا توجد أداة نكرة) نضع keine!',
      },
      {
        heading: 'الفرق بين kein و nicht',
        body: 'kein تنفي الأسماء (لا يوجد / ليس لدي...)، أما nicht فتنفي الأفعال والصفات والأسماء المعرّفة.',
      },
    ],
    tables: [
      {
        titleArabic: 'أشكال kein في حالتي الرفع (Nominativ) والنصب (Akkusativ)',
        headers: ['الجنس', 'Nominativ', 'Akkusativ', 'مثال'],
        rows: [
          [{ text: 'مذكر', articleHint: 'der' }, { text: 'kein', articleHint: 'der' }, { text: 'keinen', articleHint: 'der', highlight: true }, { text: 'Ich habe keinen Hunger.' }],
          [{ text: 'مؤنث', articleHint: 'die' }, { text: 'keine', articleHint: 'die' }, { text: 'keine', articleHint: 'die' }, { text: 'Ich habe keine Zeit.' }],
          [{ text: 'محايد', articleHint: 'das' }, { text: 'kein', articleHint: 'das' }, { text: 'kein', articleHint: 'das' }, { text: 'Das ist kein Problem.' }],
          [{ text: 'جمع', articleHint: 'plural' }, { text: 'keine', articleHint: 'plural' }, { text: 'keine', articleHint: 'plural' }, { text: 'Wir haben keine Geschwister.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Ich habe heute leider keine Zeit und kein Geld.',
        arabic: 'للأسف ليس لدي اليوم وقت ولا مال.',
        highlightToken: 'keine Zeit / kein Geld',
        grammarNote: 'Zeit مؤنث (keine) و Geld محايد (kein).',
        articleHint: 'die',
      },
      {
        german: 'Er hat keinen Hund, sondern eine Katze.',
        arabic: 'هو ليس لديه كلب، بل قطة.',
        highlightToken: 'keinen Hund',
        grammarNote: 'Hund مذكر ومفعول به للفعل hat (Akkusativ) -> keinen.',
        articleHint: 'der',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich habe nicht Zeit.',
        correct: 'Ich habe keine Zeit.',
        whyArabic: 'لنفي الاسم النكرة (Zeit) نستخدم keine وليس nicht.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['اسم'],
      helperLabelArabic: 'أسماء من قاموسك — تدرب على نفيها بـ kein / keine / keinen',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر أداة النفي المناسبة (der Schlüssel مذكر + haben يأخذ Akkusativ):',
        sentenceWithBlank: 'Ich habe ___ Schlüssel.',
        options: ['kein', 'keine', 'keinen', 'nicht'],
        correctIndex: 2,
        explanationArabic: 'Schlüssel مذكر ومفعول به، لذا نستخدم keinen.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'اختر النفي الصحيح لكلمة (das Problem):',
        sentenceWithBlank: 'Das ist ___ Problem.',
        options: ['keine', 'keinen', 'kein', 'nicht'],
        correctIndex: 2,
        explanationArabic: 'Problem محايد (das Problem) وفي حالة الرفع يأخذ kein.',
      },
    ],
  },

  {
    id: 'a1_08_grossschreibung',
    order: 8,
    level: 'A1',
    category: 'nomen_artikel',
    titleArabic: 'كتابة الأسماء بحرف كبير (Großschreibung)',
    titleGerman: 'Großschreibung',
    summaryArabic: 'ميزة إملائية فريدة في اللغة الألمانية: كل اسم (Nomen) يُكتب أول حرف فيه كبيراً (Großbuchstabe) أينما وقع في الجملة!',
    keyFormula: 'كل الأسماء (الأشخاص، الأشياء، الأماكن، الأفكار، المصادر كأسماء) + بداية الجملة + ضمير الاحترام Sie = حرف كبير دائماً',
    explanationPoints: [
      {
        heading: 'الأسماء في أي موضع داخل الجملة',
        body: 'سواء كانت الكلمة في بداية الجملة أو وسطها أو نهايتها، إذا كانت اسماً يجب كتابة الحرف الأول كبيراً: Ich trinke morgens einen Kaffee.',
      },
      {
        heading: 'الفعل أو الصفة حين يتحولان إلى اسم (Nominalisierung)',
        body: 'إذا وضعنا أداة تعريف أو كلمة مثل etwas/nichts قبل فعل أو صفة، يتحول إلى اسم ويكتب بحرف كبير: das Lernen (التعلم)، das Essen (الأكل)، etwas Neues (شيء جديد).',
      },
      {
        heading: 'تفرقة إملائية مهمة: الظروف مقابل الأسماء',
        body: 'أوقات اليوم كأسماء تُكتب بحرف كبير: am Morgen (في الصباح)، اليوم der Tag. لكن كظروف زمان متكررة تُكتب بحرف صغير: morgens (صباحاً)، heute (اليوم).',
      },
    ],
    tables: [
      {
        titleArabic: 'مقارنة الكلمات بحرف كبير وصغير حسب وظيفتها في الجملة',
        headers: ['الكلمة بحرف كبير (اسم)', 'الكلمة بحرف صغير (فعل/ظرف/ضمير)', 'مثال توضيحي'],
        rows: [
          [{ text: 'das Essen (الطعام)' }, { text: 'essen (يأكل - فعل)' }, { text: 'Das Essen schmeckt gut, wir essen gern.' }],
          [{ text: 'am Abend (في المساء)' }, { text: 'abends (كل مساء - ظرف)' }, { text: 'Am Abend lese ich; abends bin ich müde.' }],
          [{ text: 'Sie / Ihnen / Ihr (حضرتك)' }, { text: 'sie (هي / هم)' }, { text: 'Wie heißen Sie? Wo wohnt sie?' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Am Morgen lernen wir Deutsch und am Abend kochen wir das Essen.',
        arabic: 'في الصباح نتعلم الألمانية وفي المساء نطبخ الطعام.',
        highlightToken: 'Morgen / Deutsch / Abend / Essen',
        grammarNote: 'لاحظ أن كل الأسماء في الجملة تبدأ بحرف كبير.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich habe ein neues buch gekauft.',
        correct: 'Ich habe ein neues Buch gekauft.',
        whyArabic: 'كلمة Buch اسم ويجب أن تبدأ بحرف كبير B دائماً.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['اسم', 'ظرف'],
      helperLabelArabic: 'قارن بين الأسماء والظروف المحفوظة في قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أي جملة مكتوبة إملائياً بشكل صحيح 100%؟',
        sentenceWithBlank: '___',
        options: [
          'ich kaufe heute einen tisch und eine lampe.',
          'Ich kaufe heute einen Tisch und eine Lampe.',
          'Ich kaufe Heute einen tisch und eine Lampe.',
          'Ich Kaufe heute einen Tisch und eine Lampe.',
        ],
        correctIndex: 1,
        explanationArabic: 'تُكتب بداية الجملة والأسماء فقط (Tisch, Lampe) بحرف كبير، بينما الفعل kaufe والظرف heute بحرف صغير.',
      },
    ],
  },

  // ==================== SECTION 2: PRONOMEN (7) ====================
  {
    id: 'a1_09_personalpronomen_nom',
    order: 9,
    level: 'A1',
    category: 'pronomen',
    titleArabic: 'الضمائر الشخصية في حالة الرفع',
    titleGerman: 'Personalpronomen im Nominativ',
    summaryArabic: 'تُستخدم الضمائر الشخصية في حالة الرفع لتكون فاعل الجملة وتحل محل الاسم الذي سبق ذكره وفق جنسه النحوي.',
    keyFormula: 'ich (أنا) · du (أنتَ/أنتِ) · er (هو/مذكر) · sie (هي/مؤنث) · es (محايد) · wir (نحن) · ihr (أنتم) · sie (هم) · Sie (حضرتك/حضراتكم)',
    explanationPoints: [
      {
        heading: 'الضمير يعكس الجنس النحوي وليس العاقل فقط',
        body: 'في الألمانية، الجماد المذكر (der Tisch) نعوض عنه بـ er، والمؤنث (die Lampe) بـ sie، والمحايد (das Handy) بـ es!',
      },
      {
        heading: 'الفرق بين du / ihr و Sie (الاحترام)',
        body: 'du للمخاطب المفرد القريب (صديق/طفل/عائلة)، و ihr لجمع الأصدقاء. أما Sie (تبدأ دائماً بحرف كبير S) فتستخدم للاحترام مع الغرباء والمدراء والزملاء الرسميين مفرداً وجمعاً.',
      },
    ],
    tables: [
      {
        titleArabic: 'الضمائر الشخصية في حالة الرفع وتعويض الأسماء',
        headers: ['الضمير', 'المعنى', 'مثال للفاعل أو تعويض الاسم'],
        rows: [
          [{ text: 'ich' }, { text: 'أنا' }, { text: 'Ich komme aus Ägypten.' }],
          [{ text: 'du' }, { text: 'أنتَ / أنتِ' }, { text: 'Woher kommst du?' }],
          [{ text: 'er', articleHint: 'der', highlight: true }, { text: 'هو (للمذكر der)' }, { text: 'Der Kaffee ist heiß. Er ist gut.' }],
          [{ text: 'sie', articleHint: 'die', highlight: true }, { text: 'هي (للمؤنث die)' }, { text: 'Die Tasche ist neu. Sie ist schön.' }],
          [{ text: 'es', articleHint: 'das', highlight: true }, { text: 'هو/هي (للمحايد das)' }, { text: 'Das Kind schläft. Es ist müde.' }],
          [{ text: 'wir / ihr' }, { text: 'نحن / أنتم' }, { text: 'Wir lernen; ihr spielt.' }],
          [{ text: 'sie / Sie' }, { text: 'هم (جمع) / حضرتك (رسمي)' }, { text: 'Die Kinder sind da. Sie lachen. / Wie heißen Sie?' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Der Zug ist sehr schnell. Er fährt direkt nach Frankfurt.',
        arabic: 'القطار سريع جداً. إنه يسافر مباشرة إلى فرانكفورت.',
        highlightToken: 'Er',
        grammarNote: 'عوضنا عن der Zug بالضمير المذكر er.',
        articleHint: 'der',
      },
      {
        german: 'Entschuldigung, sprechen Sie Deutsch?',
        arabic: 'عفواً، هل تتحدث حضرتك الألمانية؟',
        highlightToken: 'Sie',
        grammarNote: 'Sie الاحترام تُكتب بحرف كبير وتأخذ تصريف الجمع.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Die Sonne scheint. Es ist warm.',
        correct: 'Die Sonne scheint. Sie ist warm.',
        whyArabic: 'الشمس في الألمانية مؤنثة (die Sonne) لذا نعوض عنها بـ sie وليس es.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['ضمير'],
      helperLabelArabic: 'الضمائر المحفوظة في قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'ما الضمير البديل لـ (das Auto)؟ Das Auto ist rot. ___ ist neu.',
        sentenceWithBlank: 'Das Auto ist rot. ___ ist neu.',
        options: ['Er', 'Sie', 'Es', 'Wir'],
        correctIndex: 2,
        explanationArabic: 'Auto اسم محايد (das Auto) والضمير البديل للمحايد هو es.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'ما الضمير البديل لـ (die Lampe)؟ Die Lampe ist schön. ___ kostet 30 Euro.',
        sentenceWithBlank: '___ kostet 30 Euro.',
        options: ['Er', 'Sie', 'Es', 'Ihr'],
        correctIndex: 1,
        explanationArabic: 'Lampe مؤنث (die Lampe) ولذلك نعوض عنها بـ sie.',
      },
    ],
  },

  {
    id: 'a1_10_personalpronomen_akk',
    order: 10,
    level: 'A1',
    category: 'pronomen',
    titleArabic: 'الضمائر في حالة النصب',
    titleGerman: 'Personalpronomen im Akkusativ',
    summaryArabic: 'نستخدم ضمائر النصب عندما يقع الضمير مفعولاً به مباشراً لفعل متعدٍ (مثل sehen, lieben, fragen, besuchen) أو بعد حروف النصب (für, ohne...).',
    keyFormula: 'ich → mich · du → dich · er → ihn · sie → sie · es → es · wir → uns · ihr → euch · sie/Sie → sie/Sie',
    explanationPoints: [
      {
        heading: 'التغييرات التي يجب حفظها',
        body: 'يتغير في ضمائر النصب بشكل واضح: mich (أنا)، dich (أنت)، ihn (هو للمذكر)، uns (نحن)، euch (أنتم). بينما sie و es و Sie تبقى كما هي!',
      },
    ],
    tables: [
      {
        titleArabic: 'جدول تحول الضمائر الشخصية إلى حالة النصب (Akkusativ)',
        headers: ['Nominativ (الرفع)', 'Akkusativ (النصب)', 'مثال في جملة'],
        rows: [
          [{ text: 'ich' }, { text: 'mich', highlight: true }, { text: 'Hörst du mich?' }],
          [{ text: 'du' }, { text: 'dich', highlight: true }, { text: 'Ich liebe dich. / Das ist für dich.' }],
          [{ text: 'er', articleHint: 'der' }, { text: 'ihn', articleHint: 'der', highlight: true }, { text: 'Ich besuche ihn morgen.' }],
          [{ text: 'sie / es' }, { text: 'sie / es' }, { text: 'Ich kenne sie gut. / Ich kaufe es.' }],
          [{ text: 'wir / ihr' }, { text: 'uns / euch', highlight: true }, { text: 'Er fragt uns. / Ich rufe euch an.' }],
          [{ text: 'sie / Sie' }, { text: 'sie / Sie' }, { text: 'Ich verstehe Sie nicht.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Mein Freund hat heute Geburtstag. Ich besuche ihn am Abend.',
        arabic: 'عيد ميلاد صديقي اليوم. سأزوره في المساء.',
        highlightToken: 'ihn',
        grammarNote: 'besuchen يأخذ Akkusativ، والمذكر er يصبح ihn.',
        articleHint: 'der',
      },
      {
        german: 'Dieses Geschenk ist für dich.',
        arabic: 'هذه الهدية لك.',
        highlightToken: 'für dich',
        grammarNote: 'حرف الجر für يأخذ دائماً حالة النصب.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich rufe du später an.',
        correct: 'Ich rufe dich später an.',
        whyArabic: 'الفعل anrufen يتطلب حالة النصب، لذا يصبح الضمير du هو dich.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['ضمير', 'فعل'],
      helperLabelArabic: 'ضمائر وأفعال متعدية من قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أكمل بضمير النصب المناسب: Wo ist der Schlüssel? Ich finde ___ nicht.',
        sentenceWithBlank: 'Ich finde ___ nicht.',
        options: ['er', 'ihm', 'ihn', 'es'],
        correctIndex: 2,
        explanationArabic: 'Schlüssel مذكر (der) ومفعول به لـ finden (Akkusativ) لذا يصبح ihn.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'اختر الضمير الصحيح بعد حرف النصب (ohne): Ohne ___ gehe ich nicht ins Kino!',
        sentenceWithBlank: 'Ohne ___ gehe ich nicht ins Kino!',
        options: ['ihr', 'euch', 'sie', 'du'],
        correctIndex: 1,
        explanationArabic: 'بعد ohne نستخدم Akkusativ (مثل euch أو dich).',
      },
    ],
  },

  {
    id: 'a1_11_personalpronomen_dat',
    order: 11,
    level: 'A1',
    category: 'pronomen',
    titleArabic: 'الضمائر في حالة الداتيف',
    titleGerman: 'Personalpronomen im Dativ',
    summaryArabic: 'نستخدم ضمائر الداتيف بعد أفعال الجر (helfen, danken, gefallen, gehören, schmecken) أو بعد حروف الجر التي تأخذ داتيف (mit, bei, von, zu).',
    keyFormula: 'ich → mir · du → dir · er/es → ihm · sie → ihr · wir → uns · ihr → euch · sie/Sie → ihnen/Ihnen',
    explanationPoints: [
      {
        heading: 'ضمائر يومية متكررة في A1',
        body: 'تستعمل mir و dir و Ihnen كثيراً في التحيات والآراء: Wie geht es dir / Ihnen? (كيف حالك؟)، Es geht mir gut (أنا بخير)، Das gefällt mir (هذا يعجبني).',
      },
    ],
    tables: [
      {
        titleArabic: 'تحول الضمائر الشخصية في حالة الداتيف (Dativ)',
        headers: ['Nominativ', 'Akkusativ', 'Dativ', 'مثال شائع'],
        rows: [
          [{ text: 'ich' }, { text: 'mich' }, { text: 'mir', highlight: true }, { text: 'Es geht mir gut.' }],
          [{ text: 'du' }, { text: 'dich' }, { text: 'dir', highlight: true }, { text: 'Ich danke dir!' }],
          [{ text: 'er / es' }, { text: 'ihn / es' }, { text: 'ihm', highlight: true }, { text: 'Ich helfe ihm.' }],
          [{ text: 'sie (هي)' }, { text: 'sie' }, { text: 'ihr', highlight: true }, { text: 'Das Buch gehört ihr.' }],
          [{ text: 'wir / ihr' }, { text: 'uns / euch' }, { text: 'uns / euch' }, { text: 'Kommst du mit uns?' }],
          [{ text: 'sie (هم) / Sie' }, { text: 'sie / Sie' }, { text: 'ihnen / Ihnen', highlight: true }, { text: 'Wie geht es Ihnen?' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Die Suppe schmeckt mir sehr gut. Schmeckt sie dir auch?',
        arabic: 'الحساء لذيذ جداً بالنسبة لي. هل يعجبك أيضاً؟',
        highlightToken: 'mir / dir',
        grammarNote: 'الفعل schmecken يأخذ Dativ دائماً.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Wie geht es du?',
        correct: 'Wie geht es dir? / Wie geht es Ihnen?',
        whyArabic: 'التعبير Wie geht es يأخذ حالة الداتيف دائماً (mir, dir, ihm, ihr, Ihnen).',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['ضمير'],
      helperLabelArabic: 'الضمائر الشخصية في قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أكمل السؤال: Guten Tag, Herr Müller! Wie geht es ___?',
        sentenceWithBlank: 'Wie geht es ___?',
        options: ['Sie', 'dir', 'Ihnen', 'ihr'],
        correctIndex: 2,
        explanationArabic: 'مع صيغة الاحترام (Herr Müller) في حالة الداتيف نستخدم Ihnen بحرف كبير.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'الفعل (gehören - يخص) يأخذ Dativ: Das Handy gehört meiner Schwester. Es gehört ___.',
        sentenceWithBlank: 'Es gehört ___.',
        options: ['sie', 'ihr', 'ihm', 'es'],
        correctIndex: 1,
        explanationArabic: 'الضمير المؤنث sie في حالة الداتيف يصبح ihr.',
      },
    ],
  },

  {
    id: 'a1_12_possessivartikel',
    order: 12,
    level: 'A1',
    category: 'pronomen',
    titleArabic: 'أدوات الملكية mein, dein, sein',
    titleGerman: 'Possessivartikel',
    summaryArabic: 'تشير أدوات الملكية إلى المالك (من يملك الشيء)، ثم تتأثر نهايتها بجنس وعدَد المملوك تماماً مثل أداة النكرة (ein/eine)!',
    keyFormula: 'ich→mein · du→dein · er/es→sein · sie→ihr · wir→unser · ihr→euer · sie/Sie→ihr/Ihr  (+ -e للمؤنث والجمع)',
    explanationPoints: [
      {
        heading: 'خطوتان لاختيار أداة الملكية الصحيحة',
        body: 'أولاً: حدد المالك (ich → mein، er → sein، sie → ihr...). ثانياً: انظر إلى جنس الشيء المملوك، فإذا كان مؤنثاً أو جمعاً أضف -e إلى الأداة: mein Vater (أبي)، meine Mutter (أمي)، meine Eltern (والداي).',
      },
      {
        heading: 'انتبه لحذف حرف الـ e في euer',
        body: 'عند إضافة نهاية إلى euer (لكم/ملككم)، يُحذف حرف e الوسطي: euer Haus، ولكن eure Tasche / eure Kinder.',
      },
    ],
    tables: [
      {
        titleArabic: 'جذور أدوات الملكية حسب المالك والنهايات في الرفع',
        headers: ['المالك', 'مذكر / محايد', 'مؤنث / جمع', 'مثال'],
        rows: [
          [{ text: 'ich (أنا)' }, { text: 'mein', articleHint: 'der' }, { text: 'meine', articleHint: 'die', highlight: true }, { text: 'mein Buch / meine Tasche' }],
          [{ text: 'du (أنت)' }, { text: 'dein' }, { text: 'deine', highlight: true }, { text: 'dein Name / deine Adresse' }],
          [{ text: 'er / es (هو/محايد)' }, { text: 'sein' }, { text: 'seine', highlight: true }, { text: 'sein Bruder / seine Schwester' }],
          [{ text: 'sie (هي)' }, { text: 'ihr' }, { text: 'ihre', highlight: true }, { text: 'ihr Auto / ihre Kinder' }],
          [{ text: 'wir (نحن)' }, { text: 'unser' }, { text: 'unsere', highlight: true }, { text: 'unser Lehrer / unsere Stadt' }],
          [{ text: 'ihr (أنتم)' }, { text: 'euer' }, { text: 'eure', highlight: true }, { text: 'euer Zimmer / eure Bücher' }],
          [{ text: 'sie (هم) / Sie (حضرتك)' }, { text: 'ihr / Ihr' }, { text: 'ihre / Ihre', highlight: true }, { text: 'Ihre Telefonnummer, bitte!' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Das ist mein Vater, meine Mutter und meine zwei Brüder.',
        arabic: 'هذا أبي، وأمي، وأخواي الاثنان.',
        highlightToken: 'mein / meine',
        grammarNote: 'Vater مذكر (mein)، Mutter مؤنث (meine)، Brüder جمع (meine).',
        articleHint: 'der',
      },
      {
        german: 'Wie ist Ihre E-Mail-Adresse, Frau Weber?',
        arabic: 'ما هو عنوان بريدك الإلكتروني يا سيدة فيبر؟',
        highlightToken: 'Ihre',
        grammarNote: 'Adresse مؤنثة، وصيغة الاحترام Ihre بحرف I كبير.',
        articleHint: 'die',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Euer Wohnung ist groß.',
        correct: 'Eure Wohnung ist groß.',
        whyArabic: 'Wohnung مؤنثة؛ وعند إضافة -e إلى euer تصبح eure وليس euere.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['اسم', 'ضمير'],
      helperLabelArabic: 'أسماء من قاموسك لتركيب جمل ملكية (mein / meine)',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أكمل أداة الملكية لـ (er - هو) مع كلمة مؤنثة (die Tochter): Peter liebt ___ Tochter.',
        sentenceWithBlank: 'Peter liebt ___ Tochter.',
        options: ['sein', 'seine', 'ihre', 'ihr'],
        correctIndex: 1,
        explanationArabic: 'المالك مذكر (Peter -> sein)، والمملوك مؤنث (Tochter) فيأخذ النهاية -e -> seine.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'أكمل أداة الملكية للمخاطب الرسمي (Sie) مع كلمة محايدة (das Formular):',
        sentenceWithBlank: 'Hier ist ___ Formular, Herr Klein.',
        options: ['Ihre', 'Ihr', 'dein', 'sein'],
        correctIndex: 1,
        explanationArabic: 'Formular محايد (das) فلا يأخذ -e، وصيغة الاحترام تكتب بحرف كبير Ihr.',
      },
    ],
  },

  {
    id: 'a1_13_indefinitpronomen',
    order: 13,
    level: 'A1',
    category: 'pronomen',
    titleArabic: 'الضمائر غير المحددة man, etwas, nichts',
    titleGerman: 'Indefinitpronomen',
    summaryArabic: 'تُستخدم الضمائر غير المحددة للحديث بشكل عام دون تحديد شخص أو شيء معين: man (المرء/الناس)، etwas (شيء ما)، nichts (لا شيء).',
    keyFormula: 'man + فعل مصرف بصيغة er/sie/es (مفرد غائب!)  |  etwas (شيء ما)  |  nichts (لا شيء)',
    explanationPoints: [
      {
        heading: 'الضمير man (المرء / الناس عموماً)',
        body: 'يُكتب بحرف صغير m ويميز عن كلمة der Mann (الرجل). دائماً يأتي الفعل بعده مصرفاً بصيغة er/sie/es: Hier spricht man Deutsch (هنا يُتحدث بالألمانية).',
      },
      {
        heading: 'etwas و nichts لا يتغيران',
        body: 'كلاهما غير قابل للتصريف ويستخدمان للأشياء: Möchtest du etwas trinken? (هل تريد شرب شيء ما؟) — Nein, danke, ich möchte nichts.',
      },
    ],
    tables: [
      {
        titleArabic: 'أهم الضمائر غير المحددة في مستوى A1',
        headers: ['الضمير', 'المعنى', 'ملاحظة نحوية', 'مثال'],
        rows: [
          [{ text: 'man', highlight: true }, { text: 'المرء / الناس / يُقال' }, { text: 'الفعل كأنه مع er/sie/es' }, { text: 'Wie schreibt man das?' }],
          [{ text: 'etwas', highlight: true }, { text: 'شيء ما / قليلاً' }, { text: 'يُستخدم في الجمل المثبتة والطلب' }, { text: 'Ich habe etwas für dich.' }],
          [{ text: 'nichts', highlight: true }, { text: 'لا شيء' }, { text: 'ينفي الجملة تماماً (لا نضع nicht معه)' }, { text: 'Ich verstehe nichts.' }],
          [{ text: 'alle / viele' }, { text: 'الجميع / كثيرون' }, { text: 'تأخذ تصريف الجمع' }, { text: 'Alle sind hier.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Darf man hier parken? — Nein, hier darf man nicht parken.',
        arabic: 'هل يُسمح بالوقوف هنا؟ — لا، هنا غير مسموح بالوقوف.',
        highlightToken: 'man',
        grammarNote: 'man تعبر عن القواعد العامة ويصرف الفعل معها كالمفرد الغائب (darf).',
      },
      {
        german: 'Hast du etwas gehört? — Nein, ich habe nichts gehört.',
        arabic: 'هل سمعت شيئاً؟ — لا، لم أسمع شيئاً.',
        highlightToken: 'etwas / nichts',
        grammarNote: 'لا نضيف nicht أو kein إذا استخدمنا nichts.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'In Deutschland sprechen man Deutsch.',
        correct: 'In Deutschland spricht man Deutsch.',
        whyArabic: 'رغم أن المعنى يشير للناس، فإن الفعل مع man يُصرّف دائماً كالمفرد (er/sie/es → spricht).',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['ضمير'],
      helperLabelArabic: 'ضمائر من قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر التصريف الصحيح مع (man): Wie ___ man das auf Deutsch?',
        sentenceWithBlank: 'Wie ___ man das auf Deutsch?',
        options: ['sagen', 'sagt', 'sagst', 'sage'],
        correctIndex: 1,
        explanationArabic: 'man يأخذ دائماً تصريف المفرد الغائب (er/sie/es) ← sagt.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'اختر الضمير المناسب للجواب المنفي: Was machst du? — Ich mache ___.',
        sentenceWithBlank: 'Ich mache ___.',
        options: ['etwas nicht', 'kein', 'nichts', 'man'],
        correctIndex: 2,
        explanationArabic: 'nichts معناها لا شيء وتغني عن استخدام nicht.',
      },
    ],
  },

  {
    id: 'a1_14_unpersoenliches_es',
    order: 14,
    level: 'A1',
    category: 'pronomen',
    titleArabic: 'الضمير غير الشخصي es',
    titleGerman: 'Unpersönliches Pronomen es',
    summaryArabic: 'يُستخدم الضمير es كفاعل شكلي في الجمل التي لا يوجد فيها فاعل حقيقي، خاصة مع الطقس، الوقت، الحالة الصحية، والتعبير es gibt.',
    keyFormula: 'Es regnet (الطقس)  |  Es ist 8 Uhr (الوقت)  |  Es gibt + Akkusativ (يوجد)  |  Es geht mir gut (الحال)',
    explanationPoints: [
      {
        heading: 'الطقس والطبيعة',
        body: 'Es regnet (تمطر)، Es schneit (تثلج)، Es ist kalt / warm / sonnig (الجو بارد/دافئ/مشمس).',
      },
      {
        heading: 'التعبير es gibt + حالة النصب (Akkusativ)',
        body: 'يُستخدم بمعنى «يوجد / هناك» ويفرض حالة Akkusativ على الاسم الذي يليه (مفرداً كان أو جمعاً): Es gibt einen Park (مذكر → einen).',
      },
    ],
    tables: [
      {
        titleArabic: 'أهم استخدامات es في مستوى A1',
        headers: ['المجال', 'التعبير الألماني', 'المعنى بالعربية'],
        rows: [
          [{ text: 'الطقس' }, { text: 'Es regnet. / Es ist kalt.', highlight: true }, { text: 'إنها تمطر. / الجو بارد.' }],
          [{ text: 'الوجود' }, { text: 'Es gibt + Akkusativ', highlight: true }, { text: 'يوجد (مثل: Es gibt hier einen Supermarkt.)' }],
          [{ text: 'الساعة والوقت' }, { text: 'Es ist spät. / Es ist drei Uhr.' }, { text: 'الوقت متأخر. / الساعة الثالثة.' }],
          [{ text: 'الحال' }, { text: 'Wie geht es dir? — Es geht mir gut.' }, { text: 'كيف حالك؟ — أنا بخير.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'In meiner Straße gibt es einen Bäcker und eine Apotheke.',
        arabic: 'في شارعي يوجد مخبز وصيدلية.',
        highlightToken: 'gibt es einen',
        grammarNote: 'عند تقديم الظرف أول الجملة يظل الفعل gibt في المركز 2 يليه es، والمفعول يأخذ Akkusativ.',
        articleHint: 'der',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Hier es gibt viele Cafés.',
        correct: 'Hier gibt es viele Cafés.',
        whyArabic: 'قاعدة V2: عند البدء بـ Hier يأتي الفعل gibt في المركز الثاني ثم es.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['ضمير'],
      helperLabelArabic: 'ضمائر وتراكيب من قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر الأداة الصحيحة بعد (Es gibt): Gibt es hier ___ Bahnhof (der Bahnhof)?',
        sentenceWithBlank: 'Gibt es hier ___ Bahnhof?',
        options: ['ein', 'einen', 'der', 'dem'],
        correctIndex: 1,
        explanationArabic: 'es gibt تفرض دائماً حالة النصب (Akkusativ)، و der Bahnhof تصبح einen Bahnhof.',
      },
    ],
  },

  {
    id: 'a1_15_demonstrativartikel',
    order: 15,
    level: 'A1',
    category: 'pronomen',
    titleArabic: 'أدوات الإشارة dieser, diese, dieses',
    titleGerman: 'Demonstrativartikel',
    summaryArabic: 'تُستخدم للإشارة إلى شخص أو شيء محدد (هذا/هذه/هؤلاء) وتأخذ نفس نهايات أدوات التعريف (der/die/das).',
    keyFormula: 'der → dieser  |  die → diese  |  das → dieses  |  die Pl. → diese  |  den (Akk.m) → diesen',
    explanationPoints: [
      {
        heading: 'نفس نهايات أداة التعريف تماماً',
        body: 'تتغير نهايات dies- تماماً مثل der / die / das في جميع الحالات الإعرابية: dieser Mantel (مذكر رفع)، diesen Mantel (مذكر نصب)، dieses Hemd (محايد)، diese Hose (مؤنث أو جمع).',
      },
      {
        heading: 'متى نستخدمها؟',
        body: 'في التسوق والمقارنة والاختيار: Welche Jacke möchten Sie? — Diese Jacke hier! (هذه السترة هنا!).',
      },
    ],
    tables: [
      {
        titleArabic: 'تصريف أداة الإشارة dieser في الرفع والنصب والداتيف',
        headers: ['الحالة', 'مذكر', 'مؤنث', 'محايد', 'جمع'],
        rows: [
          [{ text: 'Nominativ' }, { text: 'dieser', articleHint: 'der', highlight: true }, { text: 'diese', articleHint: 'die', highlight: true }, { text: 'dieses', articleHint: 'das', highlight: true }, { text: 'diese', articleHint: 'plural', highlight: true }],
          [{ text: 'Akkusativ' }, { text: 'diesen', articleHint: 'der', highlight: true }, { text: 'diese', articleHint: 'die' }, { text: 'dieses', articleHint: 'das' }, { text: 'diese', articleHint: 'plural' }],
          [{ text: 'Dativ' }, { text: 'diesem', articleHint: 'der', highlight: true }, { text: 'dieser', articleHint: 'die', highlight: true }, { text: 'diesem', articleHint: 'das', highlight: true }, { text: 'diesen', articleHint: 'plural', highlight: true }],
        ],
      },
    ],
    examples: [
      {
        german: 'Dieser Pullover ist sehr warm, aber ich kaufe lieber diesen Mantel.',
        arabic: 'هذه الكنزة دافئة جداً، لكنني أفضل شراء هذا المعطف.',
        highlightToken: 'Dieser / diesen',
        grammarNote: 'Pullover فاعل (Nominativ → dieser)، و Mantel مفعول به لـ kaufe (Akkusativ → diesen).',
        articleHint: 'der',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich möchte dieses Tasche kaufen.',
        correct: 'Ich möchte diese Tasche kaufen.',
        whyArabic: 'Tasche مؤنث (die Tasche)، فتأخذ diese وليس dieses.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['اسم'],
      helperLabelArabic: 'أسماء من قاموسك للإشارة إليها باستخدام dieser / diese / dieses',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أكمل في حالة النصب (der Tisch مذكر): Wir nehmen ___ Tisch.',
        sentenceWithBlank: 'Wir nehmen ___ Tisch.',
        options: ['dieser', 'dieses', 'diesen', 'diesem'],
        correctIndex: 2,
        explanationArabic: 'Tisch مذكر ومفعول به للفعل nehmen (Akkusativ)، لذا نختار diesen.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'أكمل مع الاسم المحايد (das Kleid): ___ Kleid passt mir perfekt.',
        sentenceWithBlank: '___ Kleid passt mir perfekt.',
        options: ['Dieser', 'Diese', 'Dieses', 'Diesen'],
        correctIndex: 2,
        explanationArabic: 'Kleid محايد (das) في حالة الرفع فيأخذ dieses.',
      },
    ],
  },
];
