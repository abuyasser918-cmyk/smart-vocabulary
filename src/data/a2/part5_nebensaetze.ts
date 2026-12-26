import type { GrammarLesson } from '../../types/grammar';

export const A2_PART5_LESSONS: GrammarLesson[] = [
  // ==================== SECTION 7: NEBENSÄTZE (16) ====================
  {
    id: 'a2_65_nebensatz_weil',
    order: 65,
    level: 'A2',
    category: 'nebensaetze',
    titleArabic: 'الجملة السببية',
    titleGerman: 'Nebensatz mit weil',
    summaryArabic: 'نستخدم أداة الربط السببية weil (لأن) للإجابة عن سؤال Warum?، وهي تحول الجملة إلى جملة فرعية (Nebensatz) يذهب فيها الفعل المصرف إلى نهاية الجملة تماماً.',
    keyFormula: 'الجملة الرئيسية , + weil + الفاعل + ... + الفعل المصرف (في النهاية)  |  عند تقديم weil: الفعل الرئيس بعد الفاصلة مباشرة',
    explanationPoints: [
      {
        heading: 'بنية الجملة الفرعية مع weil',
        body: 'نضع فاصلة دائماً قبل weil. يأتي الفاعل مباشرةً بعد weil، ثم بقية عناصر الجملة، ويذهب الفعل المصرف إلى آخر موقع: Ich bleibe zu Hause, weil ich krank bin. وإذا كان هناك فعلان (فعل ناقص أو ماضي مركب)، يذهب الفعل المساعد أو الناقص إلى آخر نقطة بعد المصدر أو التصريف الثالث: ..., weil ich heute arbeiten muss.',
      },
      {
        heading: 'الفرق الدقيق بين weil و denn',
        body: 'كلاهما يعني «لأن»، لكن denn أداة عطف رئيسية (الموقع 0) يبقى الفعل بعدها في الموقع الثاني ولا يجوز البدء بها (..., denn ich bin krank)، بينما weil أداة ربط فرعية تضع الفعل في النهاية ويجوز البدء بها لإبراز السبب.',
      },
      {
        heading: 'إذا بدأت الجملة بـ Weil: قاعدة (الفعل-فاصلة-الفعل)',
        body: 'تحتل جملة weil كلها الموقع الأول، لذلك يأتي الفعل المصرف للجملة الرئيسية مباشرة بعد الفاصلة: Weil es stark regnet, nehmen wir den Bus (التركيب: فعل الجملة الفرعية + فاصلة + فعل الجملة الرئيسية).',
      },
    ],
    tables: [
      {
        titleArabic: 'مواضع الفعل في جملة weil السببية',
        headers: ['نوع الجملة', 'الترتيب', 'مثال تطبيقي'],
        rows: [
          [{ text: 'جملة بسيطة في الحاضر' }, { text: '..., weil + فاعل + ... + فعل' }, { text: 'Sie lernt Deutsch, weil sie in Wien studiert.', highlight: true }],
          [{ text: 'جملة بفعل منفصل (يتصل مجدداً!)' }, { text: '..., weil + فاعل + ... + فعل متصل' }, { text: 'Er ist müde, weil er früh aufsteht.', highlight: true }],
          [{ text: 'جملة بفعل ناقص أو Perfekt' }, { text: '..., weil + ... + مصدر/Partizip + مصرف' }, { text: 'Ich komme später, weil ich einkaufen muss.', highlight: true }],
          [{ text: 'البدء بـ Weil (تقديم السبب)' }, { text: 'Weil ..., فعل رئيسي + فاعل + ...' }, { text: 'Weil ich Zeit habe, besuche ich dich.', highlight: true }],
        ],
      },
    ],
    examples: [
      {
        german: 'Ich nehme heute die U-Bahn, weil mein Fahrrad kaputt ist.',
        arabic: 'سآخذ اليوم قطار الأنفاق، لأن دراجتي معطلة.',
        highlightToken: ', weil ... kaputt ist',
        grammarNote: 'الفاصلة إلزامية قبل weil، والفعل ist في آخر الجملة.',
        articleHint: 'das',
      },
      {
        german: 'Weil wir den Zug verpasst haben, mussten wir eine Stunde warten.',
        arabic: 'لأننا فوتنا القطار، اضطررنا للانتظار ساعةً.',
        highlightToken: 'verpasst haben, mussten',
        grammarNote: 'التقى الفعلان عند الفاصلة: الفعل المساعد haben في نهاية جملة weil، ثم mussten في الموقع 2 للجملة الرئيسية.',
        articleHint: 'der',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich gehe ins Bett, weil ich bin sehr müde.',
        correct: 'Ich gehe ins Bett, weil ich sehr müde bin.',
        whyArabic: 'weil أداة ربط لجملة فرعية (Nebensatz)، لذلك يجب نقل الفعل المصرف bin إلى آخر الجملة.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['أداة_ربط', 'فعل'],
      keywords: ['weil'],
      helperLabelArabic: 'أدوات ربط وأفعال من قاموسك لبناء جمل سببية بـ weil',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر الترتيب الصحيح لجملة السبب بعد (weil):',
        sentenceWithBlank: 'Er kauft ein Wörterbuch, weil ___ .',
        options: [
          'er lernt jetzt Deutsch',
          'er Deutsch jetzt lernt',
          'er jetzt Deutsch lernt',
          'lernt er jetzt Deutsch',
        ],
        correctIndex: 2,
        explanationArabic: 'بعد weil يأتي الفاعل (er) ثم الظرف (jetzt) والمفعول، وفي النهاية الفعل المصرف (lernt).',
      },
      {
        id: 'ex2',
        type: 'reorder',
        promptArabic: 'رتّب الجملة المبدوءة بـ Weil:',
        arabicMeaning: 'لأن الجو حار جداً اليوم، نذهب إلى المسبح.',
        tokens: ['Weil', 'es', 'heute', 'sehr', 'heiß', 'ist,', 'gehen', 'wir', 'ins', 'Schwimmbad.'],
        correctSentence: 'Weil es heute sehr heiß ist, gehen wir ins Schwimmbad.',
        explanationArabic: 'بعد جملة weil المحتلة للموقع الأول يأتي الفعل الرئيسي gehen مباشرة بعد الفاصلة.',
      },
    ],
  },

  {
    id: 'a2_66_nebensatz_dass',
    order: 66,
    level: 'A2',
    category: 'nebensaetze',
    titleArabic: 'الجملة باستخدام أنَّ',
    titleGerman: 'Nebensatz mit dass',
    summaryArabic: 'تُربط أداة الربط dass (بمعنى «أنَّ») جملةً فرعيةً تكمل أفعال الرأي والمعرفة والشعور والقول (مثل glauben, denken, wissen, hoffen, finden) وتضع الفعل المصرف في النهاية.',
    keyFormula: 'فعل رأي/قول/شعور (ich glaube / es ist gut) + , + dass + فاعل + ... + الفعل المصرف',
    explanationPoints: [
      {
        heading: 'متى نستخدم dass (بـ ss) مقابل das (بـ s واحدة)؟',
        body: 'dass بحرفين ss هي أداة ربط تعني «أنَّ» ولا تحل محل اسم: Ich weiß, dass er heute kommt. أما das بحرف s واحدة فهي أداة تعريف أو إشارة أو وصل («الذي/هذا»): Das Buch, das hier liegt. اختبار سريع: إذا استطعت استبدالها بـ dieses أو welches فهي das؛ وإلا فهي dass!',
      },
      {
        heading: 'أشهر التعبيرات التي تتبعها جملة dass',
        body: '• أفعال القول والفكر: sagen, meinen, denken, glauben, wissen, verstehen, hören, lesen. • أفعال الشعور والتمني: hoffen, sich freuen, finden, ärgern. • تعبيرات عامة: Es ist wichtig / schade / gut / klar, dass... (من المهم / من المؤسف / من الواضح أن...).',
      },
      {
        heading: 'متى نستخدم dass ومتى نستخدم Infinitiv mit zu؟',
        body: 'عندما يختلف فاعل الجملة الأولى عن فاعل الثانية نستخدم dass وجوباً (Ich hoffe, dass du bald gesund wirst). أما إذا اتحد الفاعل في الجملتين فيمكن استخدام zu + Infinitiv (Ich hoffe, bald anzukommen) أو dass أيضاً.',
      },
    ],
    tables: [
      {
        titleArabic: 'التعبيرات الشائعة مع الجملة الفرعية dass',
        headers: ['الجملة الرئيسية', 'أداة الربط', 'الجملة الفرعية (الفعل في النهاية)'],
        rows: [
          [{ text: 'Ich glaube / denke,' }, { text: 'dass', highlight: true }, { text: 'der Kurs sehr nützlich ist.' }],
          [{ text: 'Wir hoffen,' }, { text: 'dass', highlight: true }, { text: 'du am Samstag mitkommen kannst.' }],
          [{ text: 'Es freut mich,' }, { text: 'dass', highlight: true }, { text: 'ihr die Prüfung bestanden habt.' }],
          [{ text: 'Es ist schade,' }, { text: 'dass', highlight: true }, { text: 'das Wetter so schlecht bleibt.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Meine Kollegin hat mir erzählt, dass sie im September nach Wien umzieht.',
        arabic: 'أخبرتني زميلتي أنها ستنتقل في سبتمبر إلى فيينا.',
        highlightToken: ', dass ... umzieht',
        grammarNote: 'الفعل المنفصل umziehen التحم مجدداً في نهاية الجملة الفرعية: umzieht.',
        articleHint: 'die',
      },
      {
        german: 'Es ist wirklich wichtig, dass wir jeden Tag neue Wörter wiederholen.',
        arabic: 'من المهم حقاً أن نراجع كلمات جديدة كل يوم.',
        highlightToken: ', dass ... wiederholen',
        grammarNote: 'تعبير Es ist wichtig متبوع بجملة dass للتعبير عن ضرورة عامة.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich weiß, das du morgen keine Zeit hast.',
        correct: 'Ich weiß, dass du morgen keine Zeit hast.',
        whyArabic: 'هنا المعنى «أنك» (أداة ربط) وليس اسم إشارة أو وصل، فتُكتب بـ ss: dass.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['فعل', 'أداة_ربط'],
      keywords: ['glaub', 'denk', 'hoff', 'mein', 'wiss', 'dass'],
      helperLabelArabic: 'أفعال الرأي والتمني من قاموسك لبناء جمل مع dass',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر بين (dass) و (das) في الفراغين:',
        sentenceWithBlank: 'Ich finde es toll, ___ du ___ Problem so schnell gelöst hast.',
        options: ['das / dass', 'dass / das', 'dass / dass', 'das / das'],
        correctIndex: 1,
        explanationArabic: 'الأولى أداة ربط بمعنى «أنَّ» (dass)، والثانية أداة تعريف للاسم المحايد das Problem.',
      },
      {
        id: 'ex2',
        type: 'reorder',
        promptArabic: 'رتّب الجملة مع الفعل الناقص في نهاية جملة dass:',
        arabicMeaning: 'آمل أن تستطيع زيارتنا قريباً.',
        tokens: ['Ich', 'hoffe,', 'dass', 'du', 'uns', 'bald', 'besuchen', 'kannst.'],
        correctSentence: 'Ich hoffe, dass du uns bald besuchen kannst.',
        explanationArabic: 'في نهاية الجملة الفرعية يوضع المصدر besuchen أولاً ثم الفعل الناقص المصرف kannst آخراً.',
      },
    ],
  },

  {
    id: 'a2_67_nebensatz_wenn',
    order: 67,
    level: 'A2',
    category: 'nebensaetze',
    titleArabic: 'الجملة الشرطية والزمنية',
    titleGerman: 'Nebensatz mit wenn',
    summaryArabic: 'تؤدي أداة الربط wenn وظيفتين أساسيتين: 1) الشرط بمعنى «إذا / لو» (في الحاضر والمستقبل أو الافتراض)، 2) الزمن بمعنى «عندما / كلما» للأحداث المتكررة أو المستقبلية.',
    keyFormula: 'wenn + فاعل + ... + الفعل في النهاية  ←  للحاضر والمستقبل، وللتكرار في الماضي (immer wenn)',
    explanationPoints: [
      {
        heading: 'المعنى الأول: wenn الشرطية (Konditional: إذا / لو)',
        body: 'تُعبّر عن شرط لإتمام حدث آخر في الحاضر أو المستقبل: Wenn ich Zeit habe, rufe ich dich an (إذا كان لدي وقت، سأتصل بك). ويمكن تعزيزها بـ dann في الجملة الرئيسية: Wenn es regnet, dann bleiben wir zu Hause.',
      },
      {
        heading: 'المعنى الثاني: wenn الزمنية للتكرار في الماضي أو المستقبل (Temporal: كلما / عندما)',
        body: 'في الحاضر والمستقبل: Wenn der Sommer kommt, fahren wir ans Meer (عندما يأتي الصيف نسافر للبحر). وفي الماضي تُستخدم wenn فقط للأحداث المتكررة أكثر من مرة (مع كلمات مثل immer, jedes Mal, oft): Immer wenn ich meine Oma besuchte, backte sie einen Kuchen (كلما زرتُ جدتي كانت تخبز كعكة).',
      },
      {
        heading: 'الفرق الأساسي بين wenn و ob',
        body: 'يخلط المتعلمون أحياناً بين wenn و ob: wenn تعني «إذا / عندما» للشرط أو الوقت؛ أما ob فتعني «ما إذا / هل» داخل الأسئلة غير المباشرة فقط (Ich weiß nicht, ob er kommt).',
      },
    ],
    tables: [
      {
        titleArabic: 'معاني واستخدامات الجملة الفرعية مع wenn',
        headers: ['الاستخدام', 'الزمن', 'مثال واضح'],
        rows: [
          [{ text: 'شرط في الحاضر/المستقبل' }, { text: 'Präsens / Futur' }, { text: 'Wenn du fleißig übst, bestehst du den Test.', highlight: true }],
          [{ text: 'حدث مستقبلي (عندما)' }, { text: 'Präsens' }, { text: 'Ruf mich an, wenn du am Bahnhof ankommst!', highlight: true }],
          [{ text: 'حدث متكرر في الماضي (كلما)' }, { text: 'Präteritum / Perfekt (+ immer)' }, { text: 'Immer wenn ich Zeit hatte, ging ich ins Kino.', highlight: true }],
          [{ text: 'شرط افتراضي غير واقعي' }, { text: 'Konjunktiv II' }, { text: 'Wenn ich ein Auto hätte, würde ich fahren.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Wenn ich morgens aufwache, trinke ich als Erstes ein großes Glas Wasser.',
        arabic: 'عندما أستيقظ صباحاً، أشرب أول شيء كوب ماء كبيراً.',
        highlightToken: 'Wenn ... aufwache, trinke',
        grammarNote: 'عادة متكررة في الحاضر ← wenn + الفعل المنفصل مدمجاً (aufwache).',
        articleHint: 'das',
      },
      {
        german: 'Du kannst meine Jacke nehmen, wenn dir heute Abend kalt ist.',
        arabic: 'يمكنك أخذ سترتي إذا شعرت بالبرد مساء اليوم.',
        highlightToken: ', wenn ... kalt ist',
        grammarNote: 'جملة شرط في آخر الجملة؛ تبقى الفاصلة إلزامية والفعل ist في النهاية.',
        articleHint: 'die',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Wenn ich gestern nach Berlin gefahren bin, habe ich meinen Onkel besucht.',
        correct: 'Als ich gestern nach Berlin gefahren bin, habe ich meinen Onkel besucht.',
        whyArabic: 'للحدث الذي وقع مرة واحدة في الماضي نستخدم als وليس wenn!',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['أداة_ربط', 'فعل'],
      keywords: ['wenn'],
      helperLabelArabic: 'أفعال وظروف من قاموسك لصياغة جمل شرطية وزمنية بـ wenn',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر الأداة المناسبة لحدث متكرر في الطفولة (jedes Mal):',
        sentenceWithBlank: 'Jedes Mal, ___ wir ans Meer fuhren, spielten wir Volleyball.',
        options: ['als', 'wenn', 'ob', 'weil'],
        correctIndex: 1,
        explanationArabic: 'التكرار في الماضي (jedes Mal / immer) يتطلب wenn وليس als.',
      },
      {
        id: 'ex2',
        type: 'reorder',
        promptArabic: 'رتّب الجملة الشرطية المبدوءة بـ Wenn:',
        arabicMeaning: 'إذا وصلت الحافلة في موعدها، نصل إلى العمل مبكراً.',
        tokens: ['Wenn', 'der', 'Bus', 'pünktlich', 'kommt,', 'sind', 'wir', 'früh', 'bei', 'der', 'Arbeit.'],
        correctSentence: 'Wenn der Bus pünktlich kommt, sind wir früh bei der Arbeit.',
        explanationArabic: 'تبدأ جملة wenn وينتهي فعلها (kommt) قبل الفاصلة، ثم يأتي الفعل الرئيسي sind مباشرة بعد الفاصلة.',
      },
    ],
  },

  {
    id: 'a2_68_nebensatz_als',
    order: 68,
    level: 'A2',
    category: 'nebensaetze',
    titleArabic: 'الجملة الزمنية في الماضي',
    titleGerman: 'Nebensatz mit als',
    summaryArabic: 'تُستخدم أداة الربط الزمنية als (بمعنى «عندما» في الماضي) حصرياً لحدث وقع مرة واحدة وانتهى في الماضي، أو لمرحلة عمرية ماضية مثل الطفولة والشباب.',
    keyFormula: 'als + فاعل + ... + فعل ماضٍ (Präteritum / Perfekt)  ←  مرة واحدة في الماضي فقط (أو مرحلة عمرية منتهية)',
    explanationPoints: [
      {
        heading: 'القاعدة الذهبية للتفريق بين als و wenn في الماضي',
        body: 'اسأل نفسك: هل الحدث وقع مرة واحدة فقط (أو مرحلة مستمرة واحدة مثل الطفولة: Als ich ein Kind war)? ← استخدم als! هل تكرر عدة مرات (كنا كل صيف/كل أحد/كلما...)? ← استخدم wenn (وغالباً مع immer wenn)!',
      },
      {
        heading: 'أمثلة حاسمة للمراحل العمرية والتحولات الفردية',
        body: '• Als ich 10 Jahre alt war, lernte ich schwimmen (العمر العاشرة يقع مرة واحدة!). • Als wir letztes Jahr in Paris waren... (تلك الزيارة المحددة). • Als das Telefon klingelte, war ich gerade unter der Dusche (رن الهاتف تلك المرة).',
      },
      {
        heading: 'زمن الجملة مع als',
        body: 'لأن als مرتبطة بالماضي فقط، يجب أن يكون فعل جملة als وفعل الجملة الرئيسية كلاهما في الماضي (Präteritum أو Perfekt) — ولا تأتي als الزمنية أبداً مع المضارع أو المستقبل!',
      },
    ],
    tables: [
      {
        titleArabic: 'مقارنة شاملة: متى نستخدم als ومتى نستخدم wenn (بمعنى عندما)؟',
        headers: ['الزمن / الحالة', 'الأداة الصحيحة', 'مثال واضح'],
        rows: [
          [{ text: 'الحاضر والمستقبل دائماً' }, { text: 'wenn', highlight: true }, { text: 'Wenn ich morgen ankomme, schreibe ich dir.' }],
          [{ text: 'حدث متكرر في الماضي (كلما/دائماً)' }, { text: 'wenn (immer wenn)', highlight: true }, { text: 'Immer wenn es schneite, bauten wir einen Schneemann.' }],
          [{ text: 'حدث لمرة واحدة في الماضي' }, { text: 'als', highlight: true }, { text: 'Als ich gestern nach Hause kam, schlief er schon.' }],
          [{ text: 'مرحلة عمرية / زمنية سابقة' }, { text: 'als', highlight: true }, { text: 'Als ich Student war, wohnte ich in einem Wohnheim.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Als ich vor drei Jahren nach Deutschland kam, sprach ich noch kaum ein Wort Deutsch.',
        arabic: 'عندما جئت إلى ألمانيا قبل ثلاث سنوات، لم أكن أتحدث كلمة ألمانية واحدة تقريباً.',
        highlightToken: 'Als ... kam, sprach',
        grammarNote: 'المجيء لألمانيا قبل 3 سنوات حدث فردي لمرة واحدة في الماضي ← als + Präteritum.',
      },
      {
        german: 'Wir haben uns sehr gefreut, als wir die gute Nachricht gehört haben.',
        arabic: 'فرحنا كثيراً عندما سمعنا الخبر السار.',
        highlightToken: ', als ... gehört haben',
        grammarNote: 'حدث لمرة واحدة في الماضي باستخدام Perfekt مع الفعل المساعد haben في النهاية.',
        articleHint: 'die',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Als ich nächste Woche Urlaub habe, fahre ich weg.',
        correct: 'Wenn ich nächste Woche Urlaub habe, fahre ich weg.',
        whyArabic: 'als الزمنية لا تُستخدم مع الحاضر أو المستقبل إطلاقاً؛ نستخدم wenn.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['أداة_ربط', 'فعل'],
      keywords: ['als'],
      helperLabelArabic: 'أفعال في الماضي وأدوات ربط من قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر الأداة الصحيحة لحدث الطفولة الفردي (als Kind):',
        sentenceWithBlank: '___ mein Vater jung war, hatte er lange Haare.',
        options: ['Wenn', 'Als', 'Ob', 'Während'],
        correctIndex: 1,
        explanationArabic: 'فترة الشباب/الطفولة مرحلة عمرية ماضية واحدة ← نستخدم Als.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'اختر بين (als) و (wenn) في الجملة:',
        sentenceWithBlank: '___ das Konzert gestern begann, waren alle Plätze besetzt.',
        options: ['Wenn', 'Als', 'Wann', 'Ob'],
        correctIndex: 1,
        explanationArabic: 'بداية الحفل أمس (gestern) حدث لمرة واحدة في الماضي، لذلك نستخدم Als (وليس Wann الاستفهامية أو Wenn).',
      },
    ],
  },

  {
    id: 'a2_69_nebensatz_ob',
    order: 69,
    level: 'A2',
    category: 'nebensaetze',
    titleArabic: 'الجملة باستخدام ما إذا',
    titleGerman: 'Nebensatz mit ob',
    summaryArabic: 'تُستخدم أداة الربط ob (ما إذا / إن كان) لتحويل أسئلة «نعم/لا» (Ja/Nein-Fragen) إلى جمل فرعية غير مباشرة تعبّر عن الشك أو الاستفسار أو عدم اليقين.',
    keyFormula: 'لا أعرف/أسأل/أشك (Ich weiß nicht / Er fragt) + , + ob + فاعل + ... + الفعل المصرف',
    explanationPoints: [
      {
        heading: 'متى نستخدم ob بدلاً من dass؟',
        body: 'نستخدم dass عندما نكون متأكدين من معلومة أو نعبر عن رأي واضح: Ich weiß, dass er kommt (أعرف أنه سيأتي). ونستخدم ob عندما لا نعرف الجواب (نعم أم لا؟) أو عند نقل سؤال مغلق: Ich weiß nicht, ob er kommt (لا أعرف ما إذا كان سيأتي).',
      },
      {
        heading: 'تحويل سؤال Ja/Nein المباشر إلى جملة ob',
        body: 'السؤال المباشر: Kommt der Zug pünktlich? (الفعل في الموقع 1). عند تحويله لجملة غير مباشرة بعد Können Sie mir sagen، نضع الفاصلة ثم ob ثم الفاعل ثم الباقي والفعل المصرف في النهاية: Können Sie mir sagen, ob der Zug pünktlich kommt?',
      },
      {
        heading: 'انتبه: لا تخلط بين ob و wenn!',
        body: 'في العربية قد نقول «لا أعرف إذا كان سيأتي»، فيخطئ البعض ويضع wenn! القاعدة الصارمة في الألمانية: بعد أفعال السؤال والشك والمعرفة (fragen, wissen, prüfen, nicht sicher sein) نستخدم ob دائماً وليس wenn!',
      },
    ],
    tables: [
      {
        titleArabic: 'تحويل الأسئلة المغلقة إلى جمل فرعية بـ ob',
        headers: ['السؤال المباشر (Ja/Nein)', 'الجملة غير المباشرة باستخدام ob'],
        rows: [
          [{ text: 'Ist das Museum heute geöffnet?' }, { text: 'Ich weiß nicht, ob das Museum heute geöffnet ist.', highlight: true }],
          [{ text: 'Hat Anna die E-Mail gelesen?' }, { text: 'Ich frage sie, ob sie die E-Mail gelesen hat.', highlight: true }],
          [{ text: 'Kann man hier mit Karte zahlen?' }, { text: 'Können Sie mir sagen, ob man hier mit Karte zahlen kann?', highlight: true }],
        ],
      },
    ],
    examples: [
      {
        german: 'Ich bin mir noch nicht sicher, ob ich am Wochenende Zeit habe.',
        arabic: 'لستُ متأكداً بعدُ ما إذا كان لدي وقت في عطلة نهاية الأسبوع.',
        highlightToken: ', ob ... Zeit habe',
        grammarNote: 'عدم اليقين (nicht sicher sein) يتطلب ob مع وضع الفعل habe في النهاية.',
        articleHint: 'die',
      },
      {
        german: 'Der Arzt fragt den Patienten, ob er regelmäßig Medikamente nimmt.',
        arabic: 'يسأل الطبيب المريضَ ما إذا كان يتناول أدويةً بانتظام.',
        highlightToken: ', ob ... nimmt',
        grammarNote: 'نقل سؤال مغلق بعد fragen باستخدام ob.',
        articleHint: 'der',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Kannst du mir sagen, wenn der Bus schon abgefahren ist?',
        correct: 'Kannst du mir sagen, ob der Bus schon abgefahren ist?',
        whyArabic: 'للشك والاستفسار بنعم/لا («ما إذا كان») نستخدم ob وليس wenn.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['فعل', 'أداة_ربط'],
      keywords: ['frag', 'wiss', 'sicher', 'ob'],
      helperLabelArabic: 'أفعال السؤال واليقين من قاموسك لبناء جمل بـ ob',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر أداة الربط الصحيحة للتعبير عن الشك وعدم المعرفة:',
        sentenceWithBlank: 'Es ist noch unklar, ___ das Konzert wegen des Regens stattfindet.',
        options: ['dass', 'wenn', 'ob', 'weil'],
        correctIndex: 2,
        explanationArabic: 'بسبب وجود unklar (غير واضح: نعم أم لا)، نستخدم ob.',
      },
      {
        id: 'ex2',
        type: 'reorder',
        promptArabic: 'رتّب السؤال غير المباشر التالي:',
        arabicMeaning: 'هل تعرف ما إذا كان يوجد هنا مخبز قريب؟',
        tokens: ['Weißt', 'du,', 'ob', 'es', 'hier', 'eine', 'Bäckerei', 'gibt?'],
        correctSentence: 'Weißt du, ob es hier eine Bäckerei gibt?',
        explanationArabic: 'بعد الفاصلة نبدأ بـ ob ويذهب الفعل gibt إلى نهاية السؤال غير المباشر.',
      },
    ],
  },

  {
    id: 'a2_70_nebensatz_obwohl',
    order: 70,
    level: 'A2',
    category: 'nebensaetze',
    titleArabic: 'الجملة باستخدام رغم أن',
    titleGerman: 'Nebensatz mit obwohl',
    summaryArabic: 'تُعبّر أداة الربط obwohl (بالرغم من أن) عن تناقض غير متوقع بين حدثين: السبب موجود لكن النتيجة تأتي عكس المتوقع تماماً، ويذهب فعل جملة obwohl للنهاية.',
    keyFormula: 'obwohl + فاعل + ... + الفعل في النهاية  |  النتيجة عكس المتوقع (تُكافئ الجملة الرئيسية بـ trotzdem أو حرف الجر trotz)',
    explanationPoints: [
      {
        heading: 'العلاقة المنطقية لـ obwohl (التنازل / التناقض)',
        body: 'في جملة السبب الطبيعي (weil) النتيجة منطقية: Weil ich krank bin, bleibe ich im Bett. أما في جملة التناقض (obwohl) فالنتيجة معاكسة: Obwohl ich krank bin, gehe ich zur Arbeit (بالرغم من أنني مريض، أذهب إلى العمل).',
      },
      {
        heading: 'ترتيب الجملة عند وضع obwohl في البداية أو في الوسط',
        body: '• في الوسط: Er kauft das Auto, obwohl es sehr teuer ist. • في البداية (يؤكد على المفاجأة): Obwohl es sehr teuer ist, kauft er das Auto (الفعل kauft يأتي مباشرة بعد الفاصلة!).',
      },
      {
        heading: 'المعادلات الثلاث المهمة في A2 للتعبير عن نفس الفكرة',
        body: '1) جملة فرعية بـ obwohl: Obwohl es regnet, gehe ich raus. 2) جملتان رئيسيتان بـ trotzdem: Es regnet. Trotzdem gehe ich raus. 3) جار ومجرور بـ trotz + Genitiv: Trotz des Regens gehe ich raus.',
      },
    ],
    tables: [
      {
        titleArabic: 'مقارنة طرق التعبير عن التناقض في A2 (obwohl / trotzdem / trotz)',
        headers: ['الأداة', 'نوع التركيب', 'موضع الفعل', 'مثال'],
        rows: [
          [{ text: 'obwohl', highlight: true }, { text: 'أداة ربط فرعية (Nebensatz)' }, { text: 'في نهاية جملتها' }, { text: 'Obwohl er wenig Zeit hat, hilft er mir.' }],
          [{ text: 'trotzdem' }, { text: 'رابط رئيسي (Hauptsatz)' }, { text: 'الموقع 2 مباشرة بعد trotzdem' }, { text: 'Er hat wenig Zeit. Trotzdem hilft er mir.' }],
          [{ text: 'trotz + Genitiv' }, { text: 'حرف جر + اسم' }, { text: 'الموقع 2 بعد العبارة كاملة' }, { text: 'Trotz der wenigen Zeit hilft er mir.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Sie spricht schon sehr gut Deutsch, obwohl sie erst seit sechs Monaten hier wohnt.',
        arabic: 'إنها تتحدث الألمانية بشكل جيد جداً بالفعل، رغم أنها تسكن هنا منذ ستة أشهر فقط.',
        highlightToken: ', obwohl ... wohnt',
        grammarNote: 'جملة تناقض بـ obwohl تضع الفعل wohnt في النهاية.',
      },
      {
        german: 'Obwohl der Wecker pünktlich geklingelt hat, habe ich heute verschlafen.',
        arabic: 'رغم أن المنبّه رنّ في موعده، إلا أنني راحت عليّ نومة اليوم.',
        highlightToken: 'geklingelt hat, habe',
        grammarNote: 'تم تقديم obwohl في البداية؛ لاحظ أن الفعلين (hat و habe) التقيا عند الفاصلة.',
        articleHint: 'der',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Obwohl es kalt ist, aber ich gehe spazieren.',
        correct: 'Obwohl es kalt ist, gehe ich spazieren.',
        whyArabic: 'لا نجمع بين obwohl و aber في نفس الجملة! إذا بدأت بـ obwohl فيكفي الفعل الرئيسي بعد الفاصلة مباشرة.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['أداة_ربط', 'فعل'],
      keywords: ['obwohl', 'trotzdem'],
      helperLabelArabic: 'أدوات ربط وأفعال من قاموسك لبناء جمل التناقض',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر أداة الربط المنطقية الصحيحة للمعنى (نتيجة عكس المتوقع):',
        sentenceWithBlank: 'Er hat den Marathon beendet, ___ sein Knie wehgetan hat.',
        options: ['weil', 'obwohl', 'damit', 'dass'],
        correctIndex: 1,
        explanationArabic: 'إنهاء الماراثون رغم ألم الركبة نتيجة عكس المتوقع ← obwohl.',
      },
      {
        id: 'ex2',
        type: 'reorder',
        promptArabic: 'رتّب جملة التناقض المبدوءة بـ Obwohl:',
        arabicMeaning: 'رغم أن التمرين كان صعباً، حللناه بسرعة.',
        tokens: ['Obwohl', 'die', 'Übung', 'schwer', 'war,', 'haben', 'wir', 'sie', 'schnell', 'gelöst.'],
        correctSentence: 'Obwohl die Übung schwer war, haben wir sie schnell gelöst.',
        explanationArabic: 'تنتهي جملة obwohl بالفعل war قبل الفاصلة، ويتبعه المساعد haben في الموقع الثاني للجملة الرئيسية.',
      },
    ],
  },

  {
    id: 'a2_71_nebensatz_damit',
    order: 71,
    level: 'A2',
    category: 'nebensaetze',
    titleArabic: 'الجملة التي تعبر عن الهدف',
    titleGerman: 'Nebensatz mit damit',
    summaryArabic: 'تُعبّر أداة الربط damit (لكي / من أجل أن) عن الغاية والهدف (Wozu?)، وتُستخدم خصوصاً عندما يختلف فاعل الجملة الأولى عن فاعل الجملة الثانية، وتضع الفعل في النهاية.',
    keyFormula: 'الجملة الرئيسية + , + damit + فاعل (جديد غالباً) + ... + الفعل في النهاية  (أو um ... zu عند وحدة الفاعل)',
    explanationPoints: [
      {
        heading: 'متى نستخدم damit؟ (شرط الفاعلين المختلفين غالباً)',
        body: 'عندما يقوم شخص بفعل لكي يحقق شخص آخر (أو شيء آخر) النتيجة: Die Lehrerin erklärt das langsam, damit alle Schüler es verstehen (تشرح المعلمة ببطء لكي يفهمه جميع الطلاب). هنا الفاعل الأول Die Lehrerin والفاعل الثاني alle Schüler ← نستخدم damit وجوباً!',
      },
      {
        heading: 'الفرق الحاسم بين damit و um ... zu',
        body: '1) إذا كان الفاعل مختلفاً في الجملتين: يُمنع استخدام um ... zu ويجب استخدام damit. 2) إذا كان الفاعل واحداً في الجملتين: يفضل الألمان الاختصار بـ um ... zu (Ich lerne Deutsch, um in Berlin zu arbeiten)، مع جواز damit أيضاً (..., damit ich in Berlin arbeite).',
      },
      {
        heading: 'انتبه: لا نضع الأفعال الناقصة مثل wollen أو sollen مع damit غالباً',
        body: 'لأن damit نفسها تحمل معنى القصد والإرادة، فلا نكرر wollen داخلها! نقول: Ich gebe dir das Geld, damit du ein Ticket kaufst (وليس: damit du kaufen willst).',
      },
    ],
    tables: [
      {
        titleArabic: 'اختيار الأداة المناسبة للتعبير عن الهدف: damit مقابل um … zu',
        headers: ['حالة الفاعل', 'الأداة المناسبة', 'مثال'],
        rows: [
          [{ text: 'نفس الفاعل في الجملتين (A = A)' }, { text: 'um ... zu + Infinitiv (أو damit)', highlight: true }, { text: 'Ich spare Geld, um ein neues Fahrrad zu kaufen.' }],
          [{ text: 'فاعلان مختلفان (A ≠ B)' }, { text: 'damit + فاعل B + ... + فعل', highlight: true }, { text: 'Meine Eltern geben mir Geld, damit ich ein Fahrrad kaufe.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Ich schicke dir die Adresse per Nachricht, damit du das Café leicht findest.',
        arabic: 'أرسل لك العنوان برسالة لكي تجد المقهى بسهولة.',
        highlightToken: ', damit du ... findest',
        grammarNote: 'الفاعل الأول ich والثاني du (مختلفان) ← damit إلزامية.',
        articleHint: 'das',
      },
      {
        german: 'Wir sprechen deutlich, damit auch die neuen Teilnehmer alles verstehen können.',
        arabic: 'نتحدث بوضوح لكي يستطيع المشاركون الجدد أيضاً فهم كل شيء.',
        highlightToken: ', damit ... verstehen können',
        grammarNote: 'يجوز استخدام können للتعبير عن الإمكانية في نهاية جملة damit.',
        articleHint: 'plural',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Der Vater arbeitet viel, um seine Familie ein gutes Leben zu haben.',
        correct: 'Der Vater arbeitet viel, damit seine Familie ein gutes Leben hat.',
        whyArabic: 'الفاعل الأول (Der Vater) يختلف عن الفاعل الثاني (seine Familie)، لذلك يجب استخدام damit.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['أداة_ربط', 'فعل'],
      keywords: ['damit'],
      helperLabelArabic: 'أفعال من قاموسك لبناء جمل الهدف والغاية بـ damit',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر أداة الهدف الصحيحة مع اختلاف الفاعلين (ich و mein Bruder):',
        sentenceWithBlank: 'Ich leihe meinem Bruder meinen Laptop, ___ er seine Präsentation vorbereiten kann.',
        options: ['um', 'damit', 'weil', 'ob'],
        correctIndex: 1,
        explanationArabic: 'لاختلاف الفاعلين (ich ≠ mein Bruder) ووجود فاعل مصرف (er)، نستخدم damit.',
      },
      {
        id: 'ex2',
        type: 'reorder',
        promptArabic: 'رتّب جملة الهدف التالية:',
        arabicMeaning: 'نفتح النافذة لكي يدخل هواء نقي إلى الغرفة.',
        tokens: ['Wir', 'öffnen', 'das', 'Fenster,', 'damit', 'frische', 'Luft', 'ins', 'Zimmer', 'kommt.'],
        correctSentence: 'Wir öffnen das Fenster, damit frische Luft ins Zimmer kommt.',
        explanationArabic: 'بعد الفاصلة تبدأ جملة damit وتضع الفعل kommt في آخر الجملة.',
      },
    ],
  },

  {
    id: 'a2_72_nebensatz_bevor',
    order: 72,
    level: 'A2',
    category: 'nebensaetze',
    titleArabic: 'الجملة باستخدام قبل أن',
    titleGerman: 'Nebensatz mit bevor',
    summaryArabic: 'تُربط أداة الربط الزمنية bevor (قبل أن) حدثين متتابعين في الزمن، بحيث يقع حدث الجملة الرئيسية أولاً ويقع حدث جملة bevor بعده، مع ذهاب الفعل لنهاية الجملة الفرعية.',
    keyFormula: 'الحدث الأول (جملة رئيسية) + , + bevor + الحدث الثاني (فاعل + ... + فعل في النهاية)',
    explanationPoints: [
      {
        heading: 'الترتيب الزمني للحدثين مع bevor',
        body: 'انتبه للمنطق الزمني: في جملة Bevor ich schlafe, putze ich mir die Zähne، الفعل الذي يحدث أولاً زمنياً هو تنظيف الأسنان (putze)، والفعل الذي يحدث ثانياً هو النوم (schlafe). لذلك bevor تسبق الحدث المتأخر زمنياً.',
      },
      {
        heading: 'توافق الأزمنة والمرونة في الموقع',
        body: 'غالباً ما يكون الفعلان في نفس الزمن (مضارع مع مضارع، أو ماضٍ مع ماضٍ). ويجوز تقديم جملة bevor في بداية الجملة، وعندها يبدأ الجزء الرئيسي بالفعل مباشرةً بعد الفاصلة.',
      },
      {
        heading: 'الفرق بين bevor (أداة ربط) و vor (حرف جر)',
        body: 'bevor هي أداة ربط تتطلب جملة كاملة بفعل مصرف في النهاية: Bevor der Unterricht beginnt, trinke ich Tee. أما vor فهي حرف جر يتطلب اسماً في الداتيف فقط: Vor dem Unterricht trinke ich Tee (بدون فعل وبدون فاصلة!).',
      },
    ],
    tables: [
      {
        titleArabic: 'التمييز بين أداة الربط bevor وحرف الجر vor',
        headers: ['الأداة', 'ما يأتي بعدها', 'موضع الفعل', 'مثال'],
        rows: [
          [{ text: 'bevor', highlight: true }, { text: 'جملة كاملة (فاعل + فعل)' }, { text: 'في نهاية الجملة الفرعية' }, { text: 'Bevor wir losfahren, prüfen wir die Reifen.' }],
          [{ text: 'vor', highlight: true }, { text: 'اسم في Dativ (بدون فعل)' }, { text: 'في الموقع الثاني مباشرة' }, { text: 'Vor der Abfahrt prüfen wir die Reifen.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Bevor du das Haus verlässt, solltest du alle Lichter ausmachen.',
        arabic: 'قبل أن تغادر المنزل، ينبغي عليك إطفاء جميع الأنوار.',
        highlightToken: 'Bevor ... verlässt, solltest',
        grammarNote: 'الأول زمنياً إطفاء الأنوار، والثاني مغادرة المنزل (في جملة bevor).',
        articleHint: 'das',
      },
      {
        german: 'Wir haben noch schnell gefrühstückt, bevor unser Zug abgefahren ist.',
        arabic: 'تناولنا الإفطار بسرعة قبل أن ينطلق قطارنا.',
        highlightToken: ', bevor ... abgefahren ist',
        grammarNote: 'الجملة الفرعية في Perfekt، والفعل المساعد ist في أقصى النهاية.',
        articleHint: 'der',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Vor wir essen, waschen wir die Hände.',
        correct: 'Bevor wir essen, waschen wir die Hände. (أو: Vor dem Essen waschen wir die Hände.)',
        whyArabic: 'قبل الجملة الكاملة التي فيها فاعل وفعل نستخدم bevor وليس حرف الجر vor.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['أداة_ربط', 'فعل'],
      keywords: ['bevor', 'vor'],
      helperLabelArabic: 'أفعال يومية من قاموسك لربط الأحداث المتسلسلة بـ bevor',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر بين أداة الربط (bevor) وحرف الجر (vor):',
        sentenceWithBlank: '___ du den Vertrag unterschreibst, lies ihn bitte genau durch!',
        options: ['Vor', 'Bevor', 'Seit', 'Während'],
        correctIndex: 1,
        explanationArabic: 'يوجد فاعل (du) وفعل مصرف في النهاية (unterschreibst)، إذن نحتاج أداة الربط bevor.',
      },
      {
        id: 'ex2',
        type: 'reorder',
        promptArabic: 'رتّب الجملة الزمنية التالية:',
        arabicMeaning: 'عليّ أن أشتري تذكرة قبل أن أركب القطار.',
        tokens: ['Ich', 'muss', 'eine', 'Fahrkarte', 'kaufen,', 'bevor', 'ich', 'einsteige.'],
        correctSentence: 'Ich muss eine Fahrkarte kaufen, bevor ich einsteige.',
        explanationArabic: 'في نهاية جملة bevor يلتحم الفعل المنفصل einsteigen في النهاية: einsteige.',
      },
    ],
  },

  {
    id: 'a2_73_nebensatz_waehrend',
    order: 73,
    level: 'A2',
    category: 'nebensaetze',
    titleArabic: 'الجملة باستخدام أثناء',
    titleGerman: 'Nebensatz mit während',
    summaryArabic: 'تُستخدم أداة الربط während (بينما / في أثناء أن) لربط حدثين متزامنين يستغرقان وقتاً في نفس اللحظة، ويذهب الفعل المصرف فيها إلى آخر الجملة.',
    keyFormula: 'während + فاعل + ... + الفعل المصرف (في النهاية)  ←  تزامن حدثين مستمرين',
    explanationPoints: [
      {
        heading: 'المعنى الزمني التزامني: حدثان بالتوازي',
        body: 'نستخدم während عندما يحدث الفعلان في الوقت نفسه خلال مدة زمنية متداخلة: Während ich koche, hört mein Bruder Musik (بينما أنا أطبخ، يستمع أخي للموسيقى). كلا الحدثين مستمر في الزمن نفسه.',
      },
      {
        heading: 'المعنى الإضافي في A2: التباين والمقارنة',
        body: 'أحياناً تأتي während للمقارنة بين شخصين أو حالين متعاكسين: Während ich gern früh aufstehe, schläft meine Schwester am liebsten bis Mittag (بينما أحب الاستيقاظ مبكراً، تفضل أختي النوم حتى الظهيرة).',
      },
      {
        heading: 'الفرق بين während كأداة ربط و während كحرف جر',
        body: 'تأتي während في الألمانية بالوظيفتين! إذا تلاها جملة فيها فعل (Während wir warten, ...) فهي أداة ربط وتضع الفعل في النهاية. وإذا تلاها اسم فقط بدون فعل (Während der Pause ...) فهي حرف جر وتأخذ حالة Genitiv!',
      },
    ],
    tables: [
      {
        titleArabic: 'استخدام während كأداة ربط فرعية مقابل حرف جر',
        headers: ['الوظيفة', 'التركيب', 'مثال'],
        rows: [
          [{ text: 'أداة ربط (Nebensatz)' }, { text: 'während + فاعل + ... + فعل', highlight: true }, { text: 'Während ich lerne, trinke ich oft Tee.' }],
          [{ text: 'حرف جر (Präposition + Gen)' }, { text: 'während + des / der + اسم', highlight: true }, { text: 'Während des Lernens trinke ich oft Tee.' }],
          [{ text: 'أداة ربط للتباين' }, { text: 'Während A ..., B ...' }, { text: 'Während Berlin groß ist, ist Weimar ruhig.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Während wir auf den Arzt gewartet haben, haben wir eine Zeitschrift gelesen.',
        arabic: 'بينما كنا ننتظر الطبيب، قرأنا مجلةً.',
        highlightToken: 'Während ... gewartet haben, haben',
        grammarNote: 'حدثان استمرا معاً في الماضي باستخدام Perfekt.',
        articleHint: 'die',
      },
      {
        german: 'Mach bitte nicht so viel Lärm, während dein Vater im Homeoffice arbeitet.',
        arabic: 'من فضلك لا تُحدث كل هذا الضجيج بينما يعمل والدك من المنزل.',
        highlightToken: ', während ... arbeitet',
        grammarNote: 'الفعل arbeitet ذهب إلى آخر جملة während.',
        articleHint: 'der',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Während ich lese das Buch, schläft die Katze.',
        correct: 'Während ich das Buch lese, schläft die Katze.',
        whyArabic: 'während كأداة ربط تجعل الجملة فرعية، لذلك ينتقل الفعل lese إلى نهاية الجملة قبل الفاصلة.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['أداة_ربط', 'فعل'],
      keywords: ['während'],
      helperLabelArabic: 'أفعال متزامنة من قاموسك لربطها بـ während',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر أداة الربط الصحيحة للتزامن بين الفعلين:',
        sentenceWithBlank: '___ sie durch den Park joggte, hörte sie ein Hörbuch.',
        options: ['Bevor', 'Während', 'Bis', 'Ob'],
        correctIndex: 1,
        explanationArabic: 'الركض والاستماع للكتاب الصوتي يحدثان في نفس الوقت ← Während.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'اختر الجملة الصحيحة نحوياً:',
        sentenceWithBlank: '___',
        options: [
          'Während er kocht das Mittagessen, decke ich den Tisch.',
          'Während er das Mittagessen kocht, decke ich den Tisch.',
          'Während des Mittagessen kocht, decke ich den Tisch.',
          'Während er das Mittagessen kocht, ich decke den Tisch.',
        ],
        correctIndex: 1,
        explanationArabic: 'في الجملة الفرعية يأتي kocht في النهاية، ثم بعد الفاصلة يأتي الفعل الرئيسي decke مباشرة.',
      },
    ],
  },

  {
    id: 'a2_74_nebensatz_bis',
    order: 74,
    level: 'A2',
    category: 'nebensaetze',
    titleArabic: 'الجملة باستخدام حتى',
    titleGerman: 'Nebensatz mit bis',
    summaryArabic: 'تُحدد أداة الربط bis (حتى / إلى أن) نقطة النهاية الزمنية التي ينتهي عندها حدث الجملة الرئيسية بوقوع الحدث في جملة bis، وتضع الفعل في نهاية الجملة.',
    keyFormula: 'حدث مستمر + , + bis + فاعل + ... + الفعل في النهاية  (تحديد سقف زمني للفعل الأول)',
    explanationPoints: [
      {
        heading: 'معنى bis الزمني وحدود الفعل',
        body: 'يستمر الحدث في الجملة الرئيسية حتى اللحظة التي يتحقق فيها الحدث الثاني: Ich warte hier, bis der Regen aufhört (أنتظر هنا حتى يتوقف المطر). بمجرد أن يتوقف المطر، ينتهي الانتظار.',
      },
      {
        heading: 'تصريف الأفعال والبساطة في الزمن',
        body: 'كما في العربية، نستخدم الزمن المضارع غالباً في جملة bis حتى لو كانت تشير للمستقبل (Warte, bis ich zurückkomme)، أما في الماضي فيتطابق مع سياق القصة (Er übte jeden Tag, bis er das Stück perfekt spielte).',
      },
      {
        heading: 'الفرق بين bis كحرف جر و bis كأداة ربط',
        body: 'مثل während، إذا جاء بعد bis اسم/وقت بدون فعل فهي حرف جر (bis morgen / bis 18 Uhr / bis zum Wochenende)، وإذا جاء بعدها جملة كاملة بفعل فهي أداة ربط فرعية تضع الفعل في النهاية (bis wir uns wiedersehen).',
      },
    ],
    tables: [
      {
        titleArabic: 'التمييز بين bis كأداة ربط فرعية و bis كحرف جر',
        headers: ['الدور النحوي', 'البنية', 'مثال'],
        rows: [
          [{ text: 'أداة ربط (Nebensatz)', highlight: true }, { text: '..., bis + فاعل + ... + فعل' }, { text: 'Wir bleiben hier, bis der Arzt uns ruft.' }],
          [{ text: 'في البداية (نادر لكن صحيح)' }, { text: 'Bis ..., فعل رئيسي + فاعل' }, { text: 'Bis die Suppe fertig ist, decken wir den Tisch.' }],
          [{ text: 'حرف جر (بدون فعل)' }, { text: 'bis + وقت/مكان (أو bis zu + Dat)' }, { text: 'Ich arbeite heute bis 17 Uhr / bis zum Abend.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Bleib bitte sitzen, bis die Ampel wieder grün wird!',
        arabic: 'ابقَ جالساً من فضلك حتى تصبح إشارة المرور خضراء مجدداً!',
        highlightToken: ', bis ... grün wird',
        grammarNote: 'فعل الصيرورة wird يقع في نهاية الجملة الفرعية بعد bis.',
        articleHint: 'die',
      },
      {
        german: 'Es hat fast zwei Stunden gedauert, bis das Internet wieder funktionierte.',
        arabic: 'استغرق الأمر قرابة ساعتين حتى عاد الإنترنت للعمل من جديد.',
        highlightToken: ', bis ... funktionierte',
        grammarNote: 'الانتظار المستمر انتهى عندما عاد الإنترنت للعمل.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich lerne weiter, bis ich kann gut Deutsch sprechen.',
        correct: 'Ich lerne weiter, bis ich gut Deutsch sprechen kann.',
        whyArabic: 'bis أداة ربط فرعية، لذلك يذهب الفعل الناقص المصرف kann إلى نهاية الجملة بعد المصدر.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['أداة_ربط', 'فعل'],
      keywords: ['bis'],
      helperLabelArabic: 'أفعال من قاموسك لتحديد نهايتها الزمنية باستخدام bis',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر أداة الربط المناسبة لنقطة انتهاء الانتظار:',
        sentenceWithBlank: 'Wir warten vor dem Kino, ___ Lisa endlich ankommt.',
        options: ['seitdem', 'bis', 'bevor', 'obwohl'],
        correctIndex: 1,
        explanationArabic: 'الانتظار يستمر حتى لحظة وصول ليزا ← bis (وبما أن الجملة فرعية فالفعل المنفصل ankommen اتصل: ankommt).',
      },
      {
        id: 'ex2',
        type: 'reorder',
        promptArabic: 'رتّب الجملة التالية:',
        arabicMeaning: 'سأسقي الزهور حتى تعودوا من السفر.',
        tokens: ['Ich', 'gieße', 'die', 'Blumen,', 'bis', 'ihr', 'aus', 'dem', 'Urlaub', 'zurückkommt.'],
        correctSentence: 'Ich gieße die Blumen, bis ihr aus dem Urlaub zurückkommt.',
        explanationArabic: 'تنتهي الجملة الفرعية بالفعل المنفصل مدمجاً (zurückkommt).',
      },
    ],
  },

  {
    id: 'a2_75_nebensatz_seitdem',
    order: 75,
    level: 'A2',
    category: 'nebensaetze',
    titleArabic: 'الجملة باستخدام منذ أن',
    titleGerman: 'Nebensatz mit seitdem',
    summaryArabic: 'تُعبّر أداة الربط seitdem (أو seit كأداة ربط) بمعنى «منذ أن» عن نقطة بداية في الماضي يترتب عليها حال أو فعل مستمر حتى اللحظة الحاضرة.',
    keyFormula: 'seitdem / seit + فاعل + ... + الفعل في النهاية  ←  بداية في الماضي مع استمرار في الحاضر (Präsens في الجملة الرئيسية)',
    explanationPoints: [
      {
        heading: 'التركيب الزمني المميز لـ seitdem',
        body: 'في جملة seitdem نفسها قد يكون الفعل في الماضي (للتعبير عن نقطة البداية: Seitdem ich umgezogen bin = منذ أن انتقلتُ)، أو في المضارع (للتعبير عن حالة مستمرة منذ الماضي: Seitdem ich in Berlin wohne = منذ أن أسكن في برلين). أما الجملة الرئيسية فتكون في المضارع (Präsens) غالباً لأن النتيجة ما زالت قائمة الآن!',
      },
      {
        heading: 'seitdem كأداة ربط مقابل seit كحرف جر',
        body: 'إذا تلاها اسم بدون فعل نستخدم حرف الجر seit + Dativ (Seit meinem Umzug bin ich glücklich). وإذا تلاها فاعل وفعل نستخدم أداة الربط seitdem (أو seit أيضاً): Seitdem ich hier arbeite, habe ich viele Freunde.',
      },
      {
        heading: 'استخدام seitdem كظرف زمني في الجملة الرئيسية أيضاً',
        body: 'قد تأتي seitdem وحدها في أول الجملة الرئيسية بدون جملة فرعية بمعنى «منذ ذلك الحين»، وعندها لا تُوضع فاصلة ويأتي الفعل في الموقع الثاني مباشرة: Ich habe das Buch gekauft. Seitdem lese ich jeden Abend.',
      },
    ],
    tables: [
      {
        titleArabic: 'أشكال التعبير بـ seitdem في مستوى A2',
        headers: ['الاستخدام', 'التركيب', 'مثال'],
        rows: [
          [{ text: 'أداة ربط (حالة مستمرة)' }, { text: 'Seitdem + مضارع، مضارع', highlight: true }, { text: 'Seitdem ich regelmäßig jogge, fühle ich mich fit.' }],
          [{ text: 'أداة ربط (نقطة بداية ماضية)' }, { text: 'Seitdem + ماضي، مضارع', highlight: true }, { text: 'Seitdem sie den Kurs beendet hat, arbeitet sie hier.' }],
          [{ text: 'ظرف ربط (منذ ذلك الحين)' }, { text: 'Seitdem + فعل (موقع 2)' }, { text: 'Er hat ein Fahrrad. Seitdem fährt er nicht mehr Bus.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Seitdem wir einen Hund haben, gehen wir jeden Tag im Park spazieren.',
        arabic: 'منذ أن أصبح لدينا كلب، نذهب كل يوم للتنزه في المنتزه.',
        highlightToken: 'Seitdem ... haben, gehen',
        grammarNote: 'الحال ما زال مستمراً ← كلا الفعلين في المضارع مع وضع haben في نهاية الجملة الفرعية.',
        articleHint: 'der',
      },
      {
        german: 'Sie spricht viel besser Deutsch, seitdem sie vor einem Jahr nach Graz gezogen ist.',
        arabic: 'هي تتحدث الألمانية بشكل أفضل بكثير منذ أن انتقلت إلى غراتس قبل عام.',
        highlightToken: ', seitdem ... gezogen ist',
        grammarNote: 'نقطة الانتقال في الماضي (Perfekt) والنتيجة المستمرة الآن في المضارع (spricht).',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Seitdem ich lebe in Hamburg, regnet es oft.',
        correct: 'Seitdem ich in Hamburg lebe, regnet es oft.',
        whyArabic: 'seitdem كأداة ربط تنقل الفعل المصرف lebe إلى آخر الجملة الفرعية قبل الفاصلة.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['أداة_ربط', 'فعل'],
      keywords: ['seit', 'seitdem'],
      helperLabelArabic: 'أفعال وعبارات زمنية من قاموسك للربط بـ seitdem',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر أداة الربط الصحيحة للمعنى (منذ أن):',
        sentenceWithBlank: '___ er ein eigenes Auto gekauft hat, besucht er uns jedes Wochenende.',
        options: ['Bis', 'Bevor', 'Seitdem', 'Obwohl'],
        correctIndex: 2,
        explanationArabic: 'بداية حدث في الماضي مع أثر مستمر في الحاضر (كل نهاية أسبوع الآن) ← Seitdem.',
      },
      {
        id: 'ex2',
        type: 'reorder',
        promptArabic: 'رتّب الجملة الزمنية التالية:',
        arabicMeaning: 'منذ أن أعمل هنا، أشرب قهوة أقل.',
        tokens: ['Seitdem', 'ich', 'hier', 'arbeite,', 'trinke', 'ich', 'weniger', 'Kaffee.'],
        correctSentence: 'Seitdem ich hier arbeite, trinke ich weniger Kaffee.',
        explanationArabic: 'تنتهي جملة seitdem بـ arbeite، وبعد الفاصلة يأتي الفعل الرئيسي trinke في الموقع الثاني.',
      },
    ],
  },

  {
    id: 'a2_76_verbendstellung',
    order: 76,
    level: 'A2',
    category: 'nebensaetze',
    titleArabic: 'وضع الفعل في نهاية الجملة',
    titleGerman: 'Verbendstellung',
    summaryArabic: 'السمة المميزة لكل جملة فرعية في الألمانية (مع weil, dass, wenn, als, ob, obwohl, damit, قبل الوصل...) هي انتقال الفعل المصرف إلى أقصى نهاية الجملة (Verbendstellung)، مما يغيّر مكان البوادئ والأفعال المركبة.',
    keyFormula: 'فعل واحد: ... فعل  |  فعلان (ناقص/Perfekt/Futur/Passiv): ... مصدر أو Partizip II + الفعل المصرف آخراً',
    explanationPoints: [
      {
        heading: '1) عندما يوجد فعل واحد في الجملة الفرعية (شاملاً الأفعال المنفصلة!)',
        body: 'في الجملة الرئيسية ينفصل الفعل (Ich stehe um 7 Uhr auf). أما في الجملة الفرعية، فيلتحم الفعل المنفصل مجدداً في آخر الجملة ككلمة واحدة: ..., weil ich um 7 Uhr aufstehe! ولا تبقى البادئة منفصلة أبداً.',
      },
      {
        heading: '2) عندما يوجد فعلان (فعل ناقص، Perfekt، Futur I، أو Passiv)',
        body: 'الفعل غير المصرف (المصدر أو Partizip II) يأتي قبل الأخير، والفعل المصرف (muss, hat, ist, wird, würde) يقف في المحطة الأخيرة تماماً: ..., dass er viel lernen muss / ..., weil er gestern spät gekommen ist / ..., dass das Paket morgen geliefert wird.',
      },
      {
        heading: '3) موضع الضمير الانعكاسي (sich) عند وجود اسم كفاعل',
        body: 'إذا كان الفاعل اسماً ظاهراً (وليس ضميراً)، يتقدم الضمير الانعكاسي sich غالباً ليقع بعد أداة الربط مباشرةً أو بعد الفاعل: ..., weil sich viele Menschen darüber freuen (أو weil viele Menschen sich darüber freuen). وكلاهما مقبول، والأول أكثر شيوعاً عندما يكون الفاعل طويلاً.',
      },
    ],
    tables: [
      {
        titleArabic: 'القواعد الأربع لترتيب الفعل في نهاية الجملة الفرعية (Verbendstellung)',
        headers: ['حالة الفعل', 'الترتيب في النهاية', 'مثال في الجملة الفرعية'],
        rows: [
          [{ text: 'فعل عادي واحد' }, { text: 'الفعل المصرف آخر كلمة' }, { text: '..., weil er im Büro arbeitet.', highlight: true }],
          [{ text: 'فعل منفصل (einkaufen / anrufen)' }, { text: 'يلتحم في كلمة واحدة آخراً', highlight: true }, { text: '..., wenn ich heute meine Mutter anrufe.', highlight: true }],
          [{ text: 'فعل ناقص / المستقبل' }, { text: 'Infinitiv + الفعل المصرف', highlight: true }, { text: '..., dass wir morgen früh aufstehen müssen.', highlight: true }],
          [{ text: 'الماضي Perfekt / المبني للمجهول Passiv' }, { text: 'Partizip II + المساعد المصرف', highlight: true }, { text: '..., obwohl der Brief schon abgeschickt wurde.', highlight: true }],
        ],
      },
    ],
    examples: [
      {
        german: 'Ich glaube, dass der Zug heute wegen des Schnees erst um 10 Uhr abfährt.',
        arabic: 'أعتقد أن القطار سينطلق اليوم بسبب الثلج فقط في الساعة العاشرة.',
        highlightToken: ', dass ... abfährt',
        grammarNote: 'abfahren فعل منفصل، وفي نهاية جملة dass يعود متصلاً في كلمة واحدة: abfährt.',
        articleHint: 'der',
      },
      {
        german: 'Sie war sehr froh, weil sie die schwierige Prüfung endlich bestanden hat.',
        arabic: 'كانت سعيدة جداً لأنها نجحت أخيراً في الامتحان الصعب.',
        highlightToken: ', weil ... bestanden hat',
        grammarNote: 'Partizip II (bestanden) يسبق المساعد المصرف (hat) في آخر الجملة.',
        articleHint: 'die',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Er sagt, dass er morgen fährt nach Berlin ab.',
        correct: 'Er sagt, dass er morgen nach Berlin abfährt.',
        whyArabic: 'في الجملة الفرعية لا تنفصل البادئة ab بل تلتحم بالفعل في آخر الجملة: abfährt.',
      },
      {
        wrong: 'Sie bleibt hier, weil sie hat ihr Buch vergessen.',
        correct: 'Sie bleibt hier, weil sie ihr Buch vergessen hat.',
        whyArabic: 'في Perfekt داخل الجملة الفرعية يذهب المساعد hat إلى ما بعد vergessen في أقصى النهاية.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['فعل', 'أداة_ربط'],
      helperLabelArabic: 'أفعال منفصلة وناقصة من قاموسك للتدرب على Verbendstellung',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر الشكل الصحيح للفعل المنفصل (mitbringen) في نهاية الجملة الفرعية:',
        sentenceWithBlank: 'Es wäre nett, wenn du morgen einen Kuchen ___ .',
        options: ['bringst mit', 'mitbringst', 'mit bringst', 'bringst mitbringen'],
        correctIndex: 1,
        explanationArabic: 'في الجملة الفرعية بـ wenn تلتحم البادئة mit بالفعل في آخر الجملة: mitbringst.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'اختر الترتيب الصحيح للماضي المركب في نهاية الجملة الفرعية:',
        sentenceWithBlank: 'Ich freue mich, dass du pünktlich ___ .',
        options: ['bist angekommen', 'angekommen bist', 'angekommen hast', 'kommst an bist'],
        correctIndex: 1,
        explanationArabic: 'ankommen يأخذ المساعد sein، وفي نهاية الجملة الفرعية يأتي التصريف الثالث ثم المساعد المصرف: angekommen bist.',
      },
    ],
  },

  {
    id: 'a2_77_indirekte_fragen',
    order: 77,
    level: 'A2',
    category: 'nebensaetze',
    titleArabic: 'الأسئلة غير المباشرة',
    titleGerman: 'Indirekte Fragen',
    summaryArabic: 'نستخدم الأسئلة غير المباشرة لجعل السؤال أكثر لباقةً وأدباً (مثل: هل يمكنك إخباري أين المحطة؟)، أو عند نقل سؤال شخص آخر، ويكون السؤال في صيغة جملة فرعية فعلها في النهاية.',
    keyFormula: '1) مع أداة استفهام (W-Fragen): ..., wann / wo / wie ... + الفعل في النهاية  |  2) أسئلة نعم/لا: ..., ob ... + الفعل في النهاية',
    explanationPoints: [
      {
        heading: 'نوعان من الأسئلة غير المباشرة',
        body: '• أسئلة W-Fragen (أين، متى، كيف، لماذا، من، كم): تظل أداة الاستفهام نفسها (wo, wann, warum, wie viel...) بمثابة أداة الربط بعد الفاصلة، ويتحرك الفعل للنهاية: Wo ist der Ausgang? ← Können Sie mir sagen, wo der Ausgang ist?\n• أسئلة Ja/Nein (بدون أداة استفهام): نستخدم ob بعد الفاصلة: Haben Sie morgen Zeit? ← Darf ich fragen, ob Sie morgen Zeit haben?',
      },
      {
        heading: 'أهم المقدمات المهذبة للأسئلة غير المباشرة',
        body: '• Können / Könnten Sie mir sagen, ...?\n• Wissen Sie vielleicht, ...?\n• Darf ich Sie fragen, ...?\n• Ich möchte gern wissen, ...\n• Ich habe keine Ahnung, ... / Es interessiert mich, ...',
      },
      {
        heading: 'علامة الترقيم في النهاية (؟ أم .)',
        body: 'تعتمد علامة الترقيم في نهاية الجملة كاملةً على **الجملة الأولى** (المقدمة)! إذا كانت المقدمة سؤالاً (Können Sie mir sagen, ...?) نضع علامة استفهام (?). وإذا كانت المقدمة جملة خبرية (Ich weiß nicht, ... / Ich möchte wissen, ...) نضع نقطة (.) حتى لو احتوت على سؤال في داخلها!',
      },
    ],
    tables: [
      {
        titleArabic: 'تحويل الأسئلة المباشرة إلى أسئلة غير مباشرة',
        headers: ['السؤال المباشر', 'نوع السؤال', 'السؤال غير المباشر (الفعل في النهاية)'],
        rows: [
          [{ text: 'Wann fährt der nächste Bus?' }, { text: 'W-Frage (Wann)' }, { text: 'Wissen Sie, wann der nächste Bus fährt?', highlight: true }],
          [{ text: 'Wie teuer ist dieses Ticket?' }, { text: 'W-Frage (Wie teuer)' }, { text: 'Ich möchte wissen, wie teuer dieses Ticket ist.', highlight: true }],
          [{ text: 'Spricht die Ärztin Arabisch?' }, { text: 'Ja/Nein-Frage' }, { text: 'Können Sie mir sagen, ob die Ärztin Arabisch spricht?', highlight: true }],
        ],
      },
    ],
    examples: [
      {
        german: 'Entschuldigung, könnten Sie mir sagen, wie spät es jetzt ist?',
        arabic: 'عفواً، هل يمكنكم إخباري كم الساعة الآن؟',
        highlightToken: ', wie spät es jetzt ist?',
        grammarNote: 'أداة الاستفهام المركبة (wie spät) بقيت في أول الجزء الثاني والفعل ist ذهب للنهاية.',
      },
      {
        german: 'Ich weiß leider nicht, ob das Geschäft am Samstag bis 20 Uhr geöffnet hat.',
        arabic: 'لا أعرف للأسف ما إذا كان المتجر مفتوحاً يوم السبت حتى الساعة 20.',
        highlightToken: ', ob ... geöffnet hat.',
        grammarNote: 'المقدمة جملة خبرية (Ich weiß nicht)، فانتهت الجملة بنقطة رغم وجود السؤال غير المباشر.',
        articleHint: 'das',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Können Sie mir sagen, wo ist hier die Toilette?',
        correct: 'Können Sie mir sagen, wo hier die Toilette ist?',
        whyArabic: 'السؤال غير المباشر جملة فرعية (Nebensatz)؛ لذلك يذهب الفعل ist إلى آخر الجملة وليس بعد wo.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['أداة_ربط', 'فعل'],
      keywords: ['wann', 'wo', 'wie', 'warum', 'ob', 'sag', 'wiss'],
      helperLabelArabic: 'أدوات استفهام وأفعال من قاموسك لصياغة أسئلة مهذبة غير مباشرة',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'حوّل السؤال المباشر (Wie lange dauert der Film?) إلى سؤال غير مباشر:',
        sentenceWithBlank: 'Weißt du, ___ ?',
        options: [
          'wie lange dauert der Film',
          'ob wie lange der Film dauert',
          'wie lange der Film dauert',
          'wann der Film wie lange dauert',
        ],
        correctIndex: 2,
        explanationArabic: 'تبقى أداة الاستفهام wie lange ثم الفاعل der Film والفعل dauert في النهاية.',
      },
      {
        id: 'ex2',
        type: 'reorder',
        promptArabic: 'رتّب السؤال غير المباشر التالي:',
        arabicMeaning: 'أود أن أعرف لماذا وصل القطار متأخراً.',
        tokens: ['Ich', 'möchte', 'wissen,', 'warum', 'der', 'Zug', 'zu', 'spät', 'gekommen', 'ist.'],
        correctSentence: 'Ich möchte wissen, warum der Zug zu spät gekommen ist.',
        explanationArabic: 'الجملة الفرعية بـ warum تضع الفعل المساعد ist في آخر الجملة بعد gekommen.',
      },
    ],
  },

  {
    id: 'a2_78_relativsaetze_nominativ',
    order: 78,
    level: 'A2',
    category: 'nebensaetze',
    titleArabic: 'جمل الوصل في الرفع',
    titleGerman: 'Relativsätze im Nominativ',
    summaryArabic: 'توضح جملة الوصل اسماً سابقاً بدون تكراره. في حالة الرفع (Nominativ)، يكون ضمير الوصل نفسه هو الفاعل الذي يقوم بالفعل داخل جملة الوصل، ويطابق الاسم الموصوف في الجنس والعدد.',
    keyFormula: 'الاسم الموصوف + , + ضمير الوصل (der / die / das / die) + ... + الفعل في النهاية',
    explanationPoints: [
      {
        heading: 'متى تكون جملة الوصل في Nominativ؟',
        body: 'عندما يكون الاسم الموصوف هو الفاعل داخل جملة الوصل (نسأل: Wer? أو Was? داخل جملة الوصل). مثال: Der Mann, der dort steht, ist mein Nachbar (من يقف هناك؟ الرجل → فاعل في جملة الوصل!).',
      },
      {
        heading: 'أشكال ضمير الوصل في Nominativ',
        body: 'مطابقة تماماً لأدوات التعريف: مذكر ← der، مؤنث ← die، محايد ← das، جمع لكل الأجناس ← die.',
      },
      {
        heading: 'جملة الوصل يمكن أن تأتي في وسط الجملة أو في نهايتها',
        body: 'إذا وقع الاسم الموصوف في أول الجملة، توضع جملة الوصل بين فاصلتين في الوسط (Das Auto, das vor der Tür steht, gehört mir)، وإذا وقع في الآخر تأتي جملة الوصل في النهاية بفعلها المصرف في الآخر (Ich suche eine Wohnung, die einen Balkon hat).',
      },
    ],
    tables: [
      {
        titleArabic: 'جمل الوصل في حالة الرفع (Nominativ) حسب جنس الاسم',
        headers: ['الجنس / العدد', 'ضمير الوصل', 'مثال في الوسط أو النهاية'],
        rows: [
          [{ text: 'مذكر (der)', articleHint: 'der' }, { text: 'der', articleHint: 'der', highlight: true }, { text: 'Das ist der Kollege, der perfekt Deutsch spricht.', articleHint: 'der' }],
          [{ text: 'مؤنث (die)', articleHint: 'die' }, { text: 'die', articleHint: 'die', highlight: true }, { text: 'Die Lampe, die auf dem Tisch steht, ist neu.', articleHint: 'die' }],
          [{ text: 'محايد (das)', articleHint: 'das' }, { text: 'das', articleHint: 'das', highlight: true }, { text: 'Ich habe ein Zimmer, das sehr hell ist.', articleHint: 'das' }],
          [{ text: 'جمع (die)', articleHint: 'plural' }, { text: 'die', articleHint: 'plural', highlight: true }, { text: 'Die Kinder, die im Garten spielen, lachen laut.', articleHint: 'plural' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Die Ärztin, die in dieser Klinik arbeitet, ist sehr erfahren.',
        arabic: 'الطبيبة التي تعمل في هذه العيادة ذات خبرة كبيرة.',
        highlightToken: ', die ... arbeitet,',
        grammarNote: 'جملة الوصل بين فاصلتين في وسط الجملة؛ die مؤنث وفاعل لـ arbeitet.',
        articleHint: 'die',
      },
      {
        german: 'Wir suchen ein Restaurant, das auch vegetarische Gerichte anbietet.',
        arabic: 'نبحث عن مطعم يقدّم أطباقاً نباتية أيضاً.',
        highlightToken: ', das ... anbietet.',
        grammarNote: 'das محايد يعود على ein Restaurant، وفاعل للفعل المنفصل anbietet في النهاية.',
        articleHint: 'das',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Der Bus, welcher fährt zum Bahnhof, kommt gleich. (أو: der fährt zum Bahnhof)',
        correct: 'Der Bus, der zum Bahnhof fährt, kommt gleich.',
        whyArabic: 'في جملة الوصل يذهب الفعل المصرف (fährt) إلى نهاية جملة الوصل قبل الفاصلة الثانية.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['اسم', 'ضمير'],
      helperLabelArabic: 'أسماء من قاموسك لوصفها بجمل وصل في حالة الرفع',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر ضمير الوصل الصحيح للاسم المحايد (ein Buch):',
        sentenceWithBlank: 'Ich lese gerade ein Buch, ___ sehr spannend ist.',
        options: ['der', 'die', 'das', 'den'],
        correctIndex: 2,
        explanationArabic: 'das Buch محايد، وموقعه داخل جملة الوصل فاعل (Nominativ) ← das.',
      },
      {
        id: 'ex2',
        type: 'reorder',
        promptArabic: 'رتّب الجملة التي تتوسطها جملة وصل:',
        arabicMeaning: 'القطار الذي يصل الآن يذهب إلى ميونخ.',
        tokens: ['Der', 'Zug,', 'der', 'jetzt', 'ankommt,', 'fährt', 'nach', 'München.'],
        correctSentence: 'Der Zug, der jetzt ankommt, fährt nach München.',
        explanationArabic: 'تُحاط جملة الوصل (der jetzt ankommt) بفاصلتين، والفعل الرئيسي fährt يلي الفاصلة الثانية مباشرة.',
      },
    ],
  },

  {
    id: 'a2_79_relativsaetze_akkusativ',
    order: 79,
    level: 'A2',
    category: 'nebensaetze',
    titleArabic: 'جمل الوصل في النصب',
    titleGerman: 'Relativsätze im Akkusativ',
    summaryArabic: 'في جملة الوصل في حالة النصب (Akkusativ)، يكون داخل جملة الوصل فاعل آخر (مثل ich أو wir)، بينما يكون ضمير الوصل هو المفعول به المباشر الذي يقع عليه الفعل — ويظهر التغيير على المذكر ليصبح den!',
    keyFormula: 'الاسم الموصوف ← الجنس والعدد  |  الوظيفة داخل جملة الوصل: مفعول به مباشر (Wen/Was?)  ←  مذكر: den · مؤنث: die · محايد: das · جمع: die',
    explanationPoints: [
      {
        heading: 'كيف نعرف أن جملة الوصل في Akkusativ؟',
        body: 'انظر داخل جملة الوصل: إذا وجدت فاعلاً مختلفاً (مثلاً ich, du, Maria, wir) وفعل الجملة يطلب Akkusativ (مثل haben, sehen, suchen, lesen, kaufen, treffen, lieben)، فإن ضمير الوصل هو المفعول به! مثال: Der Mann, den ich sehe... (من أرى؟ الرجل → مفعول به مذكر ← den).',
      },
      {
        heading: 'حالة الاسم الموصوف في الجملة الرئيسية لا تحدد حالة ضمير الوصل!',
        body: 'هذه أهم قاعدة في جمل الوصل: قد يكون الاسم في الجملة الرئيسية في حالة الرفع (Der Film ist toll) لكن داخل جملة الوصل مفعولاً به فيأخذ den (Der Film, den wir gestern gesehen haben, ist toll) — أو العكس!',
      },
      {
        heading: 'تذكّر: الفرق يظهر شكلياً في المذكر المفرد فقط (der → den)',
        body: 'المؤنث (die) والمحايد (das) والجمع (die) تبقى متطابقة شكلياً مع Nominativ، لكن المذكر المفرد يتحول فوراً إلى den.',
      },
    ],
    tables: [
      {
        titleArabic: 'جمل الوصل في حالة النصب (Akkusativ) ومقارنتها بالرفع',
        headers: ['الجنس / العدد', 'ضمير الوصل (Akkusativ)', 'مثال (الضمير مفعول به داخل جملة الوصل)'],
        rows: [
          [{ text: 'مذكر (der)', articleHint: 'der' }, { text: 'den', articleHint: 'der', highlight: true }, { text: 'Der Pullover, den du trägst, steht dir gut.', articleHint: 'der' }],
          [{ text: 'مؤنث (die)', articleHint: 'die' }, { text: 'die', articleHint: 'die' }, { text: 'Die Suppe, die meine Mutter kocht, schmeckt toll.', articleHint: 'die' }],
          [{ text: 'محايد (das)', articleHint: 'das' }, { text: 'das', articleHint: 'das' }, { text: 'Das Handy, das ich verloren habe, war neu.', articleHint: 'das' }],
          [{ text: 'جمع (die)', articleHint: 'plural' }, { text: 'die', articleHint: 'plural' }, { text: 'Die Fotos, die wir gemacht haben, sind schön.', articleHint: 'plural' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Der neue Kollege, den wir gestern kennengelernt haben, kommt aus Österreich.',
        arabic: 'الزميل الجديد الذي تعرفنا عليه أمس قادم من النمسا.',
        highlightToken: ', den wir ... kennengelernt haben,',
        grammarNote: 'الزميل فاعل في الجملة الرئيسية (Der neue Kollege)، لكنه مفعول به لـ kennenlernen داخل جملة الوصل (den).',
        articleHint: 'der',
      },
      {
        german: 'Ist das der Schlüssel, den du die ganze Zeit gesucht hast?',
        arabic: 'هل هذا هو المفتاح الذي بحثتَ عنه طوال الوقت؟',
        highlightToken: ', den du ... gesucht hast?',
        grammarNote: 'suchen يأخذ Akkusativ و der Schlüssel مذكر ← den.',
        articleHint: 'der',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Der Kuchen, der du gebacken hast, ist lecker.',
        correct: 'Der Kuchen, den du gebacken hast, ist lecker.',
        whyArabic: 'الفاعل داخل جملة الوصل هو du (أنتَ الخبّاز)، أما الكعكة فهي المفعول به المنصوب لـ backen ← den.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['اسم', 'فعل'],
      helperLabelArabic: 'أسماء مذكرة وأفعال متعدية من قاموسك للتدرب على den في جمل الوصل',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر ضمير الوصل الصحيح لـ (der Film) مع الفعل (sehen):',
        sentenceWithBlank: 'Wie heißt der Film, ___ wir am Samstag zusammen anschauen?',
        options: ['der', 'den', 'dem', 'das'],
        correctIndex: 1,
        explanationArabic: 'الفاعل داخل جملة الوصل هو wir، و der Film مفعول به مذكر لـ anschauen ← den.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'حدد الحالة الصحيحة لضمير الوصل هنا (الاسم: der Lehrer):',
        sentenceWithBlank: 'Dort geht der Lehrer, ___ alle Schüler sehr mögen.',
        options: ['der', 'den', 'dem', 'dessen'],
        correctIndex: 1,
        explanationArabic: 'الفاعل هو alle Schüler، والمعلم هو المحبوب (مفعول به لـ mögen في Akkusativ) ← den.',
      },
    ],
  },

  {
    id: 'a2_80_relativsaetze_dativ',
    order: 80,
    level: 'A2',
    category: 'nebensaetze',
    titleArabic: 'جمل الوصل في الداتيف',
    titleGerman: 'Relativsätze im Dativ',
    summaryArabic: 'يُستخدم ضمير الوصل في حالة Dativ عندما يتطلب الفعل داخل جملة الوصل حالة الداتيف (مثل helfen, danken, gehören, gefallen) أو عندما يُسبق ضمير الوصل بحرف جر يأخذ الداتيف (مثل mit, bei, von, zu).',
    keyFormula: 'مذكر: dem  |  مؤنث: der  |  محايد: dem  |  جمع: denen (وليس den!)  |  حرف الجر يأتي قبل ضمير الوصل مباشرة',
    explanationPoints: [
      {
        heading: 'أولاً: متى نحتاج Dativ في جملة الوصل؟',
        body: 'في حالتين واضحتين: 1) فعل جملة الوصل من أفعال الداتيف: Der Mann, dem ich helfe (helfen + Dat)؛ Die Nachbarin, der ich danke (danken + Dat)؛ Die Freunde, denen die Stadt gefällt (gefallen + Dat). 2) وجود حرف جر داتيف قبل ضمير الوصل: Das ist die Kollegin, mit der ich arbeite / Die Freunde, mit denen ich reise.',
      },
      {
        heading: 'ثانياً: انتبه لصيغة الجمع الفارقة (denen)!',
        body: 'في الجمع، أداة التعريف في Dativ هي den، أما ضمير الوصل في Dativ الجمع فهو دائماً denen: Die Leute, denen (لمن؟ للناس) wir geholfen haben / Die Kinder, mit denen ich spiele.',
      },
      {
        heading: 'ثالثاً: موضع حرف الجر في جملة الوصل',
        body: 'إذا ارتبط ضمير الوصل بحرف جر (سواء حرف داتيف مثل mit, bei, zu أو حرف جر ثابت مع الفعل مثل warten auf / sprechen über)، يقف حرف الجر مباشرةً بعد الفاصلة وقبل ضمير الوصل: Das ist das Projekt, an dem ich arbeite.',
      },
    ],
    tables: [
      {
        titleArabic: 'ضمائر الوصل في حالة Dativ (مع وبدون حروف جر)',
        headers: ['الجنس / العدد', 'ضمير الوصل (Dativ)', 'مثال بدون حرف جر', 'مثال مع حرف جر (مثل mit)'],
        rows: [
          [{ text: 'مذكر (der)', articleHint: 'der' }, { text: 'dem', articleHint: 'der', highlight: true }, { text: 'Der Freund, dem ich vertraue.' }, { text: 'Der Kollege, mit dem ich arbeite.' }],
          [{ text: 'مؤنث (die)', articleHint: 'die' }, { text: 'der', articleHint: 'die', highlight: true }, { text: 'Die Frau, der das Auto gehört.' }, { text: 'Die Freundin, bei der ich wohne.' }],
          [{ text: 'محايد (das)', articleHint: 'das' }, { text: 'dem', articleHint: 'das', highlight: true }, { text: 'Das Kind, dem ich das Buch gebe.' }, { text: 'Das Haus, in dem wir leben.' }],
          [{ text: 'جمع (die)', articleHint: 'plural' }, { text: 'denen', articleHint: 'plural', highlight: true }, { text: 'Die Nachbarn, denen wir helfen.' }, { text: 'Die Freunde, mit denen wir fahren.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Die Stadt, in der ich seit fünf Jahren wohne, hat viele schöne Parks.',
        arabic: 'المدينة التي أسكن فيها منذ خمس سنوات تضم كثيراً من المنتزهات الجميلة.',
        highlightToken: ', in der ... wohne,',
        grammarNote: 'die Stadt مؤنث، والسكن (Wo?) مع in يأخذ Dativ ← in der.',
        articleHint: 'die',
      },
      {
        german: 'Das sind die Studierenden, denen die Professorin das Thema noch einmal erklärt.',
        arabic: 'هؤلاء هم الطلاب الذين تشرح لهم الأستاذة الموضوع مرةً أخرى.',
        highlightToken: ', denen ... erklärt.',
        grammarNote: 'erklären يأخذ Dativ للشخص، والجمع die Studierenden يأخذ denen في الوصل.',
        articleHint: 'plural',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Die Freunde, mit den ich oft telefoniere, wohnen weit weg.',
        correct: 'Die Freunde, mit denen ich oft telefoniere, wohnen weit weg.',
        whyArabic: 'ضمير الوصل في حالة Dativ الجمع هو denen وليس den.',
      },
      {
        wrong: 'Die Frau, die ich das Paket gebe, lächelt freundlich.',
        correct: 'Die Frau, der ich das Paket gebe, lächelt freundlich.',
        whyArabic: 'das Paket هو المفعول المنصوب، أما die Frau فهي المستلمة (Dativ المؤنث ← der).',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['فعل', 'ضمير'],
      helperLabelArabic: 'أفعال الداتيف وضمائر من قاموسك لبناء جمل الوصل',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر ضمير الوصل الصحيح في Dativ الجمع بعد (mit):',
        sentenceWithBlank: 'Die Kolleginnen, mit ___ ich im Projekt arbeite, sind sehr nett.',
        options: ['die', 'den', 'denen', 'der'],
        correctIndex: 2,
        explanationArabic: 'die Kolleginnen جمع، ومع حرف الجر mit (Dativ) يكون ضمير الوصل الجمع: denen.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'اختر التركيب الصحيح لـ (das Haus) مع السكن فيه (in + Dativ):',
        sentenceWithBlank: 'Das alte Haus, ___ meine Großeltern wohnen, hat einen großen Garten.',
        options: ['in das', 'in dem', 'in den', 'im der'],
        correctIndex: 1,
        explanationArabic: 'wohnen يدل على السكون (Wo? ← Dativ)، و das Haus محايد، لذلك نستخدم in dem (لا ندمجها في جمل الوصل!).',
      },
    ],
  },
];
