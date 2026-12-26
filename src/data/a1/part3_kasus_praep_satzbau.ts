import type { GrammarLesson } from '../../types/grammar';

export const A1_PART3_LESSONS: GrammarLesson[] = [
  // ==================== SECTION 4: KASUS (5) ====================
  {
    id: 'a1_37_nominativ',
    order: 37,
    level: 'A1',
    category: 'kasus',
    titleArabic: 'حالة الرفع (Nominativ)',
    titleGerman: 'Nominativ',
    summaryArabic: 'حالة الرفع هي الحالة الأساسية للاسم في الجملة، وتُستخدم للفاعل (من قام بالفعل) أو بعد أفعال مثل sein و werden و heißen.',
    keyFormula: 'السؤال: Wer? (من للعاقل) / Was? (ما لغير العاقل)  |  der · die · das · die Pl.',
    explanationPoints: [
      {
        heading: 'الفاعل دائماً في حالة الرفع',
        body: 'الاسم الذي يقوم بالفعل يكون في Nominativ ولا تتغير أداته الأصلية: Der Mann arbeitet. (الرجل يعمل).',
      },
      {
        heading: 'بعد فعل sein (يكون) يكون الاسم مرفوعاً',
        body: 'فعل sein لا يأخذ مفعولاً به، بل يربط الفاعل بصفة أو اسم مرفوع أيضاً: Das ist ein guter Tisch. / Mein Bruder ist Arzt.',
      },
    ],
    tables: [
      {
        titleArabic: 'الأدوات الأساسية في حالة الرفع (Nominativ)',
        headers: ['الجنس', 'التعريف', 'التنكير', 'النفي', 'مثال'],
        rows: [
          [{ text: 'مذكر', articleHint: 'der' }, { text: 'der', articleHint: 'der', highlight: true }, { text: 'ein' }, { text: 'kein' }, { text: 'Der Lehrer fragt.', articleHint: 'der' }],
          [{ text: 'مؤنث', articleHint: 'die' }, { text: 'die', articleHint: 'die', highlight: true }, { text: 'eine' }, { text: 'keine' }, { text: 'Die Lampe leuchtet.', articleHint: 'die' }],
          [{ text: 'محايد', articleHint: 'das' }, { text: 'das', articleHint: 'das', highlight: true }, { text: 'ein' }, { text: 'kein' }, { text: 'Das Kind lacht.', articleHint: 'das' }],
          [{ text: 'جمع', articleHint: 'plural' }, { text: 'die', articleHint: 'plural', highlight: true }, { text: '—' }, { text: 'keine' }, { text: 'Die Bücher liegen hier.', articleHint: 'plural' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Der Zug kommt pünktlich an.',
        arabic: 'يصل القطار في موعده.',
        highlightToken: 'Der Zug',
        grammarNote: 'القطار هو الفاعل (Wer/Was kommt an?) لذا يبقى في حالة الرفع der.',
        articleHint: 'der',
      },
      {
        german: 'Das ist mein neuer Kollege aus Berlin.',
        arabic: 'هذا زميلي الجديد من برلين.',
        highlightToken: 'mein neuer Kollege',
        grammarNote: 'بعد فعل sein تأتي دائماً حالة Nominativ.',
        articleHint: 'der',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Das ist einen Tisch.',
        correct: 'Das ist ein Tisch.',
        whyArabic: 'فعل sein (ist) يفرض حالة Nominativ وليس Akkusativ، لذا نستخدم ein وليس einen.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['اسم'],
      helperLabelArabic: 'أسماء من قاموسك للاستخدام كفاعل أو بعد Das ist...',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر الأداة الصحيحة بعد فعل sein (der Computer): Das ist ___ Computer.',
        sentenceWithBlank: 'Das ist ___ Computer.',
        options: ['ein', 'einen', 'einem', 'den'],
        correctIndex: 0,
        explanationArabic: 'بعد ist نستخدم حالة Nominativ دائماً، والمذكر في الرفع يأخذ ein.',
      },
      {
        id: 'ex2',
        type: 'reorder',
        promptArabic: 'رتب الجملة بحيث يبدأ الفاعل المرفوع أولاً:',
        arabicMeaning: 'القطار يصل الآن.',
        tokens: ['kommt', 'Der Zug', 'jetzt.'],
        correctSentence: 'Der Zug kommt jetzt.',
        explanationArabic: 'الفاعل Der Zug في الموقع الأول، والفعل kommt في الموقع الثاني.',
      },
    ],
  },

  {
    id: 'a1_38_akkusativ',
    order: 38,
    level: 'A1',
    category: 'kasus',
    titleArabic: 'حالة النصب (Akkusativ)',
    titleGerman: 'Akkusativ',
    summaryArabic: 'حالة النصب للمفعول به المباشر الذي يقع عليه الفعل. التغيير الوحيد في الأدوات يحدث للمذكر المفرد فقط (der → den).',
    keyFormula: 'السؤال: Wen? / Was?  |  der → den · ein → einen · kein → keinen (الباقي لا يتغير!)',
    explanationPoints: [
      {
        heading: 'القاعدة الذهبية: المذكر فقط يتغير!',
        body: 'في حالة Akkusativ، تتحول der إلى den و ein إلى einen و kein إلى keinen. أما المؤنث (die/eine) والمحايد (das/ein) والجمع (die) فتبقى كما هي تماماً.',
      },
      {
        heading: 'أفعال A1 الشهيرة التي تطلب Akkusativ',
        body: 'haben, brauchen, kaufen, suchen, essen, trinken, lesen, sehen, lieben, kennen, nehmen, besuchen, fragen، والتعبير es gibt.',
      },
    ],
    tables: [
      {
        titleArabic: 'مقارنة الأدوات بين Nominativ و Akkusativ',
        headers: ['الجنس', 'Nominativ', 'Akkusativ (التغيير)', 'مثال مع haben'],
        rows: [
          [{ text: 'مذكر', articleHint: 'der' }, { text: 'der / ein / kein', articleHint: 'der' }, { text: 'den / einen / keinen', articleHint: 'der', highlight: true }, { text: 'Ich habe einen Stift.', articleHint: 'der' }],
          [{ text: 'مؤنث', articleHint: 'die' }, { text: 'die / eine / keine', articleHint: 'die' }, { text: 'die / eine / keine', articleHint: 'die' }, { text: 'Ich habe eine Frage.', articleHint: 'die' }],
          [{ text: 'محايد', articleHint: 'das' }, { text: 'das / ein / kein', articleHint: 'das' }, { text: 'das / ein / kein', articleHint: 'das' }, { text: 'Ich habe ein Auto.', articleHint: 'das' }],
          [{ text: 'جمع', articleHint: 'plural' }, { text: 'die / — / keine', articleHint: 'plural' }, { text: 'die / — / keine', articleHint: 'plural' }, { text: 'Ich habe keine Äpfel.', articleHint: 'plural' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Ich trinke einen Kaffee und esse ein Brötchen.',
        arabic: 'أشرب قهوة وآكل خبزة صغيرة.',
        highlightToken: 'einen Kaffee / ein Brötchen',
        grammarNote: 'Kaffee مذكر ← einen، بينما Brötchen محايد ← ein.',
        articleHint: 'der',
      },
      {
        german: 'Sie sucht den Schlüssel.',
        arabic: 'هي تبحث عن المفتاح.',
        highlightToken: 'den Schlüssel',
        grammarNote: 'suchen يأخذ Akkusativ مباشرة بدون حرف جر، و der Schlüssel تصبح den.',
        articleHint: 'der',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich brauche ein neuer Tisch.',
        correct: 'Ich brauche einen neuen Tisch.',
        whyArabic: 'Tisch مذكر ومفعول به لـ brauchen، لذا يأخذ einen.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['اسم'],
      articles: ['der'],
      helperLabelArabic: 'الأسماء المذكرة (der) من قاموسك — تتغير إلى den / einen في النصب',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أكمل مع (der Salat): Ich möchte ___ Salat bestellen.',
        sentenceWithBlank: 'Ich möchte ___ Salat bestellen.',
        options: ['ein', 'einen', 'der', 'dem'],
        correctIndex: 1,
        explanationArabic: 'Salat مذكر ومفعول به لـ bestellen، فيتحول ein إلى einen.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'أكمل مع (das Buch): Liest du ___ Buch?',
        sentenceWithBlank: 'Liest du ___ Buch?',
        options: ['den', 'der', 'das', 'dem'],
        correctIndex: 2,
        explanationArabic: 'المحايد (das) لا يتغير في Akkusativ.',
      },
    ],
  },

  {
    id: 'a1_39_dativ',
    order: 39,
    level: 'A1',
    category: 'kasus',
    titleArabic: 'حالة الداتيف (Dativ)',
    titleGerman: 'Dativ',
    summaryArabic: 'تُستخدم حالة Dativ مع المفعول به غير المباشر (المستفيد أو المتلقي)، ومع أفعال محددة وحروف جر الداتيف.',
    keyFormula: 'der/das → dem (einem)  |  die → der (einer)  |  die Pl. → den (+ -n للاسم)',
    explanationPoints: [
      {
        heading: 'السؤال: Wem? (لمن؟)',
        body: 'في جملة مثل Ich gebe dem Mann das Buch (أعطي الرجلَ الكتاب)، الرجل هو المتلقي (Dativ ← dem Mann) والكتاب هو المفعول المباشر (Akkusativ ← das Buch).',
      },
      {
        heading: 'انتبه لنهاية الجمع (-n) في الداتيف',
        body: 'الأسماء الجمع في الداتيف تأخذ أداة den، ويُضاف إلى الاسم نفسه حرف -n في النهاية ما لم يكن منتهياً أصلاً بـ -n أو -s: mit den Kindern، mit den Freunden.',
      },
    ],
    tables: [
      {
        titleArabic: 'جدول أدوات التعريف والتنكير في حالة Dativ',
        headers: ['الجنس', 'التعريف (Dativ)', 'التنكير (Dativ)', 'مثال'],
        rows: [
          [{ text: 'مذكر', articleHint: 'der' }, { text: 'dem', articleHint: 'der', highlight: true }, { text: 'einem / keinem' }, { text: 'Ich danke dem Arzt.', articleHint: 'der' }],
          [{ text: 'مؤنث', articleHint: 'die' }, { text: 'der', articleHint: 'die', highlight: true }, { text: 'einer / keiner' }, { text: 'Ich helfe der Frau.', articleHint: 'die' }],
          [{ text: 'محايد', articleHint: 'das' }, { text: 'dem', articleHint: 'das', highlight: true }, { text: 'einem / keinem' }, { text: 'Es gefällt dem Kind.', articleHint: 'das' }],
          [{ text: 'جمع', articleHint: 'plural' }, { text: 'den (+ n)', articleHint: 'plural', highlight: true }, { text: '— / keinen (+ n)' }, { text: 'Ich spreche mit den Kindern.', articleHint: 'plural' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Der Lehrer erklärt der Schülerin die Grammatik.',
        arabic: 'يشرح المعلم للطالبة القواعد.',
        highlightToken: 'der Schülerin',
        grammarNote: 'die Schülerin تتحول في الداتيف إلى der Schülerin.',
        articleHint: 'die',
      },
      {
        german: 'Die Schuhe passen dem Kind sehr gut.',
        arabic: 'الحذاء يناسب الطفل جداً.',
        highlightToken: 'dem Kind',
        grammarNote: 'das Kind تصبح في الداتيف dem Kind لأن passen يطلب Dativ.',
        articleHint: 'das',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich danke den Mann.',
        correct: 'Ich danke dem Mann.',
        whyArabic: 'فعل danken يطلب Dativ وليس Akkusativ، والمذكر في الداتيف يأخذ dem.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['اسم'],
      helperLabelArabic: 'أسماء من قاموسك لتحويل أدواتها إلى dem / der / den',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أكمل مع (die Mutter): Ich kaufe ___ Mutter Blumen.',
        sentenceWithBlank: 'Ich kaufe ___ Mutter Blumen.',
        options: ['die', 'der', 'dem', 'den'],
        correctIndex: 1,
        explanationArabic: 'الأم مستقبِلة للهدية (Dativ)، والمؤنث في الداتيف يأخذ der.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'أكمل مع الجمع (die Kinder): Wir spielen mit ___ Kindern.',
        sentenceWithBlank: 'Wir spielen mit ___ Kindern.',
        options: ['die', 'dem', 'der', 'den'],
        correctIndex: 3,
        explanationArabic: 'حرف الجر mit يطلب Dativ، والجمع في الداتيف يأخذ den + (-n) للاسم.',
      },
    ],
  },

  {
    id: 'a1_40_artikeldeklination',
    order: 40,
    level: 'A1',
    category: 'kasus',
    titleArabic: 'تصريف أدوات التعريف والتنكير',
    titleGerman: 'Artikeldeklination',
    summaryArabic: 'ملخص شامل لتصريف أدوات التعريف (der/die/das) وأدوات التنكير (ein/eine) والنفي (kein/keine) عبر حالات A1 الثلاث: Nominativ و Akkusativ و Dativ.',
    keyFormula: 'Nom: der/die/das/die  |  Akk: den/die/das/die  |  Dat: dem/der/dem/den(+n)',
    explanationPoints: [
      {
        heading: 'خريطة النطق المميزة (M-R-M-N)',
        body: 'في الداتيف تتبع نهايات الأدوات نمطاً سهل الحفظ: dem (مذكر)، der (مؤنث)، dem (محايد)، den (جمع) — أي m - r - m - n.',
      },
      {
        heading: 'التشابه التام بين ein و kein و mein',
        body: 'أدوات التنكير (ein) وأدوات النفي (kein) وأدوات الملكية (mein) تأخذ كلها نفس النهايات الإعرابية بالضبط!',
      },
    ],
    tables: [
      {
        titleArabic: 'الجدول الموحد لتصريف أدوات التعريف والتنكير (A1)',
        headers: ['الحالة', 'مذكر', 'مؤنث', 'محايد', 'جمع (التعريف / النفي)'],
        rows: [
          [{ text: 'Nominativ' }, { text: 'der / ein', articleHint: 'der' }, { text: 'die / eine', articleHint: 'die' }, { text: 'das / ein', articleHint: 'das' }, { text: 'die / keine', articleHint: 'plural' }],
          [{ text: 'Akkusativ' }, { text: 'den / einen', articleHint: 'der', highlight: true }, { text: 'die / eine', articleHint: 'die' }, { text: 'das / ein', articleHint: 'das' }, { text: 'die / keine', articleHint: 'plural' }],
          [{ text: 'Dativ' }, { text: 'dem / einem', articleHint: 'der', highlight: true }, { text: 'der / einer', articleHint: 'die', highlight: true }, { text: 'dem / einem', articleHint: 'das', highlight: true }, { text: 'den / keinen (+n)', articleHint: 'plural', highlight: true }],
        ],
      },
    ],
    examples: [
      {
        german: 'Ein Freund schickt einem Kollegen eine Nachricht.',
        arabic: 'صديق يرسل لزميل رسالة.',
        highlightToken: 'Ein / einem / eine',
        grammarNote: 'صديق (Nominativ)، لزميل (Dativ مذكر ← einem)، رسالة (Akkusativ مؤنث ← eine).',
        articleHint: 'der',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich wohne in ein schönes Haus.',
        correct: 'Ich wohne in einem schönen Haus.',
        whyArabic: 'wo + in (ثبات في المكان) يطلب Dativ ← einem Haus.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['اسم'],
      helperLabelArabic: 'أسماء من قاموسك للتدرب على تصريف أدواتها في الرفع والنصب والداتيف',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر التصريف الصحيح: Der Mann gibt ___ Kind (das Kind) einen Apfel.',
        sentenceWithBlank: 'Der Mann gibt ___ Kind einen Apfel.',
        options: ['das', 'dem', 'den', 'der'],
        correctIndex: 1,
        explanationArabic: 'الطفل هو المتلقي (Dativ)، والمحايد das يتحول في الداتيف إلى dem.',
      },
    ],
  },

  {
    id: 'a1_41_possessivartikeldeklination',
    order: 41,
    level: 'A1',
    category: 'kasus',
    titleArabic: 'تصريف أدوات الملكية',
    titleGerman: 'Possessivartikeldeklination',
    summaryArabic: 'أدوات الملكية (mein, dein, sein, ihr, unser, euer, ihr/Ihr) تتصرف مثل أداة النفي kein وأداة التنكير ein في جميع الحالات الإعرابية.',
    keyFormula: 'أداة الملكية = الجذر (mein/dein/unser...) + نهاية الحالة (— / -e / -en / -em / -er)',
    explanationPoints: [
      {
        heading: 'تطبيق القاعدة المزدوجة',
        body: 'اختر الجذر حسب المالك (ich → mein، du → dein)، ثم أضف النهاية حسب جنس المملوك وحالته الإعرابية (Akkusativ للمذكر ← meinen، Dativ للمؤنث ← meiner).',
      },
      {
        heading: 'ملاحظة على euer عند إضافة نهاية',
        body: 'عند إضافة أي نهاية إلى euer، تُحذف الـ e قبل الأخيرة لتسهيل النطق: euer Bruder → ich sehe euren Bruder / mit eurer Schwester.',
      },
    ],
    tables: [
      {
        titleArabic: 'تصريف mein في الحالات الثلاث',
        headers: ['الحالة', 'مذكر', 'مؤنث', 'محايد', 'جمع'],
        rows: [
          [{ text: 'Nominativ' }, { text: 'mein', articleHint: 'der' }, { text: 'meine', articleHint: 'die' }, { text: 'mein', articleHint: 'das' }, { text: 'meine', articleHint: 'plural' }],
          [{ text: 'Akkusativ' }, { text: 'meinen', articleHint: 'der', highlight: true }, { text: 'meine', articleHint: 'die' }, { text: 'mein', articleHint: 'das' }, { text: 'meine', articleHint: 'plural' }],
          [{ text: 'Dativ' }, { text: 'meinem', articleHint: 'der', highlight: true }, { text: 'meiner', articleHint: 'die', highlight: true }, { text: 'meinem', articleHint: 'das', highlight: true }, { text: 'meinen', articleHint: 'plural', highlight: true }],
        ],
      },
    ],
    examples: [
      {
        german: 'Ich besuche heute meinen Onkel und fahre mit meiner Schwester.',
        arabic: 'أزور اليوم عمي وأسافر مع أختي.',
        highlightToken: 'meinen / meiner',
        grammarNote: 'Onkel مفعول به مذكر (Akk ← meinen)، بينما mit تطلب الداتيف ومع المؤنث Schwester تصبح meiner.',
        articleHint: 'der',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich gehe mit mein Freund ins Kino.',
        correct: 'Ich gehe mit meinem Freund ins Kino.',
        whyArabic: 'mit يطلب Dativ دائماً، ومع المذكر Freund تصبح meinem.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['اسم'],
      helperLabelArabic: 'أسماء من قاموسك لتركيب جمل ملكية منصوبة ومجرورة',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أكمل: Wir sprechen mit ___ Lehrerin (die Lehrerin).',
        sentenceWithBlank: 'Wir sprechen mit ___ Lehrerin.',
        options: ['unsere', 'unserer', 'unserem', 'unseren'],
        correctIndex: 1,
        explanationArabic: 'mit يطلب Dativ، و Lehrerin مؤنثة لذا تأخذ النهاية -er ← unserer.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'أكمل: Hast du ___ Schlüssel (der Schlüssel) gefunden?',
        sentenceWithBlank: 'Hast du ___ Schlüssel gefunden?',
        options: ['dein', 'deine', 'deinen', 'deinem'],
        correctIndex: 2,
        explanationArabic: 'Schlüssel مذكر ومفعول به لـ finden (Akkusativ) ← deinen.',
      },
    ],
  },

  // ==================== SECTION 5: PRÄPOSITIONEN (7) ====================
  {
    id: 'a1_42_praep_akkusativ',
    order: 42,
    level: 'A1',
    category: 'praepositionen',
    titleArabic: 'حروف الجر مع الأكوزاتيف',
    titleGerman: 'Präpositionen mit Akkusativ',
    summaryArabic: 'توجد حروف جر ثابتة تجعل الاسم الذي يليها دائماً في حالة النصب (Akkusativ)، وأهمها في A1: für, ohne, durch, gegen, um.',
    keyFormula: 'F-U-D-G-O: für (لـ/من أجل) · um (حول/في تمام) · durch (عبر) · gegen (ضد) · ohne (بدون)',
    explanationPoints: [
      {
        heading: 'قاعدة لا استثناء فيها',
        body: 'أي اسم يأتي بعد أحد هذه الحروف الخمسة يدخل فوراً في حالة Akkusativ (فالمذكر der/ein يصبح den/einen).',
      },
      {
        heading: 'استخداماتها اليومية',
        body: 'für: Das Geschenk ist für meinen Vater. · ohne: Ich trinke Tee ohne Zucker. · um: Der Kurs beginnt um 9 Uhr. · durch: Wir gehen durch den Park.',
      },
    ],
    tables: [
      {
        titleArabic: 'حروف الجر الدائمة مع Akkusativ',
        headers: ['حرف الجر', 'المعنى', 'مثال تطبيقي'],
        rows: [
          [{ text: 'für', highlight: true }, { text: 'لأجل / مقابل' }, { text: 'Das ist für den Gast.', articleHint: 'der' }],
          [{ text: 'ohne', highlight: true }, { text: 'بدون' }, { text: 'Ohne meinen Pass reise ich nicht.', articleHint: 'der' }],
          [{ text: 'durch', highlight: true }, { text: 'عبر / من خلال' }, { text: 'Wir fahren durch die Stadt.', articleHint: 'die' }],
          [{ text: 'gegen', highlight: true }, { text: 'ضد / حوالي' }, { text: 'Ich bin gegen diesen Plan.', articleHint: 'der' }],
          [{ text: 'um', highlight: true }, { text: 'حول / في تمام الساعة' }, { text: 'Wir sitzen um den Tisch.', articleHint: 'der' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Ich kaufe ein Geschenk für meinen Bruder.',
        arabic: 'أشتري هدية لأخي.',
        highlightToken: 'für meinen Bruder',
        grammarNote: 'für تفرض Akkusativ على المذكر mein Bruder ليصبح meinen Bruder.',
        articleHint: 'der',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich gehe nicht ohne meinem Regenschirm.',
        correct: 'Ich gehe nicht ohne meinen Regenschirm.',
        whyArabic: 'ohne يأخذ Akkusativ وليس Dativ ← meinen Regenschirm.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['حرف_جر', 'اسم'],
      keywords: ['für', 'ohne', 'durch', 'gegen', 'um'],
      helperLabelArabic: 'حروف جر وأسماء من قاموسك للتطبيق مع Akkusativ',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر الصحيح مع (der Chef): Der Brief ist für ___ Chef.',
        sentenceWithBlank: 'Der Brief ist für ___ Chef.',
        options: ['der', 'dem', 'den', 'des'],
        correctIndex: 2,
        explanationArabic: 'für يطلب Akkusativ دائماً، و der Chef تصبح den Chef.',
      },
    ],
  },

  {
    id: 'a1_43_praep_dativ',
    order: 43,
    level: 'A1',
    category: 'praepositionen',
    titleArabic: 'حروف الجر مع الداتيف',
    titleGerman: 'Präpositionen mit Dativ',
    summaryArabic: 'مجموعة مهمة من حروف الجر التي تجر الاسم بعدها دائماً إلى حالة Dativ: aus, bei, mit, nach, seit, von, zu.',
    keyFormula: 'aus · bei · mit · nach · seit · von · zu (+ Dativ دائماً: dem / der / dem / den+n)',
    explanationPoints: [
      {
        heading: 'معاني الحروف السبعة الأساسية',
        body: 'aus (من بلد/مادة)، bei (عند/لدى)، mit (مع/بواسطة)، nach (إلى مدينة أو بلد/بعد)، seit (منذ)، von (من/عن)، zu (إلى شخص أو مكان داخل المدينة).',
      },
      {
        heading: 'الفرق السريع بين nach و zu و aus',
        body: 'للمدن والدول بدون أداة نستخدم nach (nach Berlin) والعودة منها بـ aus (aus Berlin). للأشخاص والأماكن المحلية نستخدم zu (zum Arzt / zur Schule).',
      },
    ],
    tables: [
      {
        titleArabic: 'حروف الجر الدائمة مع Dativ',
        headers: ['حرف الجر', 'الاستخدام', 'مثال'],
        rows: [
          [{ text: 'aus', highlight: true }, { text: 'من (أصل/خروج)' }, { text: 'Er kommt aus dem Haus.', articleHint: 'das' }],
          [{ text: 'bei', highlight: true }, { text: 'عند / لدى' }, { text: 'Ich wohne bei meiner Tante.', articleHint: 'die' }],
          [{ text: 'mit', highlight: true }, { text: 'مع / بـ (مواصلات)' }, { text: 'Sie fährt mit dem Bus.', articleHint: 'der' }],
          [{ text: 'nach', highlight: true }, { text: 'إلى (مدن/دول) / بعد' }, { text: 'Nach dem Kurs trinke ich Kaffee.', articleHint: 'der' }],
          [{ text: 'seit', highlight: true }, { text: 'منذ (وما زال مستمراً)' }, { text: 'Ich lerne seit einem Jahr Deutsch.', articleHint: 'das' }],
          [{ text: 'von', highlight: true }, { text: 'من / عن' }, { text: 'Das ist ein Buch von meinem Freund.', articleHint: 'der' }],
          [{ text: 'zu', highlight: true }, { text: 'إلى (شخص/مكان)' }, { text: 'Ich gehe zur Arbeit.', articleHint: 'die' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Ich fahre jeden Morgen mit dem Zug zur Arbeit.',
        arabic: 'أسافر كل صباح بالقطار إلى العمل.',
        highlightToken: 'mit dem Zug / zur Arbeit',
        grammarNote: 'mit + der Zug ← dem Zug، و zu + der Arbeit ← zur Arbeit.',
        articleHint: 'der',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich fahre mit den Auto.',
        correct: 'Ich fahre mit dem Auto.',
        whyArabic: 'mit يأخذ Dativ و das Auto يصبح dem Auto.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['حرف_جر', 'اسم'],
      keywords: ['aus', 'bei', 'mit', 'nach', 'seit', 'von', 'zu'],
      helperLabelArabic: 'حروف الجر الخاصة بالداتيف في قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أكمل مع (die U-Bahn): Kommst du mit ___ U-Bahn?',
        sentenceWithBlank: 'Kommst du mit ___ U-Bahn?',
        options: ['die', 'der', 'dem', 'den'],
        correctIndex: 1,
        explanationArabic: 'mit يطلب Dativ، و die U-Bahn المؤنثة تصبح der U-Bahn.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'أكمل مع (das Frühstück): Nach ___ Frühstück gehe ich spazieren.',
        sentenceWithBlank: 'Nach ___ Frühstück gehe ich spazieren.',
        options: ['das', 'den', 'dem', 'der'],
        correctIndex: 2,
        explanationArabic: 'nach يطلب Dativ، والمحايد das Frühstück يصبح dem Frühstück.',
      },
    ],
  },

  {
    id: 'a1_44_wechselpraepositionen',
    order: 44,
    level: 'A1',
    category: 'praepositionen',
    titleArabic: 'حروف الجر ثنائية الحالة (Wechselpräpositionen)',
    titleGerman: 'Wechselpräpositionen',
    summaryArabic: 'حروف مكانية تأخذ Akkusativ إذا كان هناك حركة وتغيير مكان (Wohin?)، وتأخذ Dativ إذا كان هناك ثبات وموقع محدد (Wo?).',
    keyFormula: 'in · an · auf · unter · über · vor · hinter · neben · zwischen  |  Wohin? → Akk | Wo? → Dat',
    explanationPoints: [
      {
        heading: 'الاختبار السحري: Wo? أم Wohin?',
        body: 'إذا سألت «أين؟ (Wo?)» عن مكان ثابت بدون انتقال من مكان لآخر ← استخدم Dativ (مثل: Das Buch liegt auf dem Tisch). وإذا سألت «إلى أين؟ (Wohin?)» مع حركة ← استخدم Akkusativ (مثل: Ich lege das Buch auf den Tisch).',
      },
      {
        heading: 'أشهر أفعال الحركة والثبات',
        body: 'حركة (Akkusativ): stellen (يضع عمودياً)، legen (يضع أفقياً)، setzen (يجلس)، hängen، gehen. ثبات (Dativ): stehen، liegen، sitzen، hängen، sein.',
      },
    ],
    tables: [
      {
        titleArabic: 'مقارنة الحركة (Akkusativ) والثبات (Dativ)',
        headers: ['الحرف', 'Wohin? (حركة + Akkusativ)', 'Wo? (ثبات + Dativ)'],
        rows: [
          [{ text: 'in (في / داخل)', highlight: true }, { text: 'Ich gehe in den Park.', articleHint: 'der' }, { text: 'Ich bin im (= in dem) Park.', articleHint: 'der' }],
          [{ text: 'auf (على سطح)', highlight: true }, { text: 'Ich lege das Handy auf den Tisch.', articleHint: 'der' }, { text: 'Das Handy liegt auf dem Tisch.', articleHint: 'der' }],
          [{ text: 'an (بجانب/على حائط)', highlight: true }, { text: 'Ich hänge das Bild an die Wand.', articleHint: 'die' }, { text: 'Das Bild hängt an der Wand.', articleHint: 'die' }],
          [{ text: 'unter (تحت)', highlight: true }, { text: 'Die Katze läuft unter das Bett.', articleHint: 'das' }, { text: 'Die Katze schläft unter dem Bett.', articleHint: 'das' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Ich stelle die Tasche neben den Stuhl. Jetzt steht sie neben dem Stuhl.',
        arabic: 'أضع الحقيبة بجانب الكرسي. الآن هي موضوعة بجانب الكرسي.',
        highlightToken: 'neben den / neben dem',
        grammarNote: 'مع stellen حركة (Wohin? ← Akkusativ: den Stuhl)، ومع stehen ثبات (Wo? ← Dativ: dem Stuhl).',
        articleHint: 'der',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich bin in den Supermarkt.',
        correct: 'Ich bin im (= in dem) Supermarkt.',
        whyArabic: 'الفعل bin يدل على الثبات والموقع (Wo?) وليس الحركة، لذا نستخدم Dativ.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['حرف_جر', 'اسم'],
      keywords: ['in', 'auf', 'an', 'unter', 'über', 'vor', 'hinter', 'neben', 'zwischen'],
      helperLabelArabic: 'حروف الجر المكانية الثنائية وأسماء الأماكن من قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'ثبات (Wo liegt die Zeitung?): Die Zeitung liegt auf ___ Sofa (das Sofa).',
        sentenceWithBlank: 'Die Zeitung liegt auf ___ Sofa.',
        options: ['das', 'dem', 'den', 'der'],
        correctIndex: 1,
        explanationArabic: 'liegt فعل ثبات (Wo?)، لذا يأخذ Dativ و das Sofa تصبح dem Sofa.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'حركة (Wohin gehst du?): Ich gehe heute in ___ Kino (das Kino).',
        sentenceWithBlank: 'Ich gehe heute in ___ Kino.',
        options: ['das (ins)', 'dem (im)', 'den', 'der'],
        correctIndex: 0,
        explanationArabic: 'gehen يدل على الانتقال إلى مكان (Wohin?)، لذا يأخذ Akkusativ ← in das Kino (ins Kino).',
      },
    ],
  },

  {
    id: 'a1_45_lokale_praepositionen',
    order: 45,
    level: 'A1',
    category: 'praepositionen',
    titleArabic: 'حروف جر المكان',
    titleGerman: 'Lokale Präpositionen',
    summaryArabic: 'كيف تستخدم حروف الجر المكانية المناسبة للإجابة عن أسئلة الموقع والاتجاه والمصدر: Wo? (أين) و Wohin? (إلى أين) و Woher? (من أين).',
    keyFormula: 'Wo? → in / bei / an / auf (+Dat)  |  Wohin? → nach / zu / in (+Akk)  |  Woher? → aus / von (+Dat)',
    explanationPoints: [
      {
        heading: 'مع الدول والمدن (nach / in / aus)',
        body: 'للسفر إلى بلد بدون أداة أو مدينة: nach Ägypten / nach Berlin. للتواجد فيها: in Ägypten / in Berlin. أما الدول ذات الأداة مثل die Türkei أو die Schweiz فتأخذ in die (إلى) و in der (في) و aus der (من).',
      },
      {
        heading: 'مع الأشخاص والعيادات والمحلات',
        body: 'للذهاب إلى الطبيب أو صديق نستخدم zu (+ Dat): Ich gehe zum Arzt / zu Ali. وللتواجد عندهم نستخدم bei (+ Dat): Ich bin beim Arzt / bei Ali. وللمغادرة من عندهم نستخدم von (+ Dat): Ich komme vom Arzt.',
      },
    ],
    tables: [
      {
        titleArabic: 'دليل سريع لحروف جر المكان (Wo / Wohin / Woher)',
        headers: ['المكان / الوجهة', 'Woher? (من أين)', 'Wo? (أين)', 'Wohin? (إلى أين)'],
        rows: [
          [{ text: 'مدن ودول (بدون أداة)' }, { text: 'aus Berlin / aus Syrien' }, { text: 'in Berlin / in Syrien' }, { text: 'nach Berlin / nach Syrien', highlight: true }],
          [{ text: 'دول بأداة (die Schweiz)' }, { text: 'aus der Schweiz' }, { text: 'in der Schweiz' }, { text: 'in die Schweiz', highlight: true }],
          [{ text: 'أماكن ومبانٍ (das Kino / die Schule)' }, { text: 'aus dem Kino / aus der Schule' }, { text: 'im Kino / in der Schule' }, { text: 'ins Kino / zur Schule', highlight: true }],
          [{ text: 'الأشخاص والمهن (der Arzt)' }, { text: 'vom Arzt / von Maria' }, { text: 'beim Arzt / bei Maria' }, { text: 'zum Arzt / zu Maria', highlight: true }],
          [{ text: 'المنزل (Haus)' }, { text: 'von zu Hause' }, { text: 'zu Hause', highlight: true }, { text: 'nach Hause', highlight: true }],
        ],
      },
    ],
    examples: [
      {
        german: 'Morgens gehe ich zur Arbeit, mittags bin ich bei meinem Freund und abends fahre ich nach Hause.',
        arabic: 'في الصباح أذهب إلى العمل، وفي الظهر أكون عند صديقي، وفي المساء أعود إلى المنزل.',
        highlightToken: 'zur Arbeit / bei / nach Hause',
        grammarNote: 'انتبه للتعبيرات الثابتة: zu Hause (في المنزل) و nach Hause (إلى المنزل).',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich gehe zu Hause.',
        correct: 'Ich gehe nach Hause. (أذهب إلى المنزل) / Ich bin zu Hause. (أنا في المنزل)',
        whyArabic: 'nach Hause للحركة نحو البيت، و zu Hause للبقاء فيه.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['حرف_جر', 'اسم'],
      keywords: ['nach', 'zu', 'bei', 'aus', 'von', 'in'],
      helperLabelArabic: 'حروف الجر المكانية وأسماء الأماكن من قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أكمل: Um 18 Uhr fahre ich endlich ___ Hause.',
        sentenceWithBlank: 'Um 18 Uhr fahre ich endlich ___ Hause.',
        options: ['zu', 'nach', 'in', 'bei'],
        correctIndex: 1,
        explanationArabic: 'مع فعل الحركة fahren إلى البيت نستخدم دائماً nach Hause.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'أكمل: Ich bin gerade ___ Zahnarzt (der Zahnarzt).',
        sentenceWithBlank: 'Ich bin gerade ___ Zahnarzt.',
        options: ['zum', 'nach', 'beim', 'ins'],
        correctIndex: 2,
        explanationArabic: 'التواجد عند طبيب أو شخص يأخذ bei + dem = beim.',
      },
    ],
  },

  {
    id: 'a1_46_temporale_praepositionen',
    order: 46,
    level: 'A1',
    category: 'praepositionen',
    titleArabic: 'حروف جر الزمان',
    titleGerman: 'Temporale Präpositionen',
    summaryArabic: 'استخدام حروف الجر الزمنية الأساسية في A1 للتعبير عن الساعة والأيام والشهور والفصول والمدد: um, am, im, von...bis, seit, vor, nach.',
    keyFormula: 'um + الساعة  |  am + اليوم/أجزاء اليوم  |  im + الشهر/الفصل/السنة',
    explanationPoints: [
      {
        heading: 'مثلث الزمن الأساسي: um / am / im',
        body: 'um للساعات (um 8 Uhr). am للأيام وأجزاء اليوم وعطلة نهاية الأسبوع (am Montag, am Morgen, am Wochenende — ما عدا in der Nacht!). im للشهور والفصول (im Januar, im Sommer).',
      },
      {
        heading: 'المدد الزمنية (von... bis / seit / ab)',
        body: 'von 9 bis 17 Uhr (من الساعة 9 حتى 17). seit einem Monat (منذ شهر وما زال مستمراً). ab morgen (بدءاً من الغد). vor / nach (+ Dativ): vor dem Essen / nach der Arbeit.',
      },
    ],
    tables: [
      {
        titleArabic: 'حروف الجر الزمنية الشائعة في A1',
        headers: ['حرف الجر', 'الاستخدام', 'أمثلة'],
        rows: [
          [{ text: 'um', highlight: true }, { text: 'الساعات المحددة' }, { text: 'um 10 Uhr, um halb acht' }],
          [{ text: 'am', highlight: true }, { text: 'الأيام، التواريخ، أجزاء اليوم' }, { text: 'am Freitag, am 5. Mai, am Abend' }],
          [{ text: 'im', highlight: true }, { text: 'الشهور، الفصول، السنوات' }, { text: 'im März, im Winter, im Jahr 2026' }],
          [{ text: 'in der Nacht', highlight: true }, { text: 'الاستثناء الوحيد لأجزاء اليوم' }, { text: 'In der Nacht schlafe ich.' }],
          [{ text: 'von ... bis', highlight: true }, { text: 'بداية ونهاية فترة' }, { text: 'von Montag bis Freitag' }],
          [{ text: 'seit (+ Dat)', highlight: true }, { text: 'منذ (وما زال مستمراً)' }, { text: 'seit zwei Wochen' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Am Montag beginnt mein Kurs um 9 Uhr, und im August mache ich Urlaub.',
        arabic: 'يوم الإثنين تبدأ دورتي الساعة 9، وفي أغسطس آخذ إجازة.',
        highlightToken: 'Am / um / im',
        grammarNote: 'اليوم am، الساعة um، الشهر im.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich komme in Montag um 8 Uhr.',
        correct: 'Ich komme am Montag um 8 Uhr.',
        whyArabic: 'أيام الأسبوع تأخذ دائماً am وليس in.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['حرف_جر', 'ظرف'],
      keywords: ['um', 'am', 'im', 'seit', 'von', 'bis'],
      helperLabelArabic: 'حروف الجر والكلمات الزمنية في قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر الحرف المناسب: ___ Juli ist es hier sehr heiß.',
        sentenceWithBlank: '___ Juli ist es hier sehr heiß.',
        options: ['Am', 'Um', 'Im', 'Seit'],
        correctIndex: 2,
        explanationArabic: 'الشهور تأخذ دائماً im (= in dem).',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'اختر الحرف المناسب: Der Film fängt ___ 20:15 Uhr an.',
        sentenceWithBlank: 'Der Film fängt ___ 20:15 Uhr an.',
        options: ['am', 'im', 'um', 'bis'],
        correctIndex: 2,
        explanationArabic: 'الساعات تأخذ دائماً حرف الجر um.',
      },
    ],
  },

  {
    id: 'a1_47_modale_praepositionen',
    order: 47,
    level: 'A1',
    category: 'praepositionen',
    titleArabic: 'حروف جر الطريقة والوسيلة',
    titleGerman: 'Modale Präpositionen',
    summaryArabic: 'تُوضح كيفية حدوث الفعل أو الوسيلة المستخدمة أو المادة أو الهيئة، وأبرزها في A1: mit, ohne, auf, gegen.',
    keyFormula: 'mit (+ Dat): بـ / مع / بواسطة  |  ohne (+ Akk): بدون  |  auf (+ لغة/طريقة): بلغة...',
    explanationPoints: [
      {
        heading: 'mit للوسيلة والمصاحبة والمكونات',
        body: 'تُستخدم مع وسائل المواصلات (mit dem Bus)، والأدوات (mit dem Kuli)، أو المكونات (Kaffee mit Milch).',
      },
      {
        heading: 'ohne للغياب و auf للغات والأسعار',
        body: 'ohne يأخذ Akkusativ ويعني «بدون»: Kaffee ohne Zucker. أما auf فيُستخدم مع اللغات عند السؤال أو الشرح: Wie heißt das auf Deutsch? (كيف يُقال هذا بالألمانية؟).',
      },
    ],
    tables: [
      {
        titleArabic: 'أشهر حروف الجر للطريقة والوسيلة في A1',
        headers: ['الحرف', 'الحالة', 'المعنى', 'مثال'],
        rows: [
          [{ text: 'mit', highlight: true }, { text: 'Dativ' }, { text: 'بواسطة / بـ / مع' }, { text: 'Ich schreibe mit einem Bleistift.' }],
          [{ text: 'ohne', highlight: true }, { text: 'Akkusativ' }, { text: 'بدون' }, { text: 'Er kommt ohne seine Jacke.' }],
          [{ text: 'auf (+ اللغة)', highlight: true }, { text: '—' }, { text: 'بلغة كذا' }, { text: 'Was bedeutet „Tisch“ auf Arabisch?' }],
          [{ text: 'gegen', highlight: true }, { text: 'Akkusativ' }, { text: 'مقابل / ضد / حوالي' }, { text: 'Gegen Rezept (بوصفة طبية).' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Ich trinke meinen Tee mit Zitrone, aber ohne Zucker.',
        arabic: 'أشرب الشاي بالليمون، ولكن بدون سكر.',
        highlightToken: 'mit Zitrone / ohne Zucker',
        grammarNote: 'mit للمكونات المضافة و ohne للمكونات المستبعدة.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Wie sagt man das in Deutsch?',
        correct: 'Wie sagt man das auf Deutsch?',
        whyArabic: 'في الألمانية نستخدم حرف الجر auf مع اللغات (auf Deutsch / auf Englisch / auf Arabisch).',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['حرف_جر'],
      keywords: ['mit', 'ohne', 'auf'],
      helperLabelArabic: 'حروف الجر الدالة على الوسيلة والطريقة',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'كيف تسأل: «ما معنى هذه الكلمة بالألمانية؟»',
        sentenceWithBlank: 'Was heißt das ___ Deutsch?',
        options: ['in', 'mit', 'auf', 'an'],
        correctIndex: 2,
        explanationArabic: 'مع اللغات نستخدم الصيغة الثابتة auf Deutsch.',
      },
    ],
  },

  {
    id: 'a1_48_praepositionen_mit_artikeln',
    order: 48,
    level: 'A1',
    category: 'praepositionen',
    titleArabic: 'دمج حروف الجر مع أدوات التعريف (im, zum, ins...)',
    titleGerman: 'Präpositionen mit Artikeln',
    summaryArabic: 'في الألمانية اليومية تندمج بعض حروف الجر القصيرة مع أداة التعريف لتكوين كلمة واحدة مختصرة وأكثر طبيعية في النطق.',
    keyFormula: 'in+dem = im  |  in+das = ins  |  an+dem = am  |  zu+dem = zum  |  zu+der = zur  |  bei+dem = beim  |  von+dem = vom',
    explanationPoints: [
      {
        heading: 'اختصارات Dativ الإلزامية تقريباً',
        body: 'in + dem → im | an + dem → am | bei + dem → beim | von + dem → vom | zu + dem → zum | zu + der → zur.',
      },
      {
        heading: 'اختصارات Akkusativ الشائعة',
        body: 'in + das → ins | an + das → ans | auf + das → aufs. ملاحظة: لا تُدمج هذه الصيغ إذا أردنا التشديد على اسم معين (مثلاً: in das Haus dort).',
      },
    ],
    tables: [
      {
        titleArabic: 'أهم الصيغ المدمجة في مستوى A1',
        headers: ['الحرف + الأداة', 'الصيغة المدمجة', 'الحالة', 'مثال'],
        rows: [
          [{ text: 'in + dem' }, { text: 'im', articleHint: 'der', highlight: true }, { text: 'Dativ' }, { text: 'Ich bin im Büro.' }],
          [{ text: 'in + das' }, { text: 'ins', articleHint: 'das', highlight: true }, { text: 'Akkusativ' }, { text: 'Wir gehen ins Kino.' }],
          [{ text: 'an + dem' }, { text: 'am', articleHint: 'der', highlight: true }, { text: 'Dativ' }, { text: 'Am Montag arbeite ich.' }],
          [{ text: 'an + das' }, { text: 'ans', articleHint: 'das', highlight: true }, { text: 'Akkusativ' }, { text: 'Ich gehe ans Meer.' }],
          [{ text: 'zu + dem' }, { text: 'zum', articleHint: 'der', highlight: true }, { text: 'Dativ' }, { text: 'Ich gehe zum Arzt.' }],
          [{ text: 'zu + der' }, { text: 'zur', articleHint: 'die', highlight: true }, { text: 'Dativ' }, { text: 'Sie geht zur Post.' }],
          [{ text: 'bei + dem / von + dem' }, { text: 'beim / vom', articleHint: 'der', highlight: true }, { text: 'Dativ' }, { text: 'Ich komme vom Bahnhof.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Am Samstag gehe ich zuerst zum Bäcker und dann ins Café.',
        arabic: 'يوم السبت أذهب أولاً إلى المخبز ثم إلى المقهى.',
        highlightToken: 'Am / zum / ins',
        grammarNote: 'am (= an dem) و zum (= zu dem) و ins (= in das).',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich gehe zum Apotheke (die Apotheke).',
        correct: 'Ich gehe zur Apotheke.',
        whyArabic: 'Apotheke مؤنثة (die ← der في Dativ)، و zu + der تصبح zur وليس zum.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['حرف_جر', 'اسم'],
      helperLabelArabic: 'كلمات أماكن من قاموسك لدمجها مع im / ins / zum / zur',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر الصيغة المدمجة الصحيحة مع (die Schule): Die Kinder gehen ___ Schule.',
        sentenceWithBlank: 'Die Kinder gehen ___ Schule.',
        options: ['zum', 'zur', 'im', 'ins'],
        correctIndex: 1,
        explanationArabic: 'die Schule مؤنثة وتأخذ zu + der = zur.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'اختر الصيغة المدمجة الصحيحة مع (das Schwimmbad): Wir fahren ___ Schwimmbad.',
        sentenceWithBlank: 'Wir fahren ___ Schwimmbad.',
        options: ['im', 'am', 'ins', 'zur'],
        correctIndex: 2,
        explanationArabic: 'fahren حركة (Wohin?) ومع المحايد das Schwimmbad تصبح in + das = ins.',
      },
    ],
  },

  // ==================== SECTION 6: SATZBAU (8) ====================
  {
    id: 'a1_49_aussagesatz',
    order: 49,
    level: 'A1',
    category: 'satzbau',
    titleArabic: 'الجملة الخبرية (Aussagesatz)',
    titleGerman: 'Aussagesatz',
    summaryArabic: 'الجملة الخبرية هي الجملة العادية التي تنقل معلومة أو حقيقة، وتنتهي بنقطة (.)، ويكون الفعل المصرف فيها دائماً في الموقع الثاني.',
    keyFormula: 'الموقع 1 (الفاعل غالباً)  +  الموقع 2 (الفعل المصرف)  +  باقي الجملة.',
    explanationPoints: [
      {
        heading: 'الشكل القياسي للجملة الخبرية',
        body: 'في أبسط صورها تبدأ بالفاعل ثم الفعل المصرف ثم المفعول أو الظرف: Ich (1) lerne (2) Deutsch (3).',
      },
      {
        heading: 'قاعدة النقطة والكتابة',
        body: 'تبدأ الجملة دائماً بحرف كبير، وتنتهي بنقطة (.) مع انخفاض نبرة الصوت في النهاية.',
      },
    ],
    tables: [
      {
        titleArabic: 'ترتيب عناصر الجملة الخبرية',
        headers: ['الموقع 1 (Vorfeld)', 'الموقع 2 (الفعل)', 'الموقع 3 (التكملة)'],
        rows: [
          [{ text: 'Ich' }, { text: 'wohne', highlight: true }, { text: 'in München.' }],
          [{ text: 'Meine Schwester' }, { text: 'arbeitet', highlight: true }, { text: 'als Ärztin.' }],
          [{ text: 'Wir' }, { text: 'trinken', highlight: true }, { text: 'gerne Kaffee.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Mein Bruder spielt am Wochenende Fußball.',
        arabic: 'أخي يلعب كرة القدم في عطلة نهاية الأسبوع.',
        highlightToken: 'spielt',
        grammarNote: 'Mein Bruder كامل يحتل الموقع الأول (عنصر واحد)، ثم الفعل spielt في الموقع الثاني.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich jeden Tag lerne Deutsch.',
        correct: 'Ich lerne jeden Tag Deutsch.',
        whyArabic: 'لا يمكن وضع الظرف بين الفاعل والفعل المصرف؛ الفعل يجب أن يكون في الموقع الثاني مباشرة.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['فعل', 'اسم'],
      helperLabelArabic: 'كلمات لبناء جمل خبرية بسيطة ومرتبة',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'reorder',
        promptArabic: 'كوّن جملة خبرية صحيحة:',
        arabicMeaning: 'أنا أتعلم الألمانية في ألمانيا.',
        tokens: ['lerne', 'Ich', 'in Deutschland.', 'Deutsch'],
        correctSentence: 'Ich lerne Deutsch in Deutschland.',
        explanationArabic: 'الفاعل Ich أولاً ثم الفعل lerne في الموقع الثاني.',
      },
    ],
  },

  {
    id: 'a1_50_verbzweitstellung',
    order: 50,
    level: 'A1',
    category: 'satzbau',
    titleArabic: 'الفعل في الموقع الثاني (V2)',
    titleGerman: 'Verbzweitstellung',
    summaryArabic: 'أهم قاعدة في بناء الجملة الألمانية: مهما كانت الكلمة أو العبارة التي تبدأ بها الجملة الخبرية، يبقى الفعل المصرف في المركز رقم 2.',
    keyFormula: '[الموقع 1: عنصر واحد]  +  [الموقع 2: الفعل المصرف]  +  [الفاعل إذا لم يكن في 1]  +  [التكملة]',
    explanationPoints: [
      {
        heading: 'الموقع الثاني يعني الخانة النحوية الثانية وليس الكلمة الثانية',
        body: 'العبارة «Am nächsten Samstag» تتكون من ثلاث كلمات لكنها تعد خانة واحدة (ظرف زمان في الموقع 1)، فيأتي الفعل فوراً بعدها في الخانة 2: Am nächsten Samstag fahre ich nach Köln.',
      },
      {
        heading: 'الفاعل يلتصق بالفعل',
        body: 'إذا بدأنا بغير الفاعل (مثل الوقت أو المكان)، ينتقل الفاعل مباشرة إلى الموقع الثالث بعد الفعل.',
      },
    ],
    tables: [
      {
        titleArabic: 'ثبات الفعل في الخانة الثانية رغم تغير البداية',
        headers: ['الخانة 1', 'الخانة 2 (الفعل)', 'الخانة 3', 'التكملة'],
        rows: [
          [{ text: 'Ich' }, { text: 'kaufe', highlight: true }, { text: 'heute' }, { text: 'ein Buch.' }],
          [{ text: 'Heute' }, { text: 'kaufe', highlight: true }, { text: 'ich' }, { text: 'ein Buch.' }],
          [{ text: 'Ein Buch' }, { text: 'kaufe', highlight: true }, { text: 'ich' }, { text: 'heute.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Morgen um 9 Uhr beginnt unser Deutschkurs.',
        arabic: 'غداً الساعة التاسعة تبدأ دورتنا للغة الألمانية.',
        highlightToken: 'beginnt',
        grammarNote: 'Morgen um 9 Uhr كلها عنصر زماني في الخانة 1، ولذلك يقع الفعل beginnt في الخانة 2.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Heute ich gehe ins Kino.',
        correct: 'Heute gehe ich ins Kino.',
        whyArabic: 'إذا وضعت Heute في الخانة 1، يصبح الفعل gehe في الخانة 2، ويتأخر الفاعل ich للخانة 3.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['فعل', 'ظرف'],
      helperLabelArabic: 'أفعال وظروف للتدرب على إبقاء الفعل في الموقع الثاني',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'reorder',
        promptArabic: 'رتب الجملة مبتدئاً بالظرف (Am Abend):',
        arabicMeaning: 'في المساء نطبخ حساءً.',
        tokens: ['kochen', 'Am Abend', 'eine Suppe.', 'wir'],
        correctSentence: 'Am Abend kochen wir eine Suppe.',
        explanationArabic: 'Am Abend (1) + الفعل kochen (2) + الفاعل wir (3) + eine Suppe.',
      },
    ],
  },

  {
    id: 'a1_51_satzklammer',
    order: 51,
    level: 'A1',
    category: 'satzbau',
    titleArabic: 'الإطار الفعلي للجملة (Satzklammer)',
    titleGerman: 'Satzklammer',
    summaryArabic: 'عند وجود فعل من جزئين (مثل الأفعال الناقصة + مصدر، أو الماضي Perfekt، أو الأفعال المنفصلة)، يحيط الجزآن بوسط الجملة كقوسين أو إطار.',
    keyFormula: 'الموقع 2 (الفعل المصرف)  +  [ ... كل تفاصيل الجملة ... ]  +  النهاية (المصدر / Partizip II / البادئة)',
    explanationPoints: [
      {
        heading: 'الحالات الثلاث للإطار الفعلي في A1',
        body: '1) فعل ناقص + مصدر: Ich kann heute gut Deutsch sprechen.  2) الماضي التام Perfekt: Ich habe gestern viel gearbeitet.  3) فعل منفصل: Der Zug fährt um 8 Uhr ab.',
      },
      {
        heading: 'كل شيء يدخل داخل القوس',
        body: 'الفاعل والوقت والمفعول به والمكان كلها تقع بين الجزء الأول (في الموقع 2) والجزء الثاني (في نهاية الجملة تماماً).',
      },
    ],
    tables: [
      {
        titleArabic: 'نماذج الإطار الفعلي (القوس الأيمن والأيسر)',
        headers: ['البداية', 'القوس الأيسر (الموقع 2)', 'وسط الجملة', 'القوس الأيمن (النهاية)'],
        rows: [
          [{ text: 'Ich' }, { text: 'muss', highlight: true }, { text: 'am Montag früh' }, { text: 'aufstehen.', highlight: true }],
          [{ text: 'Wir' }, { text: 'haben', highlight: true }, { text: 'gestern Pizza' }, { text: 'gegessen.', highlight: true }],
          [{ text: 'Er' }, { text: 'ruft', highlight: true }, { text: 'seine Mutter heute' }, { text: 'an.', highlight: true }],
        ],
      },
    ],
    examples: [
      {
        german: 'Ich möchte am Samstag meine Freunde im Café treffen.',
        arabic: 'أود يوم السبت أن أقابل أصدقائي في المقهى.',
        highlightToken: 'möchte ... treffen',
        grammarNote: 'möchte في الموقع 2، والمصدر treffen يغلق الجملة في النهاية.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich möchte treffen meine Freunde am Samstag.',
        correct: 'Ich möchte am Samstag meine Freunde treffen.',
        whyArabic: 'لا تضَع المصدر مباشرة بعد الفعل الناقص؛ أرسله إلى آخر الجملة ليُغلق الإطار الفعلي.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['فعل'],
      helperLabelArabic: 'أفعال من قاموسك لبناء جمل بالإطار الفعلي',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'reorder',
        promptArabic: 'رتب الجملة مستخدماً الإطار الفعلي الصحيح:',
        arabicMeaning: 'يجب علينا اليوم أن نتعلم كثيراً.',
        tokens: ['müssen', 'heute', 'lernen.', 'Wir', 'viel'],
        correctSentence: 'Wir müssen heute viel lernen.',
        explanationArabic: 'müssen في الموقع 2، والمصدر lernen في نهاية الجملة.',
      },
    ],
  },

  {
    id: 'a1_52_inversion',
    order: 52,
    level: 'A1',
    category: 'satzbau',
    titleArabic: 'تقديم عنصر آخر على الفاعل (Inversion)',
    titleGerman: 'Inversion',
    summaryArabic: 'يحدث التقديم والتأخير (Inversion) عندما نبدأ الجملة بظرف زمان أو مكان أو مفعول به للتركيز عليه، فيتبادل الفاعل والفعل موقعهما حول المركز الثاني.',
    keyFormula: 'عنصر مُقدَّم (وقت/مكان/مفعول)  +  الفعل المصرف  +  الفاعل  +  باقي الجملة.',
    explanationPoints: [
      {
        heading: 'لماذا نستخدم Inversion؟',
        body: 'لتنويع الأسلوب وتجنب تكرار «Ich ... Ich ... Ich» في كل جملة، ولإبراز الوقت أو المكان المهم: In Berlin (في برلين) wohne ich seit zwei Jahren.',
      },
      {
        heading: 'قاعدة التصاق الفاعل',
        body: 'بعد أن يأتي الفعل في الموقع الثاني، يكون الفاعل عادة في الموقع الثالث مباشرة: Am Wochenende besuche ich meine Eltern.',
      },
    ],
    tables: [
      {
        titleArabic: 'مقارنة الترتيب العادي بالترتيب المقلوب (Inversion)',
        headers: ['الجملة العادية', 'بعد التقديم (Inversion)'],
        rows: [
          [{ text: 'Ich trinke morgens Kaffee.' }, { text: 'Morgens trinke ich Kaffee.', highlight: true }],
          [{ text: 'Wir fahren im Juli nach Italien.' }, { text: 'Im Juli fahren wir nach Italien.', highlight: true }],
          [{ text: 'Dieses Buch finde ich toll.' }, { text: 'Dieses Buch finde ich toll.', highlight: true }],
        ],
      },
    ],
    examples: [
      {
        german: 'Am Nachmittag mache ich meine Hausaufgaben.',
        arabic: 'بعد الظهر أقوم بواجباتي المنزلية.',
        highlightToken: 'mache ich',
        grammarNote: 'بدأت الجملة بـ Am Nachmittag، لذا تقدّم الفعل mache على الفاعل ich.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'In meiner Freizeit ich lese gern.',
        correct: 'In meiner Freizeit lese ich gern.',
        whyArabic: 'يجب قلب الفعل lese قبل الفاعل ich ليبقى الفعل في الموقع الثاني.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['ظرف', 'فعل'],
      helperLabelArabic: 'ظروف وأفعال للتدرب على أسلوب التقديم (Inversion)',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أكمل بالترتيب الصحيح بعد (Im Sommer): Im Sommer ___ oft ans Meer.',
        sentenceWithBlank: 'Im Sommer ___ oft ans Meer.',
        options: ['wir fahren', 'fahren wir', 'wir', 'fährt wir'],
        correctIndex: 1,
        explanationArabic: 'مع Inversion يأتي الفعل fahren في الموقع الثاني قبل الفاعل wir.',
      },
    ],
  },

  {
    id: 'a1_53_w_fragen',
    order: 53,
    level: 'A1',
    category: 'satzbau',
    titleArabic: 'الأسئلة باستخدام أدوات الاستفهام (W-Fragen)',
    titleGerman: 'W-Fragen',
    summaryArabic: 'هي أسئلة مفتوحة تتطلب معلومة محددة (وليس نعم/لا)، وتبدأ دائماً بأداة استفهام تبدأ بحرف W يليها الفعل المصرف مباشرة في الموقع الثاني.',
    keyFormula: 'أداة الاستفهام (1)  +  الفعل المصرف (2)  +  الفاعل (3)  +  ... ؟',
    explanationPoints: [
      {
        heading: 'الفعل أيضاً في الموقع الثاني',
        body: 'تماماً كالجملة الخبرية، تحتل أداة الاستفهام الموقع 1 ويحتل الفعل المصرف الموقع 2: Wo (1) wohnen (2) Sie (3)?',
      },
      {
        heading: 'نغمة الصوت',
        body: 'في أسئلة W-Fragen، تنخفض نبرة الصوت قليلاً في نهاية السؤال مقارنة بأسئلة نعم/لا.',
      },
    ],
    tables: [
      {
        titleArabic: 'تركيب أسئلة W-Fragen الأكثر استخداماً',
        headers: ['أداة الاستفهام (1)', 'الفعل (2)', 'الفاعل (3)', 'التكملة'],
        rows: [
          [{ text: 'Wie', highlight: true }, { text: 'heißen' }, { text: 'Sie?' }, { text: '' }],
          [{ text: 'Woher', highlight: true }, { text: 'kommst' }, { text: 'du?' }, { text: '' }],
          [{ text: 'Wann', highlight: true }, { text: 'beginnt' }, { text: 'der Film?' }, { text: '' }],
          [{ text: 'Wie viel', highlight: true }, { text: 'kostet' }, { text: 'das Brot?' }, { text: '' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Wann fährst du morgen nach Hamburg?',
        arabic: 'متى تسافر غداً إلى هامبورغ؟',
        highlightToken: 'Wann fährst du',
        grammarNote: 'Wann (1) ← fährst (2) ← du (3).',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Wo du wohnst?',
        correct: 'Wo wohnst du?',
        whyArabic: 'الفعل المصرف wohnst يجب أن يسبق الفاعل du ليحتل الموقع الثاني.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['ضمير', 'ظرف', 'فعل'],
      helperLabelArabic: 'أدوات استفهام وأفعال لبناء أسئلة W-Fragen',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'reorder',
        promptArabic: 'كوّن سؤالاً صحيحاً:',
        arabicMeaning: 'أين يعمل أخوك الآن؟',
        tokens: ['arbeitet', 'Wo', 'jetzt?', 'dein Bruder'],
        correctSentence: 'Wo arbeitet dein Bruder jetzt?',
        explanationArabic: 'أداة الاستفهام Wo (1) + الفعل arbeitet (2) + الفاعل dein Bruder (3).',
      },
    ],
  },

  {
    id: 'a1_54_ja_nein_fragen',
    order: 54,
    level: 'A1',
    category: 'satzbau',
    titleArabic: 'أسئلة نعم أو لا (Ja/Nein-Fragen)',
    titleGerman: 'Ja/Nein-Fragen',
    summaryArabic: 'أسئلة لا تحتوي على أداة استفهام ويُجاب عنها بـ Ja أو Nein أو Doch، ويبدأ فيها السؤال مباشرة بالفعل المصرف في الموقع الأول.',
    keyFormula: 'الفعل المصرف (1)  +  الفاعل (2)  +  باقي الجملة ... ؟  (ترتفع النبرة في النهاية)',
    explanationPoints: [
      {
        heading: 'موضع الفعل في البداية (V1)',
        body: 'لتحويل أي جملة خبرية إلى سؤال نعم/لا، انقل الفعل المصرف إلى المركز الأول: Du sprichst Deutsch. ← Sprichst du Deutsch?',
      },
      {
        heading: 'الإطار الفعلي في السؤال',
        body: 'إذا كان الفعل من جزئين، يأتي الفعل المصرف في المركز 1 ويبقى الجزء الثاني في نهاية السؤال: Hast du gut geschlafen? / Kannst du mir helfen?',
      },
    ],
    tables: [
      {
        titleArabic: 'تحويل الجملة الخبرية إلى سؤال Ja/Nein',
        headers: ['الجملة الخبرية', 'سؤال Ja/Nein (الفعل أولاً)'],
        rows: [
          [{ text: 'Sie kommen aus Jordanien.' }, { text: 'Kommen Sie aus Jordanien?', highlight: true }],
          [{ text: 'Ihr habt heute Zeit.' }, { text: 'Habt ihr heute Zeit?', highlight: true }],
          [{ text: 'Er kauft das Ticket.' }, { text: 'Kauft er das Ticket?', highlight: true }],
        ],
      },
    ],
    examples: [
      {
        german: 'Trinkst du gern grünen Tee? — Ja, sehr gern!',
        arabic: 'هل تحب شرب الشاي الأخضر؟ — نعم، بكل سرور!',
        highlightToken: 'Trinkst du',
        grammarNote: 'بدأ السؤال بالفعل المصرف Trinkst متبوعاً بالفاعل du.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Du hast ein Auto?',
        correct: 'Hast du ein Auto?',
        whyArabic: 'في الألمانية الفصحى والسليمة نحذف كلمة «هل» غير الموجودة ونضع الفعل في بداية السؤال.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['فعل'],
      helperLabelArabic: 'أفعال من قاموسك لبدء أسئلة Ja/Nein بها',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'reorder',
        promptArabic: 'كوّن سؤال نعم أو لا:',
        arabicMeaning: 'هل تتحدث الألمانية جيداً؟',
        tokens: ['du', 'gut', 'Sprichst', 'Deutsch?'],
        correctSentence: 'Sprichst du gut Deutsch?',
        explanationArabic: 'يبدأ السؤال بالفعل المصرف Sprichst ثم الفاعل du.',
      },
    ],
  },

  {
    id: 'a1_55_aufforderungssatz',
    order: 55,
    level: 'A1',
    category: 'satzbau',
    titleArabic: 'الجملة الطلبية والأمر (Aufforderungssatz)',
    titleGerman: 'Aufforderungssatz',
    summaryArabic: 'جملة تبدأ بالفعل في صيغة الأمر (الموقع 1) وتُستخدم للطلب أو النصيحة أو التوجيه، وتنتهي غالباً بعلامة تعجب (!) ويمكن تلطيفها بكلمة bitte.',
    keyFormula: 'فعل الأمر (1)  +  (bitte)  +  باقي الجملة!  |  مع Sie: الفعل (1) + Sie + ...!',
    explanationPoints: [
      {
        heading: 'ترتيب الجملة الأمرية',
        body: 'في صيغتي du و ihr يُحذف الضمير ويأتي الفعل في البداية: Lies den Text bitte! (اقرأ النص من فضلك!). أما في صيغة الاحترام Sie فيُذكر الضمير بعد الفعل مباشرة: Sprechen Sie bitte langsam!',
      },
      {
        heading: 'مع الأفعال المنفصلة',
        body: 'تنتقل البادئة إلى نهاية الجملة: Steh bitte auf! / Machen Sie das Fenster zu!',
      },
    ],
    tables: [
      {
        titleArabic: 'بناء الجملة الطلبية في الصيغ الثلاث',
        headers: ['المخاطب', 'بداية الجملة (الموقع 1)', 'مثال كامل'],
        rows: [
          [{ text: 'du (مفرد)' }, { text: 'الفعل بدون -st / بدون ضمير' }, { text: 'Komm bitte rein!', highlight: true }],
          [{ text: 'ihr (جمع)' }, { text: 'الفعل + -t / بدون ضمير' }, { text: 'Öffnet eure Bücher!', highlight: true }],
          [{ text: 'Sie (احترام)' }, { text: 'الفعل + -en + Sie' }, { text: 'Warten Sie bitte einen Moment!', highlight: true }],
        ],
      },
    ],
    examples: [
      {
        german: 'Schreiben Sie bitte Ihren Namen hierhin!',
        arabic: 'اكتب اسمك هنا من فضلك!',
        highlightToken: 'Schreiben Sie bitte',
        grammarNote: 'صيغة الاحترام تبدأ بالفعل + Sie + كلمة التهذيب bitte.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Sie bitte warten hier!',
        correct: 'Warten Sie bitte hier!',
        whyArabic: 'في الجملة الطلبية يجب أن يسبق الفعل الضمير Sie (الموقع الأول).',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['فعل'],
      helperLabelArabic: 'أفعال عملية من قاموسك لاستخدامها في الجملة الطلبية',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'reorder',
        promptArabic: 'رتب جملة طلبية مهذبة بصيغة الاحترام (Sie):',
        arabicMeaning: 'أعد ذلك من فضلك!',
        tokens: ['das', 'Wiederholen', 'bitte!', 'Sie'],
        correctSentence: 'Wiederholen Sie das bitte!',
        explanationArabic: 'يبدأ الطلب بالفعل Wiederholen ثم الضمير Sie ثم باقي العناصر.',
      },
    ],
  },

  {
    id: 'a1_56_wortstellung',
    order: 56,
    level: 'A1',
    category: 'satzbau',
    titleArabic: 'ترتيب الكلمات داخل الجملة (Wortstellung & TeKaMoLo)',
    titleGerman: 'Wortstellung',
    summaryArabic: 'عندما تحتوي الجملة الألمانية على أكثر من ظرف ومفعول، تتبع ترتيباً منطقياً شهيراً هو قاعدة TeKaMoLo: الزمان قبل السبب قبل الطريقة قبل المكان.',
    keyFormula: 'Te (الزمان Wann?) → Ka (السبب Warum?) → Mo (الطريقة Wie?) → Lo (المكان Wo/Wohin?)',
    explanationPoints: [
      {
        heading: 'قاعدة TeKaMoLo لترتيب الظروف',
        body: '1) Temporal (متى؟: heute) ← 2) Kausal (لماذا؟: wegen der Arbeit) ← 3) Modal (كيف؟: mit dem Zug) ← 4) Lokal (أين/إلى أين؟: nach Berlin). مثال: Ich fahre heute (Te) mit dem Zug (Mo) nach Berlin (Lo).',
      },
      {
        heading: 'ترتيب المفعولين (Dativ قبل Akkusativ)',
        body: 'إذا كان المفعولان اسمين، يأتي العاقل (Dativ) قبل الشيء (Akkusativ): Ich gebe dem Freund das Buch. وإذا كانا ضميرين، يأتي Akkusativ أولاً: Ich gebe es ihm.',
      },
    ],
    tables: [
      {
        titleArabic: 'تطبيق قاعدة TeKaMoLo خطوة بخطوة',
        headers: ['الفاعل + الفعل', 'Te (زمان)', 'Ka (سبب)', 'Mo (طريقة)', 'Lo (مكان)'],
        rows: [
          [{ text: 'Ich fahre' }, { text: 'heute', highlight: true }, { text: '—' }, { text: 'mit dem Auto', highlight: true }, { text: 'zur Uni.', highlight: true }],
          [{ text: 'Wir lernen' }, { text: 'jeden Tag', highlight: true }, { text: '—' }, { text: 'zusammen', highlight: true }, { text: 'in der Bibliothek.', highlight: true }],
        ],
      },
    ],
    examples: [
      {
        german: 'Sabine fährt morgen wegen eines Termins mit dem Taxi ins Zentrum.',
        arabic: 'تسافر زابينه غداً بسبب موعد بالتاكسي إلى وسط المدينة.',
        highlightToken: 'morgen / wegen... / mit dem Taxi / ins Zentrum',
        grammarNote: 'ترتيب Te (morgen) ← Ka (wegen eines Termins) ← Mo (mit dem Taxi) ← Lo (ins Zentrum).',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich fahre nach München morgen mit dem Zug.',
        correct: 'Ich fahre morgen mit dem Zug nach München.',
        whyArabic: 'حسب TeKaMoLo يأتي الزمان (morgen) والوسيلة (mit dem Zug) قبل المكان (nach München).',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['ظرف', 'حرف_جر'],
      helperLabelArabic: 'ظروف وحروف جر من قاموسك لترتيبها وفق TeKaMoLo',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'reorder',
        promptArabic: 'رتب الجملة حسب قاعدة TeKaMoLo (الزمان ثم الوسيلة ثم المكان):',
        arabicMeaning: 'نحن نسافر يوم الجمعة بالقطار إلى فرانكفورت.',
        tokens: ['nach Frankfurt.', 'am Freitag', 'fahren', 'mit dem Zug', 'Wir'],
        correctSentence: 'Wir fahren am Freitag mit dem Zug nach Frankfurt.',
        explanationArabic: 'Te (am Freitag) ← Mo (mit dem Zug) ← Lo (nach Frankfurt).',
      },
    ],
  },
];
