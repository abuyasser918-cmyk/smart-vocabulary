import type { GrammarLesson } from '../../types/grammar';

export const A1_PART2_LESSONS: GrammarLesson[] = [
  {
    id: 'a1_16_infinitiv',
    order: 16,
    level: 'A1',
    category: 'verben',
    titleArabic: 'مصدر الفعل',
    titleGerman: 'Infinitiv',
    summaryArabic: 'المصدر هو الشكل الأساسي للفعل كما يظهر في القاموس، وينتهي غالباً بـ -en (وأحياناً بـ -n فقط مثل sein أو wandern).',
    keyFormula: 'جذر الفعل (Verbstamm) + -en (أو -n) = المصدر  |  مثال: lern + en = lernen',
    explanationPoints: [
      {
        heading: 'استخراج الجذر من المصدر',
        body: 'لتصريف أي فعل، احذف -en (أو -n) من نهاية المصدر لتحصل على الجذر (Stamm): machen → mach-، handeln → handl-/handel-.',
      },
      {
        heading: 'أين يظهر المصدر في الجملة؟',
        body: 'يظهر المصدر دون تغيير في نهاية الجملة بعد أفعال المودال (Ich kann gut schwimmen) وبعد würde أو gehen (Ich gehe einkaufen).',
      },
    ],
    tables: [
      {
        titleArabic: 'أشكال المصدر وجذور الأفعال الشائعة',
        headers: ['المصدر (Infinitiv)', 'النهاية', 'الجذر (Stamm)', 'المعنى'],
        rows: [
          [{ text: 'lernen' }, { text: '-en', highlight: true }, { text: 'lern-' }, { text: 'يتعلم' }],
          [{ text: 'kaufen' }, { text: '-en', highlight: true }, { text: 'kauf-' }, { text: 'يشتري' }],
          [{ text: 'wandern' }, { text: '-n', highlight: true }, { text: 'wander-' }, { text: 'يتنزه مشياً' }],
          [{ text: 'tun' }, { text: '-n', highlight: true }, { text: 'tu-' }, { text: 'يفعل' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Ich möchte heute Abend Deutsch lernen und Musik hören.',
        arabic: 'أود هذا المساء أن أتعلم الألمانية وأستمع إلى الموسيقى.',
        highlightToken: 'lernen / hören',
        grammarNote: 'بعد فعل المودال möchte يأتي الفعلان بصيغة المصدر في النهاية.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich will lerne Deutsch.',
        correct: 'Ich will Deutsch lernen.',
        whyArabic: 'الفعل بعد فعل المودال يبقى في صيغة المصدر (lernen) ولا يُصرّف.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['فعل'],
      helperLabelArabic: 'الأفعال المحفوظة في قاموسك بصيغتها المصدرية',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'ما هو جذر الفعل (wohnen - يسكن)؟',
        sentenceWithBlank: 'wohnen → ___',
        options: ['wohne', 'wohn', 'wohnt', 'wo'],
        correctIndex: 1,
        explanationArabic: 'بحذف نهاية المصدر (-en) من wohnen نحصل على الجذر wohn.',
      },
    ],
  },

  {
    id: 'a1_17_praesens',
    order: 17,
    level: 'A1',
    category: 'verben',
    titleArabic: 'الزمن المضارع',
    titleGerman: 'Präsens',
    summaryArabic: 'يُستخدم الزمن المضارع للتعبير عن الحاضر، العادات والحقائق العامة، وكذلك المستقبل القريب عند وجود ظرف زمان مثل morgen.',
    keyFormula: 'ich (-e) · du (-st) · er/sie/es (-t) · wir (-en) · ihr (-t) · sie/Sie (-en)',
    explanationPoints: [
      {
        heading: 'استخدامات المضارع (Präsens)',
        body: '1) حدث يقع الآن: Ich trinke gerade Kaffee. 2) روتين يومي: Er arbeitet jeden Tag. 3) خطة مستقبلية قريبة: Morgen fahren wir nach Köln.',
      },
    ],
    tables: [
      {
        titleArabic: 'نهايات المضارع القياسية مع الضمائر',
        headers: ['الضمير', 'النهاية', 'مثال (fragen - يسأل)'],
        rows: [
          [{ text: 'ich' }, { text: '-e', highlight: true }, { text: 'ich frage' }],
          [{ text: 'du' }, { text: '-st', highlight: true }, { text: 'du fragst' }],
          [{ text: 'er / sie / es' }, { text: '-t', highlight: true }, { text: 'er fragt' }],
          [{ text: 'wir / sie / Sie' }, { text: '-en', highlight: true }, { text: 'wir fragen / Sie fragen' }],
          [{ text: 'ihr' }, { text: '-t', highlight: true }, { text: 'ihr fragt' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Nächste Woche fliege ich nach Berlin.',
        arabic: 'الأسبوع القادم سأسافر جواً إلى برلين.',
        highlightToken: 'fliege',
        grammarNote: 'يمكن استخدام المضارع للتعبير عن المستقبل مع كلمة زمنية (Nächste Woche).',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ihr fragen den Lehrer.',
        correct: 'Ihr fragt den Lehrer.',
        whyArabic: 'الضمير ihr (أنتم) يأخذ النهاية -t في المضارع وليس -en.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['فعل'],
      helperLabelArabic: 'أفعال من قاموسك لتصريفها في المضارع',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أكمل في المضارع: Morgen ___ wir unsere Großeltern.',
        sentenceWithBlank: 'Morgen ___ wir unsere Großeltern.',
        options: ['besucht', 'besuche', 'besuchen', 'besuchst'],
        correctIndex: 2,
        explanationArabic: 'مع الضمير wir يأخذ الفعل نهاية -en (besuchen).',
      },
    ],
  },

  {
    id: 'a1_18_regelmaessige_verben',
    order: 18,
    level: 'A1',
    category: 'verben',
    titleArabic: 'الأفعال المنتظمة',
    titleGerman: 'Regelmäßige Verben',
    summaryArabic: 'الأفعال المنتظمة لا يتغير جذرها أبداً أثناء التصريف؛ فقط نحذف -en ونضيف النهاية المناسبة، مع إضافة حرف e صوتي إذا انتهى الجذر بـ t أو d.',
    keyFormula: 'جذر ثابت + نهاية الضمير  |  (جذر منتهٍ بـ t/d/chn/fn) + e + st/t',
    explanationPoints: [
      {
        heading: 'متى نضيف حرف e المساعد قبل النهاية؟',
        body: 'عندما ينتهي الجذر بـ -t أو -d أو -chn/-fn/-tm (مثل arbeiten, antworten, finden, öffnen, zeichnen) نضع -e- قبل -st و -t لتسهيل النطق: du arbeitest, er findet, ihr öffnet.',
      },
      {
        heading: 'الجذر المنتهي بـ s, ß, z, x',
        body: 'مع الضمير du لا نضيف s مكررة، بل نضع -t فقط بدلاً من -st: heißen → du heißt، tanzen → du tanzt.',
      },
    ],
    tables: [
      {
        titleArabic: 'أمثلة للأفعال المنتظمة والحالات الصوتية الخاصة',
        headers: ['الضمير', 'kaufen (عادي)', 'arbeiten (ينتهي بـ t)', 'heißen (ينتهي بـ ß)'],
        rows: [
          [{ text: 'ich' }, { text: 'kaufe' }, { text: 'arbeite' }, { text: 'heiße' }],
          [{ text: 'du' }, { text: 'kaufst' }, { text: 'arbeitest', highlight: true }, { text: 'heißt', highlight: true }],
          [{ text: 'er/sie/es' }, { text: 'kauft' }, { text: 'arbeitet', highlight: true }, { text: 'heißt' }],
          [{ text: 'wir/sie/Sie' }, { text: 'kaufen' }, { text: 'arbeiten' }, { text: 'heißen' }],
          [{ text: 'ihr' }, { text: 'kauft' }, { text: 'arbeitet', highlight: true }, { text: 'heißt' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Wie heißt du? Und wo arbeitest du?',
        arabic: 'ما اسمك؟ وأين تعمل؟',
        highlightToken: 'heißt / arbeitest',
        grammarNote: 'heißt أخذت -t فقط مع du، و arbeitest أضافت -e- قبل -st.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Du heißst Ali.',
        correct: 'Du heißt Ali.',
        whyArabic: 'الجذر heiß ينتهي أصلاً بـ ß لذلك نضيف -t فقط مع du.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['فعل'],
      helperLabelArabic: 'أفعال منتظمة من قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر التصريف الصحيح للفعل (öffnen - يفتح) مع الضمير (er):',
        sentenceWithBlank: 'Er ___ das Fenster.',
        options: ['öffnt', 'öffnet', 'öffnest', 'öffnen'],
        correctIndex: 1,
        explanationArabic: 'ينتهي الجذر بـ -fn، لذا نضيف حرف e قبل النهاية -t ← öffnet.',
      },
    ],
  },

  {
    id: 'a1_19_unregelmaessige_verben',
    order: 19,
    level: 'A1',
    category: 'verben',
    titleArabic: 'الأفعال غير المنتظمة',
    titleGerman: 'Unregelmäßige Verben',
    summaryArabic: 'هي الأفعال التي تخرج عن النمط المعتاد إما في تصريف المضارع (مثل wissen, werden, nehmen) أو في صيغ الماضي والتصريف الثالث.',
    keyFormula: 'wissen: ich/er weiß · du weißt  |  werden: ich werde · du wirst · er wird  |  nehmen: ich nehme · du nimmst · er nimmt',
    explanationPoints: [
      {
        heading: 'أهم الأفعال الشاذة في A1',
        body: 'بالإضافة إلى sein و haben، يجب إتقان: wissen (يعرف معلومة: ich weiß)، werden (يصبح: du wirst, er wird)، nehmen (يأخذ: du nimmst, er nimmt)، essen (يأكل: du isst, er isst).',
      },
    ],
    tables: [
      {
        titleArabic: 'تصريف أشهر الأفعال غير المنتظمة في المضارع',
        headers: ['الضمير', 'wissen (يعرف)', 'werden (يصبح)', 'nehmen (يأخذ)'],
        rows: [
          [{ text: 'ich' }, { text: 'weiß', highlight: true }, { text: 'werde' }, { text: 'nehme' }],
          [{ text: 'du' }, { text: 'weißt', highlight: true }, { text: 'wirst', highlight: true }, { text: 'nimmst', highlight: true }],
          [{ text: 'er/sie/es' }, { text: 'weiß', highlight: true }, { text: 'wird', highlight: true }, { text: 'nimmt', highlight: true }],
          [{ text: 'wir/sie/Sie' }, { text: 'wissen' }, { text: 'werden' }, { text: 'nehmen' }],
          [{ text: 'ihr' }, { text: 'wisst' }, { text: 'werdet' }, { text: 'nehmt' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Ich weiß es nicht, aber er nimmt immer den ersten Zug.',
        arabic: 'لا أعرف ذلك، لكنه يأخذ دائماً أول قطار.',
        highlightToken: 'weiß / nimmt',
        grammarNote: 'wissen و nehmen يتغير جذرهما بشكل غير منتظم في المفرد.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Er nehmt ein Taxi.',
        correct: 'Er nimmt ein Taxi.',
        whyArabic: 'الفعل nehmen يتغير جذره مع du و er/sie/es ليصبح nimmst / nimmt.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['فعل'],
      helperLabelArabic: 'أفعال من قاموسك — تأكد من جذورها غير المنتظمة',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر الصيغة الصحيحة للفعل (wissen) مع الضمير (ich):',
        sentenceWithBlank: 'Ich ___ leider nicht, wo der Bahnhof ist.',
        options: ['wisse', 'weiße', 'weiß', 'wisst'],
        correctIndex: 2,
        explanationArabic: 'ich weiß بدون نهاية -e.',
      },
    ],
  },

  {
    id: 'a1_20_vokalwechsel',
    order: 20,
    level: 'A1',
    category: 'verben',
    titleArabic: 'الأفعال التي يتغير حرف العلة فيها',
    titleGerman: 'Verben mit Vokalwechsel',
    summaryArabic: 'في مجموعة من الأفعال القوية، يتغير حرف العلة في الجذر مع الضميرين du و er/sie/es فقط (مثل a→ä أو e→i/ie)، بينما يبقى ثابتاً مع باقي الضمائر!',
    keyFormula: 'a → ä (fahren→fährt)  |  e → i (sprechen→spricht)  |  e → ie (sehen→sieht)  [فقط مع du و er/sie/es!]',
    explanationPoints: [
      {
        heading: 'تحول a إلى ä',
        body: 'مثل: fahren (du fährst, er fährt)، schlafen (er schläft)، tragen (er trägt)، waschen (er wäscht)، laufen (au → äu: er läuft).',
      },
      {
        heading: 'تحول e إلى i أو ie',
        body: 'تحول إلى i: sprechen (spricht)، helfen (hilft)، geben (gibt)، treffen (trifft). تحول إلى ie: lesen (liest)، sehen (sieht)، empfehlen (empfiehlt).',
      },
    ],
    tables: [
      {
        titleArabic: 'أنماط تغير حرف العلة (مع du و er/sie/es)',
        headers: ['المصدر', 'نوع التغير', 'du', 'er / sie / es', 'ihr (بدون تغير!)'],
        rows: [
          [{ text: 'schlafen' }, { text: 'a → ä', highlight: true }, { text: 'schläfst' }, { text: 'schläft' }, { text: 'schlaft' }],
          [{ text: 'laufen' }, { text: 'au → äu', highlight: true }, { text: 'läufst' }, { text: 'läuft' }, { text: 'lauft' }],
          [{ text: 'helfen' }, { text: 'e → i', highlight: true }, { text: 'hilfst' }, { text: 'hilft' }, { text: 'helft' }],
          [{ text: 'sehen' }, { text: 'e → ie', highlight: true }, { text: 'siehst' }, { text: 'sieht' }, { text: 'seht' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Sie liest gern Romane und schläft abends früh ein.',
        arabic: 'هي تحب قراءة الروايات وتنام مبكراً في المساء.',
        highlightToken: 'liest / schläft',
        grammarNote: 'تغير حرف العلة وقع لأن الفاعل sie (مفرد مؤنث غائب).',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ihr fährt mit dem Auto.',
        correct: 'Ihr fahrt mit dem Auto.',
        whyArabic: 'الضمير ihr لا يأخذ تغير حرف العلة أبداً.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['فعل'],
      helperLabelArabic: 'أفعال من قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أكمل للفعل (geben - يعطي): Er ___ mir das Buch.',
        sentenceWithBlank: 'Er ___ mir das Buch.',
        options: ['gebt', 'gibt', 'giebt', 'gebst'],
        correctIndex: 1,
        explanationArabic: 'geben يتغير فيه e إلى i مع er ليصبح gibt.',
      },
    ],
  },

  {
    id: 'a1_21_verb_sein',
    order: 21,
    level: 'A1',
    category: 'verben',
    titleArabic: 'فعل الكينونة (sein)',
    titleGerman: 'Verb sein',
    summaryArabic: 'أهم فعل في اللغة الألمانية (يكون) وتصريفه شاذ بالكامل، ويُستخدم للتعريف بالنفس والصفات والأماكن والأوقات، وكفعل مساعد في الماضي.',
    keyFormula: 'ich bin · du bist · er/sie/es ist · wir sind · ihr seid · sie/Sie sind',
    explanationPoints: [
      {
        heading: 'استخداماته الأساسية في A1',
        body: 'الاسم والمهنة والجنسية (Ich bin Omar, ich bin Arzt)، الصفة والحالة (Das Wetter ist schön)، العمر (Ich bin 25 Jahre alt)، والمكان (Wir sind zu Hause).',
      },
    ],
    tables: [
      {
        titleArabic: 'تصريف فعل الكينونة sein في المضارع',
        headers: ['الضمير', 'التصريف', 'مثال'],
        rows: [
          [{ text: 'ich' }, { text: 'bin', highlight: true }, { text: 'Ich bin müde.' }],
          [{ text: 'du' }, { text: 'bist', highlight: true }, { text: 'Bist du bereit?' }],
          [{ text: 'er / sie / es' }, { text: 'ist', highlight: true }, { text: 'Das ist mein Freund.' }],
          [{ text: 'wir' }, { text: 'sind', highlight: true }, { text: 'Wir sind pünktlich.' }],
          [{ text: 'ihr' }, { text: 'seid', highlight: true }, { text: 'Ihr seid sehr nett.' }],
          [{ text: 'sie / Sie' }, { text: 'sind', highlight: true }, { text: 'Sind Sie Herr Weber?' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Ich bin heute in Berlin, aber meine Freunde sind noch in München.',
        arabic: 'أنا اليوم في برلين، لكن أصدقائي ما زالوا في ميونخ.',
        highlightToken: 'bin / sind',
        grammarNote: 'ich يأخذ bin، والجمع meine Freunde يأخذ sind.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ihr sind spät.',
        correct: 'Ihr seid spät.',
        whyArabic: 'تصريف sein مع الضمير ihr (أنتم) هو seid وليس sind.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['صفة', 'اسم'],
      helperLabelArabic: 'صفات وأسماء من قاموسك يمكنك ربطها بـ sein',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر التصريف الصحيح مع (ihr): Wo ___ ihr gerade?',
        sentenceWithBlank: 'Wo ___ ihr gerade?',
        options: ['sind', 'bist', 'seid', 'ist'],
        correctIndex: 2,
        explanationArabic: 'مع ihr نستخدم seid دائماً.',
      },
    ],
  },

  {
    id: 'a1_22_verb_haben',
    order: 22,
    level: 'A1',
    category: 'verben',
    titleArabic: 'فعل الملكية (haben)',
    titleGerman: 'Verb haben',
    summaryArabic: 'يُستخدم فعل haben (يملك/عنده) للملكية والأمراض والمشاعر والمواعيد، ويفرض دائماً حالة النصب (Akkusativ) على المفعول به.',
    keyFormula: 'ich habe · du hast · er/sie/es hat · wir haben · ihr habt · sie/Sie haben',
    explanationPoints: [
      {
        heading: 'حذف حرف b مع du و er/sie/es',
        body: 'انتبه أن حرف b يختفي في التصريف مع du (hast) و er/sie/es (hat)، بينما يعود مع ihr (habt)!',
      },
      {
        heading: 'يأخذ حالة Akkusativ دائماً',
        body: 'أي اسم مذكر بعد haben يتحول إلى den / einen / keinen: Ich habe einen Bruder, ich habe keinen Hunger.',
      },
    ],
    tables: [
      {
        titleArabic: 'تصريف فعل الملكية haben في المضارع',
        headers: ['الضمير', 'التصريف', 'مثال'],
        rows: [
          [{ text: 'ich' }, { text: 'habe' }, { text: 'Ich habe eine Frage.' }],
          [{ text: 'du' }, { text: 'hast', highlight: true }, { text: 'Hast du Zeit?' }],
          [{ text: 'er / sie / es' }, { text: 'hat', highlight: true }, { text: 'Sie hat Kopfschmerzen.' }],
          [{ text: 'wir / sie / Sie' }, { text: 'haben' }, { text: 'Wir haben morgen frei.' }],
          [{ text: 'ihr' }, { text: 'habt' }, { text: 'Habt ihr Lust?' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Hast du heute einen Termin oder hast du Zeit für einen Kaffee?',
        arabic: 'هل لديك اليوم موعد أم لديك وقت لشرب قهوة؟',
        highlightToken: 'Hast / einen Termin',
        grammarNote: 'haben أخذ Akkusativ (einen Termin).',
        articleHint: 'der',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Er habst ein Auto.',
        correct: 'Er hat ein Auto.',
        whyArabic: 'تصريف haben مع er هو hat.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['اسم'],
      articles: ['der'],
      helperLabelArabic: 'أسماء مذكرة من قاموسك — استخدم معها haben + einen',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أكمل: Mein Bruder ___ morgen eine Prüfung.',
        sentenceWithBlank: 'Mein Bruder ___ morgen eine Prüfung.',
        options: ['habe', 'habt', 'hat', 'hast'],
        correctIndex: 2,
        explanationArabic: 'Mein Bruder (= er) يأخذ التصريف hat.',
      },
    ],
  },

  {
    id: 'a1_23_modalverben',
    order: 23,
    level: 'A1',
    category: 'verben',
    titleArabic: 'الأفعال الناقصة (Modalverben)',
    titleGerman: 'Modalverben',
    summaryArabic: 'الأفعال الناقصة (können, müssen, wollen, dürfen, sollen, mögen) تعبر عن القدرة والضرورة والإرادة والإذن، وتُرسل الفعل الأساسي مصدراً إلى نهاية الجملة.',
    keyFormula: '[الفاعل] + [المودال مصرفاً (ich = er/sie/es بدون نهاية)] + ... + [الفعل الأساسي مصدراً في النهاية]',
    explanationPoints: [
      {
        heading: 'قاعدة تطابق المفرد الأول والثالث',
        body: 'في كل أفعال المودال، صيغة ich مطابقة تماماً لصيغة er/sie/es: ich kann / er kann، ich muss / er muss، ich will / er will، ich darf / er darf، ich soll / er soll.',
      },
      {
        heading: 'الإطار الفعلي (Satzklammer)',
        body: 'يقع فعل المودال المصرف في المركز 2، ويذهب الفعل الرئيسي بصيغة المصدر (-en) إلى آخر الجملة.',
      },
    ],
    tables: [
      {
        titleArabic: 'تصريف ومعاني الأفعال الناقصة الستة',
        headers: ['المصدر', 'المعنى', 'ich / er / sie / es', 'du', 'wir / sie / Sie', 'ihr'],
        rows: [
          [{ text: 'können' }, { text: 'يستطيع' }, { text: 'kann', highlight: true }, { text: 'kannst' }, { text: 'können' }, { text: 'könnt' }],
          [{ text: 'müssen' }, { text: 'يجب / مضطر' }, { text: 'muss', highlight: true }, { text: 'musst' }, { text: 'müssen' }, { text: 'müsst' }],
          [{ text: 'wollen' }, { text: 'يريد' }, { text: 'will', highlight: true }, { text: 'willst' }, { text: 'wollen' }, { text: 'wollt' }],
          [{ text: 'dürfen' }, { text: 'مسموح له' }, { text: 'darf', highlight: true }, { text: 'darfst' }, { text: 'dürfen' }, { text: 'dürft' }],
          [{ text: 'sollen' }, { text: 'ينبغي / توصية' }, { text: 'soll', highlight: true }, { text: 'sollst' }, { text: 'sollen' }, { text: 'sollt' }],
          [{ text: 'mögen' }, { text: 'يحب' }, { text: 'mag', highlight: true }, { text: 'magst' }, { text: 'mögen' }, { text: 'mögt' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Ich muss heute viel lernen, aber am Abend will ich einen Film sehen.',
        arabic: 'يجب أن أذاكر كثيراً اليوم، لكن في المساء أريد مشاهدة فيلم.',
        highlightToken: 'muss ... lernen / will ... sehen',
        grammarNote: 'الفعل الأساسي في نهاية كل جملة بصيغة المصدر.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Sie willt nach Hause gehen.',
        correct: 'Sie will nach Hause gehen.',
        whyArabic: 'مع she (sie) لا نضيف -t لنهاية فعل المودال.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['فعل'],
      helperLabelArabic: 'أفعال من قاموسك يمكنك استخدامها في نهاية جملة المودال',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر التصريف الصحيح: Man ___ hier nicht rauchen (dürfen).',
        sentenceWithBlank: 'Man ___ hier nicht rauchen.',
        options: ['darft', 'dürft', 'darf', 'dürfen'],
        correctIndex: 2,
        explanationArabic: 'man يُصرف كالمفرد الغائب، وتصريف dürfen هو darf.',
      },
      {
        id: 'ex2',
        type: 'reorder',
        promptArabic: 'رتّب الجملة:',
        arabicMeaning: 'نحن نستطيع التحدث بالألمانية جيداً.',
        tokens: ['Wir', 'können', 'schon', 'gut', 'Deutsch', 'sprechen.'],
        correctSentence: 'Wir können schon gut Deutsch sprechen.',
        explanationArabic: 'المودال können في المركز 2 والمصدر sprechen في النهاية.',
      },
    ],
  },

  {
    id: 'a1_24_moechten',
    order: 24,
    level: 'A1',
    category: 'verben',
    titleArabic: 'التعبير عن الرغبة (möchten)',
    titleGerman: 'Möchten',
    summaryArabic: 'يُستخدم möchte (يرغب / يود بأدب) بدلاً من will في الطلبات والتسوق والمطاعم ليكون أسلوبك مهذباً ولطيفاً.',
    keyFormula: 'ich möchte · du möchtest · er/sie/es möchte · wir möchten · ihr möchtet · sie/Sie möchten',
    explanationPoints: [
      {
        heading: 'لماذا نستخدم möchte بدلاً من will؟',
        body: 'كلمة ich will قد تبدو حادة أو آمرة في المطعم أو المتجر. استخدم دائماً Ich möchte... (أود / أرغب في...) للطلب بأدب.',
      },
      {
        heading: 'مع اسم أو مع فعل مصدر',
        body: 'يمكن استخدامه مع اسم منصوب: Ich möchte einen Tee، أو مع فعل في النهاية: Ich möchte einen Tee trinken.',
      },
    ],
    tables: [
      {
        titleArabic: 'تصريف möchte للطلب المهذب',
        headers: ['الضمير', 'التصريف', 'مثال'],
        rows: [
          [{ text: 'ich / er / sie / es' }, { text: 'möchte', highlight: true }, { text: 'Ich möchte zahlen, bitte.' }],
          [{ text: 'du' }, { text: 'möchtest', highlight: true }, { text: 'Was möchtest du essen?' }],
          [{ text: 'wir / sie / Sie' }, { text: 'möchten', highlight: true }, { text: 'Möchten Sie noch etwas?' }],
          [{ text: 'ihr' }, { text: 'möchtet', highlight: true }, { text: 'Wohin möchtet ihr fahren?' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Guten Tag, ich möchte bitte ein Glas Wasser und eine Suppe.',
        arabic: 'نهارك سعيد، أود من فضلك كوب ماء وحساءً.',
        highlightToken: 'möchte',
        grammarNote: 'الاستخدام الأكثر شيوعاً في المطاعم والمقاهي.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Er möchtet einen Kaffee.',
        correct: 'Er möchte einen Kaffee.',
        whyArabic: 'مع er/sie/es تكون الصيغة möchte وليس möchtet (الـ t الإضافية تأتي مع ihr فقط).',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['اسم', 'فعل'],
      helperLabelArabic: 'كلمات من قاموسك لتركيب طلب مهذب بـ Ich möchte...',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر التصريف الصحيح: Was ___ ihr trinken?',
        sentenceWithBlank: 'Was ___ ihr trinken?',
        options: ['möchte', 'möchten', 'möchtet', 'möchtest'],
        correctIndex: 2,
        explanationArabic: 'مع الضمير ihr تأتي النهاية -t ← möchtet.',
      },
    ],
  },

  {
    id: 'a1_25_trennbare_verben',
    order: 25,
    level: 'A1',
    category: 'verben',
    titleArabic: 'الأفعال القابلة للانفصال',
    titleGerman: 'Trennbare Verben',
    summaryArabic: 'هي أفعال مركبة من بادئة مشددة (مثل auf-, ein-, an-, aus-, mit-) وفعل؛ في المضارع والأمر ينفصل المقطع ويذهب إلى نهاية الجملة.',
    keyFormula: 'aufstehen → Ich stehe um 7 Uhr auf.  |  المقاطع المنفصلة: ab, an, auf, aus, ein, mit, nach, vor, zu, zurück',
    explanationPoints: [
      {
        heading: 'موضع المقطع المنفصل في المضارع',
        body: 'يُصرّف الجزء الفعلي في المركز الثاني، ويوضع المقطع (الذي يحمل نبرة الصوت) في نهاية الجملة تماماً.',
      },
      {
        heading: 'عند وجود فعل مودال',
        body: 'إذا وُجد فعل مودال، يعود الفعل المنفصل ليكتب كلمة واحدة متصلة في آخر الجملة: Ich muss früh aufstehen.',
      },
    ],
    tables: [
      {
        titleArabic: 'أهم الأفعال المنفصلة في مستوى A1',
        headers: ['الفعل', 'المعنى', 'مثال في المضارع'],
        rows: [
          [{ text: 'aufstehen' }, { text: 'يستيقظ' }, { text: 'Ich stehe früh auf.', highlight: true }],
          [{ text: 'einkaufen' }, { text: 'يتسوق' }, { text: 'Sie kauft im Supermarkt ein.', highlight: true }],
          [{ text: 'anrufen' }, { text: 'يتصل هاتفياً' }, { text: 'Er ruft mich heute an.', highlight: true }],
          [{ text: 'mitkommen' }, { text: 'يأتي مع' }, { text: 'Kommst du ins Kino mit?', highlight: true }],
          [{ text: 'fernsehen' }, { text: 'يشاهد التلفاز' }, { text: 'Wir sehen abends fern.', highlight: true }],
        ],
      },
    ],
    examples: [
      {
        german: 'Der Film fängt um 20 Uhr an und hört um 22 Uhr auf.',
        arabic: 'يبدأ الفيلم الساعة 8 مساءً وينتهي الساعة 10.',
        highlightToken: 'fängt ... an / hört ... auf',
        grammarNote: 'anfangen و aufhören أفعال منفصلة أساسية في A1.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich einkaufe jeden Samstag.',
        correct: 'Ich kaufe jeden Samstag ein.',
        whyArabic: 'المقطع ein ينفصل عن kaufe ويقع في آخر الجملة.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['فعل'],
      keywords: ['auf', 'ein', 'an', 'aus', 'mit', 'ab', 'fern', 'zurück'],
      helperLabelArabic: 'أفعال في قاموسك تبدأ بمقاطع منفصلة',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'reorder',
        promptArabic: 'رتّب الكلمات لفصل الفعل (aufmachen - يفتح):',
        arabicMeaning: 'أفتح الباب للضيف.',
        tokens: ['Ich', 'mache', 'dem Gast', 'die Tür', 'auf.'],
        correctSentence: 'Ich mache dem Gast die Tür auf.',
        explanationArabic: 'ينفصل المقطع auf إلى آخر الجملة بعد المفعول.',
      },
    ],
  },

  {
    id: 'a1_26_untrennbare_verben',
    order: 26,
    level: 'A1',
    category: 'verben',
    titleArabic: 'الأفعال غير القابلة للانفصال',
    titleGerman: 'Untrennbare Verben',
    summaryArabic: 'هي أفعال تبدأ بأحد المقاطع الثمانية غير المشددة (be-, emp-, ent-, er-, ge-, miss-, ver-, zer-) ولا تنفصل أبداً في أي زمن، كما لا تأخذ ge- في الماضي.',
    keyFormula: 'المقاطع الثابتة الثمانية: be- · emp- · ent- · er- · ge- · miss- · ver- · zer-  (تبقى ملتصقة دائماً!)',
    explanationPoints: [
      {
        heading: 'القاعدة الذهبية للمقاطع الثمانية',
        body: 'في المضارع تظل ملتصقة بالفعل (Ich verstehe, du bezahlst, er besucht)، وفي التصريف الثالث (Partizip II) لا نضع ge- أمامها أبداً (verstanden, bezahlt, besucht)!',
      },
    ],
    tables: [
      {
        titleArabic: 'أمثلة لأهم الأفعال غير المنفصلة في A1',
        headers: ['البادئة', 'الفعل', 'المعنى', 'مثال'],
        rows: [
          [{ text: 'be-' }, { text: 'besuchen / bezahlen' }, { text: 'يزور / يدفع' }, { text: 'Ich bezahle die Rechnung.' }],
          [{ text: 'ver-' }, { text: 'verstehen / vergessen' }, { text: 'يفهم / ينسى' }, { text: 'Verstehst du mich?' }],
          [{ text: 'er-' }, { text: 'erklären / erzählen' }, { text: 'يشرح / يحكي' }, { text: 'Der Lehrer erklärt die Regel.' }],
          [{ text: 'ge-' }, { text: 'gefallen / gehören' }, { text: 'يُعجب / يخص' }, { text: 'Das gefällt mir.' }],
          [{ text: 'emp- / ent-' }, { text: 'empfehlen / entdecken' }, { text: 'ينصح بـ / يكتشف' }, { text: 'Ich empfehle dieses Buch.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Ich verstehe das Wort nicht. Können Sie es bitte erklären?',
        arabic: 'أنا لا أفهم الكلمة. هل يمكنك شرحها من فضلك؟',
        highlightToken: 'verstehe / erklären',
        grammarNote: 'ver- و er- لا ينفصلان عن الفعل أبداً.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich habe meine Familie gebesucht.',
        correct: 'Ich habe meine Familie besucht.',
        whyArabic: 'لأن الفعل يبدأ بالبادئة الثابتة be-، فلا نضيف ge- في الماضي المركب.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['فعل'],
      keywords: ['be', 'ver', 'er', 'ge', 'ent', 'emp'],
      helperLabelArabic: 'أفعال في قاموسك تبدأ بمقاطع غير منفصلة',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أي من الأفعال التالية غير منفصل؟',
        sentenceWithBlank: '___',
        options: ['einkaufen', 'aufstehen', 'bezahlen', 'anrufen'],
        correctIndex: 2,
        explanationArabic: 'المقطع be- في bezahlen لا ينفصل أبداً.',
      },
    ],
  },

  {
    id: 'a1_27_reflexive_verben',
    order: 27,
    level: 'A1',
    category: 'verben',
    titleArabic: 'الأفعال الانعكاسية الأساسية',
    titleGerman: 'Reflexive Verben',
    summaryArabic: 'هي الأفعال التي يعود أثرها على الفاعل نفسه باستخدام الضمير الانعكاسي (sich)، مثل sich freuen (يفرح) و sich treffen (يلتقي).',
    keyFormula: 'ich → mich · du → dich · er/sie/es/sie/Sie → sich · wir → uns · ihr → euch',
    explanationPoints: [
      {
        heading: 'الضمائر الانعكاسية في A1 (حالة Akkusativ)',
        body: 'في مستوى A1 نركز على الضمائر الانعكاسية الشائعة: mich, dich, sich, uns, euch, sich. لاحظ أن mich و dich و uns و euch تتطابق مع ضمائر النصب، بينما sich ثابتة مع الغائب والاحترام.',
      },
      {
        heading: 'أشهر الأفعال الانعكاسية في الحياة اليومية',
        body: 'sich freuen (يفرح)، sich fühlen (يشعر)، sich beeilen (يسرع)، sich setzen (يجلس)، sich duschen (يستحم)، sich treffen (يلتقي)، sich vorstellen (يقدم نفسه).',
      },
    ],
    tables: [
      {
        titleArabic: 'تصريف فعل انعكاسي (sich freuen - يفرح)',
        headers: ['الضمير', 'الفعل + الضمير الانعكاسي', 'مثال'],
        rows: [
          [{ text: 'ich' }, { text: 'freue mich', highlight: true }, { text: 'Ich freue mich sehr!' }],
          [{ text: 'du' }, { text: 'freust dich', highlight: true }, { text: 'Wie fühlst du dich?' }],
          [{ text: 'er / sie / es' }, { text: 'freut sich', highlight: true }, { text: 'Er setzt sich auf den Stuhl.' }],
          [{ text: 'wir' }, { text: 'freuen uns', highlight: true }, { text: 'Wir treffen uns um 5 Uhr.' }],
          [{ text: 'ihr' }, { text: 'freut euch', highlight: true }, { text: 'Beeilt euch bitte!' }],
          [{ text: 'sie / Sie' }, { text: 'freuen sich', highlight: true }, { text: 'Darf ich mich vorstellen?' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Ich fühle mich heute sehr gut und freue mich auf das Wochenende.',
        arabic: 'أشعر اليوم بتحسن كبير وأتطلع بفرح إلى عطلة نهاية الأسبوع.',
        highlightToken: 'mich',
        grammarNote: 'الضمير الانعكاسي للفاعل ich هو mich.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich freue sich auf die Party.',
        correct: 'Ich freue mich auf die Party.',
        whyArabic: 'الضمير sich يُستخدم مع er/sie/es/sie/Sie فقط، أما مع ich فنستخدم mich.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['فعل'],
      helperLabelArabic: 'أفعال من قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أكمل بالضمير الانعكاسي الصحيح: Wir treffen ___ morgen im Café.',
        sentenceWithBlank: 'Wir treffen ___ morgen im Café.',
        options: ['sich', 'euch', 'uns', 'mich'],
        correctIndex: 2,
        explanationArabic: 'الضمير الانعكاسي للفاعل wir هو uns.',
      },
    ],
  },

  {
    id: 'a1_28_imperativ',
    order: 28,
    level: 'A1',
    category: 'verben',
    titleArabic: 'صيغة الأمر',
    titleGerman: 'Imperativ',
    summaryArabic: 'تُستخدم صيغة الأمر للطلب أو النصيحة أو التوجيه، ويأتي الفعل فيها في المركز الأول دائماً مع ثلاث صيغ: du (مفرد)، ihr (جمع)، و Sie (احترام).',
    keyFormula: 'du: جذر الفعل (بدون st وبدون du!)  |  ihr: الفعل + t (بدون ihr!)  |  Sie: الفعل-en + Sie',
    explanationPoints: [
      {
        heading: 'أمر المفرد (du)',
        body: 'نحذف الضمير du والنهاية -st من تصريف المضارع: du kommst → Komm! (تعال!)، du liest → Lies! (اقرأ!). ملحوظة: الأفعال التي يتغير فيها e→i/ie تحتفظ بالتغيير (Sprich!, Hilf!)، بينما تحذف a→ä النقطتين (Fahr!).',
      },
      {
        heading: 'أمر الجمع (ihr) وأمر الاحترام (Sie)',
        body: 'مع ihr نحذف الضمير فقط: ihr kommt → Kommt!. ومع Sie نُبقي الضمير بعد الفعل ونضيف bitte للتهذيب: Kommen Sie bitte rein!',
      },
      {
        heading: 'صيغة الأمر الشاذة لـ sein',
        body: 'Sei ruhig! (du) | Seid ruhig! (ihr) | Seien Sie ruhig! (Sie).',
      },
    ],
    tables: [
      {
        titleArabic: 'جدول صياغة الأمر في الحالات الثلاث',
        headers: ['الفعل', 'du (مفرد)', 'ihr (جمع)', 'Sie (رسمي)'],
        rows: [
          [{ text: 'machen' }, { text: 'Mach(e)!', highlight: true }, { text: 'Macht!' }, { text: 'Machen Sie bitte!' }],
          [{ text: 'sprechen (e→i)' }, { text: 'Sprich!', highlight: true }, { text: 'Sprecht!' }, { text: 'Sprechen Sie bitte!' }],
          [{ text: 'fahren (a→ä يُحذف)' }, { text: 'Fahr!', highlight: true }, { text: 'Fahrt!' }, { text: 'Fahren Sie bitte!' }],
          [{ text: 'aufstehen (منفصل)' }, { text: 'Steh auf!', highlight: true }, { text: 'Steht auf!' }, { text: 'Stehen Sie bitte auf!' }],
          [{ text: 'sein (شاذ)' }, { text: 'Sei!', highlight: true }, { text: 'Seid!' }, { text: 'Seien Sie bitte!' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Öffnen Sie bitte das Fenster und setzen Sie sich!',
        arabic: 'افتح النافذة من فضلك واجلس!',
        highlightToken: 'Öffnen Sie / setzen Sie',
        grammarNote: 'صيغة أمر مهذبة بالضمير Sie.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Sprech bitte langsamer!',
        correct: 'Sprich bitte langsamer! / Sprechen Sie bitte langsamer!',
        whyArabic: 'الأفعال التي يتغير فيها e إلى i مع du تحتفظ بـ i في أمر المفرد: Sprich!',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['فعل'],
      helperLabelArabic: 'أفعال من قاموسك — جرب تحويلها لصيغة الأمر',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'ما هي صيغة الأمر للمفرد (du) من الفعل (lesen - يقرأ)؟',
        sentenceWithBlank: '___ bitte den Text laut!',
        options: ['Les', 'Lies', 'Liest', 'Lesen'],
        correctIndex: 1,
        explanationArabic: 'تغير e→ie يبقى في صيغة الأمر للمفرد مع حذف -st ليصبح Lies.',
      },
    ],
  },

  {
    id: 'a1_29_verben_akkusativ',
    order: 29,
    level: 'A1',
    category: 'verben',
    titleArabic: 'الأفعال التي تأخذ أكوزاتيف',
    titleGerman: 'Verben mit Akkusativ',
    summaryArabic: 'معظم الأفعال المتعدية في الألمانية تحتاج إلى مفعول به مباشر في حالة النصب (Akkusativ)، مما يحوّل المذكر der → den و ein → einen.',
    keyFormula: 'أفعال الأكوزاتيف الشائعة: haben, brauchen, suchen, kaufen, essen, trinken, lesen, sehen, kennen, lieben, fragen, besuchen',
    explanationPoints: [
      {
        heading: 'السؤال الكاشف للأكوزاتيف: Wen? أو Was?',
        body: 'إذا سألت بـ «ماذا؟» (Was?) أو «مَن؟» (Wen?) فالإجابة تأتي في حالة Akkusativ: Was kaufst du? — Einen neuen Mantel.',
      },
    ],
    tables: [
      {
        titleArabic: 'أهم أفعال مستوى A1 التي تفرض حالة الأكوزاتيف',
        headers: ['الفعل', 'المعنى', 'مثال مع اسم مذكر (den / einen)'],
        rows: [
          [{ text: 'haben / brauchen' }, { text: 'يملك / يحتاج' }, { text: 'Ich brauche einen Stift.', articleHint: 'der' }],
          [{ text: 'kaufen / suchen' }, { text: 'يشتري / يبحث عن' }, { text: 'Er sucht den Schlüssel.', articleHint: 'der' }],
          [{ text: 'essen / trinken' }, { text: 'يأكل / يشرب' }, { text: 'Sie trinkt einen Tee.', articleHint: 'der' }],
          [{ text: 'kennen / besuchen' }, { text: 'يعرف / يزور' }, { text: 'Wir besuchen den Lehrer.', articleHint: 'der' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Ich trinke morgens einen Kaffee und lese die Zeitung.',
        arabic: 'أشرب في الصباح قهوة وأقرأ الجريدة.',
        highlightToken: 'einen Kaffee',
        grammarNote: 'Kaffee مذكر ومفعول لـ trinke ← einen.',
        articleHint: 'der',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich kenne der Mann.',
        correct: 'Ich kenne den Mann.',
        whyArabic: 'kennen يأخذ Akkusativ دائماً، فتتحول der إلى den.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['فعل'],
      helperLabelArabic: 'أفعال من قاموسك تأخذ مفعولاً به منصوباً',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أكمل: Ich möchte ___ Salat (der Salat) bestellen.',
        sentenceWithBlank: 'Ich möchte ___ Salat bestellen.',
        options: ['ein', 'einen', 'der', 'dem'],
        correctIndex: 1,
        explanationArabic: 'bestellen يأخذ Akkusativ، والمذكر ein يصبح einen.',
      },
    ],
  },

  {
    id: 'a1_30_verben_dativ',
    order: 30,
    level: 'A1',
    category: 'verben',
    titleArabic: 'الأفعال التي تأخذ داتيف',
    titleGerman: 'Verben mit Dativ',
    summaryArabic: 'مجموعة مهمة من الأفعال الألمانية تفرض حالة الداتيف (Dativ) مباشرة على الاسم أو الضمير، وأشهرها: helfen, danken, gefallen, gehören, schmecken, passen.',
    keyFormula: 'السؤال الكاشف: Wem? (لِمن؟)  ←  dem (der/das) · der (die) · den + -n (الجمع)  |  mir, dir, ihm, ihr, Ihnen',
    explanationPoints: [
      {
        heading: 'قائمة الحفظ الذهبية لأفعال الداتيف في A1',
        body: 'helfen (يساعد)، danken (يشكر)، gefallen (يُعجب)، gehören (يخص/ينتمي إلى)، schmecken (يطيب مذاقه)، passen (يناسب المقاس)، antworten (يجيب)، gratulieren (يهنئ).',
      },
    ],
    tables: [
      {
        titleArabic: 'أشهر أفعال الداتيف في A1 مع أمثلة',
        headers: ['الفعل', 'المعنى', 'مثال تطبيقي'],
        rows: [
          [{ text: 'helfen' }, { text: 'يساعد' }, { text: 'Ich helfe dem Freund. / Hilfst du mir?' }],
          [{ text: 'danken' }, { text: 'يشكر' }, { text: 'Ich danke Ihnen herzlich!' }],
          [{ text: 'gefallen' }, { text: 'يُعجب' }, { text: 'Die Stadt gefällt der Touristin.', articleHint: 'die' }],
          [{ text: 'gehören' }, { text: 'يخص / ملك لـ' }, { text: 'Das Buch gehört dem Kind.', articleHint: 'das' }],
          [{ text: 'schmecken' }, { text: 'يطيب مذاقه' }, { text: 'Das Essen schmeckt den Gästen.', articleHint: 'plural' }],
          [{ text: 'passen' }, { text: 'يناسب (مقاس/وقت)' }, { text: 'Die Schuhe passen mir gut.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Die Hose passt mir perfekt und gefällt meiner Mutter auch.',
        arabic: 'البنطال يناسبني تماماً ويعجب أمي أيضاً.',
        highlightToken: 'mir / meiner Mutter',
        grammarNote: 'كل من passen و gefallen يأخذان Dativ.',
        articleHint: 'die',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Kannst du mich helfen?',
        correct: 'Kannst du mir helfen?',
        whyArabic: 'الفعل helfen يأخذ دائماً Dativ (mir) وليس Akkusativ (mich).',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['فعل'],
      helperLabelArabic: 'أفعال من قاموسك — تذكر أيها يطلب Dativ',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أكمل: Das Geschenk gehört ___ (das Mädchen).',
        sentenceWithBlank: 'Das Geschenk gehört ___ .',
        options: ['das Mädchen', 'den Mädchen', 'dem Mädchen', 'der Mädchen'],
        correctIndex: 2,
        explanationArabic: 'gehören يأخذ Dativ، والمحايد das يصبح dem.',
      },
    ],
  },

  {
    id: 'a1_31_perfekt',
    order: 31,
    level: 'A1',
    category: 'verben',
    titleArabic: 'الماضي المركب (Perfekt)',
    titleGerman: 'Perfekt',
    summaryArabic: 'هو زمن الماضي الأساسي في المحادثة اليومية الألمانية، ويتكون من فعلين: المساعد (haben أو sein) في المركز 2 + التصريف الثالث (Partizip II) في نهاية الجملة.',
    keyFormula: '[الفاعل] + [haben أو sein مصرفاً (المركز 2)] + [باقي الجملة] + [Partizip II في النهاية]',
    explanationPoints: [
      {
        heading: 'تركيب الجملة في Perfekt',
        body: 'لا نغير معنى الفعل المساعد (haben/sein) هنا، بل يعمل فقط كمحرك زمني يقف في المركز الثاني، بينما يحمل Partizip II في آخر الجملة المعنى الأساسي للحدث.',
      },
    ],
    tables: [
      {
        titleArabic: 'مكونات جملة الماضي المركب (Perfekt)',
        headers: ['المركز 1', 'المركز 2 (المساعد)', 'الوسط', 'النهاية (Partizip II)'],
        rows: [
          [{ text: 'Ich' }, { text: 'habe', highlight: true }, { text: 'gestern eine Pizza' }, { text: 'gegessen.', highlight: true }],
          [{ text: 'Wir' }, { text: 'sind', highlight: true }, { text: 'am Sonntag nach Bonn' }, { text: 'gefahren.', highlight: true }],
        ],
      },
    ],
    examples: [
      {
        german: 'Am Wochenende haben wir viel gelacht und gut geschlafen.',
        arabic: 'في عطلة نهاية الأسبوع ضحكنا كثيراً ونمنا جيداً.',
        highlightToken: 'haben ... gelacht / geschlafen',
        grammarNote: 'المساعد haben في المركز الثاني والأفعال في التصريف الثالث في النهاية.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich habe gekauft gestern ein Buch.',
        correct: 'Ich habe gestern ein Buch gekauft.',
        whyArabic: 'التصريف الثالث gekauft يجب أن يقف في نهاية الجملة تماماً.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['فعل'],
      helperLabelArabic: 'أفعال من قاموسك لتدريبها في زمن Perfekt',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'reorder',
        promptArabic: 'رتّب جملة الماضي المركب:',
        arabicMeaning: 'أمس تعلمتُ مفردات كثيرة.',
        tokens: ['Gestern', 'habe', 'ich', 'viele Wörter', 'gelernt.'],
        correctSentence: 'Gestern habe ich viele Wörter gelernt.',
        explanationArabic: 'المساعد habe في المركز 2 بعد الظرف، والتصريف الثالث gelernt في آخر الجملة.',
      },
    ],
  },

  {
    id: 'a1_32_partizip_ii',
    order: 32,
    level: 'A1',
    category: 'verben',
    titleArabic: 'التصريف الثالث للفعل (Partizip II)',
    titleGerman: 'Partizip II',
    summaryArabic: 'هو الصيغة غير المصرفة التي تقع في نهاية جملة الماضي المركب (Perfekt)، وتتبع 4 قواعد واضحة حسب نوع الفعل.',
    keyFormula: 'منتظم: ge + جذر + t  |  منفصل: بادئة + ge + ...  |  غير منفصل أو -ieren: بدون ge-!  |  قوي: ge + جذر + en',
    explanationPoints: [
      {
        heading: 'الأفعال المنتظمة مقابل القوية',
        body: 'المنتظم ينتهي بـ -t (gemacht, gekauft, gespielt). القوي ينتهي بـ -en وغالباً يتغير حرف العلة (gesehen, getrunken, geschrieben, gesprochen).',
      },
      {
        heading: 'قاعدة البادئات و -ieren',
        body: '1) البادئة المنفصلة تسبق ge-: eingekauft, aufgestanden. 2) البادئة غير المنفصلة (be-, ver-, er-...) والأفعال المنتهية بـ -ieren (studieren, telefonieren) لا تأخذ ge- مطلقاً: bezahlt, verstanden, telefoniert.',
      },
    ],
    tables: [
      {
        titleArabic: 'دليل صياغة Partizip II',
        headers: ['النوع', 'المصدر', 'Partizip II', 'القاعدة'],
        rows: [
          [{ text: 'منتظم' }, { text: 'machen / arbeiten' }, { text: 'gemacht / gearbeitet', highlight: true }, { text: 'ge- + جذر + -(e)t' }],
          [{ text: 'قوي / غير منتظم' }, { text: 'trinken / gehen' }, { text: 'getrunken / gegangen', highlight: true }, { text: 'ge- + جذر متغير + -en' }],
          [{ text: 'منفصل' }, { text: 'einkaufen / anrufen' }, { text: 'eingekauft / angerufen', highlight: true }, { text: 'ge بين البادئة والفعل' }],
          [{ text: 'غير منفصل' }, { text: 'besuchen / verstehen' }, { text: 'besucht / verstanden', highlight: true }, { text: 'بدون ge-' }],
          [{ text: 'ينتهي بـ -ieren' }, { text: 'telefonieren / studieren' }, { text: 'telefoniert / studiert', highlight: true }, { text: 'بدون ge- وينتهي بـ -t' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Ich habe meinen Freund angerufen und wir haben lange telefoniert.',
        arabic: 'اتصلت بصديقي وتحدثنا هاتفياً طويلاً.',
        highlightToken: 'angerufen / telefoniert',
        grammarNote: 'anrufen منفصل (angerufen)، و telefonieren ينتهي بـ -ieren (telefoniert بدون ge-).',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich habe heute gestudiert.',
        correct: 'Ich habe heute studiert.',
        whyArabic: 'الأفعال المنتهية بـ -ieren لا تأخذ البادئة ge- أبداً.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['فعل'],
      helperLabelArabic: 'تحقق من صيغة Partizip II للأفعال في قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'ما هو Partizip II للفعل المنفصل (aufstehen)؟',
        sentenceWithBlank: 'Er ist um 7 Uhr ___.',
        options: ['geaufgestanden', 'aufgestanden', 'aufgesteht', 'gestandenauf'],
        correctIndex: 1,
        explanationArabic: 'توضع ge بين المقطع المنفصل auf والفعل القوي standen ← aufgestanden.',
      },
    ],
  },

  {
    id: 'a1_33_perfekt_haben',
    order: 33,
    level: 'A1',
    category: 'verben',
    titleArabic: 'الماضي باستخدام haben',
    titleGerman: 'Perfekt mit haben',
    summaryArabic: 'يُستخدم الفعل المساعد haben مع الأغلبية العظمى من الأفعال الألمانية، خاصة كل الأفعال التي تأخذ مفعولاً به (Akkusativ) والأفعال الانعكاسية وأفعال الراحة.',
    keyFormula: 'أفعال تأخذ مفعولاً (kaufen, essen, lesen...) + أفعال انعكاسية + أفعال سكون (schlafen, wohnen, arbeiten) → haben',
    explanationPoints: [
      {
        heading: 'كيف تعرف أن الفعل يأخذ haben؟',
        body: 'أي فعل لا يعبر عن انتقال من مكان إلى آخر ولا عن تغير حالة بيولوجية/طبيعية يأخذ haben. مثال: essen, trinken, kochen, lernen, kaufen, arbeiten, schlafen, wohnen.',
      },
    ],
    tables: [
      {
        titleArabic: 'أشهر أفعال Perfekt مع haben',
        headers: ['الفعل', 'Partizip II', 'جملة مثال'],
        rows: [
          [{ text: 'kaufen / lesen' }, { text: 'gekauft / gelesen' }, { text: 'Ich habe ein Buch gekauft und gelesen.' }],
          [{ text: 'essen / trinken' }, { text: 'gegessen / getrunken' }, { text: 'Was hast du zum Frühstück gegessen?' }],
          [{ text: 'schlafen / arbeiten' }, { text: 'geschlafen / gearbeitet' }, { text: 'Er hat acht Stunden geschlafen.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Wir haben gestern einen leckeren Kuchen gebacken und Kaffee getrunken.',
        arabic: 'خبزنا أمس كعكة لذيذة وشربنا قهوة.',
        highlightToken: 'haben ... gebacken / getrunken',
        grammarNote: 'كلا الفعلين يأخذان مفعولاً به ولذلك يستخدمان المساعد haben.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich bin gut geschlafen.',
        correct: 'Ich habe gut geschlafen.',
        whyArabic: 'النوم (schlafen) حالة سكون مستمرة وليس حركة أو انتقالاً، لذا يأخذ haben.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['فعل'],
      helperLabelArabic: 'أفعال في قاموسك تستخدم المساعد haben',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أكمل: ___ du schon Mittag gegessen?',
        sentenceWithBlank: '___ du schon Mittag gegessen?',
        options: ['Bist', 'Hast', 'Warst', 'Seid'],
        correctIndex: 1,
        explanationArabic: 'الفعل essen يأخذ مفعولاً به ولذلك مساعده هو haben (Hast).',
      },
    ],
  },

  {
    id: 'a1_34_perfekt_sein',
    order: 34,
    level: 'A1',
    category: 'verben',
    titleArabic: 'الماضي باستخدام sein',
    titleGerman: 'Perfekt mit sein',
    summaryArabic: 'يُستخدم الفعل المساعد sein مع أفعال الحركة والانتقال من نقطة A إلى B، ومع أفعال تغير الحالة، ومع الأفعال الثابتة: sein, bleiben, passieren.',
    keyFormula: 'حركة (gehen, fahren, fliegen, kommen, laufen) + تغير حالة (aufstehen, einschlafen) + sein/bleiben/passieren → sein',
    explanationPoints: [
      {
        heading: 'قائمة أفعال sein الأهم في A1',
        body: '1) الانتقال: gehen (ist gegangen)، fahren (ist gefahren)، fliegen (ist geflogen)، kommen (ist gekommen)، reisen (ist gereist)، laufen (ist gelaufen). 2) تغير الحالة: aufstehen (ist aufgestanden)، einschlafen (ist eingeschlafen)، aufwachen (ist aufgewacht). 3) استثناءات تحفظ كما هي: sein (ist gewesen)، bleiben (ist geblieben)، passieren (ist passiert).',
      },
    ],
    tables: [
      {
        titleArabic: 'أشهر أفعال Perfekt مع sein',
        headers: ['الفئة', 'الفعل', 'Partizip II', 'مثال'],
        rows: [
          [{ text: 'حركة/انتقال' }, { text: 'gehen / kommen' }, { text: 'gegangen / gekommen', highlight: true }, { text: 'Er ist nach Hause gegangen.' }],
          [{ text: 'حركة/سفر' }, { text: 'fahren / fliegen' }, { text: 'gefahren / geflogen', highlight: true }, { text: 'Wir sind nach Rom geflogen.' }],
          [{ text: 'تغير حالة' }, { text: 'aufstehen / einschlafen' }, { text: 'aufgestanden / eingeschlafen', highlight: true }, { text: 'Sie ist früh aufgestanden.' }],
          [{ text: 'بقاء / كينونة' }, { text: 'bleiben / sein' }, { text: 'geblieben / gewesen', highlight: true }, { text: 'Ich bin zu Hause geblieben.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Letztes Jahr sind wir nach Österreich gefahren und drei Tage geblieben.',
        arabic: 'في العام الماضي سافرنا إلى النمسا وبقينا ثلاثة أيام.',
        highlightToken: 'sind ... gefahren / geblieben',
        grammarNote: 'fahren فعل حركة و bleiben من أفعال sein الدائمة.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich habe drei Tage in Berlin geblieben.',
        correct: 'Ich bin drei Tage in Berlin geblieben.',
        whyArabic: 'الفعل bleiben (يبقى) يأخذ المساعد sein رغم أنه يدل على البقاء!',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['فعل'],
      helperLabelArabic: 'أفعال في قاموسك — حدد أفعال الحركة التي تأخذ sein',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر المساعد الصحيح: Wann ___ der Zug angekommen?',
        sentenceWithBlank: 'Wann ___ der Zug angekommen?',
        options: ['hat', 'ist', 'war', 'haben'],
        correctIndex: 1,
        explanationArabic: 'ankommen (يصل) فعل حركة وانتقال فيأخذ ist.',
      },
    ],
  },

  {
    id: 'a1_35_praeteritum_sein',
    order: 35,
    level: 'A1',
    category: 'verben',
    titleArabic: 'الماضي البسيط لفعل sein',
    titleGerman: 'Präteritum von sein',
    summaryArabic: 'للتحدث عن الماضي بفعل الكينونة sein، يفضل الألمان دائماً استخدام الماضي البسيط (war) بدلاً من Perfekt (ist gewesen) لخفته وسهولته!',
    keyFormula: 'ich war · du warst · er/sie/es war · wir waren · ihr wart · sie/Sie waren',
    explanationPoints: [
      {
        heading: 'war أكثر شيوعاً بكثير من bin gewesen',
        body: 'في الحياة اليومية نقول: Gestern war ich krank (أمس كنت مريضاً)، أو Der Film war toll (كان الفيلم رائعاً). لاحظ أن صيغة ich و er/sie/es متطابقتان (war).',
      },
    ],
    tables: [
      {
        titleArabic: 'تصريف فعل sein في الماضي البسيط (Präteritum)',
        headers: ['الضمير', 'التصريف', 'مثال'],
        rows: [
          [{ text: 'ich / er / sie / es' }, { text: 'war', highlight: true }, { text: 'Ich war gestern im Kino.' }],
          [{ text: 'du' }, { text: 'warst', highlight: true }, { text: 'Wo warst du gestern?' }],
          [{ text: 'wir / sie / Sie' }, { text: 'waren', highlight: true }, { text: 'Wir waren im Urlaub.' }],
          [{ text: 'ihr' }, { text: 'wart', highlight: true }, { text: 'Wart ihr schon dort?' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Am Samstag waren wir am Meer. Das Wetter war wunderbar!',
        arabic: 'يوم السبت كنا على البحر. كان الطقس رائعاً!',
        highlightToken: 'waren / war',
        grammarNote: 'wir تأخذ waren، و das Wetter (مفرد محايد) يأخذ war.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Gestern ich bin in Hamburg.',
        correct: 'Gestern war ich in Hamburg.',
        whyArabic: 'للزمن الماضي نستخدم war (في المركز 2) وليس bin.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['صفة', 'ظرف'],
      helperLabelArabic: 'صفات وظروف زمنية ماضية لاستخدامها مع war',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أكمل: Wo ___ du am Wochenende?',
        sentenceWithBlank: 'Wo ___ du am Wochenende?',
        options: ['war', 'waren', 'warst', 'wart'],
        correctIndex: 2,
        explanationArabic: 'مع الضمير du يصبح الماضي البسيط من sein هو warst.',
      },
    ],
  },

  {
    id: 'a1_36_praeteritum_haben',
    order: 36,
    level: 'A1',
    category: 'verben',
    titleArabic: 'الماضي البسيط لفعل haben',
    titleGerman: 'Präteritum von haben',
    summaryArabic: 'مثل war، يُفضّل الألمان استخدام الماضي البسيط (hatte) لفعل haben عند الحديث عن المواعيد أو المشاعر أو الملكية في الماضي.',
    keyFormula: 'ich hatte · du hattest · er/sie/es hatte · wir hatten · ihr hattet · sie/Sie hatten',
    explanationPoints: [
      {
        heading: 'متى نستخدم hatte؟',
        body: 'عند قول: كان لدي وقت (Ich hatte Zeit)، لم يكن عندي مال (Ich hatte kein Geld)، كان لدينا اختبار (Wir hatten eine Prüfung).',
      },
    ],
    tables: [
      {
        titleArabic: 'تصريف فعل haben في الماضي البسيط (Präteritum)',
        headers: ['الضمير', 'التصريف', 'مثال'],
        rows: [
          [{ text: 'ich / er / sie / es' }, { text: 'hatte', highlight: true }, { text: 'Ich hatte keine Zeit.' }],
          [{ text: 'du' }, { text: 'hattest', highlight: true }, { text: 'Hattest du viel Arbeit?' }],
          [{ text: 'wir / sie / Sie' }, { text: 'hatten', highlight: true }, { text: 'Wir hatten viel Spaß!' }],
          [{ text: 'ihr' }, { text: 'hattet', highlight: true }, { text: 'Hattet ihr Hunger?' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Entschuldigung, ich hatte gestern leider kein Internet.',
        arabic: 'عذراً، لم يكن لدي إنترنت أمس للأسف.',
        highlightToken: 'hatte',
        grammarNote: 'hatte يعبر عن الماضي لفعل الملكية مع صيغة النفي kein.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Wir hatte einen guten Lehrer.',
        correct: 'Wir hatten einen guten Lehrer.',
        whyArabic: 'الضمير wir يأخذ النهاية -n ← hatten.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['اسم'],
      helperLabelArabic: 'أسماء من قاموسك لتكوين جمل بـ Ich hatte...',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أكمل: Gestern ___ meine Schwester Geburtstag.',
        sentenceWithBlank: 'Gestern ___ meine Schwester Geburtstag.',
        options: ['hatten', 'hattest', 'hatte', 'haben'],
        correctIndex: 2,
        explanationArabic: 'meine Schwester (= sie مفرد) تأخذ hatte.',
      },
    ],
  },
];
