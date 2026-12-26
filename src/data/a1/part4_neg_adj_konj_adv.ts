import type { GrammarLesson } from '../../types/grammar';

export const A1_PART4_LESSONS: GrammarLesson[] = [
  // ==================== SECTION 7: NEGATION (4) ====================
  {
    id: 'a1_57_negation_nicht',
    order: 57,
    level: 'A1',
    category: 'negation',
    titleArabic: 'النفي باستخدام nicht',
    titleGerman: 'Negation mit nicht',
    summaryArabic: 'نستخدم كلمة nicht لنفي الأفعال والصفات والظروف والضمائر والأسماء المعرفة (التي معها der/die/das أو أداة ملكية).',
    keyFormula: 'nicht تنفي: الفعل · الصفة · الظرف · الجملة كاملة · الاسم المعرف (der/mein)',
    explanationPoints: [
      {
        heading: 'متى نستخدم nicht؟',
        body: '1) لنفي فعل: Ich arbeite heute nicht.  2) لنفي صفة: Das Wetter ist nicht gut.  3) لنفي ظرف: Er kommt nicht heute.  4) لنفي اسم معرف أو ضمير: Das ist nicht mein Auto. / Ich kenne ihn nicht.',
      },
      {
        heading: 'الفرق الأساسي بين nicht و kein',
        body: 'إذا كان الاسم نكرة (ein / eine) أو بدون أداة نستخدم kein/keine. أما في غير ذلك (أفعال، صفات، أسماء معرفة، أسماء أعلام) فنستخدم nicht.',
      },
    ],
    tables: [
      {
        titleArabic: 'استخدامات nicht المتعددة في A1',
        headers: ['العنصر المنفي', 'مثال ألماني', 'الترجمة'],
        rows: [
          [{ text: 'فعل / الجملة كاملة' }, { text: 'Ich schlafe noch nicht.', highlight: true }, { text: 'أنا لم أنم بعد.' }],
          [{ text: 'صفة' }, { text: 'Der Kaffee ist nicht heiß.', highlight: true }, { text: 'القهوة ليست ساخنة.' }],
          [{ text: 'اسم بأداة معرفة' }, { text: 'Das ist nicht der Lehrer.', highlight: true }, { text: 'هذا ليس المعلم.' }],
          [{ text: 'اسم بأداة ملكية' }, { text: 'Das ist nicht meine Tasche.', highlight: true }, { text: 'هذه ليست حقيبتي.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Ich verstehe dieses Wort leider nicht.',
        arabic: 'أنا لا أفهم هذه الكلمة للأسف.',
        highlightToken: 'nicht',
        grammarNote: 'تنفي الجملة بأكملها وتأتي في نهاية الجملة هنا.',
      },
      {
        german: 'Meine Wohnung ist nicht groß, aber sehr hell.',
        arabic: 'شقتي ليست كبيرة، لكنها مضيئة جداً.',
        highlightToken: 'nicht groß',
        grammarNote: 'تأتي nicht مباشرة قبل الصفة التي تنفيها.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Der Tee ist kein heiß.',
        correct: 'Der Tee ist nicht heiß.',
        whyArabic: 'heiß صفة وليست اسماً، والصفات تُنفى دائماً بـ nicht وليس بـ kein.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['صفة', 'فعل'],
      helperLabelArabic: 'صفات وأفعال من قاموسك للتدرب على نفيها بـ nicht',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر أداة النفي الصحيحة للصفة (müde): Ich bin heute ___ müde.',
        sentenceWithBlank: 'Ich bin heute ___ müde.',
        options: ['kein', 'keine', 'nicht', 'nein'],
        correctIndex: 2,
        explanationArabic: 'müde صفة، والصفات تُنفى دائماً بـ nicht.',
      },
    ],
  },

  {
    id: 'a1_58_negation_kein',
    order: 58,
    level: 'A1',
    category: 'negation',
    titleArabic: 'النفي باستخدام kein',
    titleGerman: 'Negation mit kein',
    summaryArabic: 'نستخدم kein / keine لنفي الأسماء النكرة (ein / eine) أو الأسماء بدون أداة، وتتصرف مثل أداة التنكير تماماً.',
    keyFormula: 'ein → kein  |  eine → keine  |  einen (Akk.m) → keinen  |  جمع بدون أداة → keine',
    explanationPoints: [
      {
        heading: 'kein = nicht ein',
        body: 'في الألمانية لا نقول «nicht ein» أبداً، بل ندمجها في كلمة واحدة هي kein: Hast du ein Auto? — Nein, ich habe kein Auto.',
      },
      {
        heading: 'نفي الجمع والكميات غير المحددة',
        body: 'الأسماء التي تأتي بدون أداة في الإثبات (مثل Zeit, Geld, Kinder, Wasser) تُنفى بـ kein / keine: Ich habe keine Zeit. / Wir haben keine Kinder.',
      },
    ],
    tables: [
      {
        titleArabic: 'تصريف أداة النفي kein في الرفع والنصب والداتيف',
        headers: ['الحالة', 'مذكر', 'مؤنث', 'محايد', 'جمع'],
        rows: [
          [{ text: 'Nominativ' }, { text: 'kein', articleHint: 'der' }, { text: 'keine', articleHint: 'die' }, { text: 'kein', articleHint: 'das' }, { text: 'keine', articleHint: 'plural' }],
          [{ text: 'Akkusativ' }, { text: 'keinen', articleHint: 'der', highlight: true }, { text: 'keine', articleHint: 'die' }, { text: 'kein', articleHint: 'das' }, { text: 'keine', articleHint: 'plural' }],
          [{ text: 'Dativ' }, { text: 'keinem', articleHint: 'der', highlight: true }, { text: 'keiner', articleHint: 'die', highlight: true }, { text: 'keinem', articleHint: 'das', highlight: true }, { text: 'keinen', articleHint: 'plural', highlight: true }],
        ],
      },
    ],
    examples: [
      {
        german: 'Ich habe heute keine Zeit und leider auch kein Geld.',
        arabic: 'ليس لدي اليوم وقت وللأسف ليس لدي مال أيضاً.',
        highlightToken: 'keine Zeit / kein Geld',
        grammarNote: 'die Zeit مؤنثة ← keine، و das Geld محايدة ← kein.',
        articleHint: 'die',
      },
      {
        german: 'Er hat keinen Bruder, aber zwei Schwestern.',
        arabic: 'ليس لديه أخ، بل أختان.',
        highlightToken: 'keinen Bruder',
        grammarNote: 'der Bruder مفعول به لـ hat (Akkusativ) ← keinen.',
        articleHint: 'der',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich habe nicht ein Auto.',
        correct: 'Ich habe kein Auto.',
        whyArabic: 'الاسم المسبوق بأداة تنكير (ein/eine) يُنفى بـ kein وليس بـ nicht.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['اسم'],
      helperLabelArabic: 'أسماء من قاموسك للتدرب على نفيها بـ kein / keine / keinen',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'انفِ الجملة مع (der Hunger): Ich habe ___ Hunger.',
        sentenceWithBlank: 'Ich habe ___ Hunger.',
        options: ['nicht', 'kein', 'keine', 'keinen'],
        correctIndex: 3,
        explanationArabic: 'Hunger اسم مذكر (der) ومفعول به للفعل haben (Akkusativ) ← keinen.',
      },
    ],
  },

  {
    id: 'a1_59_position_nicht',
    order: 59,
    level: 'A1',
    category: 'negation',
    titleArabic: 'موقع nicht داخل الجملة',
    titleGerman: 'Position von nicht',
    summaryArabic: 'يعتمد مكان nicht في الجملة الألمانية على ما تريد نفيه: إما في نهاية الجملة لنفي الفعل كله، أو قبل العنصر المحدد مباشرة.',
    keyFormula: 'لنفي الجملة ← في النهاية (وقبل الجزء الثاني للفعل)  |  لنفي عنصر محدد ← قبله مباشرة',
    explanationPoints: [
      {
        heading: '1. نفي الجملة كاملة (Satznegation)',
        body: 'تأتي nicht بعد المفعول به المباشر وفي نهاية الجملة (أو قبل المصدر / Partizip II / البادئة المنفصلة): Ich kaufe das Buch nicht. / Er kann heute nicht kommen.',
      },
      {
        heading: '2. قبل الصفات وحروف الجر وظروف المكان',
        body: 'تسبق nicht دائماً الصفات (nicht kalt)، وحروف الجر المكانية (nicht in Berlin)، والظروف المقصودة بالنفي (nicht morgen, sondern übermorgen).',
      },
    ],
    tables: [
      {
        titleArabic: 'مواقع nicht القياسية في الجملة',
        headers: ['الحالة', 'الموقع', 'مثال'],
        rows: [
          [{ text: 'نفي الفعل البسيط' }, { text: 'آخر الجملة' }, { text: 'Sie schläft nicht.', highlight: true }],
          [{ text: 'نفي فعل + مفعول معرف' }, { text: 'بعد المفعول به' }, { text: 'Ich mag diesen Film nicht.', highlight: true }],
          [{ text: 'وجود إطار فعلي (ناقص / ماضي)' }, { text: 'قبل نهاية الإطار الفعلي' }, { text: 'Wir haben das nicht verstanden.', highlight: true }],
          [{ text: 'نفي صفة أو عبارة بحرف جر' }, { text: 'مباشرة قبل الصفة / حرف الجر' }, { text: 'Er wohnt nicht in Bonn.', highlight: true }],
        ],
      },
    ],
    examples: [
      {
        german: 'Ich fahre morgen nicht nach Köln, weil ich arbeiten muss.',
        arabic: 'لن أسافر غداً إلى كولن، لأنني يجب أن أعمل.',
        highlightToken: 'nicht nach Köln',
        grammarNote: 'جاءت nicht مباشرة قبل حرف الجر والمكان (nach Köln).',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich nicht verstehe dich.',
        correct: 'Ich verstehe dich nicht.',
        whyArabic: 'لا تضع nicht أبداً قبل الفعل المصرف في الجملة الخبرية؛ بل بعده وبعد الضمير المفعول.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['فعل', 'صفة'],
      helperLabelArabic: 'أفعال وصفات لوضع nicht في موضعها الدقيق',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'reorder',
        promptArabic: 'رتب الجملة واضعاً nicht في موقعها الصحيح:',
        arabicMeaning: 'أنا لا أعرف هذا الرجل.',
        tokens: ['nicht.', 'kenne', 'diesen Mann', 'Ich'],
        correctSentence: 'Ich kenne diesen Mann nicht.',
        explanationArabic: 'تقع nicht بعد المفعول به المعرف (diesen Mann) في نهاية الجملة.',
      },
    ],
  },

  {
    id: 'a1_60_ja_nein_doch',
    order: 60,
    level: 'A1',
    category: 'negation',
    titleArabic: 'الإثبات والنفي والرد على السؤال المنفي (Ja, Nein, Doch)',
    titleGerman: 'Ja, Nein, Doch',
    summaryArabic: 'للرد بالإيجاب على سؤال مثبت نستخدم Ja، وللنفي نستخدم Nein. أما للرد بالإيجاب ضد سؤال منفي فنستخدم Doch (بلى!).',
    keyFormula: 'سؤال مثبت → Ja / Nein  |  سؤال منفي (nicht/kein) → Doch (بلى! للرفض الإيجابي) / Nein (للتأكيد على النفي)',
    explanationPoints: [
      {
        heading: 'السؤال المثبت العادي',
        body: 'Trinkst du Kaffee? — Ja, gern. (نعم، أشرب) / Nein, danke. (لا، لا أشرب).',
      },
      {
        heading: 'متى نستخدم Doch؟',
        body: 'عندما يحتوي السؤال على نفي (nicht أو kein) وتريد أن تُصحح الفكرة وتُثبت العكس (بمعنى «بلى!» في العربية): Kommst du nicht mit? — Doch, ich komme mit! (بلى، سآتي معك!). وإذا كنت توافق على النفي تقول: Nein, ich habe keine Zeit.',
      },
    ],
    tables: [
      {
        titleArabic: 'خريطة الإجابة بـ Ja و Nein و Doch',
        headers: ['نوع السؤال', 'الرد الإيجابي (نعم/بلى)', 'الرد السلبي (لا)'],
        rows: [
          [{ text: 'سؤال مثبت: Hast du Zeit?' }, { text: 'Ja, ich habe Zeit.', highlight: true }, { text: 'Nein, ich habe keine Zeit.' }],
          [{ text: 'سؤال منفي: Hast du keine Zeit?' }, { text: 'Doch, ich habe Zeit!', highlight: true }, { text: 'Nein, ich habe wirklich keine Zeit.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Sprichst du kein Deutsch? — Doch, ich lerne schon seit einem Jahr!',
        arabic: 'ألا تتحدث الألمانية؟ — بلى، أنا أتعلمها منذ عام بالفعل!',
        highlightToken: 'Doch',
        grammarNote: 'السؤال منفي بـ kein والإجابة مثبتة، لذلك استخدمنا Doch بدل Ja.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Hast du kein Hunger? — Ja, ich habe Hunger.',
        correct: 'Hast du keinen Hunger? — Doch, ich habe Hunger!',
        whyArabic: 'الرد الإيجابي على سؤال منفي في الألمانية يجب أن يكون بـ Doch وليس Ja.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['تعبير', 'فعل'],
      helperLabelArabic: 'أفعال وتعبيرات للتدرب على الحوار بـ Ja / Nein / Doch',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أجب بالإثبات على السؤال المنفي: Wohnst du nicht mehr in Berlin? — ___, ich wohne noch hier!',
        sentenceWithBlank: '___, ich wohne noch hier!',
        options: ['Ja', 'Nein', 'Doch', 'Kein'],
        correctIndex: 2,
        explanationArabic: 'بما أن السؤال منفي (nicht mehr) وأنت تثبت عكسه (ما زلت أسكن هنا)، نستخدم Doch.',
      },
    ],
  },

  // ==================== SECTION 8: ADJEKTIVE (7) ====================
  {
    id: 'a1_61_praedikative_adjektive',
    order: 61,
    level: 'A1',
    category: 'adjektive',
    titleArabic: 'الصفات الخبرية (Prädikative Adjektive)',
    titleGerman: 'Prädikative Adjektive',
    summaryArabic: 'الصفة الخبرية هي الصفة التي تأتي بعد أفعال مثل sein / werden / bleiben لتخبر عن الاسم، وفي هذه الحالة لا تأخذ أي نهاية تصريفية أبداً.',
    keyFormula: 'الاسم + sein / werden / bleiben + الصفة (ثابتة بدون أي نهايات -e/-en)',
    explanationPoints: [
      {
        heading: 'الصفة لا تتغير مهما كان الجنس أو العدد',
        body: 'سواء كان الفاعل مذكراً أو مؤنثاً أو محايداً أو جمعاً، تبقى الصفة الخبرية في صورتها الأساسية: Der Tisch ist neu. / Die Lampe ist neu. / Die Bücher sind neu.',
      },
      {
        heading: 'أشهر الأفعال التي تليها صفة خبرية',
        body: 'sein (يكون)، werden (يصبح)، bleiben (يبقى)، aussehen (يبدو)، schmecken (يكون طعمه): Die Suppe schmeckt gut.',
      },
    ],
    tables: [
      {
        titleArabic: 'ثبات الصفة الخبرية مع جميع الأجناس',
        headers: ['الجنس / العدد', 'المثال'],
        rows: [
          [{ text: 'مذكر', articleHint: 'der' }, { text: 'Der Mantel ist teuer.', highlight: true }],
          [{ text: 'مؤنث', articleHint: 'die' }, { text: 'Die Jacke ist teuer.', highlight: true }],
          [{ text: 'محايد', articleHint: 'das' }, { text: 'Das Hemd ist teuer.', highlight: true }],
          [{ text: 'جمع', articleHint: 'plural' }, { text: 'Die Schuhe sind teuer.', highlight: true }],
        ],
      },
    ],
    examples: [
      {
        german: 'Die Wohnung ist groß, modern und sehr ruhig.',
        arabic: 'الشقة كبيرة وعصرية وهادئة جداً.',
        highlightToken: 'groß, modern, ruhig',
        grammarNote: 'الصفات بعد ist لا تتأثر بتأنيث die Wohnung.',
        articleHint: 'die',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Die Frau ist nette.',
        correct: 'Die Frau ist nett.',
        whyArabic: 'الصفة الخبرية بعد sein لا تأخذ نهاية التأنيث -e في الألمانية.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['صفة'],
      helperLabelArabic: 'صفات من قاموسك لاستخدامها بعد ist / sind بدون نهايات',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أكمل بالصيغة الصحيحة: Unsere neuen Kollegen sind sehr ___.',
        sentenceWithBlank: 'Unsere neuen Kollegen sind sehr ___.',
        options: ['freundliche', 'freundlichen', 'freundlich', 'freundlicher'],
        correctIndex: 2,
        explanationArabic: 'الصفة جاءت خبرية بعد sind، لذا تبقى ثابتة: freundlich.',
      },
    ],
  },

  {
    id: 'a1_62_adverbiale_adjektive',
    order: 62,
    level: 'A1',
    category: 'adjektive',
    titleArabic: 'الصفات المستخدمة لوصف الفعل (Adverbiale Adjektive)',
    titleGerman: 'Adverbiale Adjektive',
    summaryArabic: 'يمكن استخدام معظم الصفات في الألمانية مباشرة لوصف كيفية حدوث الفعل (مثل: يتحدث بسرعة، يغني بجمال)، وتبقى أيضاً بدون أي نهايات.',
    keyFormula: 'الفعل + الصفة كحال (بدون نهاية): Er läuft schnell. (يجري بسرعة)',
    explanationPoints: [
      {
        heading: 'لا يوجد لاحقة مثل (-ly) الإنجليزية',
        body: 'في الإنجليزية نضيف -ly (quick → quickly)، أما في الألمانية فتُستخدم نفس الكلمة (schnell) لوصف الاسم أو الفعل: Das Auto ist schnell (صفة خبرية). / Das Auto fährt schnell (صفة حالية للفعل).',
      },
      {
        heading: 'السؤال عنها بـ Wie?',
        body: 'Wie spricht sie? — Sie spricht laut und deutlich. (تتحدث بصوت عالٍ وبوضوح).',
      },
    ],
    tables: [
      {
        titleArabic: 'أمثلة الصفات المستخدمة مع الأفعال',
        headers: ['الجملة', 'الترجمة', 'الفعل الموصوف'],
        rows: [
          [{ text: 'Du sprichst sehr gut Deutsch.', highlight: true }, { text: 'أنت تتحدث الألمانية بشكل جيد جداً.' }, { text: 'sprichst' }],
          [{ text: 'Bitte fahren Sie langsam!', highlight: true }, { text: 'من فضلك قد ببطء!' }, { text: 'fahren' }],
          [{ text: 'Die Kinder spielen fröhlich.', highlight: true }, { text: 'يلعب الأطفال بمرح.' }, { text: 'spielen' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Der Zug fährt sehr schnell und pünktlich ab.',
        arabic: 'ينطلق القطار بسرعة جداً وفي الموعد.',
        highlightToken: 'schnell / pünktlich',
        grammarNote: 'كلا الصفتين تصفان فعل الانطلاق وتبقيان بدون نهايات.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Er schreibt schone.',
        correct: 'Er schreibt schön.',
        whyArabic: 'الصفة التي تصف الفعل لا تأخذ أي نهاية وتُكتب بصورتها الأساسية.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['صفة', 'فعل'],
      helperLabelArabic: 'صفات لوصف طريقة أداء الأفعال في قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أكمل: Können Sie bitte ___ sprechen? Ich verstehe nicht alles.',
        sentenceWithBlank: 'Können Sie bitte ___ sprechen?',
        options: ['langsamer', 'langsame', 'langsam', 'langsamen'],
        correctIndex: 2,
        explanationArabic: 'تصف طريقة الفعل sprechen وتبقى بدون نهاية: langsam (أو للمقارنة langsamer لكن السياق الأساسي langsam).',
      },
    ],
  },

  {
    id: 'a1_63_adjektivdeklination',
    order: 63,
    level: 'A1',
    category: 'adjektive',
    titleArabic: 'أساسيات تصريف الصفات (Adjektivdeklination)',
    titleGerman: 'Adjektivdeklination',
    summaryArabic: 'عندما تسبق الصفة الاسمَ مباشرة (مثل: سيارة جديدة / كتاب جيد)، تأخذ الصفة نهاية خاصة (-e أو -er أو -es أو -en) حسب الأداة والحالة الإعرابية.',
    keyFormula: 'بعد der/die/das: (-e / -en)  |  بعد ein/kein/mein: تأخذ الصفة إشارة الجنس في الرفع (-er / -e / -es)',
    explanationPoints: [
      {
        heading: 'الفرق بين الصفة قبل الاسم والصفة بعد الفعل',
        body: 'بعد الفعل لا تتغير: Der Kaffee ist heiß. أما قبل الاسم فتأخذ نهاية: der heiße Kaffee / ein heißer Kaffee.',
      },
      {
        heading: 'قواعد A1 العملية لبداية تصريف الصفات',
        body: '1) بعد der/die/das في Nominativ تأخذ الصفة دائماً -e فقط (der neue Tisch, die neue Lampe, das neue Buch)، وفي الجمع -en (die neuen Bücher).  2) بعد ein في Nominativ تُظهر الصفة جنس الاسم: ein neuer Tisch (مذكر -er)، eine neue Lampe (مؤنث -e)، ein neues Buch (محايد -es).  3) في Akkusativ المذكر تصبح دائماً -en (den neuen / einen neuen Tisch)!',
      },
    ],
    tables: [
      {
        titleArabic: 'أساسيات نهايات الصفات قبل الاسم في Nominativ و Akkusativ',
        headers: ['الحالة + الأداة', 'مذكر', 'مؤنث', 'محايد', 'جمع'],
        rows: [
          [{ text: 'Nominativ (مع der/die/das)' }, { text: 'der gute Tee', articleHint: 'der' }, { text: 'die gute Idee', articleHint: 'die' }, { text: 'das gute Buch', articleHint: 'das' }, { text: 'die guten Bücher', articleHint: 'plural' }],
          [{ text: 'Nominativ (مع ein/eine)' }, { text: 'ein guter Tee', articleHint: 'der', highlight: true }, { text: 'eine gute Idee', articleHint: 'die' }, { text: 'ein gutes Buch', articleHint: 'das', highlight: true }, { text: 'keine guten Bücher', articleHint: 'plural' }],
          [{ text: 'Akkusativ (مع den/einen)' }, { text: 'den/einen guten Tee', articleHint: 'der', highlight: true }, { text: 'die/eine gute Idee', articleHint: 'die' }, { text: 'das/ein gutes Buch', articleHint: 'das' }, { text: 'die/keine guten Bücher', articleHint: 'plural' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Das ist ein schönes Zimmer, und ich kaufe einen neuen Schrank.',
        arabic: 'هذه غرفة جميلة، وأنا أشتري خزانة جديدة.',
        highlightToken: 'ein schönes / einen neuen',
        grammarNote: 'Zimmer محايد في الرفع (ein schönes)، و Schrank مذكر في النصب (einen neuen).',
        articleHint: 'das',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Das ist ein gut Film.',
        correct: 'Das ist ein guter Film.',
        whyArabic: 'Film مذكر في Nominativ بعد ein، ولا بد أن تأخذ الصفة نهاية المذكر -er ← ein guter Film.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['صفة', 'اسم'],
      helperLabelArabic: 'صفات وأسماء من قاموسك للتدرب على دمجها بنهايات صحيحة',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أكمل مع (das Kleid محايد في الرفع): Das ist ein ___ Kleid.',
        sentenceWithBlank: 'Das ist ein ___ Kleid.',
        options: ['schön', 'schöne', 'schöner', 'schönes'],
        correctIndex: 3,
        explanationArabic: 'بعد ein مع اسم محايد (das Kleid) في الرفع تأخذ الصفة نهاية -es ← schönes.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'أكمل مع (der Kaffee مذكر في النصب): Ich trinke einen ___ Kaffee.',
        sentenceWithBlank: 'Ich trinke einen ___ Kaffee.',
        options: ['heißer', 'heiße', 'heißen', 'heißes'],
        correctIndex: 2,
        explanationArabic: 'في Akkusativ للمذكر بعد einen تأخذ الصفة دائماً -en ← einen heißen Kaffee.',
      },
    ],
  },

  {
    id: 'a1_64_positiv',
    order: 64,
    level: 'A1',
    category: 'adjektive',
    titleArabic: 'الصفة العادية والتساوي (Positiv)',
    titleGerman: 'Positiv',
    summaryArabic: 'درجة Positiv هي الشكل الأساسي للصفة بدون مقارنة، وتُستخدم أيضاً للتعبير عن التساوي بين شيئين باستخدام الصيغة: so ... wie.',
    keyFormula: 'التساوي: genau(so) + الصفة الأساسية + wie  (مثل: so groß wie)',
    explanationPoints: [
      {
        heading: 'الدرجة الأولى من درجات الصفة',
        body: 'هي الصفة في صورتها الأصلية: schnell (سريع)، alt (قديم/كبير)، schön (جميل)، teuer (غالٍ).',
      },
      {
        heading: 'التعبير عن المساواة (so ... wie)',
        body: 'عندما يتساوى شيئان في صفة نضع الصفة بين so و wie: Berlin ist so interessant wie München. (برلين ممتعة مثل ميونخ).',
      },
    ],
    tables: [
      {
        titleArabic: 'نماذج مقارنة التساوي في صيغة Positiv',
        headers: ['الصيغة', 'مثال ألماني', 'الترجمة'],
        rows: [
          [{ text: 'so + الصفة + wie', highlight: true }, { text: 'Mein Bruder ist so groß wie ich.' }, { text: 'أخي طويل مثلي.' }],
          [{ text: 'genauso + الصفة + wie', highlight: true }, { text: 'Dieses Handy ist genauso gut wie deins.' }, { text: 'هذا الهاتف جيد تماماً مثل هاتفك.' }],
          [{ text: 'nicht so + الصفة + wie', highlight: true }, { text: 'Heute ist es nicht so kalt wie gestern.' }, { text: 'اليوم الجو ليس بارداً مثل أمس.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Der neue Kurs ist genauso interessant wie der alte Kurs.',
        arabic: 'الدورة الجديدة ممتعة تماماً مثل الدورة القديمة.',
        highlightToken: 'genauso interessant wie',
        grammarNote: 'مع التساوي نستخدم دائماً wie وليس als.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Er ist so alt als ich.',
        correct: 'Er ist so alt wie ich.',
        whyArabic: 'مع التساوي (so ...) نستخدم wie دائماً، أما als فتُستخدم مع المقارنة (Komparativ).',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['صفة'],
      helperLabelArabic: 'صفات من قاموسك لاستخدامها في صيغة التساوي so ... wie',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أكمل صيغة التساوي: Der Zug ist so schnell ___ das Auto.',
        sentenceWithBlank: 'Der Zug ist so schnell ___ das Auto.',
        options: ['als', 'wie', 'denn', 'so'],
        correctIndex: 1,
        explanationArabic: 'في صيغة التساوي (Positiv) نستخدم دائماً so + الصفة + wie.',
      },
    ],
  },

  {
    id: 'a1_65_komparativ',
    order: 65,
    level: 'A1',
    category: 'adjektive',
    titleArabic: 'المقارنة (Komparativ)',
    titleGerman: 'Komparativ',
    summaryArabic: 'نُكوّن صيغة المقارنة (أكبر من، أسرع من) بإضافة النهاية -er إلى الصفة، ثم نستخدم كلمة als للمقارنة.',
    keyFormula: 'الصفة + er  +  als (من)  |  شواذ A1: gut → besser · viel → mehr · gern → lieber',
    explanationPoints: [
      {
        heading: 'القاعدة القياسية والـ Umlaut',
        body: 'نضيف -er للصفة: klein → kleiner، schnell → schneller. وفي الصفات القصيرة ذات المقطع الواحد التي تحتوي على a, o, u غالباً يُضاف Umlaut: alt → älter، groß → größer، jung → jünger، kalt → kälter، warm → wärmer.',
      },
      {
        heading: 'كلمة الربط هي als',
        body: 'في المقارنة نستخدم als بمعنى «من»: Das Flugzeug ist schneller als der Zug.',
      },
    ],
    tables: [
      {
        titleArabic: 'تكوين صيغة Komparativ وأهم الشواذ',
        headers: ['Positiv (الأساس)', 'Komparativ (المقارنة)', 'ملاحظة'],
        rows: [
          [{ text: 'schnell / billig' }, { text: 'schneller / billiger', highlight: true }, { text: 'إضافة -er مباشرة' }],
          [{ text: 'alt / groß / warm' }, { text: 'älter / größer / wärmer', highlight: true }, { text: 'Umlaut + -er' }],
          [{ text: 'teuer / dunkel' }, { text: 'teurer / dunkler', highlight: true }, { text: 'حذف الـ e قبل r' }],
          [{ text: 'gut / viel / gern / hoch' }, { text: 'besser / mehr / lieber / höher', highlight: true }, { text: 'صيغ شاذة تحفظ' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Im Sommer ist es wärmer als im Frühling, aber der Tee schmeckt mir besser als Kaffee.',
        arabic: 'في الصيف الجو أدفأ من الربيع، لكن الشاي يعجبني طعمه أكثر من القهوة.',
        highlightToken: 'wärmer als / besser als',
        grammarNote: 'warm أخذت Umlaut (wärmer)، و gut أصبحت besser.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Dieses Buch ist guter wie das andere.',
        correct: 'Dieses Buch ist besser als das andere.',
        whyArabic: 'مقارنة gut هي besser وليس guter، ونستخدم als وليس wie.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['صفة'],
      helperLabelArabic: 'صفات من قاموسك لتحويلها إلى صيغة المقارنة (-er)',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر المقارنة الصحيحة من (viel): Ich habe heute ___ Zeit als gestern.',
        sentenceWithBlank: 'Ich habe heute ___ Zeit als gestern.',
        options: ['vieler', 'mehr', 'am meisten', 'besser'],
        correctIndex: 1,
        explanationArabic: 'صيغة المقارنة من viel هي mehr (أكثر).',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'أكمل: München ist größer ___ Stuttgart.',
        sentenceWithBlank: 'München ist größer ___ Stuttgart.',
        options: ['wie', 'als', 'so', 'oder'],
        correctIndex: 1,
        explanationArabic: 'بعد صيغة المقارنة (Komparativ) نستخدم دائماً als.',
      },
    ],
  },

  {
    id: 'a1_66_superlativ',
    order: 66,
    level: 'A1',
    category: 'adjektive',
    titleArabic: 'التفضيل (Superlativ)',
    titleGerman: 'Superlativ',
    summaryArabic: 'صيغة التفضيل (الأكبر، الأسرع، الأفضل) تُستخدم في A1 غالباً بالتركيب الخبري: am + الصفة + -sten.',
    keyFormula: 'am + الصفة + -(e)sten  |  شواذ A1: am besten · am meisten · am liebsten · am größten',
    explanationPoints: [
      {
        heading: 'متى نضيف -esten بدل -sten؟',
        body: 'نضيف -sten لمعظم الصفات (am schnellsten, am schönsten). أما الصفات المنتهية بـ -t, -d, -s, -ß, -z فتأخذ -esten لتسهيل النطق: kalt → am kältesten، alt → am ältesten، kurz → am kürzesten (ما عدا groß → am größten).',
      },
      {
        heading: 'التفضيل الشائع مع sein أو الأفعال',
        body: 'Der Zug ist am schnellsten. / Im August ist es am heißesten.',
      },
    ],
    tables: [
      {
        titleArabic: 'جدول التفضيل (Superlativ) وأهم الشواذ',
        headers: ['Positiv', 'Komparativ', 'Superlativ (am ...sten)'],
        rows: [
          [{ text: 'klein' }, { text: 'kleiner' }, { text: 'am kleinsten', highlight: true }],
          [{ text: 'alt' }, { text: 'älter' }, { text: 'am ältesten', highlight: true }],
          [{ text: 'groß' }, { text: 'größer' }, { text: 'am größten', highlight: true }],
          [{ text: 'gut' }, { text: 'besser' }, { text: 'am besten', highlight: true }],
          [{ text: 'viel' }, { text: 'mehr' }, { text: 'am meisten', highlight: true }],
        ],
      },
    ],
    examples: [
      {
        german: 'Dieses Hotel ist am billigsten, aber das andere ist am besten.',
        arabic: 'هذا الفندق هو الأرخص، لكن الآخر هو الأفضل.',
        highlightToken: 'am billigsten / am besten',
        grammarNote: 'صيغة التفضيل الخبرية تبدأ دائماً بـ am وتنتهي بـ -sten.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Er läuft am schnell.',
        correct: 'Er läuft am schnellsten.',
        whyArabic: 'لا تنسَ النهاية -sten بعد am في صيغة التفضيل.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['صفة'],
      helperLabelArabic: 'صفات من قاموسك لبناء صيغة التفضيل am ...sten',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر صيغة التفضيل الصحيحة من (gut): Welcher Kuchen schmeckt ___?',
        sentenceWithBlank: 'Welcher Kuchen schmeckt ___?',
        options: ['am gutsten', 'am besser', 'am besten', 'am meisten'],
        correctIndex: 2,
        explanationArabic: 'تفضيل الصفة gut هو am besten.',
      },
    ],
  },

  {
    id: 'a1_67_gern_lieber_am_liebsten',
    order: 67,
    level: 'A1',
    category: 'adjektive',
    titleArabic: 'التعبير عن التفضيلات (gern, lieber, am liebsten)',
    titleGerman: 'Gern, lieber, am liebsten',
    summaryArabic: 'في الألمانية نستخدم الظرف gern للتعبير عن حب فعل شيء، و lieber للتفضيل بين شيئين، و am liebsten للتعبير عن الشيء المفضل على الإطلاق.',
    keyFormula: 'أحب فعل كذا: gern(e)  →  أفضل كذا: lieber  →  أكثر شيء أحبه: am liebsten',
    explanationPoints: [
      {
        heading: 'ترتبط هذه الكلمات بالأفعال وليس بالأسماء',
        body: 'نستخدم gern / lieber / am liebsten مع فعل مثل essen, trinken, spielen, reisen: Ich trinke gern Tee, aber noch lieber trinke ich Kaffee, und am liebsten trinke ich Kakao.',
      },
      {
        heading: 'السؤال عن المفضلات',
        body: 'Was machst du gern in deiner Freizeit? / Was isst du am liebsten?',
      },
    ],
    tables: [
      {
        titleArabic: 'سلم التفضيلات الثلاثي مع الأفعال',
        headers: ['الدرجة', 'الكلمة', 'المثال', 'الترجمة'],
        rows: [
          [{ text: 'الإعجاب العادي' }, { text: 'gern / gerne', highlight: true }, { text: 'Ich lese gern Bücher.' }, { text: 'أحب قراءة الكتب.' }],
          [{ text: 'التفضيل على غيره' }, { text: 'lieber', highlight: true }, { text: 'Ich lese lieber Romane als Zeitungen.' }, { text: 'أفضل قراءة الروايات على الصحف.' }],
          [{ text: 'الأكثر تفضيلاً' }, { text: 'am liebsten', highlight: true }, { text: 'Am liebsten lese ich Krimis.' }, { text: 'أكثر ما أحب قراءته هو القصص البوليسية.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Wir wandern gern im Wald, aber im Sommer schwimmen wir am liebsten im Meer.',
        arabic: 'نحن نحب المشي في الغابة، لكن في الصيف أكثر ما نحبه هو السباحة في البحر.',
        highlightToken: 'gern / am liebsten',
        grammarNote: 'gern و am liebsten تُركّبان مع الفعل لتحديد درجة الاستمتاع به.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich trinke am gernsten Orangensaft.',
        correct: 'Ich trinke am liebsten Orangensaft.',
        whyArabic: 'تدرّج التفضيل لـ gern شاذ تماماً: gern → lieber → am liebsten.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['فعل', 'ظرف'],
      keywords: ['gern', 'gerne', 'lieber'],
      helperLabelArabic: 'أفعال من قاموسك للتعبير عن هواياتك بـ gern / lieber / am liebsten',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أكمل المقارنة: Ich spiele gern Tennis, aber ich schwimme ___.',
        sentenceWithBlank: 'Ich spiele gern Tennis, aber ich schwimme ___.',
        options: ['gern', 'lieber', 'am liebsten', 'mehr'],
        correctIndex: 1,
        explanationArabic: 'عند تفضيل نشاط على آخر نستخدم الدرجة الوسطى lieber.',
      },
    ],
  },

  // ==================== SECTION 9: KONJUNKTIONEN (5) ====================
  {
    id: 'a1_68_und',
    order: 68,
    level: 'A1',
    category: 'konjunktionen',
    titleArabic: 'أداة الربط und (و)',
    titleGerman: 'und',
    summaryArabic: 'تُستخدم und لربط الكلمات أو الجمل المتجانسة بالإضافة والجمع، ولا تُغير ترتيب الجملة التي بعدها (الموقع صفر: ADUSO).',
    keyFormula: 'جملة 1  +  und (الموقع 0)  +  الفاعل (1)  +  الفعل (2)',
    explanationPoints: [
      {
        heading: 'und لا تأخذ موقعاً في الجملة (الموقع 0)',
        body: 'بعد und يبدأ العدّ من جديد: الفاعل في الموقع 1 والفعل في الموقع 2. ويمكن حذف الفاعل المتكرر إذا كان هو نفسه في الجملتين: Ich koche und (ich) höre Musik.',
      },
    ],
    tables: [
      {
        titleArabic: 'استخدام und في ربط المفردات والجمل',
        headers: ['نوع الربط', 'المثال'],
        rows: [
          [{ text: 'ربط كلمتين' }, { text: 'Ich kaufe Äpfel und Bananen.', highlight: true }],
          [{ text: 'ربط جملتين بفاعلين مختلفين' }, { text: 'Ich lerne Deutsch und mein Freund lernt Spanisch.', highlight: true }],
          [{ text: 'ربط جملتين بنفس الفاعل (مع اختصار)' }, { text: 'Sie kommt nach Hause und kocht Essen.', highlight: true }],
        ],
      },
    ],
    examples: [
      {
        german: 'Am Samstag putze ich die Wohnung und besuche meine Großeltern.',
        arabic: 'يوم السبت أنظف الشقة وأزور جديّ.',
        highlightToken: 'und',
        grammarNote: 'جاء بعد und الفعل مباشرة لأن الفاعل ich مشترك في الجملتين.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich wohne in Berlin und arbeite ich als Ingenieur.',
        correct: 'Ich wohne in Berlin und arbeite als Ingenieur. / ... und ich arbeite als Ingenieur.',
        whyArabic: 'إذا ذكرت الفاعل ich بعد und يجب أن يسبق الفعل (ich arbeite) لأن und في الموقع 0.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['أداة_ربط'],
      keywords: ['und'],
      helperLabelArabic: 'أدوات الربط في قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'reorder',
        promptArabic: 'رتب الجملتين المربوطتين بـ und:',
        arabicMeaning: 'أنا أشرب قهوة وأخي يشرب شاياً.',
        tokens: ['und', 'trinke', 'mein Bruder', 'Ich', 'trinkt', 'Tee.', 'Kaffee'],
        correctSentence: 'Ich trinke Kaffee und mein Bruder trinkt Tee.',
        explanationArabic: 'بعد und يأتي الفاعل mein Bruder في الموقع 1 ثم الفعل trinkt في الموقع 2.',
      },
    ],
  },

  {
    id: 'a1_69_oder',
    order: 69,
    level: 'A1',
    category: 'konjunktionen',
    titleArabic: 'أداة الربط oder (أو)',
    titleGerman: 'oder',
    summaryArabic: 'تُستخدم oder للتخيير بين بديلين أو أكثر في الجمل والأسئلة، وموقعها في الجملة هو الموقع صفر (لا تغير ترتيب الفعل).',
    keyFormula: 'خيار 1  +  oder (الموقع 0)  +  خيار 2',
    explanationPoints: [
      {
        heading: 'الربط في الأسئلة والجمل الخبرية',
        body: 'في الأسئلة: Möchten Sie Tee oder Kaffee? وفي الجمل: Wir fahren mit dem Zug oder wir nehmen das Auto.',
      },
      {
        heading: 'ملاحظة على الفاصلة',
        body: 'لا نضع فاصلة قبل oder عند ربط كلمتين، أما عند ربط جملتين كاملتين فالفاصلة اختيارية.',
      },
    ],
    tables: [
      {
        titleArabic: 'أمثلة التخيير بـ oder',
        headers: ['السياق', 'المثال'],
        rows: [
          [{ text: 'تخيير بين اسمين' }, { text: 'Nehmen Sie Milch oder Zucker?', highlight: true }],
          [{ text: 'تخيير بين جملتين' }, { text: 'Wir bleiben zu Hause oder wir gehen ins Kino.', highlight: true }],
        ],
      },
    ],
    examples: [
      {
        german: 'Fahren wir heute nach Hamburg oder bleiben wir hier?',
        arabic: 'هل نسافر اليوم إلى هامبورغ أم نبقى هنا؟',
        highlightToken: 'oder',
        grammarNote: 'أدت oder إلى تقديم خيارين كاملين في صيغة سؤال.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Trinkst du Wasser oder trinkst du Saft?',
        correct: 'Trinkst du Wasser oder Saft?',
        whyArabic: 'يُفضل في الألمانية عدم تكرار الفعل والفاعل المتطابقين بعد oder إلا للضرورة.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['أداة_ربط'],
      keywords: ['oder'],
      helperLabelArabic: 'كلمات للربط والتخيير باستخدام oder',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أكمل السؤال: Kommst du am Montag ___ am Dienstag?',
        sentenceWithBlank: 'Kommst du am Montag ___ am Dienstag?',
        options: ['aber', 'denn', 'oder', 'sondern'],
        correctIndex: 2,
        explanationArabic: 'للتخيير بين يومين نستخدم oder (أم/أو).',
      },
    ],
  },

  {
    id: 'a1_70_aber',
    order: 70,
    level: 'A1',
    category: 'konjunktionen',
    titleArabic: 'أداة الربط aber (لكن)',
    titleGerman: 'aber',
    summaryArabic: 'تُستخدم aber للتعبير عن التناقض أو الاستدراك، وتأتي غالباً بعد فاصلة، وتحتل الموقع صفر فلا تقلب ترتيب الجملة.',
    keyFormula: 'جملة 1 , aber (الموقع 0) + الفاعل (1) + الفعل (2)',
    explanationPoints: [
      {
        heading: 'الفاصلة قبل aber',
        body: 'في القواعد الألمانية، نضع عادة فاصلة (,) قبل aber عندما تربط جملتين أو صفتين متعارضتين: Das Zimmer ist klein, aber es ist sehr gemütlich.',
      },
      {
        heading: 'يمكن أن تأتي في وسط الجملة أيضاً',
        body: 'لإبراز النبرة، يمكن وضع aber بعد الفعل أحياناً: Ich habe heute leider keine Zeit, morgen habe ich aber viel Zeit.',
      },
    ],
    tables: [
      {
        titleArabic: 'استخدام aber للاستدراك والتقييد',
        headers: ['الجملة الأولى', 'الرابط', 'الجملة الثانية'],
        rows: [
          [{ text: 'Das Kleid ist schön' }, { text: ', aber', highlight: true }, { text: 'es ist zu teuer.' }],
          [{ text: 'Er lernt gern Deutsch' }, { text: ', aber', highlight: true }, { text: 'die Artikel sind schwer.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Ich möchte gern kommen, aber ich muss heute lange arbeiten.',
        arabic: 'أود أن آتي بكل سرور، لكنني مضطر للعمل طويلاً اليوم.',
        highlightToken: ', aber',
        grammarNote: 'aber في الموقع 0، يليها الفاعل ich (1) ثم الفعل muss (2).',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Der Film ist lang, aber finde ich ihn gut.',
        correct: 'Der Film ist lang, aber ich finde ihn gut.',
        whyArabic: 'aber لا تقلب الفعل؛ يأتي الفاعل ich أولاً ثم الفعل finde في الموقع الثاني.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['أداة_ربط', 'صفة'],
      keywords: ['aber'],
      helperLabelArabic: 'صفات وأدوات ربط لصياغة جمل متقابلة بـ aber',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أكمل: Das Essen war lecker, ___ der Service war langsam.',
        sentenceWithBlank: 'Das Essen war lecker, ___ der Service war langsam.',
        options: ['und', 'oder', 'aber', 'denn'],
        correctIndex: 2,
        explanationArabic: 'يوجد تناقض واستدراك بين لذة الطعام وبطء الخدمة، لذا نستخدم aber.',
      },
    ],
  },

  {
    id: 'a1_71_denn',
    order: 71,
    level: 'A1',
    category: 'konjunktionen',
    titleArabic: 'أداة الربط denn (لأن)',
    titleGerman: 'denn',
    summaryArabic: 'تُستخدم denn لإعطاء السبب والتعليل بمعنى «لأن»، وميزتها أنها تحتل الموقع صفر ولا تُرسل الفعل إلى آخر الجملة (عكس weil).',
    keyFormula: 'النتيجة , denn (الموقع 0) + الفاعل (1) + الفعل المصرف (2) + السبب',
    explanationPoints: [
      {
        heading: 'أسهل طريقة للتعليل في مستوى A1',
        body: 'لأن denn تتبع قاعدة ADUSO (الموقع 0)، تبني الجملة بعدها بشكل طبيعي تماماً: Ich bleibe zu Hause, denn ich bin krank.',
      },
      {
        heading: 'الفاصلة قبل denn إلزامية',
        body: 'تسبقها فاصلة دائماً، ولا يمكن أن نبدأ الجملة بها أبداً (تأتي دائماً بعد الجملة الأولى).',
      },
    ],
    tables: [
      {
        titleArabic: 'ربط النتيجة بالسبب باستخدام denn',
        headers: ['النتيجة', 'denn', 'السبب (ترتيب عادي)'],
        rows: [
          [{ text: 'Wir kaufen ein Taxi-Ticket' }, { text: ', denn', highlight: true }, { text: 'der Bus kommt heute nicht.' }],
          [{ text: 'Er geht früh ins Bett' }, { text: ', denn', highlight: true }, { text: 'er muss morgen um 6 Uhr aufstehen.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Ich trinke viel Wasser, denn heute ist es sehr heiß.',
        arabic: 'أشرب الكثير من الماء، لأن الجو اليوم حار جداً.',
        highlightToken: ', denn',
        grammarNote: 'denn موقعها 0، ثم heute (1)، ثم ist (2).',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich lerne Deutsch, denn ich in Berlin arbeiten möchte.',
        correct: 'Ich lerne Deutsch, denn ich möchte in Berlin arbeiten.',
        whyArabic: 'مع denn يبقى الفعل المصرف möchte في الموقع الثاني وليس في النهاية.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['أداة_ربط'],
      keywords: ['denn'],
      helperLabelArabic: 'أدوات الربط للتعليل في قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'reorder',
        promptArabic: 'رتب جملة السبب بعد denn:',
        arabicMeaning: 'أنا آخذ مظلتي، لأن السماء تمطر.',
        tokens: ['regnet.', ', denn', 'Ich nehme meinen Schirm', 'es'],
        correctSentence: 'Ich nehme meinen Schirm , denn es regnet.',
        explanationArabic: 'مع denn يأتي الفاعل es ثم الفعل regnet في الموقع الثاني.',
      },
    ],
  },

  {
    id: 'a1_72_sondern',
    order: 72,
    level: 'A1',
    category: 'konjunktionen',
    titleArabic: 'أداة الربط sondern (بل)',
    titleGerman: 'sondern',
    summaryArabic: 'تُستخدم sondern فقط لتصحيح جملة منفية سابقة (تحتوي على nicht أو kein) وتقديم البديل الصحيح، بمعنى «بل».',
    keyFormula: 'جملة منفية (nicht / kein) , sondern + البديل الصحيح',
    explanationPoints: [
      {
        heading: 'الشرط الذهبي لاستخدام sondern',
        body: 'لا يجوز استخدام sondern إلا إذا سبقها نفي مباشر! مثال: Ich komme nicht aus Berlin, sondern aus Bonn. (أنا لست من برلين، بل من بون).',
      },
      {
        heading: 'الفرق الدقيق بين aber و sondern',
        body: 'إذا كان الجزء الأول منفياً والثاني يصححه ويلغيه ← sondern. أما إذا كان الجزء الأول مثبتاً أو لا يلغي الأول بل يضيف تقييداً ← aber (مثل: Das Auto ist nicht billig, aber es ist gut).',
      },
    ],
    tables: [
      {
        titleArabic: 'الفرق العملي بين sondern و aber',
        headers: ['الجملة', 'الأداة المناسبة', 'السبب'],
        rows: [
          [{ text: 'Das ist kein Tee, ___ Kaffee.' }, { text: 'sondern', highlight: true }, { text: 'تصحيح ونفي كامل للشاي وإثبات القهوة بدلاً منه.' }],
          [{ text: 'Der Tee ist nicht teuer, ___ sehr lecker.' }, { text: 'aber', highlight: true }, { text: 'لا ينفي حقيقة الشاي بل يضيف صفة إيجابية متوازية.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Wir fahren am Wochenende nicht nach Rom, sondern nach Wien.',
        arabic: 'نحن لن نسافر في عطلة نهاية الأسبوع إلى روما، بل إلى فيينا.',
        highlightToken: 'nicht ... sondern',
        grammarNote: 'تصحح sondern الوجهة المنفية (روما) وتحدد البديل (فيينا).',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Er trinkt Kaffee, sondern ich trinke Tee.',
        correct: 'Er trinkt Kaffee, aber ich trinke Tee.',
        whyArabic: 'لا يوجد نفي في الجملة الأولى، لذا لا يمكن استخدام sondern هنا.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['أداة_ربط'],
      keywords: ['sondern', 'aber'],
      helperLabelArabic: 'أدوات الربط للمقارنة والتصحيح',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر الأداة الدقيقة: Sie wohnt nicht in Köln, ___ in Düsseldorf.',
        sentenceWithBlank: 'Sie wohnt nicht in Köln, ___ in Düsseldorf.',
        options: ['aber', 'sondern', 'denn', 'und'],
        correctIndex: 1,
        explanationArabic: 'بسبب النفي بـ nicht وتقديم المدينة البديلة الصحيحة، نستخدم sondern.',
      },
    ],
  },

  // ==================== SECTION 10: ADVERBIEN (5) ====================
  {
    id: 'a1_73_temporaladverbien',
    order: 73,
    level: 'A1',
    category: 'adverbien',
    titleArabic: 'ظروف الزمان (Temporaladverbien)',
    titleGerman: 'Temporaladverbien',
    summaryArabic: 'كلمات تحدد وقت حدوث الفعل أو ترتيبه الزمني مثل: heute, morgen, gestern, jetzt, dann, bald, sofort.',
    keyFormula: 'يمكن أن تبدأ الجملة (مع Inversion): Morgen fahre ich weg. | أو بعد الفعل: Ich fahre morgen weg.',
    explanationPoints: [
      {
        heading: 'تقسيم ظروف الزمان حسب الزمن',
        body: 'الماضي: gestern (أمس)، vorgestern (أول أمس)، früher (سابقاً). الحاضر: heute (اليوم)، jetzt (الآن)، gerade (حالاً). المستقبل: morgen (غداً)، übermorgen (بعد غد)، bald (قريباً)، später (لاحقاً).',
      },
      {
        heading: 'الفرق بين morgens و morgen',
        body: 'morgen (بدون s) تعني «غداً». أما morgens (مع s) فتعني «كل صباح / في الصباحات بشكل متكرر». وكذلك montags (كل إثنين).',
      },
    ],
    tables: [
      {
        titleArabic: 'أهم ظروف الزمان في مستوى A1',
        headers: ['الظرف', 'المعنى', 'الاستخدام في جملة'],
        rows: [
          [{ text: 'heute / jetzt', highlight: true }, { text: 'اليوم / الآن' }, { text: 'Jetzt lerne ich Deutsch.' }],
          [{ text: 'gestern / vorgestern', highlight: true }, { text: 'أمس / أول أمس' }, { text: 'Gestern war ich müde.' }],
          [{ text: 'morgen / übermorgen', highlight: true }, { text: 'غداً / بعد غد' }, { text: 'Morgen habe ich frei.' }],
          [{ text: 'zuerst → dann → danach', highlight: true }, { text: 'أولاً → ثم → بعد ذلك' }, { text: 'Zuerst frühstücke ich, dann gehe ich los.' }],
          [{ text: 'morgens / abends', highlight: true }, { text: 'كل صباح / كل مساء' }, { text: 'Abends lese ich oft.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Zuerst trinke ich einen Kaffee, danach fahre ich sofort zur Arbeit.',
        arabic: 'أولاً أشرب قهوة، وبعد ذلك أنطلق فوراً إلى العمل.',
        highlightToken: 'Zuerst / danach / sofort',
        grammarNote: 'إذا بدأ الظرف الجملة (Zuerst / danach) يأتي الفعل المصرف بعده مباشرة.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich gehe nach Berlin in morgen.',
        correct: 'Ich gehe morgen nach Berlin. / Morgen fahre ich nach Berlin.',
        whyArabic: 'ظروف الزمان مثل morgen و heute لا تأخذ حرف جر قبلها أبداً.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['ظرف'],
      keywords: ['heute', 'morgen', 'gestern', 'jetzt', 'bald', 'dann'],
      helperLabelArabic: 'ظروف الزمان المحفوظة في قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'ما الكلمة التي تعني «كل صباح»؟',
        sentenceWithBlank: '___ jogge ich im Park.',
        options: ['Morgen', 'Morgens', 'Gestern', 'Heute'],
        correctIndex: 1,
        explanationArabic: 'إضافة -s إلى أجزاء اليوم أو الأيام تعني التكرار المنتظم: morgens = كل صباح.',
      },
    ],
  },

  {
    id: 'a1_74_lokaladverbien',
    order: 74,
    level: 'A1',
    category: 'adverbien',
    titleArabic: 'ظروف المكان (Lokaladverbien)',
    titleGerman: 'Lokaladverbien',
    summaryArabic: 'كلمات تشير إلى الموقع أو الاتجاه دون الحاجة لاسم أو حرف جر، مثل: hier, dort, da, oben, unten, links, rechts, draußen, drinnen.',
    keyFormula: 'السؤال: Wo? (hier/da/dort/oben/unten)  |  Wohin? (nach links/nach rechts/hierhin/dorthin)',
    explanationPoints: [
      {
        heading: 'ظروف الموقع القريبة والبعيدة',
        body: 'hier (هنا)، da (هنا/هناك)، dort (هناك البعيد). مثال: Mein Handy liegt hier auf dem Tisch.',
      },
      {
        heading: 'الجهات والأدوار',
        body: 'oben (فوق/في الطابق العلوي) ↔ unten (تحت/في الطابق السفلي)، vorne (في الأمام) ↔ hinten (في الخلف)، draußen (في الخارج) ↔ drinnen (في الداخل)، links (يساراً) ↔ rechts (يميناً)، geradeaus (للأمام مباشرة).',
      },
    ],
    tables: [
      {
        titleArabic: 'أهم أزواج ظروف المكان في A1',
        headers: ['الظرف', 'العكس', 'مثال'],
        rows: [
          [{ text: 'hier (هنا)', highlight: true }, { text: 'dort (هناك)', highlight: true }, { text: 'Hier ist mein Büro, und dort ist die Cafeteria.' }],
          [{ text: 'links (يساراً)', highlight: true }, { text: 'rechts (يميناً)', highlight: true }, { text: 'Gehen Sie bitte hier links!' }],
          [{ text: 'oben (فوق)', highlight: true }, { text: 'unten (تحت)', highlight: true }, { text: 'Die Küche ist unten, die Schlafzimmer sind oben.' }],
          [{ text: 'drinnen (داخل)', highlight: true }, { text: 'draußen (خارج)', highlight: true }, { text: 'Es regnet, wir bleiben lieber drinnen.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Gehen Sie zuerst geradeaus und dann links!',
        arabic: 'سر أولاً إلى الأمام مباشرة ثم يساراً!',
        highlightToken: 'geradeaus / links',
        grammarNote: 'تُستخدم بكثرة في وصف الطريق والاتجاهات.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Mein Buch ist in hier.',
        correct: 'Mein Buch ist hier.',
        whyArabic: 'hier و dort ظروف مكانية مستقلة لا تُسبق بحرف جر مثل in.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['ظرف'],
      keywords: ['hier', 'dort', 'da', 'links', 'rechts', 'oben', 'unten'],
      helperLabelArabic: 'ظروف المكان والاتجاه في قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أكمل بعكس كلمة (draußen - في الخارج): Im Winter essen wir ___.',
        sentenceWithBlank: 'Im Winter essen wir ___.',
        options: ['oben', 'drinnen', 'hinten', 'dort'],
        correctIndex: 1,
        explanationArabic: 'عكس draußen (في الخارج) هو drinnen (في الداخل).',
      },
    ],
  },

  {
    id: 'a1_75_modaladverbien',
    order: 75,
    level: 'A1',
    category: 'adverbien',
    titleArabic: 'ظروف الطريقة والحال (Modaladverbien)',
    titleGerman: 'Modaladverbien',
    summaryArabic: 'كلمات توضح كيف يتم الفعل أو موقف المتحدث تجاهه، مثل: gern, leider, vielleicht, zusammen, allein, natürlich, bestimmt.',
    keyFormula: 'السؤال: Wie?  |  gern (بسرور) · leider (للأسف) · vielleicht (ربما) · zusammen (معاً)',
    explanationPoints: [
      {
        heading: 'ظروف أساسية في كل حوار A1',
        body: 'leider (للأسف — للاعتذار بلطف)، gern (بكل سرور)، vielleicht (ربما — للاحتمال)، zusammen (معاً) ↔ allein (بمفرده)، natürlich / klar (بالطبع)، hoffentlich (آمل أن).',
      },
      {
        heading: 'تُثري الجملة وتغير نبرتها فوراً',
        body: 'Ich kann heute nicht kommen (جافة) ← Ich kann heute leider nicht kommen (مهذبة).',
      },
    ],
    tables: [
      {
        titleArabic: 'أكثر ظروف الطريقة والموقف شيوعاً في A1',
        headers: ['الظرف', 'المعنى', 'مثال'],
        rows: [
          [{ text: 'leider', highlight: true }, { text: 'للأسف' }, { text: 'Leider habe ich morgen keine Zeit.' }],
          [{ text: 'vielleicht', highlight: true }, { text: 'ربما' }, { text: 'Vielleicht regnet es am Nachmittag.' }],
          [{ text: 'zusammen / allein', highlight: true }, { text: 'معاً / بمفرده' }, { text: 'Wir lernen zusammen, nicht allein.' }],
          [{ text: 'natürlich / bestimmt', highlight: true }, { text: 'بالطبع / بالتأكيد' }, { text: 'Natürlich helfe ich dir!' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Leider muss ich schon gehen, aber vielleicht sehen wir uns morgen!',
        arabic: 'للأسف يجب أن أذهب الآن، لكن ربما نلتقي غداً!',
        highlightToken: 'Leider / vielleicht',
        grammarNote: 'إذا بدأت leider أو vielleicht الجملة يأتي الفعل مباشرة بعدهما (الموقع الثاني).',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Leider ich bin krank.',
        correct: 'Leider bin ich krank. / Ich bin leider krank.',
        whyArabic: 'leider عنصر جملة كامل، إذا بدأ الجملة ينقل الفعل bin إلى الموقع الثاني.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['ظرف', 'تعبير'],
      keywords: ['leider', 'gern', 'vielleicht', 'zusammen', 'allein'],
      helperLabelArabic: 'ظروف الطريقة والتعبيرات في قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'reorder',
        promptArabic: 'رتب الجملة مبتدئاً بكلمة (Leider):',
        arabicMeaning: 'للأسف القطار متأخر اليوم.',
        tokens: ['hat', 'Leider', 'der Zug', 'heute', 'Verspätung.'],
        correctSentence: 'Leider hat der Zug heute Verspätung.',
        explanationArabic: 'Leider (1) + الفعل hat (2) + الفاعل der Zug (3).',
      },
    ],
  },

  {
    id: 'a1_76_haeufigkeitsadverbien',
    order: 76,
    level: 'A1',
    category: 'adverbien',
    titleArabic: 'ظروف التكرار (Häufigkeitsadverbien)',
    titleGerman: 'Häufigkeitsadverbien',
    summaryArabic: 'تُجيب عن السؤال «كم مرة؟ (Wie oft?)» وتحدد نسبة تكرار الفعل من 100% (immer) حتى 0% (nie).',
    keyFormula: 'immer (100%) > meistens > oft > manchmal > selten > nie / niemals (0%)',
    explanationPoints: [
      {
        heading: 'مقياس التكرار من الكل إلى الصفر',
        body: 'immer (دائماً)، fast immer (دائماً تقريباً)، meistens (في الغالب)، oft (غالباً)، manchmal (أحياناً)، selten (نادراً)، nie (أبداً).',
      },
      {
        heading: 'nie تنفي الجملة وحدها',
        body: 'لا نجمع أبداً بين nie و nicht في نفس الجملة: Ich trinke nie Alkohol. (صحيح) وليس: Ich trinke nicht nie.',
      },
    ],
    tables: [
      {
        titleArabic: 'سلم ظروف التكرار بالنسبة المئوية',
        headers: ['النسبة', 'الظرف', 'المعنى', 'مثال'],
        rows: [
          [{ text: '100%' }, { text: 'immer', highlight: true }, { text: 'دائماً' }, { text: 'Ich putze immer meine Zähne.' }],
          [{ text: '80%' }, { text: 'meistens', highlight: true }, { text: 'في الغالب' }, { text: 'Meistens esse ich zu Hause.' }],
          [{ text: '60%' }, { text: 'oft', highlight: true }, { text: 'كثيراً / غالباً' }, { text: 'Wir gehen oft ins Kino.' }],
          [{ text: '35%' }, { text: 'manchmal', highlight: true }, { text: 'أحياناً' }, { text: 'Manchmal fahre ich mit dem Rad.' }],
          [{ text: '15%' }, { text: 'selten', highlight: true }, { text: 'نادراً' }, { text: 'Er kommt selten zu spät.' }],
          [{ text: '0%' }, { text: 'nie', highlight: true }, { text: 'أبداً' }, { text: 'Sie raucht nie.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Ich trinke morgens immer Tee, manchmal auch Kaffee, aber nie Cola.',
        arabic: 'أشرب في الصباح دائماً شاياً، وأحياناً قهوة أيضاً، لكنني لا أشرب الكولا أبداً.',
        highlightToken: 'immer / manchmal / nie',
        grammarNote: 'ظروف التكرار تأتي عادة مباشرة بعد الفعل المصرف أو بعد ظرف الزمان.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich gehe nie nicht spät schlafen.',
        correct: 'Ich gehe nie spät schlafen.',
        whyArabic: 'الألمانية لا تستخدم نفياً مزدوجاً؛ كلمة nie تكفي وحدها تماماً.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['ظرف'],
      keywords: ['immer', 'oft', 'manchmal', 'selten', 'nie', 'meistens'],
      helperLabelArabic: 'ظروف التكرار المحفوظة في قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أي ظرف يعني 0% (أبداً)؟',
        sentenceWithBlank: 'Mein Vater trinkt ___ Kaffee am Abend, sonst kann er nicht schlafen.',
        options: ['oft', 'immer', 'manchmal', 'nie'],
        correctIndex: 3,
        explanationArabic: 'nie تعني أبداً (0%)؛ وبما أنه لا يستطيع النوم إذا شربها فهو لا يشربها أبداً.',
      },
    ],
  },

  {
    id: 'a1_77_gradadverbien',
    order: 77,
    level: 'A1',
    category: 'adverbien',
    titleArabic: 'ظروف الدرجة مثل sehr, zu (Gradadverbien)',
    titleGerman: 'Gradadverbien',
    summaryArabic: 'كلمات تسبق الصفة أو الظرف لتحديد شدتها أو درجتها مثل: sehr (جداً)، zu (أكثر من اللازم)، ziemlich (إلى حد ما)، ganz (تماماً)، ein bisschen (قليلاً).',
    keyFormula: 'ظرف الدرجة + الصفة / الظرف  |  sehr gut (جيد جداً) · zu teuer (غالٍ أكثر من اللازم)',
    explanationPoints: [
      {
        heading: 'الفرق الحاسم بين sehr و zu',
        body: 'sehr تعني «جداً» بمعنى إيجابي أو محايد: Das Zimmer ist sehr groß (الغرفة كبيرة جداً — رائع!). أما zu فتعني «أكثر من اللازم / بشكل غير مقبول»: Die Schuhe sind zu groß (الحذاء أكبر من مقاسي — لا يناسبني!).',
      },
      {
        heading: 'sehr مع الأفعال أيضاً',
        body: 'تأتي sehr لتقوية بعض الأفعال مثل freuen و mögen و danken: Danke sehr! / Das freut mich sehr!',
      },
    ],
    tables: [
      {
        titleArabic: 'درجات شدة الصفات في A1',
        headers: ['ظرف الدرجة', 'المعنى', 'مثال'],
        rows: [
          [{ text: 'zu', highlight: true }, { text: 'أكثر من اللازم (سلبي غالباً)' }, { text: 'Die Jacke ist zu klein.' }],
          [{ text: 'sehr', highlight: true }, { text: 'جداً' }, { text: 'Der Kurs ist sehr nützlich.' }],
          [{ text: 'ziemlich', highlight: true }, { text: 'تماماً / إلى حد كبير' }, { text: 'Es ist heute ziemlich kalt.' }],
          [{ text: 'ganz / total', highlight: true }, { text: 'كلياً / جداً' }, { text: 'Der Film war ganz gut.' }],
          [{ text: 'ein bisschen / etwas', highlight: true }, { text: 'قليلاً / نوعاً ما' }, { text: 'Ich bin ein bisschen müde.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Dieser Mantel ist sehr schön, aber leider ist er viel zu teuer für mich.',
        arabic: 'هذا المعطف جميل جداً، لكنه للأسف غالٍ أكثر بكثير من ميزانيتي.',
        highlightToken: 'sehr schön / viel zu teuer',
        grammarNote: 'لاحظ كيف ميزت sehr بين الجمال الإيجابي و zu بين السعر المفرط غير المناسب.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich habe ein sehr kleines Problem: Der Kaffee ist sehr heiß, ich kann ihn nicht trinken.',
        correct: 'Der Kaffee ist zu heiß, ich kann ihn nicht trinken.',
        whyArabic: 'عندما تمنعك درجة الصفة من فعل شيء، نستخدم zu (أكثر من اللازم) وليس sehr.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['ظرف', 'صفة'],
      keywords: ['sehr', 'zu', 'ziemlich', 'bisschen'],
      helperLabelArabic: 'صفات وظروف درجة لتكوين تراكيب دقيقة',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر الكلمة الصحيحة عندما يكون المقاس غير مناسب: Die Hose ist ___ lang, ich brauche eine kleinere Größe.',
        sentenceWithBlank: 'Die Hose ist ___ lang, ich brauche eine kleinere Größe.',
        options: ['sehr', 'zu', 'ein bisschen', 'gern'],
        correctIndex: 1,
        explanationArabic: 'بما أنه يحتاج مقاساً أصغر، فالبنطلون طويل «أكثر من اللازم» ← zu lang.',
      },
    ],
  },
];
