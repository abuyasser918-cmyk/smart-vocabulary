import type { GrammarLesson } from '../../types/grammar';

export const A2_PART1_LESSONS: GrammarLesson[] = [
  // ==================== SECTION 1: NOMEN UND ARTIKEL (5) ====================
  {
    id: 'a2_01_n_deklination',
    order: 1,
    level: 'A2',
    category: 'nomen_artikel',
    titleArabic: 'تصريف الأسماء المذكرة الضعيفة',
    titleGerman: 'N-Deklination',
    summaryArabic: 'مجموعة محددة من الأسماء المذكرة (der) تضيف النهاية -n أو -en إلى الاسم نفسه في جميع الحالات ما عدا الرفع المفرد (Nominativ Singular).',
    keyFormula: 'Nominativ: der Student  |  Akkusativ / Dativ / Genitiv: den / dem / des Student-en',
    explanationPoints: [
      {
        heading: 'تنطبق فقط على أسماء مذكرة (Maskulin)',
        body: 'لا تدخل الأسماء المؤنثة أو المحايدة في N-Deklination (باستثناء الشاذ الوحيد das Herz → des Herzens). تظل الأداة تتغير حسب الحالة، بينما يأخذ الاسم نفسه -n أو -en في Akkusativ و Dativ و Genitiv وفي الجمع.',
      },
      {
        heading: 'أشهر المجموعات التي تتبع N-Deklination',
        body: '1) أسماء مذكرة تنتهي بـ -e وتشير غالباً لأشخاص أو حيوانات أو جنسيات: der Junge, der Kollege, der Kunde, der Türke, der Löwe. 2) نهايات دولية للمهن والصفات: -ent (der Student), -ant (der Praktikant), -ist (der Tourist), -at (der Automat / Soldat), -oge (der Biologe).',
      },
      {
        heading: 'حالات شاذة مهم حفظها في A2',
        body: 'أسماء مثل der Herr تأخذ -n في المفرد (den Herrn) و -en في الجمع (die Herren). وأسماء مثل der Name و der Gedanke و der Buchstabe تأخذ -n في النصب والداتيف، و -ns في المضاف إليه (des Namens).',
      },
    ],
    tables: [
      {
        titleArabic: 'نموذج تصريف N-Deklination في المفرد والجمع',
        headers: ['الحالة الإعرابية', 'نهاية -e (der Kollege)', 'نهاية -ent (der Student)', 'حالة خاصة (der Herr)'],
        rows: [
          [
            { text: 'Nominativ (الرفع)', highlight: true },
            { text: 'der Kollege', articleHint: 'der' },
            { text: 'der Student', articleHint: 'der' },
            { text: 'der Herr', articleHint: 'der' },
          ],
          [
            { text: 'Akkusativ (النصب)', highlight: true },
            { text: 'den Kollegen', articleHint: 'der' },
            { text: 'den Studenten', articleHint: 'der' },
            { text: 'den Herrn', articleHint: 'der' },
          ],
          [
            { text: 'Dativ (الداتيف)', highlight: true },
            { text: 'dem Kollegen', articleHint: 'der' },
            { text: 'dem Studenten', articleHint: 'der' },
            { text: 'dem Herrn', articleHint: 'der' },
          ],
          [
            { text: 'Genitiv (المضاف إليه)', highlight: true },
            { text: 'des Kollegen', articleHint: 'der' },
            { text: 'des Studenten', articleHint: 'der' },
            { text: 'des Herrn', articleHint: 'der' },
          ],
          [
            { text: 'Plural (الجمع لكل الحالات)', highlight: true },
            { text: 'die Kollegen', articleHint: 'plural' },
            { text: 'die Studenten', articleHint: 'plural' },
            { text: 'die Herren', articleHint: 'plural' },
          ],
        ],
      },
    ],
    examples: [
      {
        german: 'Ich frage den Kollegen nach der Adresse des Kunden.',
        arabic: 'أسأل الزميل عن عنوان العميل.',
        highlightToken: 'den Kollegen / des Kunden',
        grammarNote: 'fragen يأخذ Akkusativ (den Kollegen) و Kunden في Genitiv يأخذ -n.',
        articleHint: 'der',
      },
      {
        german: 'Die Ärztin hilft dem kranken Jungen und spricht mit dem Patienten.',
        arabic: 'تساعد الطبيبة الولد المريض وتتحدث مع المريض.',
        highlightToken: 'dem Jungen / dem Patienten',
        grammarNote: 'helfen و mit يتطلبان Dativ، وكلا الاسمين يتبع N-Deklination.',
        articleHint: 'der',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich sehe einen Polizist auf der Straße.',
        correct: 'Ich sehe einen Polizisten auf der Straße.',
        whyArabic: 'كلمة der Polizist (-ist) تتبع N-Deklination؛ لذلك يجب إضافة -en في Akkusativ.',
      },
      {
        wrong: 'Der Studenten lernt Deutsch.',
        correct: 'Der Student lernt Deutsch.',
        whyArabic: 'في حالة الرفع المفرد (Nominativ Singular) لا يُضاف -en إلى الاسم.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['اسم'],
      articles: ['der'],
      helperLabelArabic: 'أسماء مذكرة من قاموسك — راقب المنتهية بـ -e أو -ent / -ist / -ant',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر الصيغة الصحيحة بعد حرف الجر mit (يأخذ Dativ):',
        sentenceWithBlank: 'Ich spreche heute mit ___ .',
        options: ['dem Nachbar', 'dem Nachbarn', 'den Nachbar', 'der Nachbarn'],
        correctIndex: 1,
        explanationArabic: 'الاسم der Nachbar يتبع N-Deklination فيأخذ -n في Dativ: mit dem Nachbarn.',
      },
      {
        id: 'ex2',
        type: 'reorder',
        promptArabic: 'رتّب الجملة التالية مراعياً تصريف الاسم الضعيف:',
        arabicMeaning: 'أعرف اسم الزميل.',
        tokens: ['Ich', 'kenne', 'den', 'Namen', 'des', 'Kollegen.'],
        correctSentence: 'Ich kenne den Namen des Kollegen.',
        explanationArabic: 'الفعل kennen يأخذ Akkusativ (den Namen) والمضاف إليه يأخذ des Kollegen.',
      },
    ],
  },

  {
    id: 'a2_02_genitiv_eigennamen',
    order: 2,
    level: 'A2',
    category: 'nomen_artikel',
    titleArabic: 'الملكية مع أسماء الأشخاص',
    titleGerman: 'Genitiv bei Eigennamen',
    summaryArabic: 'للتعبير عن ملكية اسم علم (شخص أو مدينة أو دولة) في الألمانية، نضيف الحرف -s مباشرة إلى آخر الاسم قبل الاسم المملوك بدون أداة تعريف.',
    keyFormula: 'اسم الشخص + -s + الاسم المملوك (بدون أداة)  ←  Annas Buch (= das Buch von Anna)',
    explanationPoints: [
      {
        heading: 'القاعدة الأساسية: إضافة -s بدون فاصلة عليا',
        body: 'على عكس الإنجليزية، لا نستخدم في الألمانية الفاصلة العليا (Apostroph) قبل حرف s الملكية! نكتب: Marias Auto، Tims Fahrrad، Berlins Straßen، وليس Maria’s Auto.',
      },
      {
        heading: 'متى نستخدم الفاصلة العليا أو von؟',
        body: 'إذا انتهى الاسم الشخصي بالأصوات -s أو -ß أو -x أو -z مثل Max أو Lukas أو Felix، لا نضيف -s ثانيةً، بل نضع فاصلة عليا بعد الاسم في الكتابة: Max’ Handy أو Lukas’ Tasche، أو نستخدم الصيغة الأكثر شيوعاً في الكلام: das Handy von Max.',
      },
      {
        heading: 'الاسم المملوك يأتي بدون أداة تعريف',
        body: 'بمجرد تقدم اسم المالك مع -s، يحل محل أداة التعريف؛ فلا نقول Annas das Buch، بل Annas Buch مباشرة، وتُصرَّف الصفة بعده كما لو كانت بعد أداة معرفة أو بدون أداة حسب القاعدة.',
      },
    ],
    tables: [
      {
        titleArabic: 'طرق التعبير عن الملكية مع أسماء الأشخاص والمدن',
        headers: ['نهاية الاسم', 'صيغة Genitiv الصحيحة', 'البديل باستخدام von + Dativ', 'المعنى'],
        rows: [
          [
            { text: 'اسم عادي (Anna, Peter)' },
            { text: 'Annas Tasche / Peters Auto', highlight: true },
            { text: 'die Tasche von Anna' },
            { text: 'حقيبة آنا / سيارة بيتر' },
          ],
          [
            { text: 'ينتهي بـ -s, -x, -z, -ß (Max, Hans)' },
            { text: "Max' Laptop / Hans' Brille", highlight: true },
            { text: 'der Laptop von Max' },
            { text: 'حاسوب ماكس / نظارة هانس' },
          ],
          [
            { text: 'اسم مدينة أو دولة بدون أداة' },
            { text: 'Berlins Museen / Deutschlands Städte', highlight: true },
            { text: 'die Museen von Berlin' },
            { text: 'متاحف برلين / مدن ألمانيا' },
          ],
        ],
      },
    ],
    examples: [
      {
        german: 'Lenas Wohnung liegt direkt neben dem Bahnhof.',
        arabic: 'شقة لينا تقع مباشرةً بجانب المحطة.',
        highlightToken: 'Lenas Wohnung',
        grammarNote: 'أضيف -s مباشرة إلى Lena وحُذفت أداة التعريف die من die Wohnung.',
        articleHint: 'die',
      },
      {
        german: 'Hast du Felix’ neuen Rucksack schon gesehen?',
        arabic: 'هل رأيت حقيبة ظهر فيليكس الجديدة بالفعل؟',
        highlightToken: "Felix'",
        grammarNote: 'لأن الاسم ينتهي بـ x، نضع فاصلة عليا فقط دون إضافة s أخرى.',
        articleHint: 'der',
      },
    ],
    commonMistakes: [
      {
        wrong: "Das ist Sara's neues Fahrrad.",
        correct: 'Das ist Saras neues Fahrrad.',
        whyArabic: 'في اللغة الألمانية لا نضع فاصلة عليا قبل -s الملكية إلا إذا انتهى الاسم بـ s/ß/x/z.',
      },
      {
        wrong: 'Toms das Zimmer ist sehr hell.',
        correct: 'Toms Zimmer ist sehr hell.',
        whyArabic: 'اسم المالك المضاف (Toms) يغني عن أداة التعريف ولا يجتمعان معاً.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['اسم'],
      helperLabelArabic: 'أسماء مملوكة من قاموسك يمكنك ربطها بأسماء الأشخاص',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أي صيغة صحيحة للتعبير عن «كتاب ليون» بالإملاء الألماني الصحيح؟',
        sentenceWithBlank: 'Auf dem Tisch liegt ___ .',
        options: ["Leon's Buch", 'Leons Buch', 'Leons das Buch', 'Leon Buch'],
        correctIndex: 1,
        explanationArabic: 'نضيف -s مباشرة إلى Leon بدون فاصلة عليا وبدون أداة تعريف.',
      },
      {
        id: 'ex2',
        type: 'reorder',
        promptArabic: 'رتّب الكلمات لتكوين جملة ملكية صحيحة:',
        arabicMeaning: 'دراجة ماركوس تقف أمام البيت.',
        tokens: ['Markus’', 'Fahrrad', 'steht', 'vor', 'dem', 'Haus.'],
        correctSentence: 'Markus’ Fahrrad steht vor dem Haus.',
        explanationArabic: 'ينتهي الاسم Markus بحرف s، لذلك نكتفي بالفاصلة العليا بعده مباشرة.',
      },
    ],
  },

  {
    id: 'a2_03_zusammengesetzte_nomen',
    order: 3,
    level: 'A2',
    category: 'nomen_artikel',
    titleArabic: 'الأسماء المركبة',
    titleGerman: 'Zusammengesetzte Nomen',
    summaryArabic: 'تشتهر الألمانية بدمج كلمتين أو أكثر لتكوين اسم جديد دقيق المعنى، ودائماً ما تحدد الكلمة الأخيرة جنس الاسم المركب وأداته وطريقة جمعه.',
    keyFormula: 'Bestimmungswort (المحدِّد) + [حرف ربط إن وجد] + Grundwort (الأساس ← يحدد الأداة والجمع)',
    explanationPoints: [
      {
        heading: 'الكلمة الأخيرة هي القائد النحوي (Grundwort)',
        body: 'في كلمة der Haustürschlüssel، نجد das Haus + die Tür + der Schlüssel. لأن الكلمة الأخيرة هي der Schlüssel، تأخذ الكلمة المركبة كلها الأداة der وتُجمع مثل Schlüssel.',
      },
      {
        heading: 'حروف الربط (Fugenelemente)',
        body: 'أحياناً نصل بين الجزأين بحرف ربط لتسهيل النطق، أشهرها: -s- (بعد النهايات -ung, -heit, -keit, -ion, -tät مثل die Prüfungsangst)، أو -n-/-en- (مثل die Blumenwiese)، أو -e- (مثل das Hundebett)، أو -er- (مثل der Kindergarten).',
      },
      {
        heading: 'أنواع التركيب: اسم + اسم، فعل + اسم، صفة + اسم',
        body: 'يمكن أن يكون الجزء الأول اسماً (die Bushaltestelle)، أو جذر فعل بدون -en (das Schlafzimmer من schlafen، die Waschmaschine من waschen)، أو صفة (der Großvater، das Rotlicht).',
      },
    ],
    tables: [
      {
        titleArabic: 'أمثلة تكوين الأسماء المركبة وأداتها',
        headers: ['الجزء الأول', 'حرف الربط', 'الكلمة الأساسية (تحدد الأداة)', 'الاسم المركب الناتج'],
        rows: [
          [
            { text: 'der Kaffee' },
            { text: '—' },
            { text: 'die Pause', articleHint: 'die' },
            { text: 'die Kaffeepause (استراحة القهوة)', articleHint: 'die', highlight: true },
          ],
          [
            { text: 'die Arbeit' },
            { text: '-s-' },
            { text: 'der Platz', articleHint: 'der' },
            { text: 'der Arbeitsplatz (مكان العمل)', articleHint: 'der', highlight: true },
          ],
          [
            { text: 'das Kind' },
            { text: '-er-' },
            { text: 'der Garten', articleHint: 'der' },
            { text: 'der Kindergarten (روضة الأطفال)', articleHint: 'der', highlight: true },
          ],
          [
            { text: 'schlafen (ينام)' },
            { text: 'جذر الفعل' },
            { text: 'das Zimmer', articleHint: 'das' },
            { text: 'das Schlafzimmer (غرفة النوم)', articleHint: 'das', highlight: true },
          ],
        ],
      },
    ],
    examples: [
      {
        german: 'Die Abfahrtszeit des Zuges steht auf dem Fahrplan.',
        arabic: 'موعد انطلاق القطار مكتوب على جدول المواعيد.',
        highlightToken: 'Die Abfahrtszeit / dem Fahrplan',
        grammarNote: 'die Zeit المؤنثة جعلت Abfahrtszeit تأخذ die (مع حرف الربط s)، و der Plan جعلت Fahrplan تأخذ der/dem.',
        articleHint: 'die',
      },
      {
        german: 'Ich suche eine gute Sprachschule im Stadtzentrum.',
        arabic: 'أبحث عن مدرسة لغات جيدة في وسط المدينة.',
        highlightToken: 'eine Sprachschule / im Stadtzentrum',
        grammarNote: 'die Schule مؤنثة (eine Sprachschule) و das Zentrum محايد (im Stadtzentrum).',
        articleHint: 'die',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Der Wohnungstür ist geschlossen.',
        correct: 'Die Wohnungstür ist geschlossen.',
        whyArabic: 'على الرغم من وجود حرف s في الوسط، الكلمة الأخيرة هي die Tür (مؤنث) وليس der، فتكون الأداة die.',
      },
      {
        wrong: 'Das Schlaftzimmer ist groß.',
        correct: 'Das Schlafzimmer ist groß.',
        whyArabic: 'عند دمج الفعل مع الاسم نأخذ جذر الفعل فقط (schlaf-) بدون تصريف -t.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['اسم'],
      helperLabelArabic: 'أسماء من قاموسك يمكنك دمجها لتكوين أسماء مركبة',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'ما أداة الاسم المركب المكوّن من (die Wohnung + der Schlüssel)؟',
        sentenceWithBlank: 'Ich habe ___ Wohnungsschlüssel verloren.',
        options: ['die', 'das', 'den', 'der'],
        correctIndex: 2,
        explanationArabic: 'الكلمة الأخيرة هي der Schlüssel (مذكر)، وبعد الفعل verlieren (يأخذ Akkusativ) تصبح den Wohnungsschlüssel.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'أي تركيب صحيح لمعنى «حجرة الطعام» من (essen + das Zimmer)؟',
        sentenceWithBlank: 'Wir essen immer im ___ .',
        options: ['Essen-Zimmer', 'Esszimmer', 'Esstzimmer', 'Zimmeressen'],
        correctIndex: 1,
        explanationArabic: 'نأخذ جذر الفعل ess- ونضعه قبل das Zimmer فتنتج الكلمة الواحدة das Esszimmer.',
      },
    ],
  },

  {
    id: 'a2_04_wortbildung_nomen',
    order: 4,
    level: 'A2',
    category: 'nomen_artikel',
    titleArabic: 'اشتقاق الأسماء',
    titleGerman: 'Wortbildung bei Nomen',
    summaryArabic: 'يمكن اشتقاق أسماء جديدة من الأفعال أو الصفات باستخدام لواحق محددة (Suffixe) أو تحويل الصيغ، ولكل لاحقة جنس نحوي ثابت يساعدك على حفظ الأداة فوراً.',
    keyFormula: 'فعل/صفة + لاحقة (-ung, -heit, -keit, -er, -in) ← اسم جديد بجنس ثابت',
    explanationPoints: [
      {
        heading: 'أسماء الفاعل والمهن (-er للمذكر / -in للمؤنث)',
        body: 'نشتق اسم الشخص من الفعل غالباً بإضافة -er للمذكر (fahren → der Fahrer، arbeiten → der Arbeiter) ثم نضيف -in للمؤنث (die Fahrerin) مع وضع Umlaut أحياناً مثل der Arzt → die Ärztin.',
      },
      {
        heading: 'الأسماء المجردة من الأفعال (-ung) وهي دائماً مؤنثة (die)',
        body: 'بإضافة -ung إلى جذر الفعل نحصل على اسم العملية أو النتيجة: erklären → die Erklärung (الشرح)، buchen → die Buchung (الحجز)، anmelden → die Anmeldung (التسجيل).',
      },
      {
        heading: 'الأسماء المجردة من الصفات (-heit / -keit) وهي دائماً مؤنثة (die)',
        body: 'تُضاف -heit للصفات القصيرة أو المنتهية بـ -en/-er (frei → die Freiheit، gesund → die Gesundheit، dunkel → die Dunkelheit)، وتُضاف -keit للصفات المنتهية بـ -ig, -lich, -bar, -sam (höflich → die Höflichkeit، möglich → die Möglichkeit).',
      },
    ],
    tables: [
      {
        titleArabic: 'أهم قواعد اشتقاق الأسماء وجنسها الثابت',
        headers: ['المصدر / الأصل', 'اللاحقة', 'الاسم المشتق', 'الأداة الدائمة'],
        rows: [
          [
            { text: 'wohnen (يسكن)' },
            { text: '-ung' },
            { text: 'die Wohnung (الشقة)', articleHint: 'die', highlight: true },
            { text: 'die (مؤنث دائماً)', articleHint: 'die' },
          ],
          [
            { text: 'krank (مريض)' },
            { text: '-heit' },
            { text: 'die Krankheit (المرض)', articleHint: 'die', highlight: true },
            { text: 'die (مؤنث دائماً)', articleHint: 'die' },
          ],
          [
            { text: 'freundlich (ودود)' },
            { text: '-keit' },
            { text: 'die Freundlichkeit (الود)', articleHint: 'die', highlight: true },
            { text: 'die (مؤنث دائماً)', articleHint: 'die' },
          ],
          [
            { text: 'lehren (يدرّس)' },
            { text: '-er / -in' },
            { text: 'der Lehrer / die Lehrerin', articleHint: 'der', highlight: true },
            { text: 'der / die', articleHint: 'der' },
          ],
        ],
      },
    ],
    examples: [
      {
        german: 'Vielen Dank für die schnelle Einladung und Ihre Freundlichkeit.',
        arabic: 'شكراً جزيلاً على الدعوة السريعة ولطفكم.',
        highlightToken: 'die Einladung / Freundlichkeit',
        grammarNote: 'einladen → die Einladung، و freundlich → die Freundlichkeit؛ كلاهما مؤنث.',
        articleHint: 'die',
      },
      {
        german: 'Die Gesundheit ist wichtiger als das Geld.',
        arabic: 'الصحة أهم من المال.',
        highlightToken: 'Die Gesundheit',
        grammarNote: 'مشتق من الصفة gesund + اللاحقة -heit التي تأخذ die دائماً.',
        articleHint: 'die',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich brauche eine neu Information und der Anmeldung.',
        correct: 'Ich brauche eine neue Information und die Anmeldung.',
        whyArabic: 'جميع الأسماء المنتهية بـ -ung و -tion مؤنثة وتأخذ die / eine دائماً.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['فعل', 'صفة', 'اسم'],
      helperLabelArabic: 'كلمات من قاموسك يمكنك ملاحظة اشتقاقاتها باللواحق',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أي اسم مشتق صحيح من الفعل (bezahlen - يدفع) بمعنى «الدفع»؟',
        sentenceWithBlank: 'Die ___ erfolgt per Karte.',
        options: ['Bezahlheit', 'Bezahlung', 'Bezahlkeit', 'Bezahler'],
        correctIndex: 1,
        explanationArabic: 'تُشتق أسماء العمليات من الأفعال باللاحقة -ung وتأخذ الأداة die: die Bezahlung.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'ما الاسم المشتق الصحيح من الصفة (sauber - نظيف)؟',
        sentenceWithBlank: 'Die ___ im Hotel ist sehr gut.',
        options: ['Sauberung', 'Sauberkeit', 'Sauberheit', 'Sauberer'],
        correctIndex: 1,
        explanationArabic: 'الصفات المنتهية بـ -er (مثل sauber, bitter, heiter) تأخذ غالباً اللاحقة -keit: die Sauberkeit.',
      },
    ],
  },

  {
    id: 'a2_05_nominalisierung',
    order: 5,
    level: 'A2',
    category: 'nomen_artikel',
    titleArabic: 'تحويل الأفعال والصفات إلى أسماء',
    titleGerman: 'Nominalisierung',
    summaryArabic: 'يمكن تحويل أي فعل في المصدر أو أي صفة إلى اسم في الألمانية، وتُكتب هذه الأسماء دائماً بحرف كبير وتكون محايدة (das) عند التعبير عن الفعل أو المفهوم العام.',
    keyFormula: 'das + مصدر الفعل (بحرف كبير)  ←  essen → das Essen  |  etwas/nichts + صفة بحرف كبير  ←  etwas Neues',
    explanationPoints: [
      {
        heading: 'تحويل مصدر الفعل إلى اسم (Substantivierte Verben)',
        body: 'نأخذ أي مصدر فعل (Infinitiv) ونكتب حرفه الأول كبيراً (Großschreibung) ونعطيه الأداة المحايدة das دائماً: lesen → das Lesen (القراءة)، schwimmen → das Schwimmen (السباحة)، rauchen → das Rauchen (التدخين). لاحظ أن في حالة الجر مع beim (= bei dem) و zum (= zu dem) تظهر أداة das مصرفة إلى dem: beim Kochen (أثناء الطبخ).',
      },
      {
        heading: 'تحويل الصفة إلى اسم محايد بعد الكلمات الدالة على العموم',
        body: 'بعد كلمات مثل etwas (شيء ما)، nichts (لا شيء)، viel (كثير)، wenig (قليل)، alles (كل شيء) نكتب الصفة بحرف كبير ونضيف لها نهاية الإعراب (غالباً -es في الرفع والنصب و -em في الداتيف): etwas Gutes (شيء جيد)، nichts Neues (لا جديد).',
      },
      {
        heading: 'تحويل الصفة إلى اسم يدل على شخص',
        body: 'عند الإشارة إلى أشخاص باستخدام الصفة مثل deutsch → der/ein Deutscher (شخص ألماني)، krank → der/ein Kranke (مريض)، تُكتب الصفة بحرف كبير وتُصرَّف تماماً مثل تصريف الصفات في الجملة!',
      },
    ],
    tables: [
      {
        titleArabic: 'أنماط التحويل إلى أسماء (Nominalisierung)',
        headers: ['النوع', 'الأصل', 'الصيغة الاسمية', 'مثال في جملة'],
        rows: [
          [
            { text: 'فعل في المصدر' },
            { text: 'lernen (يتعلم)' },
            { text: 'das Lernen', articleHint: 'das', highlight: true },
            { text: 'Das Lernen macht Spaß.', articleHint: 'das' },
          ],
          [
            { text: 'فعل مع حرف جر مدمج' },
            { text: 'kochen (يطبخ)' },
            { text: 'beim Kochen', articleHint: 'das', highlight: true },
            { text: 'Beim Kochen höre ich Musik.' },
          ],
          [
            { text: 'صفة بعد etwas / nichts' },
            { text: 'neu / gut' },
            { text: 'etwas Neues / nichts Gutes', articleHint: 'das', highlight: true },
            { text: 'Gibt es etwas Neues?' },
          ],
          [
            { text: 'صفة تدل على شخص' },
            { text: 'alt / bekannt' },
            { text: 'ein Bekannter / eine Bekannte', highlight: true },
            { text: 'Ich treffe einen Bekannten.' },
          ],
        ],
      },
    ],
    examples: [
      {
        german: 'Das Rauchen ist hier verboten, aber das Fotografieren ist erlaubt.',
        arabic: 'التدخين ممنوع هنا، لكن التصوير مسموح.',
        highlightToken: 'Das Rauchen / das Fotografieren',
        grammarNote: 'مصدران تحولا إلى اسمين محايدين بحرف كبير وأداة das.',
        articleHint: 'das',
      },
      {
        german: 'Zum Frühstück wünsche ich mir etwas Süßes.',
        arabic: 'على الإفطار أتمنى شيئاً حلواً.',
        highlightToken: 'etwas Süßes',
        grammarNote: 'الصفة süß تحولت إلى اسم بعد etwas وتكتب بحرف كبير Süßes.',
        articleHint: 'das',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Beim fahren darf man nicht telefonieren.',
        correct: 'Beim Fahren darf man nicht telefonieren.',
        whyArabic: 'حرف الجر beim (= bei dem) يسبق اسماً، لذا يجب كتابة Fahren بحرف كبير.',
      },
      {
        wrong: 'Ich möchte etwas gutes essen.',
        correct: 'Ich möchte etwas Gutes essen.',
        whyArabic: 'الصفة بعد etwas تُعامَل كاسم فتُكتب بحرف كبير وتأخذ -es.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['فعل', 'صفة'],
      helperLabelArabic: 'أفعال وصفات من قاموسك يمكنك تحويلها لأسماء في الجمل',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر الكتابة الصحيحة بعد حرف الجر beim:',
        sentenceWithBlank: '___ höre ich gern Podcasts.',
        options: ['Beim laufen', 'Beim Laufen', 'Bei laufen', 'Beim läufst'],
        correctIndex: 1,
        explanationArabic: 'beim اختصار لـ bei dem، والمصدر بعدها يتحول لاسم محايد يبدأ بحرف كبير: Beim Laufen.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'أكمل الجملة بتحويل الصفة (schön) بعد (viel):',
        sentenceWithBlank: 'Im Urlaub haben wir viel ___ erlebt.',
        options: ['schön', 'Schön', 'Schönes', 'schönes'],
        correctIndex: 2,
        explanationArabic: 'بعد viel تأتي الصفة المحولة لاسم بحرف كبير وبنهاية -es: viel Schönes.',
      },
    ],
  },

  // ==================== SECTION 2: PRONOMEN (10) ====================
  {
    id: 'a2_06_reflexivpronomen_akk',
    order: 6,
    level: 'A2',
    category: 'pronomen',
    titleArabic: 'الضمائر الانعكاسية في النصب',
    titleGerman: 'Reflexivpronomen im Akkusativ',
    summaryArabic: 'نستخدم الضمير الانعكاسي في حالة Akkusativ عندما يعود الفعل على الفاعل نفسه ولا يوجد مفعول به آخر منصوب في الجملة.',
    keyFormula: 'ich → mich  |  du → dich  |  er/sie/es → sich  |  wir → uns  |  ihr → euch  |  sie/Sie → sich',
    explanationPoints: [
      {
        heading: 'متى يكون الضمير الانعكاسي في Akkusativ؟',
        body: 'في معظم الأفعال الانعكاسية الشائعة مثل sich freuen (يفرح)، sich ärgern (ينزعج)، sich erinnern (يتذكر)، sich beeilen (يستعجل)، sich duschen (يستحم)، لا يوجد مفعول به ثانٍ، لذلك يكون الضمير الانعكاسي في حالة Akkusativ.',
      },
      {
        heading: 'الاختلاف الوحيد عن ضمائر النصب العادية',
        body: 'جميع الضمائر مطابقة لضمائر Akkusativ (mich, dich, uns, euch) ما عدا ضمائر الغائب (er, sie, es, sie للجمع) وصيغة الاحترام (Sie) التي تستخدم دائماً الكلمة المميزة sich.',
      },
      {
        heading: 'موقع الضمير الانعكاسي في الجملة',
        body: 'يأتي الضمير الانعكاسي مباشرة بعد الفعل المصرف في الجملة الخبرية (Ich freue mich)، وإذا قُدم الفاعل في السؤال أو العكس يأتي بعد الفاعل (Freust du dich?) أو قبل الفاعل إذا كان الفاعل اسماً ظاهراً (Heute freut sich Anna).',
      },
    ],
    tables: [
      {
        titleArabic: 'جدول الضمائر الانعكاسية في حالة النصب (Akkusativ)',
        headers: ['الضمير الفاعل', 'الضمير الانعكاسي (Akkusativ)', 'مثال مع sich freuen'],
        rows: [
          [{ text: 'ich' }, { text: 'mich', highlight: true }, { text: 'Ich freue mich sehr.' }],
          [{ text: 'du' }, { text: 'dich', highlight: true }, { text: 'Du freust dich auf den Urlaub.' }],
          [{ text: 'er / sie / es' }, { text: 'sich', highlight: true }, { text: 'Er beeilt sich heute.' }],
          [{ text: 'wir' }, { text: 'uns', highlight: true }, { text: 'Wir interessieren uns für Musik.' }],
          [{ text: 'ihr' }, { text: 'euch', highlight: true }, { text: 'Ihr setzt euch hierher.' }],
          [{ text: 'sie / Sie' }, { text: 'sich', highlight: true }, { text: 'Setzen Sie sich bitte!' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Ich interessiere mich sehr für deutsche Geschichte.',
        arabic: 'أنا مهتم جداً بالتاريخ الألماني.',
        highlightToken: 'mich',
        grammarNote: 'sich interessieren für يأخذ الضمير الانعكاسي في Akkusativ (mich مع ich).',
      },
      {
        german: 'Er wäscht sich jeden Morgen vor dem Frühstück.',
        arabic: 'هو يغتسل كل صباح قبل الإفطار.',
        highlightToken: 'sich',
        grammarNote: 'لا يوجد عضو جسم أو مفعول آخر في الجملة، إذن sich في Akkusativ.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Er freut ihn auf das Wochenende.',
        correct: 'Er freut sich auf das Wochenende.',
        whyArabic: 'عندما يعود الفعل على الفاعل (er) نستخدم الضمير الانعكاسي sich وليس ihn.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['فعل', 'ضمير'],
      keywords: ['freu', 'ärger', 'interessier', 'wasch', 'dusch', 'setz'],
      helperLabelArabic: 'أفعال وضمائر من قاموسك قد تُستخدم مع الضمير الانعكاسي',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر الضمير الانعكاسي المناسب مع الفاعل (du):',
        sentenceWithBlank: 'Warum beeilst du ___ nicht?',
        options: ['dir', 'dich', 'sich', 'euch'],
        correctIndex: 1,
        explanationArabic: 'الفعل sich beeilen يحتاج Akkusativ ولا يوجد مفعول به آخر، فنستخدم dich مع du.',
      },
      {
        id: 'ex2',
        type: 'reorder',
        promptArabic: 'رتّب الجملة التالية:',
        arabicMeaning: 'أطفالنا يجلسون على الأريكة.',
        tokens: ['Die', 'Kinder', 'setzen', 'sich', 'auf', 'das', 'Sofa.'],
        correctSentence: 'Die Kinder setzen sich auf das Sofa.',
        explanationArabic: 'الفاعل جمع (die Kinder)، والضمير الانعكاسي للجمع هو sich بعد الفعل المصرف.',
      },
    ],
  },

  {
    id: 'a2_07_reflexivpronomen_dat',
    order: 7,
    level: 'A2',
    category: 'pronomen',
    titleArabic: 'الضمائر الانعكاسية في الداتيف',
    titleGerman: 'Reflexivpronomen im Dativ',
    summaryArabic: 'يُستخدم الضمير الانعكاسي في حالة Dativ إذا وجد في الجملة مفعول به مباشر آخر (Akkusativobjekt)، أو مع أفعال معينة تأخذ الداتيف.',
    keyFormula: 'ich → mir  |  du → dir  |  er/sie/es → sich  |  wir → uns  |  ihr → euch  |  sie/Sie → sich',
    explanationPoints: [
      {
        heading: 'القاعدة الذهبية للتمييز بين mich/dich و mir/dir',
        body: 'انظر لبقية الجملة: هل يوجد مفعول به ثانٍ منصوب (Akkusativ) مثل «يدي» أو «معطفاً» أو «حذاءً»؟ إذا وجد مفعول منصوب (مثلاً die Hände)، يتحول الضمير الانعكاسي إلى Dativ: Ich wasche mir die Hände. أما بدون مفعول آخر: Ich wasche mich.',
      },
      {
        heading: 'الفارق يظهر في الضميرين ich و du فقط',
        body: 'في Dativ نستخدم mir مع ich و dir مع du، بينما تبقى بقية الضمائر كما هي تماماً (sich, uns, euch, sich).',
      },
      {
        heading: 'أفعال تتطلب Dativ دائماً حتى بدون مفعول ثانٍ ظاهر',
        body: 'أفعال مثل sich etwas vorstellen (يتخيل)، sich etwas wünschen (يتمنى)، sich etwas merken (يتذكر/يحفظ)، sich etwas kaufen (يشتري لنفسه) تأخذ الضمير الانعكاسي في Dativ غالباً: Ich kaufe mir ein Buch / Ich merke mir das Wort.',
      },
    ],
    tables: [
      {
        titleArabic: 'مقارنة الضمير الانعكاسي في Akkusativ و Dativ',
        headers: ['الفاعل', 'Akkusativ (بدون مفعول آخر)', 'Dativ (مع مفعول منصوب Akkusativ)'],
        rows: [
          [{ text: 'ich' }, { text: 'Ich kämme mich.' }, { text: 'Ich kämme mir die Haare.', highlight: true }],
          [{ text: 'du' }, { text: 'Du wäschst dich.' }, { text: 'Du wäschst dir das Gesicht.', highlight: true }],
          [{ text: 'er / sie / es' }, { text: 'Er zieht sich an.' }, { text: 'Er zieht sich eine Jacke an.' }],
          [{ text: 'wir / ihr' }, { text: 'Wir setzen uns. / Ihr setzt euch.' }, { text: 'Wir kaufen uns ein Auto. / Ihr putzt euch die Zähne.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Ich putze mir zweimal täglich die Zähne.',
        arabic: 'أنظف أسناني مرتين يومياً.',
        highlightToken: 'mir ... die Zähne',
        grammarNote: 'die Zähne مفعول به منصوب (Akkusativ)، لذلك يأتي الضمير الانعكاسي mir في Dativ.',
        articleHint: 'plural',
      },
      {
        german: 'Kannst du dir diese lange Nummer merken?',
        arabic: 'هل يمكنك حفظ هذا الرقم الطويل؟',
        highlightToken: 'dir',
        grammarNote: 'sich (Dativ) + etwas (Akkusativ) merken: الضمير في الداتيف مع المفعول هذه Nummer.',
        articleHint: 'die',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich wasche mich die Hände vor dem Essen.',
        correct: 'Ich wasche mir die Hände vor dem Essen.',
        whyArabic: 'لوجود مفعول به منصوب (die Hände)، لا يجوز وضع mich في النصب أيضاً؛ بل نستخدم mir في الداتيف.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['فعل', 'ضمير'],
      keywords: ['wasch', 'putz', 'kauf', 'wünsch', 'zieh', 'merk'],
      helperLabelArabic: 'أفعال يومية من قاموسك تظهر في جمل الداتيف الانعكاسي',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أكمل بالضمير الانعكاسي الصحيح مع الفاعل (du) والمفعول (eine Jacke):',
        sentenceWithBlank: 'Zieh ___ bitte eine warme Jacke an!',
        options: ['dich', 'dir', 'sich', 'mich'],
        correctIndex: 1,
        explanationArabic: 'بما أن eine warme Jacke مفعول به Akkusativ، يكون الضمير الانعكاسي في Dativ: dir.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'اختر الجملة الصحيحة:',
        sentenceWithBlank: '___ das überhaupt vorstellen?',
        options: ['Kannst du dich', 'Kannst du dir', 'Kannst dir du', 'Kannst mich du'],
        correctIndex: 1,
        explanationArabic: 'sich (Dativ) + etwas (Akkusativ) vorstellen: مع das (مفعول به) نستخدم dir.',
      },
    ],
  },

  {
    id: 'a2_08_possessivpronomen',
    order: 8,
    level: 'A2',
    category: 'pronomen',
    titleArabic: 'ضمائر الملكية المستقلة',
    titleGerman: 'Possessivpronomen',
    summaryArabic: 'بينما تسبق أدوات الملكية الاسم (mein Buch)، تحل ضمائر الملكية المستقلة محل الاسم نفسه وتمنع تكراره وتُصرَّف بنهايات كاملة حتى في المذكر والمحايد.',
    keyFormula: 'مذكر Nominativ: meiner  |  محايد Nom/Akk: meins (meines)  |  مؤنث وجمع Nom/Akk: meine',
    explanationPoints: [
      {
        heading: 'الفرق الجوهري بين أداة الملكية وضمير الملكية',
        body: 'عندما يُذكر الاسم بعد كلمة الملكية (mein Stift، dein Auto)، فهي أداة ملكية ولا تأخذ نهاية في المذكر/المحايد بالرفع. أما إذا حُذف الاسم لأنه معروف من السياق (مثلاً: Ist das dein Stift? — Ja, das ist meiner)، فهنا يصبح ضمير ملكية مستقل ويأخذ نهايات أداة التعريف (-er, -e, -es/-s)!',
      },
      {
        heading: 'الاختصارات المعتادة في المحايد (Nom/Akk)',
        body: 'الصيغة الكاملة للمحايد هي meines / deines / seines / unseres / eures / ihres، لكن في الحياة اليومية والألمانية الفصحى المعاصرة تُختصر غالباً إلى meins / deins / seins / unsers / eurs / ihrs: Ist das dein Handy? – Ja, das ist meins.',
      },
      {
        heading: 'التصريف في Akkusativ و Dativ',
        body: 'تتبع ضمائر الملكية المستقلة نفس نهايات Adjektiv/Artikel: مذكر Akkusativ: meinen (Ich nehme deinen)، مذكر/محايد Dativ: meinem (mit meinem)، مؤنث Dativ: meiner (mit deiner)، جمع Dativ: meinen (mit meinen).',
      },
    ],
    tables: [
      {
        titleArabic: 'تصريف ضمير الملكية المستقل (مثال: mein بدون اسم بعده)',
        headers: ['الحالة الإعرابية', 'مذكر (der Stift)', 'مؤنث (die Tasche)', 'محايد (das Buch)', 'جمع (die Bücher)'],
        rows: [
          [
            { text: 'Nominativ' },
            { text: 'meiner', articleHint: 'der', highlight: true },
            { text: 'meine', articleHint: 'die', highlight: true },
            { text: 'meins / meines', articleHint: 'das', highlight: true },
            { text: 'meine', articleHint: 'plural', highlight: true },
          ],
          [
            { text: 'Akkusativ' },
            { text: 'meinen', articleHint: 'der' },
            { text: 'meine', articleHint: 'die' },
            { text: 'meins / meines', articleHint: 'das' },
            { text: 'meine', articleHint: 'plural' },
          ],
          [
            { text: 'Dativ' },
            { text: 'meinem', articleHint: 'der' },
            { text: 'meiner', articleHint: 'die' },
            { text: 'meinem', articleHint: 'das' },
            { text: 'meinen', articleHint: 'plural' },
          ],
        ],
      },
    ],
    examples: [
      {
        german: 'Mein Laptop funktioniert nicht. Kann ich deinen benutzen?',
        arabic: 'حاسوبي المحمول لا يعمل. هل يمكنني استخدام حاسوبك؟',
        highlightToken: 'deinen',
        grammarNote: 'Laptop مذكر (der) ومفعول به لـ benutzen (Akkusativ) ← لذلك نقول deinen بدل dein.',
        articleHint: 'der',
      },
      {
        german: 'Wessen Jacke ist das? – Das ist meine, und die blaue ist seine.',
        arabic: 'لمن هذه السترة؟ – هذه سترتي، والزرقاء سترته.',
        highlightToken: 'meine / seine',
        grammarNote: 'Jacke مؤنث (die) وفي Nominativ تأخذ meine / seine بدون تكرار كلمة Jacke.',
        articleHint: 'die',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Dein Koffer ist schwer, aber mein ist leicht.',
        correct: 'Dein Koffer ist schwer, aber meiner ist leicht.',
        whyArabic: 'عند حذف الاسم المذكر (Koffer) يجب وضع نهاية الرفع -er على الضمير المستقل ليصبح meiner.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['ضمير', 'اسم'],
      helperLabelArabic: 'أسماء من قاموسك للتدرب على استبدالها بضمير ملكية مستقل',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أجب عن السؤال بدون تكرار كلمة (der Schlüssel - مذكر):',
        sentenceWithBlank: 'Hast du deinen Schlüssel? – Nein, ich habe ___ vergessen.',
        options: ['mein', 'meinen', 'meiner', 'meins'],
        correctIndex: 1,
        explanationArabic: 'الشخص المقصود der Schlüssel (مذكر) والموضع مفعول به Akkusativ لـ vergessen ← meinen.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'استبدل (das Handy - محايد) بضمير ملكية مستقل في الرفع:',
        sentenceWithBlank: 'Mein Handy ist neu. Wie findest du ___ ?',
        options: ['dein', 'deiner', 'deine', 'deins'],
        correctIndex: 3,
        explanationArabic: 'das Handy محايد، والضمير المستقل للمحايد في النصب والرفع هو deins (أو deines).',
      },
    ],
  },

  {
    id: 'a2_09_demonstrativpronomen',
    order: 9,
    level: 'A2',
    category: 'pronomen',
    titleArabic: 'ضمائر الإشارة',
    titleGerman: 'Demonstrativpronomen',
    summaryArabic: 'نستخدم ضمائر الإشارة (der/die/das المؤكدة، أو dieser/diese/dieses، أو jener، أو derjenige) للإشارة إلى شخص أو شيء محدد مع تأكيد واضح أو استبدال الاسم.',
    keyFormula: 'der / die / das (المُشددة)  |  dieser, diese, dieses (هذا/هذه)  |  Dativ Plural: denen!',
    explanationPoints: [
      {
        heading: 'استخدام der, die, das كضمائر إشارة مستقلة',
        body: 'في الكلام اليومي نستخدم der / die / das بدلاً من er / sie / es للإشارة لشيء أو شخص ذُكر للتو: Kennst du den Film? – Nein, den habe ich nicht gesehen. لاحظ التغيرين المهمين عن أدوات التعريف: في Dativ الجمع نقول denen (وليس den)، وفي Genitiv نقول dessen (مذكر/محايد) و deren (مؤنث/جمع).',
      },
      {
        heading: 'استخدام dieser / diese / dieses و jener / jene / jenes',
        body: 'يدل dieser على القريب أو المذكور أخيراً، بينما يدل jener على البعيد (ذلك) وهو أقل استخداماً في الحديث اليومي وغالباً يظهر في اللغة المكتوبة أو المقارنة بين شيئين.',
      },
      {
        heading: 'لا تتغير نهايات dieser عند الاستقلال عن الاسم',
        body: 'سواء جاء الاسم بعد dieser (Dieser Mantel gefällt mir) أو حُذف (Dieser gefällt mir)، تظل النهايات واحدة تماماً مثل أدوات التعريف (dieser, diese, dieses, diesen, diesem).',
      },
    ],
    tables: [
      {
        titleArabic: 'تصريف ضمائر الإشارة المستقلة (der/die/das و dieser)',
        headers: ['الحالة', 'مذكر', 'مؤنث', 'محايد', 'جمع'],
        rows: [
          [
            { text: 'Nominativ' },
            { text: 'der / dieser', articleHint: 'der' },
            { text: 'die / diese', articleHint: 'die' },
            { text: 'das / dieses', articleHint: 'das' },
            { text: 'die / diese', articleHint: 'plural' },
          ],
          [
            { text: 'Akkusativ' },
            { text: 'den / diesen', articleHint: 'der' },
            { text: 'die / diese', articleHint: 'die' },
            { text: 'das / dieses', articleHint: 'das' },
            { text: 'die / diese', articleHint: 'plural' },
          ],
          [
            { text: 'Dativ' },
            { text: 'dem / diesem', articleHint: 'der' },
            { text: 'der / dieser', articleHint: 'die' },
            { text: 'dem / diesem', articleHint: 'das' },
            { text: 'denen / diesen', articleHint: 'plural', highlight: true },
          ],
        ],
      },
    ],
    examples: [
      {
        german: 'Die neuen Kollegen sind nett. Mit denen arbeite ich gern zusammen.',
        arabic: 'الزملاء الجدد لطفاء. أحب العمل مع هؤلاء.',
        highlightToken: 'denen',
        grammarNote: 'mit يتطلب Dativ، والاسم المشار إليه جمع (die Kollegen)، لذا ضمير الإشارة هو denen.',
        articleHint: 'plural',
      },
      {
        german: 'Welches Kleid nimmst du? – Ich nehme dieses hier.',
        arabic: 'أي فستان ستأخذين؟ – سآخذ هذا هنا.',
        highlightToken: 'dieses',
        grammarNote: 'das Kleid محايد وفي حالة Akkusativ بعد nehmen ← dieses.',
        articleHint: 'das',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Wo sind meine Freunde? Ich gehe mit den ins Kino.',
        correct: 'Wo sind meine Freunde? Ich gehe mit denen ins Kino.',
        whyArabic: 'ضمير الإشارة المستقل في حالة Dativ الجمع هو denen وليس den.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['ضمير', 'اسم'],
      helperLabelArabic: 'ضمائر وأسماء من قاموسك للإشارة إليها بـ dieser أو der/denen',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أكمل بضمير إشارة مناسب يشير إلى (die Schuhe - جمع) بعد حرف الجر mit:',
        sentenceWithBlank: 'Die Schuhe sind bequem. Mit ___ kann ich lange laufen.',
        options: ['den', 'die', 'denen', 'dieser'],
        correctIndex: 2,
        explanationArabic: 'مع الضمير المستقل للجمع بعد mit (Dativ) نستخدم denen.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'اختر الضمير الصحيح للإشارة إلى (der Tisch - مذكر) في Akkusativ:',
        sentenceWithBlank: 'Findest du den Tisch schön? – Ja, ___ möchte ich kaufen.',
        options: ['der', 'diesen', 'diesem', 'dieses'],
        correctIndex: 1,
        explanationArabic: 'kaufen يأخذ Akkusativ و der Tisch مذكر ← diesen.',
      },
    ],
  },

  {
    id: 'a2_10_indefinitpronomen_a2',
    order: 10,
    level: 'A2',
    category: 'pronomen',
    titleArabic: 'الضمائر غير المحددة',
    titleGerman: 'Indefinitpronomen',
    summaryArabic: 'في مستوى A2 نتوسع في الضمائر غير المحددة مثل alle, viele, wenige, manche, einige, etwas, nichts, alles وكيفية تصريفها مع الأفعال والصفات.',
    keyFormula: 'alles (المجمل/كل شيء · مفرد)  vs  alle (الكل/الأشخاص · جمع)',
    explanationPoints: [
      {
        heading: 'الفرق الدقيق بين alle و alles',
        body: 'alle يشير لأشخاص أو أشياء معدودة بصيغة الجمع، ويأتي الفعل معه في الجمع (Alle sind da / Alle Gäste). أما alles فيشير لمجموعة أشياء غير معدودة أو معنى مجرد «كل شيء»، ويأتي الفعل معه في المفرد (Alles ist gut / Ich habe alles verstanden).',
      },
      {
        heading: 'الضمائر المتعددة: manche, einige, viele, wenige, mehrere',
        body: 'في الجمع تأخذ هذه الضمائر النهاية -e في Nominativ و Akkusativ (Viele kommen، einige Fragen) والنهاية -en في Dativ (mit vielen Freunden، einigen Leuten). كلمة etwas و nichts لا تتصرفان أبداً.',
      },
      {
        heading: 'حالة النصب والداتيف للضمائر غير المحددة',
        body: 'alle في Dativ تصبح allen (mit allen)، و beide (كلاهما) يأخذ الفعل في الجمع دائماً (Beide wohnen in Berlin، mit beiden).',
      },
    ],
    tables: [
      {
        titleArabic: 'أهم الضمائر غير المحددة واستخدامها في A2',
        headers: ['الضمير', 'العدد / الصيغة', 'المعنى', 'مثال'],
        rows: [
          [{ text: 'alles' }, { text: 'مفرد محايد دائماً' }, { text: 'كل شيء' }, { text: 'Alles bleibt beim Alten.', highlight: true }],
          [{ text: 'alle' }, { text: 'جمع دائماً' }, { text: 'الجميع / الكل' }, { text: 'Alle warten auf dich.', highlight: true }],
          [{ text: 'einige / manche' }, { text: 'جمع (-e / -en)' }, { text: 'بعض / عدة' }, { text: 'Manche lernen schnell.' }],
          [{ text: 'beide' }, { text: 'جمع دائماً' }, { text: 'كلاهما' }, { text: 'Ich habe mit beiden gesprochen.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Alles ist fertig, und alle warten schon im Wohnzimmer.',
        arabic: 'كل شيء جاهز، والجميع ينتظرون بالفعل في غرفة المعيشة.',
        highlightToken: 'Alles ist / alle warten',
        grammarNote: 'alles مفرد (ist) بينما alle جمع (warten).',
      },
      {
        german: 'Manche Aufgaben sind schwer, aber mit einigen Tipps schafft man sie.',
        arabic: 'بعض المهام صعبة، لكن مع بعض النصائح ينجزها المرء.',
        highlightToken: 'Manche / mit einigen',
        grammarNote: 'Manche في Nominativ جمع، و einigen في Dativ جمع بعد mit.',
        articleHint: 'plural',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Alle ist heute zur Party gekommen.',
        correct: 'Alle sind heute zur Party gekommen.',
        whyArabic: 'الضمير alle (الجميع) يُعامل دائماً كجمع ويأخذ sind.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['ضمير', 'ظرف'],
      helperLabelArabic: 'ضمائر غير محددة وكلمات من قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر الفعل الصحيح مع (Alles):',
        sentenceWithBlank: 'Alles ___ heute gut gelaufen.',
        options: ['sind', 'ist', 'haben', 'werden'],
        correctIndex: 1,
        explanationArabic: 'alles يُعامل معاملة المفرد المحايد، ومع gelaufen نستخدم المساعد ist.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'أكمل الضمير بعد حرف الجر mit (Dativ):',
        sentenceWithBlank: 'Ich habe mit ___ Kollegen gesprochen.',
        options: ['alle', 'alles', 'allen', 'allem'],
        correctIndex: 2,
        explanationArabic: 'mit تتطلب Dativ، وفي الجمع يأخذ الضمير alle النهاية -en ليصبح allen.',
      },
    ],
  },

  {
    id: 'a2_11_relativpronomen',
    order: 11,
    level: 'A2',
    category: 'pronomen',
    titleArabic: 'ضمائر الوصل الأساسية',
    titleGerman: 'Relativpronomen',
    summaryArabic: 'ضمائر الوصل (الذي، التي، الذين) تربط جملة فرعية بالاسم السابق لتوضيحه، وهي مطابقة لأدوات التعريف der, die, das باستثناء Dativ الجمع (denen).',
    keyFormula: 'الجنس والعدد ← من الاسم السابق (Bezugswort)  |  الحالة الإعرابية ← من فعل جملة الوصل',
    explanationPoints: [
      {
        heading: 'القاعدة الذهبية المزدوجة لضمير الوصل',
        body: 'لتحديد ضمير الوصل الصحيح، اسأل سؤالين: 1) ما جنس وعدد الاسم الذي تشرحه الجملة؟ (مذكر / مؤنث / محايد / جمع). 2) ما موقع ضمير الوصل داخل جملة الوصل نفسها؟ (هل هو فاعل Nominativ، أم مفعول به Akkusativ، أم مجرور Dativ؟).',
      },
      {
        heading: 'فعل جملة الوصل يذهب للنهاية دائماً',
        body: 'جملة الوصل هي جملة فرعية (Nebensatz)، لذلك نضع فاصلة قبل ضمير الوصل، ويُدفع الفعل المصرف إلى آخر جملة الوصل: Das ist der Mann, der hier wohnt.',
      },
      {
        heading: 'الاختلاف في Dativ الجمع: denen',
        body: 'في Nominativ و Akkusativ و Dativ المفرد، تشبه ضمائر الوصل أدوات التعريف تماماً. الاختلاف الوحيد في جدول A2 هو Dativ Plural حيث يصبح الضمير denen بدلاً من den.',
      },
    ],
    tables: [
      {
        titleArabic: 'جدول ضمائر الوصل في A2 (Nominativ · Akkusativ · Dativ)',
        headers: ['الحالة داخل جملة الوصل', 'مذكر', 'مؤنث', 'محايد', 'جمع'],
        rows: [
          [
            { text: 'Nominativ (فاعل)' },
            { text: 'der', articleHint: 'der' },
            { text: 'die', articleHint: 'die' },
            { text: 'das', articleHint: 'das' },
            { text: 'die', articleHint: 'plural' },
          ],
          [
            { text: 'Akkusativ (مفعول مباشر)' },
            { text: 'den', articleHint: 'der', highlight: true },
            { text: 'die', articleHint: 'die' },
            { text: 'das', articleHint: 'das' },
            { text: 'die', articleHint: 'plural' },
          ],
          [
            { text: 'Dativ (بعد فعل أو حرف جر Dativ)' },
            { text: 'dem', articleHint: 'der' },
            { text: 'der', articleHint: 'die' },
            { text: 'dem', articleHint: 'das' },
            { text: 'denen', articleHint: 'plural', highlight: true },
          ],
        ],
      },
    ],
    examples: [
      {
        german: 'Das ist der Kollege, den ich gestern im Zug getroffen habe.',
        arabic: 'هذا هو الزميل الذي قابلته أمس في القطار.',
        highlightToken: 'den',
        grammarNote: 'der Kollege مذكر، وداخل جملة الوصل هو مفعول به لـ treffen (Akkusativ) ← den.',
        articleHint: 'der',
      },
      {
        german: 'Die Freunde, denen ich oft schreibe, wohnen in Wien.',
        arabic: 'الأصدقاء الذين أكتب لهم كثيراً يسكنون في فيينا.',
        highlightToken: 'denen',
        grammarNote: 'Die Freunde جمع، والفعل schreiben يأخذ Dativ مع الشخص ← denen.',
        articleHint: 'plural',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Das ist das Buch, der ich gerade lese.',
        correct: 'Das ist das Buch, das ich gerade lese.',
        whyArabic: 'جنس الضمير يتبع الاسم السابق (das Buch محايد)، لذلك نستخدم das وليس der.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['اسم', 'ضمير'],
      helperLabelArabic: 'أسماء من قاموسك يمكنك وصفها بجمل وصل',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر ضمير الوصل الصحيح (الاسم: die Frau، والفعل: helfen يأخذ Dativ):',
        sentenceWithBlank: 'Dort steht die Frau, ___ ich geholfen habe.',
        options: ['die', 'den', 'der', 'dem'],
        correctIndex: 2,
        explanationArabic: 'الاسم die Frau مؤنث، والفعل helfen يتطلب Dativ؛ وفي جدول المؤنث Dativ تكون الصيغة der.',
      },
      {
        id: 'ex2',
        type: 'reorder',
        promptArabic: 'رتّب جملة الوصل التالية:',
        arabicMeaning: 'هذا هو الفيلم الذي شاهدناه أمس.',
        tokens: ['Das', 'ist', 'der', 'Film,', 'den', 'wir', 'gestern', 'gesehen', 'haben.'],
        correctSentence: 'Das ist der Film, den wir gestern gesehen haben.',
        explanationArabic: 'الفيلم مذكر ومفعول به (den)، والفعل المساعد haben يذهب لنهاية جملة الوصل.',
      },
    ],
  },

  {
    id: 'a2_12_reziprokpronomen',
    order: 12,
    level: 'A2',
    category: 'pronomen',
    titleArabic: 'الضمائر التبادلية مثل einander',
    titleGerman: 'Reziprokpronomen',
    summaryArabic: 'تُعبّر الضمائر التبادلية (einander أو uns/euch/sich بمعنى «بعضنا بعضاً») عن فعل يقوم به طرفان تجاه بعضهما البعض في نفس الوقت.',
    keyFormula: 'فاعل جمع + فعل + einander (لا يتغير أبداً)  |  حرف جر + einander (كلمة واحدة مثل miteinander)',
    explanationPoints: [
      {
        heading: 'الفرق بين الفعل الانعكاسي والفعل التبادلي',
        body: 'في جملة Sie kennen sich قد تعني «يعرفون أنفسهم» أو «يعرفون بعضهم بعضاً». أما استخدام einander أو birbirهما بشكل واضح (Sie kennen einander) فيزيل أي لبس ويؤكد أن العلاقة متبادلة بين الطرفين.',
      },
      {
        heading: 'لا يتصرف einander أبداً في كل الحالات',
        body: 'سواء كانت الحالة Akkusativ (Sie lieben einander) أو Dativ (Sie helfen einander)، تبقى كلمة einander ثابتة ولا تتغير مع الضمائر (wir, ihr, sie).',
      },
      {
        heading: 'الدمج الإلزامي مع حروف الجر في كلمة واحدة',
        body: 'عند وجود حرف جر قبل einander ندمجهما في كلمة واحدة: miteinander (مع بعضنا)، füreinander (من أجل بعضنا)، voneinander (عن بعضنا)، aufeinander (على بعضنا): Wir sprechen oft miteinander.',
      },
    ],
    tables: [
      {
        titleArabic: 'أهم أشكال الضمائر التبادلية مع حروف الجر',
        headers: ['الصيغة', 'التركيب', 'المعنى', 'مثال تطبيقي'],
        rows: [
          [{ text: 'einander', highlight: true }, { text: 'بدون حرف جر' }, { text: 'بعضهم بعضاً' }, { text: 'Wir verstehen einander gut.' }],
          [{ text: 'miteinander', highlight: true }, { text: 'mit + einander' }, { text: 'معاً / مع بعضنا' }, { text: 'Sie telefonieren miteinander.' }],
          [{ text: 'voneinander', highlight: true }, { text: 'von + einander' }, { text: 'من / عن بعضنا' }, { text: 'Wir lernen voneinander.' }],
          [{ text: 'aufeinander', highlight: true }, { text: 'auf + einander' }, { text: 'بانتظار / تجاه بعضنا' }, { text: 'Sie warten aufeinander.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Meine Eltern und meine Schwiegereltern besuchen einander oft.',
        arabic: 'والداي وأهل زوجتي يزورون بعضهم بعضاً كثيراً.',
        highlightToken: 'einander',
        grammarNote: 'فعل متبادل بين طرفين بصيغة الجمع.',
      },
      {
        german: 'Die Schüler helfen einander bei den schweren Hausaufgaben.',
        arabic: 'يساعد الطلاب بعضهم بعضاً في الواجبات الصعبة.',
        highlightToken: 'helfen einander',
        grammarNote: 'einander لا يتأثر بداتيف الفعل helfen ويبقى ثابتاً.',
        articleHint: 'plural',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Wir sprechen jeden Tag mit einander.',
        correct: 'Wir sprechen jeden Tag miteinander.',
        whyArabic: 'حرف الجر يُدمج مع einander إملائياً في كلمة واحدة: miteinander.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['فعل', 'ضمير'],
      helperLabelArabic: 'أفعال التفاعل من قاموسك التي تقبل معنى التبادل',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر الكتابة الصحيحة للتعبير عن «يتحدثان مع بعضهما»:',
        sentenceWithBlank: 'Die beiden Freundinnen sprechen oft ___ .',
        options: ['mit sich', 'miteinander', 'mit einander', 'für einander'],
        correctIndex: 1,
        explanationArabic: 'حرف الجر mit يُكتب متصلاً بـ einander في كلمة واحدة: miteinander.',
      },
      {
        id: 'ex2',
        type: 'reorder',
        promptArabic: 'رتّب الجملة التبادلية التالية:',
        arabicMeaning: 'نحن نساعد بعضنا دائماً.',
        tokens: ['Wir', 'helfen', 'einander', 'immer.'],
        correctSentence: 'Wir helfen einander immer.',
        explanationArabic: 'الفاعل جمع (Wir) والفعل التبادلي يليه الضمير الثابت einander.',
      },
    ],
  },

  {
    id: 'a2_13_pronomen_man',
    order: 13,
    level: 'A2',
    category: 'pronomen',
    titleArabic: 'الضمير العام',
    titleGerman: 'Pronomen man',
    summaryArabic: 'يُستخدم الضمير man للتعبير عن الناس عموماً أو «المرء»، ويُصرَّف الفعل معه كالمفرد الغائب (er/sie/es)، لكن في النصب والداتيف يتحول إلى einen / einem!',
    keyFormula: 'Nominativ: man  →  Akkusativ: einen  →  Dativ: einem  |  الفعل دائماً مفرد غائب',
    explanationPoints: [
      {
        heading: 'الفرق الإملائي والنحوي بين man و der Mann',
        body: 'man بحرف m صغير وبحرف n واحد هو الضمير العام (المرء/الناس عموماً)، أما der Mann بحرف كبير و nn فهو اسم بمعنى «الرجل». الفعل مع man دائماً في صيغة er/sie/es: Hier spricht man Deutsch (هنا يُتحدث بالألمانية / يتحدث الناس الألمانية).',
      },
      {
        heading: 'نقطة A2 المهمة: تصريف man في Akkusativ و Dativ',
        body: 'لا يظهر الضمير man في موضع المفعول به! بل يُستبدل بـ einen في حالة النصب (Akkusativ) و بـ einem في حالة الداتيف (Dativ): Wenn man krank ist, hilft einem der Arzt (عندما يكون المرء مريضاً، يساعده الطبيب).',
      },
      {
        heading: 'الملكية العائدة على man',
        body: 'عند الإشارة إلى ملكية الضمير man، نستخدم أداة الملكية للمذكر المحايد sein: Man muss seinen Pass immer dabei haben (على المرء أن يحمل جواز سفره معه دائماً).',
      },
    ],
    tables: [
      {
        titleArabic: 'تصريف الضمير العام man عبر الحالات الإعرابية',
        headers: ['الحالة الإعرابية', 'صيغة الضمير', 'مثال تطبيقي'],
        rows: [
          [{ text: 'Nominativ (فاعل)' }, { text: 'man', highlight: true }, { text: 'Man lernt jeden Tag etwas Neues.' }],
          [{ text: 'Akkusativ (مفعول به)' }, { text: 'einen', highlight: true }, { text: 'Laute Musik stört einen beim Lernen.' }],
          [{ text: 'Dativ (مجرور)' }, { text: 'einem', highlight: true }, { text: 'Dieser Kurs hilft einem sehr.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'In Deutschland darf man ab 18 Jahren Auto fahren.',
        arabic: 'في ألمانيا يُسمح للمرء بقيادة السيارة بدءاً من عمر 18 عاماً.',
        highlightToken: 'darf man',
        grammarNote: 'man يأخذ تصريف المفرد الغائب مع الفعل الناقص dürfen ← darf.',
      },
      {
        german: 'Es tut einem gut, viel an der frischen Luft zu spazieren.',
        arabic: 'يفيد المرء كثيراً أن يتمشى في الهواء الطلق.',
        highlightToken: 'einem',
        grammarNote: 'الفعل wehtun / guttun يأخذ Dativ، وصيغة Dativ من man هي einem.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Hier darf man nicht parken, sonst bekommt man einen Strafzettel und der Polizist fragt man.',
        correct: 'Hier darf man nicht parken, sonst bekommt man einen Strafzettel und der Polizist fragt einen.',
        whyArabic: 'في موضع المفعول به للفعل fragen (Akkusativ) يتحول man إلى einen.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['ضمير', 'فعل'],
      helperLabelArabic: 'ضمائر وأفعال عامة للتعبير عن القواعد والأنظمة باستخدام man',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر التصريف الصحيح للضمير العام (man) بعد الفعل helfen (Dativ):',
        sentenceWithBlank: 'Ein gutes Wörterbuch hilft ___ beim Lesen sehr.',
        options: ['man', 'einen', 'einem', 'einer'],
        correctIndex: 2,
        explanationArabic: 'helfen يتطلب Dativ، وتصريف man في حالة Dativ هو einem.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'اختر الصيغة الصحيحة في الموضع المفعول به للفعل (verstehen - Akkusativ):',
        sentenceWithBlank: 'Wenn man zu leise spricht, versteht ___ niemand.',
        options: ['man', 'einen', 'einem', 'ihn'],
        correctIndex: 1,
        explanationArabic: 'verstehen يأخذ Akkusativ، وصيغة النصب للضمير العام man هي einen.',
      },
    ],
  },

  {
    id: 'a2_14_jemand_niemand',
    order: 14,
    level: 'A2',
    category: 'pronomen',
    titleArabic: 'ضمائر شخص ما ولا أحد',
    titleGerman: 'Pronomen jemand und niemand',
    summaryArabic: 'يدل الضمير jemand على «شخص ما غير محدد»، والضمير niemand على «لا أحد»، وكلاهما يُعامل معاملة المفرد المذكر ويُصرَّفان في Akkusativ و Dativ.',
    keyFormula: 'Nom: jemand / niemand  |  Akk: jemand(en) / niemand(en)  |  Dat: jemand(em) / niemand(em)',
    explanationPoints: [
      {
        heading: 'الفعل دائماً مفرد (er/sie/es)',
        body: 'مثل man، يأتي الفعل بعد jemand و niemand في صيغة المفرد الغائب دائماً: Jemand klopft an die Tür (شخص ما يطرق الباب)، Niemand hat angerufen (لم يتصل أحد).',
      },
      {
        heading: 'التصريف في Akkusativ و Dativ (اختياري في الكلام، أدق في الكتابة)',
        body: 'في الألمانية المعاصرة يُستخدم الشكل الأساسي jemand / niemand أحياناً، لكن القاعدة الدقيقة في الامتحانات تفضل إضافة النهايات: jemand → jemanden (Akk)، jemandem (Dat)؛ و niemand → niemanden (Akk)، niemandem (Dat).',
      },
      {
        heading: 'استخدام الصفة بعد jemand / niemand (Nominalisierung)',
        body: 'إذا وُصِف jemand أو niemand بصفة، تأتي الصفة بحرف كبير وتنتهي بـ -es في الرفع والنصب (jemand Neues، niemand Bekanntes) وغالباً بـ -em في الداتيف (mit jemandem Nettem).',
      },
    ],
    tables: [
      {
        titleArabic: 'تصريف jemand و niemand حسب الحالة الإعرابية',
        headers: ['الحالة الإعرابية', 'jemand (شخص ما)', 'niemand (لا أحد)', 'مثال'],
        rows: [
          [{ text: 'Nominativ' }, { text: 'jemand' }, { text: 'niemand' }, { text: 'Niemand weiß die Antwort.' }],
          [{ text: 'Akkusativ' }, { text: 'jemanden (أو jemand)', highlight: true }, { text: 'niemanden (أو niemand)', highlight: true }, { text: 'Ich habe niemanden gesehen.' }],
          [{ text: 'Dativ' }, { text: 'jemandem (أو jemand)', highlight: true }, { text: 'niemandem (أو niemand)', highlight: true }, { text: 'Er hat mit jemandem gesprochen.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Hast du heute jemanden im Büro getroffen? – Nein, ich habe niemanden gesehen.',
        arabic: 'هل قابلت أحداً اليوم في المكتب؟ – لا، لم أرَ أحداً.',
        highlightToken: 'jemanden / niemanden',
        grammarNote: 'الفعلان treffen و sehen يأخذان Akkusativ، فظهرت النهاية -en.',
      },
      {
        german: 'Ich habe niemandem von meinem neuen Plan erzählt.',
        arabic: 'لم أخبر أحداً عن خطتي الجديدة.',
        highlightToken: 'niemandem',
        grammarNote: 'erzählen + Dativ للشخص ← niemandem.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Niemand haben die E-Mail gelesen.',
        correct: 'Niemand hat die E-Mail gelesen.',
        whyArabic: 'رغم دلالتها على الجمع بالعربية أحياناً، فإن niemand تُعامل في الألمانية كمفرد وتأخذ hat.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['ضمير'],
      helperLabelArabic: 'الضمائر الموجودة في قاموسك الشخصي',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر الصيغة الدقيقة في حالة Dativ بعد (mit):',
        sentenceWithBlank: 'Sie hat gestern Abend mit ___ aus der Firma telefoniert.',
        options: ['jemandem', 'jemanden', 'jemand', 'niemandes'],
        correctIndex: 0,
        explanationArabic: 'حرف الجر mit يأخذ Dativ، والتصريف الدقيق هو jemandem.',
      },
      {
        id: 'ex2',
        type: 'reorder',
        promptArabic: 'رتّب الجملة التالية:',
        arabicMeaning: 'في العطلة لا يكون أحد في المدرسة.',
        tokens: ['In', 'den', 'Ferien', 'ist', 'niemand', 'in', 'der', 'Schule.'],
        correctSentence: 'In den Ferien ist niemand in der Schule.',
        explanationArabic: 'الفعل ist يأتي في الموقع الثاني بعد العبارة الزمنية، وniemand يأخذ تصريف المفرد.',
      },
    ],
  },

  {
    id: 'a2_15_einer_keiner_welcher',
    order: 15,
    level: 'A2',
    category: 'pronomen',
    titleArabic: 'الضمائر البديلة عن الأسماء',
    titleGerman: 'Pronomen einer, keiner, welcher',
    summaryArabic: 'تُستخدم الضمائر البديلة (einer/eine/eines للمفرد النكرة، keiner/keine/keines للنفي، welche للجمع غير المحدد) لتعويض اسم ذُكر في السؤال دون الحاجة لتكراره.',
    keyFormula: 'مفرد نكرة: Hast du einen Stift? → Ja, hier ist einer / Nein, ich habe keinen.  |  جمع: welche / keine',
    explanationPoints: [
      {
        heading: 'البديل عن أداة التنكير (ein/eine): einer, eine, eins/eines',
        body: 'تماماً مثل ضمائر الملكية المستقلة، عند حذف الاسم المسبوق بأداة نكرة، تأخذ الأداة نهاية أداة التعريف: مذكر Nominativ يصبح einer (وليس ein)، المحايد Nom/Akk يصبح eins أو eines (وليس ein). وفي Akkusativ المذكر bleibt einen: Ich brauche einen Ball → Hier ist einer / Ich kaufe einen.',
      },
      {
        heading: 'النفي المستقل بـ keiner, keine, keins/keines',
        body: 'إذا سألك أحدهم: Hast du ein Auto? وأردت النفي باختصار بدون تكرار كلمة Auto، تقول: Nein, ich habe keins. ولو سأل عن اسم مذكر: Ist hier ein Arzt? – Nein, hier ist keiner.',
      },
      {
        heading: 'الجمع غير المحدد يُعوَّض بـ welche و النفي بـ keine',
        body: 'بما أن أداة النكرة لا جمع لها في الألمانية، فعندما يُسأل عن اسم جمع نكرة (Hast du Tomaten? / Brauchst du Briefmarken?) نستخدم في الإثبات welche (Ja, ich habe noch welche) وفي النفي keine (Nein, ich habe keine mehr).',
      },
    ],
    tables: [
      {
        titleArabic: 'جدول الضمائر البديلة عن الأسماء النكرة (ohne Nomen)',
        headers: ['الحالة الإعرابية', 'مذكر', 'مؤنث', 'محايد', 'جمع (الإثبات / النفي)'],
        rows: [
          [
            { text: 'Nominativ' },
            { text: 'einer / keiner', articleHint: 'der', highlight: true },
            { text: 'eine / keine', articleHint: 'die' },
            { text: 'eins / keins', articleHint: 'das', highlight: true },
            { text: 'welche / keine', articleHint: 'plural', highlight: true },
          ],
          [
            { text: 'Akkusativ' },
            { text: 'einen / keinen', articleHint: 'der' },
            { text: 'eine / keine', articleHint: 'die' },
            { text: 'eins / keins', articleHint: 'das', highlight: true },
            { text: 'welche / keine', articleHint: 'plural', highlight: true },
          ],
          [
            { text: 'Dativ' },
            { text: 'einem / keinem', articleHint: 'der' },
            { text: 'einer / keiner', articleHint: 'die' },
            { text: 'einem / keinem', articleHint: 'das' },
            { text: 'welchen / keinen', articleHint: 'plural' },
          ],
        ],
      },
    ],
    examples: [
      {
        german: 'Hast du einen Regenschirm dabei? – Nein, leider habe ich keinen dabei.',
        arabic: 'هل معك مظلة؟ – لا، للأسف ليس معي واحدة.',
        highlightToken: 'keinen',
        grammarNote: 'der Regenschirm مذكر ومفعول به لـ haben (Akkusativ) ← keinen.',
        articleHint: 'der',
      },
      {
        german: 'Wir brauchen noch Äpfel. – Im Kühlschrank liegen noch welche.',
        arabic: 'ما زلنا نحتاج تفاحاً. – يوجد بعضه في الثلاجة.',
        highlightToken: 'welche',
        grammarNote: 'Äpfel جمع غير محدد (بدون أداة تعريف)، لذا نستخدم الضمير البديل welche.',
        articleHint: 'plural',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Gibt es hier ein Supermarkt? – Ja, dort vorn ist ein.',
        correct: 'Gibt es hier einen Supermarkt? – Ja, dort vorn ist einer.',
        whyArabic: 'لا يجوز ترك ein بدون اسم؛ بل نستخدم الضمير البديل einer في الرفع المذكر.',
      },
      {
        wrong: 'Hast du Geschwister? – Ja, ich habe ein paar / einen. (أو: Ja, ich habe sie.)',
        correct: 'Hast du Geschwister? – Ja, ich habe welche.',
        whyArabic: 'للإجابة بالإثبات على اسم جمع غير معرف نستخدم welche.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['اسم', 'ضمير'],
      helperLabelArabic: 'أسماء من قاموسك للتدرب على استبدالها بـ einer / keins / welche',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أجب بدون تكرار كلمة (das Glas - محايد):',
        sentenceWithBlank: 'Brauchst du ein Glas Wasser? – Nein danke, ich habe schon ___ .',
        options: ['ein', 'einer', 'eins', 'welche'],
        correctIndex: 2,
        explanationArabic: 'das Glas محايد، والضمير البديل المحايد في حالة النصب والرفع هو eins (أو eines).',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'استبدل (die Bananen - جمع نكرة) في الإجابة المثبتة:',
        sentenceWithBlank: 'Haben Sie noch Bananen? – Ja, dort drüben sind noch ___ .',
        options: ['eine', 'welche', 'einer', 'welchen'],
        correctIndex: 1,
        explanationArabic: 'في حالة الرفع الجمع بدون أداة تعريف نستخدم welche.',
      },
    ],
  },
];
