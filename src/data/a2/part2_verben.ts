import type { GrammarLesson } from '../../types/grammar';

export const A2_PART2_LESSONS: GrammarLesson[] = [
  // ==================== SECTION 3: VERBEN UND ZEITFORMEN (19) ====================
  {
    id: 'a2_16_perfekt_vertiefung',
    order: 16,
    level: 'A2',
    category: 'verben',
    titleArabic: 'التوسع في الماضي المركب',
    titleGerman: 'Perfekt – Vertiefung',
    summaryArabic: 'في مستوى A2 نُتقن الحالات الدقيقة في الماضي المركب: الأفعال غير المنفصلة والمنتهية بـ -ieren التي لا تأخذ ge-، والأفعال المنفصلة، ومتى يُستخدم sein مقابل haben بدقة.',
    keyFormula: 'haben / sein (الموقع 2) + Partizip II (في نهاية الجملة)  |  بدون ge-: be-, er-, ver-, ent-, emp-, zer-, -ieren',
    explanationPoints: [
      {
        heading: 'قواعد تكوين Partizip II للأفعال المركبة والأجنبية',
        body: '1) الأفعال القابلة للانفصال (trennbare Verben) تدخل فيها ge- بين البادئة والفعل: einkaufen → eingekauft، aufstehen → aufgestanden. 2) الأفعال غير القابلة للانفصال (be-, emp-, ent-, er-, ge-, miss-, ver-, zer-) لا تأخذ ge- أبداً: besuchen → besucht، verstehen → verstanden، beginnen → begonnen. 3) الأفعال المنتهية بـ -ieren لا تأخذ ge- أيضاً: telefonieren → telefoniert، reparieren → repariert.',
      },
      {
        heading: 'حالات خاصة مع الفعل المساعد sein',
        body: 'لا يقتصر sein على أفعال الحركة والانتقال (gehen, fahren, fliegen)، بل يشمل أيضاً أفعال تغيّر الحالة (aufwachen يستيقظ، einschlafen يغفو، sterben، wachsen ينمو) وأفعالاً مهمة جداً في A2 مثل: sein (gewesen)، werden (geworden)، bleiben (geblieben)، passieren (passiert)، geschehen (geschehen).',
      },
      {
        heading: 'انتبه: أفعال الحركة قد تأخذ haben إذا جاء معها مفعول به مباشر!',
        body: 'فعل مثل fahren أو fliegen يأخذ sein عند الانتقال من مكان لآخر (Ich bin nach München gefahren)، لكن إذا قاد الشخص سيارة كمفعول به (Akkusativobjekt) يأخذ haben: Ich habe das neue Auto meines Vaters gefahren.',
      },
    ],
    tables: [
      {
        titleArabic: 'خريطة تكوين Partizip II واختيار الفعل المساعد في A2',
        headers: ['نوع الفعل', 'المصدر', 'المساعد', 'التصريف الثالث (Partizip II)'],
        rows: [
          [{ text: 'فعل منفصل' }, { text: 'mitbringen / abfahren' }, { text: 'hat / ist' }, { text: 'mitgebracht / abgefahren', highlight: true }],
          [{ text: 'فعل غير منفصل (بدون ge-)' }, { text: 'erklären / vergessen' }, { text: 'hat' }, { text: 'erklärt / vergessen', highlight: true }],
          [{ text: 'فعل ينتهي بـ -ieren (بدون ge-)' }, { text: 'organisieren / passieren' }, { text: 'hat / ist' }, { text: 'organisiert / passiert', highlight: true }],
          [{ text: 'أفعال البقاء والحدوث والتغير' }, { text: 'bleiben / aufwachen / werden' }, { text: 'ist (دائماً)' }, { text: 'geblieben / aufgewacht / geworden', highlight: true }],
        ],
      },
    ],
    examples: [
      {
        german: 'Gestern bin ich zu Hause geblieben und habe meine Freundin angerufen.',
        arabic: 'أمس بقيتُ في المنزل واتصلتُ بصديقتي.',
        highlightToken: 'bin ... geblieben / habe ... angerufen',
        grammarNote: 'bleiben يأخذ sein رغم عدم وجود حركة، بينما anrufen فعل منفصل يأخذ haben و ge- في الوسط.',
      },
      {
        german: 'Was ist hier passiert? – Der Techniker hat den Drucker schon repariert.',
        arabic: 'ماذا حدث هنا؟ – لقد أصلح الفني الطابعة بالفعل.',
        highlightToken: 'ist ... passiert / hat ... repariert',
        grammarNote: 'كلاهما بدون ge- لأنها منتهية بـ -ieren، لكن passieren يأخذ sein لأنه يدل على حدوث/تغير.',
        articleHint: 'der',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich habe das Museum gebesucht und viel gefotografiert.',
        correct: 'Ich habe das Museum besucht und viel fotografiert.',
        whyArabic: 'الأفعال المبدوءة بـ be- و الأفعال المنتهية بـ -ieren لا تأخذ ge- أبداً في Partizip II.',
      },
      {
        wrong: 'Er hat drei Tage in Hamburg geblieben.',
        correct: 'Er ist drei Tage in Hamburg geblieben.',
        whyArabic: 'الفعل bleiben من الأفعال التي تأخذ sein دائماً في Perfekt.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['فعل'],
      helperLabelArabic: 'أفعال من قاموسك للتدرب على تصريفها في Perfekt بدقة',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر التصريف الثالث الصحيح للفعل (verstehen - يفهم):',
        sentenceWithBlank: 'Leider habe ich die Frage nicht ___ .',
        options: ['geverstanden', 'vergestanden', 'verstanden', 'versteht'],
        correctIndex: 2,
        explanationArabic: 'البادئة ver- غير منفصلة، فلا نضع ge- نهائياً: verstanden.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'اختر الفعل المساعد الصحيح مع (eingeschlafen - غفا):',
        sentenceWithBlank: 'Das Baby ___ schon um 20 Uhr eingeschlafen.',
        options: ['hat', 'ist', 'wird', 'war'],
        correctIndex: 1,
        explanationArabic: 'einschlafen فعل يدل على تغيّر الحالة (من اليقظة إلى النوم)، لذلك يأخذ sein (ist).',
      },
    ],
  },

  {
    id: 'a2_17_praeteritum_modalverben',
    order: 17,
    level: 'A2',
    category: 'verben',
    titleArabic: 'الماضي البسيط للأفعال الناقصة',
    titleGerman: 'Präteritum der Modalverben',
    summaryArabic: 'للتحدث عن الماضي مع الأفعال الناقصة (können, müssen, dürfen, wollen, sollen, mögen)، نستخدم غالباً صيغة Präteritum بدلاً من Perfekt لأنها أسهل وأكثر شيوعاً في الكلام والكتابة.',
    keyFormula: 'إسقاط Umlaut (إن وُجد) + جذر الفعل + -te / -test / -te / -ten / -tet / -ten  |  ich & er/sie/es متطابقان',
    explanationPoints: [
      {
        heading: 'قاعدة ذهبية: حذف الـ Umlaut في الماضي البسيط',
        body: 'الأفعال الناقصة الأربعة التي تحتوي على نقطتين (ä, ö, ü) تفقد الـ Umlaut تماماً في Präteritum: können → konnte، müssen → musste، dürfen → durfte، mögen → mochte. أما sollen → sollte و wollen → wollte فتحتفظان بنفس حرف العلة الأصلي.',
      },
      {
        heading: 'الشكل متطابق تماماً بين ich و er / sie / es',
        body: 'مثل المضارع، لا تأخذ صيغتا المفرد المتكلم (ich) والمفرد الغائب (er/sie/es) نهاية إضافية بعد -te: ich konnte / er konnte، ich musste / sie musste، ich wollte / es wollte.',
      },
      {
        heading: 'الإطار الفعلي (Satzklammer) يبقى كما هو',
        body: 'الفعل الناقص المصرف في Präteritum يأتي في الموقع الثاني، والفعل الأساسي يظل في المصدر (Infinitiv) في نهاية الجملة: Gestern musste ich bis 19 Uhr arbeiten.',
      },
    ],
    tables: [
      {
        titleArabic: 'تصريف الأفعال الناقصة الستة في الماضي البسيط (Präteritum)',
        headers: ['الضمير', 'können', 'müssen', 'dürfen', 'wollen', 'sollen', 'mögen'],
        rows: [
          [{ text: 'ich' }, { text: 'konnte', highlight: true }, { text: 'musste', highlight: true }, { text: 'durfte', highlight: true }, { text: 'wollte' }, { text: 'sollte' }, { text: 'mochte' }],
          [{ text: 'du' }, { text: 'konntest' }, { text: 'musstest' }, { text: 'durftest' }, { text: 'wolltest' }, { text: 'solltest' }, { text: 'mochtest' }],
          [{ text: 'er / sie / es' }, { text: 'konnte', highlight: true }, { text: 'musste', highlight: true }, { text: 'durfte', highlight: true }, { text: 'wollte' }, { text: 'sollte' }, { text: 'mochte' }],
          [{ text: 'wir / sie / Sie' }, { text: 'konnten' }, { text: 'mussten' }, { text: 'durften' }, { text: 'wollten' }, { text: 'sollten' }, { text: 'mochten' }],
          [{ text: 'ihr' }, { text: 'konntet' }, { text: 'musstet' }, { text: 'durftet' }, { text: 'wolltet' }, { text: 'solltet' }, { text: 'mochtet' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Als Kind durfte ich abends nicht lange fernsehen.',
        arabic: 'عندما كنتُ طفلاً لم يكن مسموحاً لي بمشاهدة التلفاز طويلاً في المساء.',
        highlightToken: 'durfte ... fernsehen',
        grammarNote: 'durfte بدون Umlaut في الموقع الثاني، و fernsehen في المصدر بالنهاية.',
      },
      {
        german: 'Wir mussten am Wochenende für die Prüfung lernen, deshalb konnten wir nicht mitkommen.',
        arabic: 'اضطررنا في عطلة نهاية الأسبوع للدراسة للامتحان، لذلك لم نستطع المجيء معكم.',
        highlightToken: 'mussten / konnten',
        grammarNote: 'مع wir يأخذ الفعل الناقص النهاية -ten بدون Umlaut.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Gestern müsstete ich früh aufstehen.',
        correct: 'Gestern musste ich früh aufstehen.',
        whyArabic: 'müssen يفقد الـ Umlaut (ü → u) ولا يُضاعف المقطع، فيصبح musste.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['فعل'],
      keywords: ['könn', 'müss', 'dürf', 'woll', 'soll', 'mög'],
      helperLabelArabic: 'الأفعال الناقصة والأفعال المصدرية التي تتبعها من قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر صيغة الماضي البسيط الصحيحة للفعل (können) مع (wir):',
        sentenceWithBlank: 'Leider ___ wir den Zug nicht mehr erreichen.',
        options: ['könnten', 'konnten', 'gekonnt', 'konntet'],
        correctIndex: 1,
        explanationArabic: 'في Präteritum نُسقط الـ Umlaut من können لتصبح مع wir: konnten.',
      },
      {
        id: 'ex2',
        type: 'reorder',
        promptArabic: 'رتّب الجملة في الماضي البسيط للأفعال الناقصة:',
        arabicMeaning: 'أردتُ أمس أن أشتري كتاباً جديداً.',
        tokens: ['Gestern', 'wollte', 'ich', 'ein', 'neues', 'Buch', 'kaufen.'],
        correctSentence: 'Gestern wollte ich ein neues Buch kaufen.',
        explanationArabic: 'الفعل الناقص wollte في الموقع الثاني، والمصدر kaufen في آخر الجملة.',
      },
    ],
  },

  {
    id: 'a2_18_praeteritum_regelmaessig',
    order: 18,
    level: 'A2',
    category: 'verben',
    titleArabic: 'الماضي البسيط للأفعال المنتظمة',
    titleGerman: 'Präteritum regelmäßiger Verben',
    summaryArabic: 'يُستخدم Präteritum للأفعال المنتظمة (الضعيفة) في القصص والتقارير والمقالات، ويتكوّن بإضافة اللاحقة -te إلى جذر الفعل مع الحفاظ على ثبات حرف العلة.',
    keyFormula: 'جذر الفعل + -te (ich/er) | -test (du) | -ten (wir/sie/Sie) | -tet (ihr)  — وإضافة -e- قبل t بعد d, t, chn, ffn',
    explanationPoints: [
      {
        heading: 'التركيب القياسي البسيط',
        body: 'نحذف -en من المصدر لنحصل على الجذر (مثلاً wohnen → wohn-)، ثم نضيف -te للمفرد المتكلم والغائب (ich wohnte / er wohnte)، و -test لـ du، و -ten لـ wir/sie/Sie، و -tet لـ ihr.',
      },
      {
        heading: 'متى نضيف حرف المساعدة -e- (-ete)?',
        body: 'إذا انتهى جذر الفعل بحرف -t أو -d (مثل arbeiten, warten, reden) أو تجمع ساكن يصعب نطقه مثل -chn أو -ffn (مثل zeichnen, öffnen)، نضع حرف -e- قبل -te لتسهيل النطق: ich arbeitete, du wartetest, er öffnete, wir rechneten.',
      },
      {
        heading: 'الأفعال المنفصلة وغير المنفصلة في Präteritum',
        body: 'الفعل المنفصل ينفصل تماماً كما في المضارع (einkaufen → ich kaufte ... ein)، والفعل غير المنفصل يبقى متصلاً (besuchen → ich besuchte، ولا نضع ge- أبداً!).',
      },
    ],
    tables: [
      {
        titleArabic: 'تصريف الأفعال المنتظمة في الماضي البسيط (Präteritum)',
        headers: ['الضمير', 'نهاية التصريف', 'machen (عادي)', 'arbeiten (ينتهي جذره بـ t)'],
        rows: [
          [{ text: 'ich' }, { text: '-te / -ete', highlight: true }, { text: 'machte' }, { text: 'arbeitete', highlight: true }],
          [{ text: 'du' }, { text: '-test / -etest' }, { text: 'machtest' }, { text: 'arbeitetest' }],
          [{ text: 'er / sie / es' }, { text: '-te / -ete', highlight: true }, { text: 'machte' }, { text: 'arbeitete', highlight: true }],
          [{ text: 'wir / sie / Sie' }, { text: '-ten / -eten' }, { text: 'machten' }, { text: 'arbeiteten' }],
          [{ text: 'ihr' }, { text: '-tet / -etet' }, { text: 'machtet' }, { text: 'arbeitetet' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Früher wohnte meine Familie in Köln und mein Vater arbeitete bei einer Bank.',
        arabic: 'سابقاً سكنت عائلتي في كولونيا وعمل والدي في بنك.',
        highlightToken: 'wohnte / arbeitete',
        grammarNote: 'wohnen منتظم عادي (wohnte)، بينما arbeiten ينتهي جذره بـ t فأخذ -ete.',
      },
      {
        german: 'Sie kaufte frisches Obst ein und kochte das Abendessen.',
        arabic: 'اشترت فاكهة طازجة وطبخت العشاء.',
        highlightToken: 'kaufte ... ein / kochte',
        grammarNote: 'einkaufen فعل منفصل في Präteritum: البادئة ein تذهب لنهاية الجزء الخاص بها.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Gestern antwortte er schnell auf meine E-Mail.',
        correct: 'Gestern antwortete er schnell auf meine E-Mail.',
        whyArabic: 'الجذر antwort- ينتهي بحرف t، لذلك يجب إضافة -e- ليصبح antwortete.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['فعل'],
      helperLabelArabic: 'أفعال منتظمة من قاموسك لتصريفها في Präteritum',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر التصريف الصحيح للفعل (warten - ينتظر) في Präteritum مع (wir):',
        sentenceWithBlank: 'Wir ___ fast zwanzig Minuten auf den Bus.',
        options: ['wartten', 'warteten', 'gewartet', 'warten'],
        correctIndex: 1,
        explanationArabic: 'الجذر wart- ينتهي بـ t، لذلك نضيف -eten مع wir: warteten.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'اختر الصيغة الصحيحة للفعل المنفصل (aufmachen - يفتح) مع (er):',
        sentenceWithBlank: 'Er ___ leise das Fenster ___ .',
        options: ['aufmachte / —', 'machte / auf', 'gemacht / auf', 'machtete / auf'],
        correctIndex: 1,
        explanationArabic: 'في Präteritum ينفصل الفعل في الجملة الرئيسية: machte ... auf.',
      },
    ],
  },

  {
    id: 'a2_19_praeteritum_unregelmaessig',
    order: 19,
    level: 'A2',
    category: 'verben',
    titleArabic: 'الماضي البسيط للأفعال غير المنتظمة',
    titleGerman: 'Präteritum unregelmäßiger Verben',
    summaryArabic: 'تغيّر الأفعال القوية (غير المنتظمة) حرف العلة في جذرها ولا تأخذ اللاحقة -te في الماضي البسيط، بينما تجمع الأفعال المختلطة بين تغير الجذر و -te.',
    keyFormula: 'تغيّر حرف العلة (Ablaut) بدون -te  |  ich & er/sie/es بدون أي نهاية: ich ging / er ging',
    explanationPoints: [
      {
        heading: 'القاعدة الذهبية للأفعال القوية (Starke Verben)',
        body: 'يتغير حرف العلة في الجذر (مثلاً gehen → ging، kommen → kam، fahren → fuhr، sprechen → sprach، lesen → las، schreiben → schrieb). في صيغتي ich و er/sie/es لا نضيف أي نهاية مطلقاً! أما مع بقية الضمائر فنضيف النهايات المعتادة: -st (du gingst)، -en (wir gingen)، -t (ihr gingt).',
      },
      {
        heading: 'الأفعال المختلطة (Mischverben) المهمة في A2',
        body: 'هي عدد قليل من الأفعال تغيّر جذرها وتأخذ -te في نفس الوقت، ومن أشهرها: denken → dachte، bringen → brachte، wissen → wusste، kennen → kannte، nennen → nannte، rennen → rannte.',
      },
      {
        heading: 'ضرورة حفظ الجذور الثلاثة (Stammformen)',
        body: 'عند تعلم أي فعل قوي جديد في A2 احفظه دائماً بثلاث صيغ: المصدر ← Präteritum ← Partizip II (مثل: schreiben – schrieb – geschrieben، essen – aß – gegessen، finden – fand – gefunden).',
      },
    ],
    tables: [
      {
        titleArabic: 'أهم الأفعال غير المنتظمة والمختلطة في مستوى A2',
        headers: ['المصدر (Infinitiv)', 'Präteritum (ich / er)', 'Präteritum (wir / sie)', 'Partizip II'],
        rows: [
          [{ text: 'gehen / stehen' }, { text: 'ging / stand', highlight: true }, { text: 'gingen / standen' }, { text: 'gegangen / gestanden' }],
          [{ text: 'kommen / fahren' }, { text: 'kam / fuhr', highlight: true }, { text: 'kamen / fuhren' }, { text: 'gekommen / gefahren' }],
          [{ text: 'sehen / geben / lesen' }, { text: 'sah / gab / las', highlight: true }, { text: 'sahen / gaben / lasen' }, { text: 'gesehen / gegeben / gelesen' }],
          [{ text: 'schreiben / bleiben' }, { text: 'schrieb / blieb', highlight: true }, { text: 'schrieben / blieben' }, { text: 'geschrieben / geblieben' }],
          [{ text: 'denken / wissen / bringen (مختلطة)' }, { text: 'dachte / wusste / brachte', highlight: true }, { text: 'dachten / wussten / brachten' }, { text: 'gedacht / gewusst / gebracht' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Am Morgen trank er eine Tasse Kaffee und las die Zeitung.',
        arabic: 'في الصباح شرب فنجان قهوة وقرأ الجريدة.',
        highlightToken: 'trank / las',
        grammarNote: 'trinken → trank، و lesen → las (تغير الجذر بدون نهاية مع er).',
      },
      {
        german: 'Ich wusste die Antwort nicht, aber meine Schwester brachte mir Hilfe.',
        arabic: 'لم أكن أعرف الإجابة، لكن أختي جلبت لي المساعدة.',
        highlightToken: 'wusste / brachte',
        grammarNote: 'wissen و bringen من الأفعال المختلطة (Mischverben).',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Gestern schreibte sie einen Brief an ihre Oma.',
        correct: 'Gestern schrieb sie einen Brief an ihre Oma.',
        whyArabic: 'schreiben فعل قوي غير منتظم؛ يتغير جذره إلى schrieb ولا يأخذ -te.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['فعل'],
      helperLabelArabic: 'أفعال غير منتظمة من قاموسك لمراجعة جذرها في Präteritum',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر صيغة الماضي البسيط الصحيحة للفعل (finden - يجد) مع (ich):',
        sentenceWithBlank: 'Auf dem Weg nach Hause ___ ich einen alten Schlüssel.',
        options: ['findete', 'fand', 'fandte', 'gefunden'],
        correctIndex: 1,
        explanationArabic: 'finden فعل قوي: finden → fand → gefunden، ومع ich لا نضيف نهاية.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'اختر التصريف الصحيح للفعل المختلط (denken - يظن/يفكر) مع (wir):',
        sentenceWithBlank: 'Wir ___ zunächst, das Geschäft sei geschlossen.',
        options: ['denkten', 'dachten', 'gedacht', 'dachte'],
        correctIndex: 1,
        explanationArabic: 'denken من الأفعال المختلطة: الجذر يتغير مع -te ليصبح dachten مع wir.',
      },
    ],
  },

  {
    id: 'a2_20_futur_i',
    order: 20,
    level: 'A2',
    category: 'verben',
    titleArabic: 'زمن المستقبل',
    titleGerman: 'Futur I',
    summaryArabic: 'يتكون المستقبل البسيط (Futur I) من تصريف الفعل المساعد werden في الموقع الثاني ومصدر الفعل الأساسي في نهاية الجملة، ويُستخدم للوعود والتوقعات والخطط المستقبلية أو التخمين.',
    keyFormula: 'werden (مصرف في الموقع 2) + ... + Infinitiv (المصدر في نهاية الجملة)',
    explanationPoints: [
      {
        heading: 'تكوين Futur I بدقة',
        body: 'تصريف werden: ich werde، du wirst، er/sie/es wird، wir werden، ihr werdet، sie/Sie werden. انتبه للشذوذ مع du (wirst) و er/sie/es (wird بدون t!). الفعل الرئيسي يأتي في المصدر التام في نهاية الجملة مكوناً إطاراً فعلياً.',
      },
      {
        heading: 'متى نستخدم Futur I مقابل المضارع؟',
        body: 'في الألمانية يكفي المضارع مع كلمة زمنية للخطط القريبة (Morgen fliege ich nach Rom). لكن نستخدم Futur I للتأكيد على النية أو الوعد (Ich werde dir bestimmt helfen)، وللتوقعات والطقس (Es wird morgen schneien)، وللتخمين في الحاضر (Er wird wohl im Büro sein = على الأرجح هو في المكتب الآن).',
      },
      {
        heading: 'موقع الفعل في الجملة الفرعية',
        body: 'إذا دخل Futur I في جملة فرعية (مثل weil أو dass)، ينتقل الفعل المصرف (wird/werde) إلى آخر الجملة بعد المصدر: Ich glaube, dass er bald kommen wird.',
      },
    ],
    tables: [
      {
        titleArabic: 'تصريف werden وبنية جملة Futur I',
        headers: ['الفاعل', 'تصريف werden', 'أمثلة كاملة في Futur I'],
        rows: [
          [{ text: 'ich' }, { text: 'werde', highlight: true }, { text: 'Ich werde bald eine Reise machen.' }],
          [{ text: 'du' }, { text: 'wirst', highlight: true }, { text: 'Du wirst die Prüfung sicher bestehen.' }],
          [{ text: 'er / sie / es' }, { text: 'wird', highlight: true }, { text: 'Morgen wird es stark regnen.' }],
          [{ text: 'wir / sie / Sie' }, { text: 'werden' }, { text: 'Wir werden pünktlich ankommen.' }],
          [{ text: 'ihr' }, { text: 'werdet' }, { text: 'Ihr werdet viel Spaß haben.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Nächstes Jahr werde ich endlich meinen Führerschein machen.',
        arabic: 'في العام القادم سأحصل أخيراً على رخصة القيادة.',
        highlightToken: 'werde ... machen',
        grammarNote: 'werden في الموقع الثاني بعد الظرف الزمني، و machen في المصدر بالنهاية.',
      },
      {
        german: 'Wo ist Lukas? – Er wird wahrscheinlich noch im Stau stehen.',
        arabic: 'أين لوكاس؟ – سيكون على الأرجح ما زال عالقاً في الزحام.',
        highlightToken: 'wird ... stehen',
        grammarNote: 'Futur I مع wahrscheinlich للتعبير عن تخمين قوي في الحاضر.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Mein Bruder wirdt nächste Woche umziehen.',
        correct: 'Mein Bruder wird nächste Woche umziehen.',
        whyArabic: 'تصريف werden مع er/sie/es هو wird وليس wirdt.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['فعل'],
      helperLabelArabic: 'أفعال من قاموسك لبناء جمل مستقبلية باستخدام Futur I',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر التصريف الصحيح للفعل werden في المستقبل مع (du):',
        sentenceWithBlank: 'Ich bin sicher, du ___ diese Arbeit schnell schaffen.',
        options: ['werdest', 'wirst', 'wirdst', 'wird'],
        correctIndex: 1,
        explanationArabic: 'تصريف werden الشاذ مع du هو wirst.',
      },
      {
        id: 'ex2',
        type: 'reorder',
        promptArabic: 'رتّب جملة المستقبل التالية:',
        arabicMeaning: 'سأتعلم العام القادم الألمانية في فيينا.',
        tokens: ['Nächstes', 'Jahr', 'werde', 'ich', 'in', 'Wien', 'Deutsch', 'lernen.'],
        correctSentence: 'Nächstes Jahr werde ich in Wien Deutsch lernen.',
        explanationArabic: 'العبارة الزمنية في الموقع 1، ثم werde في الموقع 2، والفاعل ich بعده، والمصدر lernen في النهاية.',
      },
    ],
  },

  {
    id: 'a2_21_reflexive_verben_a2',
    order: 21,
    level: 'A2',
    category: 'verben',
    titleArabic: 'الأفعال الانعكاسية',
    titleGerman: 'Reflexive Verben',
    summaryArabic: 'في A2 نتعرف على مجموعتين من الأفعال الانعكاسية: أفعال انعكاسية حقيقية لا تأتي أبداً بدون sich (مثل sich beeilen)، وأفعال تتغير حسب المعنى مع مقارنة ضميري النصب والداتيف.',
    keyFormula: 'أفعال انعكاسية حقيقية (echte reflexive)  vs  أفعال غير حقيقية (يصح تبديل المفعول بشخص آخر)',
    explanationPoints: [
      {
        heading: 'أفعال انعكاسية حقيقية (Echte reflexive Verben)',
        body: 'لا يمكن استخدامها بدون الضمير الانعكاسي: sich bedanken (يشكر)، sich beeilen (يستعجل)، sich beschweren (يشتكي)، sich erholen (يستريح/يتعافى)، sich erkälten (يصاب بنزلة برد)، sich verlieben (يقع في الحب)، sich entschuldigen (يعتذر). هذه كلها تأخذ Akkusativ.',
      },
      {
        heading: 'أفعال تتغير بين انعكاسي وعادي (Unechte reflexive Verben)',
        body: 'مثل waschen، anziehen، ärgern، treffen، erinnern. إذا قمت بالفعل لنفسك فهو انعكاسي (Ich ziehe mich an / Ich erinnere mich)، وإذا وقع على غيرك يختفي الضمير الانعكاسي (Ich ziehe das Kind an / Ich treffe meinen Freund).',
      },
      {
        heading: 'الأفعال الانعكاسية الشائعة في Dativ بـ A2',
        body: 'أهمها: sich etwas überlegen (يفكر في قرار لنفسه)، sich etwas leisten (يقدر على تحمل تكلفة)، sich etwas merken (يحفظ)، sich wehtun (يؤذي نفسه): Ich habe mir das Bein verletzt / Ich muss mir das überlegen.',
      },
    ],
    tables: [
      {
        titleArabic: 'أهم الأفعال الانعكاسية في مستوى A2 وحروف جرها',
        headers: ['الفعل الانعكاسي', 'حالة الضمير', 'حرف الجر (إن وجد)', 'المعنى'],
        rows: [
          [{ text: 'sich bedanken', highlight: true }, { text: 'Akkusativ' }, { text: 'bei + Dat / für + Akk' }, { text: 'يشكر شخصاً على شيء' }],
          [{ text: 'sich beschweren', highlight: true }, { text: 'Akkusativ' }, { text: 'bei + Dat / über + Akk' }, { text: 'يشتكي لدى شخص من شيء' }],
          [{ text: 'sich interessieren', highlight: true }, { text: 'Akkusativ' }, { text: 'für + Akk' }, { text: 'يهتم بـ' }],
          [{ text: 'sich überlegen / merken', highlight: true }, { text: 'Dativ (mir / dir)', highlight: true }, { text: '+ Akkusativobjekt' }, { text: 'يفكر في / يحفظ في ذهنه' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Ich möchte mich herzlich bei Ihnen für das Geschenk bedanken.',
        arabic: 'أود أن أشكركم بحرارة على الهدية.',
        highlightToken: 'mich ... bedanken',
        grammarNote: 'sich bedanken فعل انعكاسي حقيقي يأخذ Akkusativ (mich) + bei (الشخص) + für (السبب).',
        articleHint: 'das',
      },
      {
        german: 'Hast du dir schon überlegt, was du am Wochenende machst?',
        arabic: 'هل فكرتَ بالفعل فيما ستفعله في عطلة نهاية الأسبوع؟',
        highlightToken: 'dir ... überlegt',
        grammarNote: 'جملة الاستفهام «was ... machst» تشغل موضع المفعول، لذا الضمير الانعكاسي في Dativ (dir).',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich habe gestern im Regen erkältet.',
        correct: 'Ich habe mich gestern im Regen erkältet.',
        whyArabic: 'sich erkälten فعل انعكاسي حقيقي؛ يجب ذكر الضمير الانعكاسي mich دائماً.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['فعل'],
      keywords: ['erkält', 'entschuldig', 'bedank', 'beschwer', 'erhol', 'beeil'],
      helperLabelArabic: 'أفعال انعكاسية ومرتبطة بها في قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أكمل الجملة بالفعل الانعكاسي الصحيح:',
        sentenceWithBlank: 'Die Gäste haben ___ über den Lärm im Hotel beschwert.',
        options: ['ihnen', 'sich', 'sie', 'uns'],
        correctIndex: 1,
        explanationArabic: 'الفاعل جمع غائب (Die Gäste)، والضمير الانعكاسي معه هو sich.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'اختر الضمير الانعكاسي الصحيح مع (sich merken):',
        sentenceWithBlank: 'Ich kann ___ die neuen Wörter gut merken.',
        options: ['mich', 'mir', 'sich', 'mein'],
        correctIndex: 1,
        explanationArabic: 'die neuen Wörter مفعول به منصوب (Akkusativ)، لذلك الضمير الانعكاسي هنا mir (Dativ).',
      },
    ],
  },

  {
    id: 'a2_22_verben_praepositionen',
    order: 22,
    level: 'A2',
    category: 'verben',
    titleArabic: 'الأفعال المرتبطة بحروف الجر',
    titleGerman: 'Verben mit Präpositionen',
    summaryArabic: 'كثير من الأفعال الألمانية تأتي مع حروف جر مكانية أو اتجاهية أو سياقية (مثل wohnen in, fahren nach/zu, sprechen mit) تحدد الحالة الإعرابية بعدها.',
    keyFormula: 'الفعل + حرف الجر المناسب للمعنى ← الحالة الإعرابية (Akkusativ للحركة/الغاية · Dativ للموقع/المصاحبة)',
    explanationPoints: [
      {
        heading: 'استخدام حروف الجر المكانية مع الأفعال الحركية والسكونية',
        body: 'الأفعال التي تدل على السكون أو الموقع مثل wohnen, leben, arbeiten, liegen, stehen تأتي غالباً مع in / an / auf / bei + Dativ. أما الأفعال التي تدل على الحركة والاتجاه مثل fahren, gehen, fliegen, legen, stellen فتأتي غالباً مع in / auf + Akkusativ أو zu + Dativ / nach (للمدن والدول بدون أداة).',
      },
      {
        heading: 'حروف الجر المصاحبة والسياقية للأفعال',
        body: 'بعض الأفعال ترتبط بسياق طبيعي لحرف الجر مثل: fahren mit dem Zug (الوسيلة mit + Dativ)، kommen aus Deutschland (المنشأ aus + Dativ)، arbeiten als Lehrer (المهنة als)، bezahlen mit Karte / in bar.',
      },
      {
        heading: 'طرح السؤال حسب نوع حرف الجر',
        body: 'للسؤال عن المكان الثابت نستخدم Wo? (Wo wohnst du? – In Berlin)، وللسؤال عن الاتجاه نستخدم Wohin? (Wohin fährst du? – Nach Hamburg)، وللسؤال عن الموطن نستخدم Woher? (Woher kommst du? – Aus Ägypten).',
      },
    ],
    tables: [
      {
        titleArabic: 'ربط الأفعال الشائعة بحروف الجر المكانية والسياقية',
        headers: ['الفعل', 'حرف الجر + الحالة', 'السؤال المناسب', 'مثال'],
        rows: [
          [{ text: 'wohnen / arbeiten' }, { text: 'in / bei + Dativ', highlight: true }, { text: 'Wo?' }, { text: 'Sie arbeitet bei Siemens in Berlin.' }],
          [{ text: 'fahren / fliegen' }, { text: 'nach (بلد/مدينة) / in + Akk / zu + Dat', highlight: true }, { text: 'Wohin?' }, { text: 'Wir fahren ans Meer / zum Arzt.' }],
          [{ text: 'kommen' }, { text: 'aus + Dativ / von + Dativ', highlight: true }, { text: 'Woher?' }, { text: 'Er kommt gerade von der Arbeit.' }],
          [{ text: 'reisen / fahren' }, { text: 'mit + Dativ (وسيلة نقل)' }, { text: 'Womit?' }, { text: 'Ich fahre mit der U-Bahn.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Nach dem Unterricht gehe ich noch schnell zu meinem Zahnarzt.',
        arabic: 'بعد الدرس سأذهب سريعاً إلى طبيب الأسنان.',
        highlightToken: 'gehe ... zu meinem Zahnarzt',
        grammarNote: 'للذهاب إلى الأشخاص والمهن نستخدم دائماً zu + Dativ.',
        articleHint: 'der',
      },
      {
        german: 'Am Wochenende fahren wir oft mit dem Fahrrad an den See.',
        arabic: 'في عطلة نهاية الأسبوع نذهب كثيراً بالدراجة إلى البحيرة.',
        highlightToken: 'mit dem Fahrrad / an den See',
        grammarNote: 'mit للوسيلة (Dativ)، و an للوجهة البحرية (Akkusativ لأنها حركة مع Wohin).',
        articleHint: 'der',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Morgen gehe ich in dem Supermarkt.',
        correct: 'Morgen gehe ich in den Supermarkt.',
        whyArabic: 'الفعل gehen يدل على حركة واتجاه (Wohin?)، لذلك نستخدم مع in حالة Akkusativ (in den).',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['فعل', 'حرف_جر'],
      helperLabelArabic: 'أفعال وحروف جر من قاموسك الشخصي',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر حرف الجر والأداة الصحيحة للسؤال (Wohin? - إلى الجبال):',
        sentenceWithBlank: 'Im Winter fahren viele Leute ___ Berge.',
        options: ['in den', 'in die', 'nach', 'zu den'],
        correctIndex: 1,
        explanationArabic: 'die Berge جمع، ومع الفعل الحركي fahren (Wohin?) يأخذ in حالة Akkusativ الجمع: in die Berge.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'أكمل الجملة بحرف الجر الصحيح مع شخص (meine Tante):',
        sentenceWithBlank: 'Am Sonntag fahren wir ___ meiner Tante.',
        options: ['nach', 'zu', 'in', 'an'],
        correctIndex: 1,
        explanationArabic: 'عند الذهاب إلى الأشخاص نستخدم دائماً zu + Dativ (zu meiner Tante).',
      },
    ],
  },

  {
    id: 'a2_23_verben_dativ_akkusativ',
    order: 23,
    level: 'A2',
    category: 'verben',
    titleArabic: 'الأفعال التي تأخذ مفعولين',
    titleGerman: 'Verben mit Dativ und Akkusativ',
    summaryArabic: 'في الألمانية، هناك مجموعة مهمة من الأفعال تأخذ مفعولين معاً في نفس الجملة: شخص يستلم الفعل (في حالة Dativ) وشيء يقع عليه الفعل (في حالة Akkusativ).',
    keyFormula: 'الفاعل + الفعل + المفعول الشخصي (Dativ) + المفعول الشيئي (Akkusativ)  ←  إذا كانا اسمين',
    explanationPoints: [
      {
        heading: 'أشهر الأفعال ثنائية المفعول في A2',
        body: 'geben (يعطي)، schenken (يُهدي)، schicken / senden (يرسل)، bringen (يجلب)، zeigen (يُري)، erklären (يشرح)، empfehlen (ينصح بـ)، leihen (يُقرض)، kaufen (يشتري لـ)، wünschen (يتمنى لـ)، erzählen (يحكي لـ).',
      },
      {
        heading: 'قاعدة ترتيب المفعولين (مهمة جداً في A2)',
        body: '1) إذا كان المفعولان اسمين ظاهرين: يأتي Dativ (الشخص) أولاً ثم Akkusativ (الشيء): Ich schenke meinem Freund (Dat) ein Buch (Akk). 2) إذا كانا ضميرين: يسبق الضمير Akkusativ دائماً الضمير Dativ: Ich schenke es (Akk) ihm (Dat). 3) إذا كان أحدهما ضميراً والآخر اسماً: يسبق الضمير الاسم دائماً! Ich schenke es meinem Freund / Ich schenke ihm ein Buch.',
      },
      {
        heading: 'مثال تطبيقي يكشف المعنى بوضوح',
        body: 'فكّر دائماً: «أعطي لمن؟ (Wem? → Dativ) وماذا أعطي؟ (Was? → Akkusativ)»: Der Lehrer erklärt den Schülern (Dativ الجمع) die neue Regel (Akkusativ).',
      },
    ],
    tables: [
      {
        titleArabic: 'قواعد ترتيب مفعولي Dativ و Akkusativ',
        headers: ['حالة المفعولين', 'الترتيب الصحيح', 'مثال واضح'],
        rows: [
          [{ text: 'اسمان ظاهران (Nomen + Nomen)' }, { text: 'Dativ ثم Akkusativ', highlight: true }, { text: 'Ich schicke dem Kunden eine E-Mail.' }],
          [{ text: 'ضمير + اسم' }, { text: 'الضمير أولاً دائماً', highlight: true }, { text: 'Ich schicke ihm eine E-Mail. / Ich schicke sie dem Kunden.' }],
          [{ text: 'ضميران (Pronomen + Pronomen)' }, { text: 'Akkusativ ثم Dativ', highlight: true }, { text: 'Ich schicke sie (E-Mail) ihm (Kunde).' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Kannst du mir bitte das Salz reichen? – Ja, ich gebe es dir sofort.',
        arabic: 'هل يمكنك مناولتي الملح من فضلك؟ – نعم، أعطيك إياه فوراً.',
        highlightToken: 'mir ... das Salz / es dir',
        grammarNote: 'في السؤال الضمير mir سبق الاسم das Salz؛ وفي الإجابة كلاهما ضميران فسبق Akkusativ (es) الضمير Dativ (dir).',
        articleHint: 'das',
      },
      {
        german: 'Die Reiseführerin zeigt den Touristen die alten Gebäude der Stadt.',
        arabic: 'تُري المرشدة السياحية السياحَ المباني القديمة للمدينة.',
        highlightToken: 'den Touristen / die alten Gebäude',
        grammarNote: 'den Touristen (Dativ Plural) جاء قبل die alten Gebäude (Akkusativ Plural).',
        articleHint: 'plural',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich gebe dir das Buch? Nein, ich gebe dir es.',
        correct: 'Ich gebe es dir.',
        whyArabic: 'عند اجتماع ضميرين، يسبق ضمير النصب (es) ضمير الداتيف (dir) دائماً: es dir.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['فعل'],
      keywords: ['geb', 'schenk', 'schick', 'zeig', 'erklär', 'bring', 'leih', 'empfehl'],
      helperLabelArabic: 'أفعال العطاء والنقل والشرح من قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أكمل الجملة بالترتيب الصحيح للضميرين (der Brief = ihn، و der Kollege = ihm):',
        sentenceWithBlank: 'Hast du den Brief schon geschrieben? – Ja, ich schicke ___ morgen.',
        options: ['ihm ihn', 'ihn ihm', 'er ihm', 'ihm er'],
        correctIndex: 1,
        explanationArabic: 'عندما يكون المفعولان ضميرين يسبق Akkusativ (ihn) أولاً ثم Dativ (ihm).',
      },
      {
        id: 'ex2',
        type: 'reorder',
        promptArabic: 'رتّب الجملة مع مفعولين اسميين:',
        arabicMeaning: 'يشرح المعلم للطلاب القاعدة.',
        tokens: ['Der', 'Lehrer', 'erklärt', 'den', 'Schülern', 'die', 'Regel.'],
        correctSentence: 'Der Lehrer erklärt den Schülern die Regel.',
        explanationArabic: 'عند وجود اسمين، يأتي مفعول Dativ (den Schülern) أولاً ثم مفعول Akkusativ (die Regel).',
      },
    ],
  },

  {
    id: 'a2_24_verben_feste_praepositionen',
    order: 24,
    level: 'A2',
    category: 'verben',
    titleArabic: 'الأفعال ذات حروف الجر الثابتة',
    titleGerman: 'Verben mit festen Präpositionen',
    summaryArabic: 'تمتلك بعض الأفعال الألمانية حرف جر ثابتاً لا يتغير ولا يُترجم حرفياً بل يُحفظ مع الفعل كوحدة واحدة ومع حالته الإعرابية (Akkusativ أو Dativ).',
    keyFormula: 'الفعل + حرف الجر الثابت + الحالة الثابتة (مثلاً: warten auf + Akk  |  träumen von + Dat)',
    explanationPoints: [
      {
        heading: 'حرف الجر يُحفظ مع الفعل وليس بالترجمة العربية',
        body: 'نقول بالعربية «يفكر في» لكن بالألمانية denken an + Akkusativ؛ «ينتظر» warten auf + Akkusativ؛ «يهتم بـ» sich interessieren für + Akkusativ؛ «يتحدث عن» sprechen über + Akkusativ؛ «يحلم بـ» träumen von + Dativ.',
      },
      {
        heading: 'أحياناً يحدد حرف الجر نفسه إذا كان الفعل يأخذ Akk أو Dat',
        body: 'حروف الجر ذات الحالة الثابتة لا تتغير أبداً (für = Akk دائماً؛ mit, von, zu, bei, nach = Dat دائماً). أما الحروف ثنائية الحالة (auf, über, an, in, vor) فتأتي مع الأفعال الثابتة بحالة محددة لكل فعل: غالباً على النحو التالي: auf/über تذهب مع Akkusativ (sich freuen auf/über, warten auf, nachdenken über)، بينما vor تذهب مع Dativ (Angst haben vor).',
      },
      {
        heading: 'الفرق في المعنى بتغير حرف الجر: sich freuen auf vs. über',
        body: 'sich freuen auf + Akk يُستخدم لحدث قادم لم يقع بعد (أتطلع بفرح إلى العطلة القادمة). أما sich freuen über + Akk فيُستخدم لشيء حدث بالفعل أو في الحاضر (أسعدني الهدية/الخبر).',
      },
    ],
    tables: [
      {
        titleArabic: 'أهم الأفعال ذات حروف الجر الثابتة في مستوى A2',
        headers: ['الفعل + حرف الجر', 'الحالة الإعرابية', 'المعنى', 'مثال'],
        rows: [
          [{ text: 'warten auf', highlight: true }, { text: 'Akkusativ' }, { text: 'ينتظر شخصاً/شيئاً' }, { text: 'Ich warte auf den Bus.' }],
          [{ text: 'denken an', highlight: true }, { text: 'Akkusativ' }, { text: 'يفكر في / يتذكر' }, { text: 'Denkst du oft an deine Heimat?' }],
          [{ text: 'sich freuen auf / über', highlight: true }, { text: 'Akkusativ' }, { text: 'يتطلع لـ (مستقبل) / يفرح بـ (حاضر)' }, { text: 'Ich freue mich über dein Geschenk.' }],
          [{ text: 'sprechen mit / über', highlight: true }, { text: 'mit + Dat / über + Akk' }, { text: 'يتحدث مع / عن' }, { text: 'Wir sprechen über das Projekt.' }],
          [{ text: 'teilnehmen an / träumen von', highlight: true }, { text: 'Dativ' }, { text: 'يشارك في / يحلم بـ' }, { text: 'Er nimmt an dem Kurs teil.' }],
          [{ text: 'fragen nach / danken für', highlight: true }, { text: 'nach + Dat / für + Akk' }, { text: 'يسأل عن / يشكر على' }, { text: 'Sie fragt nach dem Weg.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Alle Kollegen freuen sich sehr auf die gemeinsame Reise im Juli.',
        arabic: 'يتطلع جميع الزملاء بسعادة إلى الرحلة المشتركة في شهر يوليو.',
        highlightToken: 'freuen sich ... auf die gemeinsame Reise',
        grammarNote: 'الرحلة في المستقبل (في يوليو)، لذلك نستخدم auf + Akkusativ.',
        articleHint: 'die',
      },
      {
        german: 'Viele Kinder haben Angst vor großen Hunden.',
        arabic: 'يخاف كثير من الأطفال من الكلاب الكبيرة.',
        highlightToken: 'Angst haben vor großen Hunden',
        grammarNote: 'Angst haben vor يأخذ Dativ دائماً (großen Hunden في الجمع الداتيف).',
        articleHint: 'plural',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich warte für dich vor dem Kino.',
        correct: 'Ich warte auf dich vor dem Kino.',
        whyArabic: 'الفعل warten يرتبط دائماً بحرف الجر auf + Akkusativ وليس für.',
      },
      {
        wrong: 'Er träumt über ein neues Haus.',
        correct: 'Er träumt von einem neuen Haus.',
        whyArabic: 'الفعل träumen يرتبط بـ von + Dativ وليس über.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['فعل', 'حرف_جر'],
      keywords: ['wart', 'denk', 'freu', 'träum', 'interessier', 'sprech', 'teilnehm', 'dank'],
      helperLabelArabic: 'أفعال وحروف جر من قاموسك لبناء تراكيب ثابتة',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر حرف الجر الثابت الصحيح للفعل (teilnehmen - يشارك):',
        sentenceWithBlank: 'Möchtest du auch ___ dem Sprachkurs teilnehmen?',
        options: ['in', 'an', 'bei', 'für'],
        correctIndex: 1,
        explanationArabic: 'نحفظه كوحدة ثابتة: teilnehmen an + Dativ (an dem = am).',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'اختر حرف الجر المناسب لفعل الفرح لحدث مستقبلي (الامتحان القادم):',
        sentenceWithBlank: 'Nach dem Examen freue ich mich schon ___ die Ferien im August.',
        options: ['über', 'auf', 'an', 'für'],
        correctIndex: 1,
        explanationArabic: 'للتعبير عن التطلع بفرح لشيء مستقبلي نستخدم sich freuen auf + Akkusativ.',
      },
    ],
  },

  {
    id: 'a2_25_infinitiv_mit_zu',
    order: 25,
    level: 'A2',
    category: 'verben',
    titleArabic: 'المصدر باستخدام zu',
    titleGerman: 'Infinitiv mit zu',
    summaryArabic: 'نربط جملة مصدرية بكلمة zu قبل الفعل في نهاية الجملة عندما يأتي الفعل الثاني بعد أفعال أو صفات أو أسماء محددة مثل versuchen و hoffen و Es ist wichtig.',
    keyFormula: 'الجملة الأولى (فعل/صفة/اسم) + , + ... + zu + Infinitiv (في نهاية الجملة)',
    explanationPoints: [
      {
        heading: 'متى نستخدم Infinitiv mit zu؟',
        body: 'بعد كثير من الأفعال التي لا تعد أفعالاً ناقصة مثل: versuchen (يحاول)، hoffen (يأمل)، vergessen (ينسى)، planen (يخطط)، anfangen / beginnen (يبدأ)، vorhaben (ينوي)، empfehlen (ينصح بـ)، verbieten (يمنع). وبعد تعبيرات تبدأ بـ Es ist + صفة (Es ist gesund / wichtig / schwer / verboten)، وبعد تعبيرات فيها اسم مثل Zeit haben / Lust haben / Angst haben.',
      },
      {
        heading: 'شرط وحدة الفاعل (أو الإشارة للمفعول)',
        body: 'يُستخدم Infinitiv mit zu عندما يكون فاعل الجملة المصدرية هو نفسه فاعل الجملة الأولى (أو شخصاً ذُكر في الأولى مثل: Ich empfehle dir, viel zu lesen)، وإذا تغيّر الفاعل تماماً نستخدم الجملة الفرعية بـ dass بدلاً منه.',
      },
      {
        heading: 'موقع zu والفاصلة',
        body: 'توضع zu مباشرة قبل المصدر في آخر الجملة (zu lernen, zu kaufen). إذا احتوت الجملة المصدرية على كلمات إضافية قبل الفعل (كالمفعول به أو الظرف)، يُنصح بوضع فاصلة قبلها لفصل الجزأين بوضوح.',
      },
    ],
    tables: [
      {
        titleArabic: 'أهم المحفزات التي تتبعها جملة Infinitiv mit zu',
        headers: ['الفئة', 'تراكيب شائعة', 'مثال مع zu + Infinitiv'],
        rows: [
          [{ text: 'أفعال الرغبة والتخطيط والمحاولة' }, { text: 'versuchen, planen, hoffen, beginnen, vergessen' }, { text: 'Ich versuche, jeden Tag 20 Minuten zu lesen.', highlight: true }],
          [{ text: 'Es ist + صفة' }, { text: 'Es ist wichtig / leicht / schwer / schön' }, { text: 'Es ist wichtig, pünktlich zu sein.', highlight: true }],
          [{ text: 'haben + اسم' }, { text: 'Zeit / Lust / Angst / keine Lust haben' }, { text: 'Ich habe heute keine Lust zu kochen.', highlight: true }],
        ],
      },
    ],
    examples: [
      {
        german: 'Ich habe leider vergessen, die E-Mail an meinen Chef zu schicken.',
        arabic: 'نسيتُ للأسف أن أرسل البريد الإلكتروني إلى مديري.',
        highlightToken: 'zu schicken',
        grammarNote: 'vergessen يتطلب zu قبل المصدر في آخر الجملة.',
        articleHint: 'der',
      },
      {
        german: 'Es ist sehr gesund, viel Wasser zu trinken und Sport zu treiben.',
        arabic: 'من الصحي جداً شرب الكثير من الماء وممارسة الرياضة.',
        highlightToken: 'zu trinken ... zu treiben',
        grammarNote: 'عند عطف مصدرين بـ und نضع zu قبل كل مصدر.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich hoffe, dich bald sehen.',
        correct: 'Ich hoffe, dich bald zu sehen.',
        whyArabic: 'الفعل hoffen ليس فعلاً ناقصاً، لذلك يتطلب وجود zu قبل المصدر في النهاية.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['فعل', 'صفة'],
      keywords: ['versuch', 'hoff', 'vergess', 'plan', 'beginn', 'wichtig'],
      helperLabelArabic: 'أفعال وصفات من قاموسك تسبق الجمل المصدرية بـ zu',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أكمل الجملة بالتركيب المصدري الصحيح:',
        sentenceWithBlank: 'Am Wochenende habe ich vor, meine Großeltern ___ .',
        options: ['besuchen', 'zu besuchen', 'besucht', 'besuchen zu'],
        correctIndex: 1,
        explanationArabic: 'الفعل المنفصل vorhaben (ينوي) يأخذ جملة مصدرية بـ zu + Infinitiv في النهاية.',
      },
      {
        id: 'ex2',
        type: 'reorder',
        promptArabic: 'رتّب الجملة المصدرية التالية:',
        arabicMeaning: 'من الصعب أن تتعلم اللغة الألمانية بسرعة.',
        tokens: ['Es', 'ist', 'schwer,', 'Deutsch', 'schnell', 'zu', 'lernen.'],
        correctSentence: 'Es ist schwer, Deutsch schnell zu lernen.',
        explanationArabic: 'بعد التعبير Es ist schwer تأتي الجملة المصدرية وتنتهي بـ zu lernen.',
      },
    ],
  },

  {
    id: 'a2_26_infinitiv_ohne_zu',
    order: 26,
    level: 'A2',
    category: 'verben',
    titleArabic: 'المصدر بدون zu',
    titleGerman: 'Infinitiv ohne zu',
    summaryArabic: 'ليست كل الجمل ذات الفعلين تستخدم zu! مجموعة واضحة من الأفعال مثل الأفعال الناقصة و werden و lassen وأفعال الحواس والحركة تأخذ المصدر مجرّداً بدون zu.',
    keyFormula: 'Modalverben / werden / lassen / sehen / hören / gehen / fahren / bleiben + Infinitiv (بدون zu)',
    explanationPoints: [
      {
        heading: '1) الأفعال الناقصة و Futur I (werden)',
        body: 'بعد können, müssen, dürfen, wollen, sollen, mögen وكذلك möchten و werden (في المستقبل) يأتي المصدر في النهاية بدون zu أبداً: Ich muss heute lernen / Er wird bald kommen.',
      },
      {
        heading: '2) أفعال الحركة و bleiben و lassen',
        body: 'بعد gehen, kommen, fahren (بمعنى يذهب ليفعل شيئاً)، وبعد bleiben (يبقى) و lassen (يدع/يجعل) لا نضع zu: Ich gehe einkaufen (أذهب للتسوق)، Wir gehen schwimmen، Bleib bitte sitzen! (ابقَ جالساً!)، Ich lasse mein Auto reparieren.',
      },
      {
        heading: '3) أفعال الحواس الأساسية (sehen, hören, fühlen) و helfen / lernen',
        body: 'بعد sehen و hören يأتي المصدر بدون zu: Ich höre die Kinder lachen (أسمع الأطفال يضحكون)، Ich sehe den Bus kommen. كما أن helfen و lernen غالباً ما يأخذان المصدر بدون zu خاصة في الجمل القصيرة: Ich lerne Auto fahren / Er hilft mir tragen.',
      },
    ],
    tables: [
      {
        titleArabic: 'متى نضع المصدر بدون zu؟ (ملخص شامل)',
        headers: ['المجموعة', 'الأفعال', 'مثال بدون zu'],
        rows: [
          [{ text: 'الأفعال الناقصة + werden' }, { text: 'können, müssen, wollen, dürfen, sollen, mögen, werden' }, { text: 'Du darfst hier nicht parken.', highlight: true }],
          [{ text: 'الحركة + bleiben + lassen' }, { text: 'gehen, fahren, kommen, bleiben, lassen' }, { text: 'Am Samstag gehen wir tanzen.', highlight: true }],
          [{ text: 'الحواس' }, { text: 'sehen, hören, spüren' }, { text: 'Ich höre jemanden singen.', highlight: true }],
          [{ text: 'التعليم والمساعدة (عادةً بدون zu)' }, { text: 'lernen, lehren, helfen' }, { text: 'Mein Bruder lernt schwimmen.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Am Samstagabend gehen wir mit Freunden essen und danach tanzen.',
        arabic: 'مساء السبت نذهب مع الأصدقاء لتناول الطعام وبعدها للرقص.',
        highlightToken: 'gehen ... essen / tanzen',
        grammarNote: 'gehen يتبعه المصدر مباشرة بدون zu.',
      },
      {
        german: 'Ich sehe meinen Nachbarn jeden Morgen zur Arbeit gehen.',
        arabic: 'أرى جاري يذهب كل صباح إلى العمل.',
        highlightToken: 'sehe ... gehen',
        grammarNote: 'فعل الحواس sehen يأخذ المفعول به ثم المصدر بدون zu.',
        articleHint: 'der',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Heute Nachmittag gehe ich im Supermarkt zu einkaufen.',
        correct: 'Heute Nachmittag gehe ich im Supermarkt einkaufen.',
        whyArabic: 'مع الفعل gehen يأتي المصدر مباشرة بدون zu.',
      },
      {
        wrong: 'Bleiben Sie bitte hier zu sitzen!',
        correct: 'Bleiben Sie bitte hier sitzen!',
        whyArabic: 'الفعل bleiben يأخذ المصدر بدون zu (stehen bleiben / sitzen bleiben).',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['فعل'],
      keywords: ['geh', 'bleib', 'lass', 'hör', 'seh', 'lern'],
      helperLabelArabic: 'أفعال الحركة والحواس من قاموسك التي تتبعها مصادر بدون zu',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أكمل الجملة بعد فعل السمع (hören):',
        sentenceWithBlank: 'Durch die offene Tür höre ich die Nachbarin Klavier ___ .',
        options: ['zu spielen', 'spielen', 'spielt', 'gespielt'],
        correctIndex: 1,
        explanationArabic: 'hören من أفعال الحواس، لذلك يأتي الفعل الثاني في المصدر بدون zu.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'أي الجملتين صحيحة نحوياً؟',
        sentenceWithBlank: '___',
        options: [
          'Ich bleibe heute im Bett zu liegen.',
          'Ich bleibe heute im Bett liegen.',
          'Ich bleibe heute im Bett geliegen.',
          'Ich bleibe heute zu liegen im Bett.',
        ],
        correctIndex: 1,
        explanationArabic: 'الفعل bleiben يأخذ المصدر في النهاية بدون zu (liegen bleiben).',
      },
    ],
  },

  {
    id: 'a2_27_trennbare_verben_mit_zu',
    order: 27,
    level: 'A2',
    category: 'verben',
    titleArabic: 'الأفعال المنفصلة مع zu',
    titleGerman: 'Trennbare Verben mit zu',
    summaryArabic: 'عندما يُستخدم فعل قابل للانفصال في صيغة Infinitiv mit zu، تدخل كلمة zu بين البادئة المنفصلة وجذر الفعل وتُكتب كل الصيغة ككلمة واحدة متصلة!',
    keyFormula: 'البادئة المنفصلة + zu + بقية الفعل (كلمة واحدة)  ←  an + zu + fangen = anzufangen',
    explanationPoints: [
      {
        heading: 'القاعدة الإملائية الصارمة: كلمة واحدة!',
        body: 'في الأفعال المنفصلة مثل einkaufen، aufstehen، mitkommen، anrufen، zurückkommen، تتحرك zu لتجلس بين البادئة والفعل وتلتحم معهما في كلمة واحدة: einzukaufen، aufzustehen، mitzukommen، anzurufen، zurückzukommen.',
      },
      {
        heading: 'مقارنة مع الأفعال غير المنفصلة (untrennbare Verben)',
        body: 'في الأفعال غير المنفصلة (be-, ver-, er-, ent-, emp-, miss-, zer-) لا تنفصل البادئة، بل تبقى zu منفصلة تماماً قبل الفعل ككلمتين: zu besuchen، zu verstehen، zu erklären.',
      },
      {
        heading: 'أين يقع هذا التركيب داخل الجملة؟',
        body: 'تماماً كأي مصدر مع zu، يأتي في آخر الجملة بعد أفعال مثل vergessen, versuchen, beginnen أو تعبيرات مثل Es ist schwer / Ich habe keine Zeit: Ich habe vergessen, meine Mutter anzurufen.',
      },
    ],
    tables: [
      {
        titleArabic: 'مقارنة الأفعال المنفصلة وغير المنفصلة مع zu',
        headers: ['نوع الفعل', 'المصدر الأصلي', 'البادئة', 'الصيغة مع zu'],
        rows: [
          [{ text: 'منفصل (trennbar)' }, { text: 'aufstehen' }, { text: 'auf-' }, { text: 'aufzustehen (كلمة واحدة)', highlight: true }],
          [{ text: 'منفصل (trennbar)' }, { text: 'einkaufen' }, { text: 'ein-' }, { text: 'einzukaufen (كلمة واحدة)', highlight: true }],
          [{ text: 'منفصل (trennbar)' }, { text: 'mitbringen' }, { text: 'mit-' }, { text: 'mitzubringen (كلمة واحدة)', highlight: true }],
          [{ text: 'غير منفصل (untrennbar)' }, { text: 'verstehen / besuchen' }, { text: 'ver- / be-' }, { text: 'zu verstehen / zu besuchen (كلمتان)' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Es fällt mir manchmal schwer, am Sonntag früh aufzustehen.',
        arabic: 'يصعب عليّ أحياناً أن أستيقظ باكراً يوم الأحد.',
        highlightToken: 'aufzustehen',
        grammarNote: 'aufstehen فعل منفصل، فتدخل zu بين auf و stehen في كلمة واحدة.',
      },
      {
        german: 'Vergiss bitte nicht, deine Sportsachen morgen mitzubringen!',
        arabic: 'لا تنسَ من فضلك أن تحضر أغراضك الرياضية غداً!',
        highlightToken: 'mitzubringen',
        grammarNote: 'mitbringen → mitzubringen في آخر الجملة.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich habe versucht, dich gestern zu anrufen.',
        correct: 'Ich habe versucht, dich gestern anzurufen.',
        whyArabic: 'anrufen فعل منفصل؛ تدخل zu في المنتصف وتُكتب كلمة واحدة: anzurufen.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['فعل'],
      keywords: ['an', 'auf', 'ein', 'mit', 'aus', 'ab', 'zurück'],
      helperLabelArabic: 'أفعال منفصلة محتملة من قاموسك الشخصي',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أكمل الجملة بالفعل المنفصل (abschließen - يُقفل/ينهي) مع zu:',
        sentenceWithBlank: 'Denk daran, vor dem Verlassen die Tür ___ .',
        options: ['zu abschließen', 'ab zu schließen', 'abzuschließen', 'abgeschlossen zu'],
        correctIndex: 2,
        explanationArabic: 'البادئة ab- منفصلة، لذلك تدخل zu بينهما في كلمة واحدة: abzuschließen.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'اختر الصيغة الصحيحة للفعل غير المنفصل (erklären - يشرح):',
        sentenceWithBlank: 'Er versuchte, mir das Problem genau ___ .',
        options: ['erzuklären', 'zu erklären', 'erklären zu', 'zu erklärt'],
        correctIndex: 1,
        explanationArabic: 'er- بادئة غير منفصلة، لذلك تبقى zu منفصلة قبل الفعل ككلمتين: zu erklären.',
      },
    ],
  },

  {
    id: 'a2_28_verb_werden',
    order: 28,
    level: 'A2',
    category: 'verben',
    titleArabic: 'استخدامات الفعل werden',
    titleGerman: 'Verb werden',
    summaryArabic: 'يُعد الفعل werden من أهم أفعال الألمانية وأكثرها مرونة، إذ يعمل كفعل أساسي بمعنى «يصبح»، وكفعل مساعد لتكوين المستقبل (Futur I)، وكفعل مساعد للمبني للمجهول (Passiv).',
    keyFormula: '1) يصبح: werden + اسم/صفة  |  2) مستقبل: werden + Infinitiv  |  3) مبني للمجهول: werden + Partizip II',
    explanationPoints: [
      {
        heading: 'الاستخدام الأول: فعل كامل بمعنى «يصبح / يصير» (Vollverb)',
        body: 'عندما يتبعه اسم (في حالة الرفع Nominativ!) أو صفة أو عمر، يكون معناه التحول والصيرورة: Sie wird Ärztin (ستصبح طبيبة)، Das Wetter wird kalt (يصبح الطقس بارداً)، Im Mai werde ich 25 Jahre alt.',
      },
      {
        heading: 'الاستخدام الثاني: فعل مساعد للمستقبل (Futur I)',
        body: 'يُصرف werden في الموقع الثاني وتأتي صيغة المصدر (Infinitiv) في نهاية الجملة: Ich werde nächstes Jahr nach Deutschland fliegen.',
      },
      {
        heading: 'الاستخدام الثالث: فعل مساعد للمبني للمجهول (Passiv Präsens)',
        body: 'يُصرف werden في الموقع الثاني ويأتي التصريف الثالث (Partizip II) في نهاية الجملة: Das Haus wird gebaut (يُبنى البيت)، Die Briefe werden jeden Tag gebracht (تُحضر الرسائل كل يوم).',
      },
    ],
    tables: [
      {
        titleArabic: 'التصريف والأوجه الثلاثة للفعل werden في A2',
        headers: ['الاستخدام', 'التركيب', 'المثال', 'المعنى'],
        rows: [
          [{ text: 'فعل كامل (يصبح)' }, { text: 'werden + اسم (Nom) / صفة' }, { text: 'Mein Sohn wird Ingenieur.', highlight: true }, { text: 'ابني سيصبح مهندساً.' }],
          [{ text: 'الماضي من «يصبح»' }, { text: 'wurde / ist ... geworden' }, { text: 'Es wurde plötzlich dunkel.', highlight: true }, { text: 'أصبح الجو مظلماً فجأة.' }],
          [{ text: 'مساعد المستقبل (Futur I)' }, { text: 'werden + Infinitiv' }, { text: 'Wir werden viel lernen.', highlight: true }, { text: 'سنتعلم كثيراً.' }],
          [{ text: 'مساعد المبني للمجهول (Passiv)' }, { text: 'werden + Partizip II' }, { text: 'Die Tür wird geöffnet.', highlight: true }, { text: 'الباب يُفتح.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Im Herbst werden die Tage kürzer und die Nächte werden kälter.',
        arabic: 'في الخريف تصبح الأيام أقصر والليالي تصبح أبرد.',
        highlightToken: 'werden ... kürzer / kälter',
        grammarNote: 'هنا werden فعل أساسي بمعنى الصيرورة مع صفات مقارنة (Komparativ).',
      },
      {
        german: 'Der neue Bahnhof wird bald eröffnet, und wir werden ihn sicher nutzen.',
        arabic: 'سيُفتتح المحطة الجديدة قريباً، وسنستخدمها بالتأكيد.',
        highlightToken: 'wird ... eröffnet / werden ... nutzen',
        grammarNote: 'الأول Passiv (مع Partizip II: eröffnet) والثاني Futur I (مع Infinitiv: nutzen).',
        articleHint: 'der',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Er wird einen guten Arzt.',
        correct: 'Er wird ein guter Arzt.',
        whyArabic: 'الفعل werden (مثل sein) يأخذ حالة الرفع (Nominativ) وليس Akkusativ!',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['فعل', 'صفة'],
      keywords: ['werd', 'wird', 'wirst'],
      helperLabelArabic: 'صفات ومهن من قاموسك تستخدمها مع الفعل werden',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أي استخدام لـ werden يظهر في الجملة (Die Rechnung wird heute bezahlt)?',
        sentenceWithBlank: 'Die Rechnung ___ heute bezahlt.',
        options: ['مستقبل (Futur I)', 'مبني للمجهول (Passiv)', 'فعل بمعنى يصبح', 'ماضي مركب'],
        correctIndex: 1,
        explanationArabic: 'بسبب وجود Partizip II (bezahlt) في نهاية الجملة مع wird، فالجملة مبنية للمجهول في المضارع.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'أكمل الجملة بالصيغة الصحيحة بعد الفعل werden (بمعنى يصبح):',
        sentenceWithBlank: 'Nach dem Studium wird meine Schwester ___ .',
        options: ['eine gute Lehrerin', 'einer guten Lehrerin', 'einen guten Lehrerin', 'guten Lehrerin'],
        correctIndex: 0,
        explanationArabic: 'werden بمعنى «يصبح» يتبعه Nominativ (حالة الرفع)، والمؤنث في الرفع: eine gute Lehrerin.',
      },
    ],
  },

  {
    id: 'a2_29_verb_lassen',
    order: 29,
    level: 'A2',
    category: 'verben',
    titleArabic: 'استخدامات الفعل lassen',
    titleGerman: 'Verb lassen',
    summaryArabic: 'يجمع الفعل lassen بين معانٍ متعددة ومهمة جداً في مستوى A2: يترك شيئاً في مكانه، يسمح أو يدع شخصاً يفعل شيئاً، أو يكلف مختصاً بإنجاز خدمة له.',
    keyFormula: 'ich lasse, du lässt, er/sie/es lässt, wir lassen  |  + Infinitiv (بدون zu) عند وجود فعل ثانٍ',
    explanationPoints: [
      {
        heading: 'المعنى الأول: يترك شيئاً (بدون فعل ثانٍ) أو ينسى شيئاً',
        body: 'مثل: Ich lasse meine Jacke im Auto (أترك سترتي في السيارة)، Lass das bitte! (توقف عن هذا / اترك هذا!). تصريفه مع du/er فيه تغيير حرف علة a → ä: du lässt, er lässt.',
      },
      {
        heading: 'المعنى الثاني: تكليف شخص آخر أو خدمة (Veranlassen)',
        body: 'عندما لا تقوم بالعمل بنفسك بل تطلب من الحلاق أو الميكانيكي القيام به: Ich lasse mein Auto reparieren (أُصلح سيارتي لدى الميكانيكي)، Ich lasse mir die Haare schneiden (أقص شعري لدى الحلاق). الفعل الثاني يأتي في المصدر بدون zu.',
      },
      {
        heading: 'المعنى الثالث: السماح أو الترك مع فعل ثانٍ + صيغة sich lassen',
        body: '1) السماح: Lass mich in Ruhe schlafen! (دعني أنام بسلام!). 2) الترك مع فعل: Ich habe meinen Schirm im Zug liegen lassen (تركتُ مظلتي في القطار). 3) التركيب الانعكاسي sich lassen = يمكن أن: Das Problem lässt sich leicht lösen (يمكن حل هذه المشكلة بسهولة).',
      },
    ],
    tables: [
      {
        titleArabic: 'أهم أنماط الفعل lassen وتصريفه',
        headers: ['المعنى', 'التركيب النحوي', 'مثال عملي'],
        rows: [
          [{ text: 'يترك في مكان' }, { text: 'lassen + مفعول به (بدون فعل ثانٍ)' }, { text: 'Sie lässt ihre Kinder bei der Oma.', highlight: true }],
          [{ text: 'يكلف بخدمة (لا يفعلها بنفسه)' }, { text: 'lassen + مفعول + Infinitiv' }, { text: 'Er lässt seinen Anzug reinigen.', highlight: true }],
          [{ text: 'يسمح / يدع' }, { text: 'lassen + شخص (Akk) + Infinitiv' }, { text: 'Die Eltern lassen den Sohn ausgehen.', highlight: true }],
          [{ text: 'إمكانية الشيء (sich lassen)' }, { text: 'sich lassen + Infinitiv' }, { text: 'Die Tür lässt sich nicht öffnen.', highlight: true }],
        ],
      },
    ],
    examples: [
      {
        german: 'Mein Fahrrad ist kaputt; ich muss es morgen in der Werkstatt reparieren lassen.',
        arabic: 'دراجتي معطلة؛ يجب أن أُصلحها غداً في الورشة.',
        highlightToken: 'reparieren lassen',
        grammarNote: 'عند اجتماع فعل ناقص (muss) مع lassen، يظل lassen في المصدر في آخر الجملة بعد الفعل الرئيسي.',
        articleHint: 'das',
      },
      {
        german: 'Lässt du mich bitte kurz durch? Ich habe es eilig.',
        arabic: 'هل تسمح لي بالمرور سريعاً من فضلك؟ أنا على عجلة.',
        highlightToken: 'Lässt ... durch',
        grammarNote: 'تصريف lassen مع du هو lässt (بـ ä و ß ثم t أو فقط ßt/sst: lässt).',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Er lasst sein Handy immer auf dem Schreibtisch.',
        correct: 'Er lässt sein Handy immer auf dem Schreibtisch.',
        whyArabic: 'الفعل lassen يأخذ Umlaut مع du و er/sie/es: du lässt / er lässt.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['فعل'],
      keywords: ['lass', 'lässt'],
      helperLabelArabic: 'أفعال خدمات وحياة يومية من قاموسك تُستخدم مع lassen',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر التصريف الصحيح للفعل lassen مع (du):',
        sentenceWithBlank: 'Warum ___ du dir nicht die Haare schneiden?',
        options: ['lasst', 'lässt', 'lassen', 'lassest'],
        correctIndex: 1,
        explanationArabic: 'تصريف lassen مع du و er/sie/es يتحول من a إلى ä ليصبح lässt.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'ما معنى جملة (Dieses Wort lässt sich schwer übersetzen)?',
        sentenceWithBlank: 'Dieses Wort lässt sich schwer übersetzen.',
        options: [
          'هذا الشخص يترك الكلمة بدون ترجمة.',
          'هذه الكلمة يصعب ترجمتها (لا يمكن ترجمتها بسهولة).',
          'نسيت أن أترجم هذه الكلمة.',
          'طلبت من شخص ترجمة الكلمة.',
        ],
        correctIndex: 1,
        explanationArabic: 'التركيب (sich lassen + Infinitiv) يعني إمكانية وقوع الفعل (= kann schwer übersetzt werden).',
      },
    ],
  },

  {
    id: 'a2_30_konjunktiv2_haette',
    order: 30,
    level: 'A2',
    category: 'verben',
    titleArabic: 'التمني والطلب باستخدام hätte',
    titleGerman: 'Konjunktiv II mit hätte',
    summaryArabic: 'نستخدم صيغة Konjunktiv II من الفعل haben (hätte) للتعبير عن التمني غير الواقعي (ليت لدي...) أو الطلب المهذب جداً، وهي مشتقة من الماضي hatte بإضافة Umlaut.',
    keyFormula: 'ich hätte  |  du hättest  |  er/sie/es hätte  |  wir hätten  |  ihr hättet  |  sie/Sie hätten',
    explanationPoints: [
      {
        heading: 'الاستخدام الأول: التمني والافتراض (Irreale Wünsche)',
        body: 'عندما تتمنى شيئاً لا تملكه الآن، استخدم hätte مع كلمات مثل gern أو doch أو nur: Ich hätte gern mehr Freizeit! (ليتني أملك وقت فراغ أكثر!)، Wenn ich viel Geld hätte, würde ich ein Haus kaufen (لو كان معي مال كثير، لاشتريت بيتاً).',
      },
      {
        heading: 'الاستخدام الثاني: الطلب المهذب جداً (Höfliche Bitte)',
        body: 'في المطعم أو المكتب أو مع الغرباء تبدو صيغة hätte أو الحضور بالسؤال Hätten Sie...? ألطف وأكثر أدباً من Habe/Ich möchte: Ich hätte gern einen Kaffee / Hätten Sie einen Moment Zeit für mich?',
      },
      {
        heading: 'تذكّر الفرق بين hatte (الماضي) و hätte (التمني)',
        body: 'وجود الـ Umlaut يصنع الفارق الكامل في المعنى: Gestern hatte ich keine Zeit (أمس لم يكن لدي وقت — حقيقة في الماضي)، بينما Heute hätte ich gern Zeit (اليوم أتمنى لو كان لدي وقت — غير حقيقي/تمني).',
      },
    ],
    tables: [
      {
        titleArabic: 'تصريف Konjunktiv II للفعل haben (hätte)',
        headers: ['الضمير', 'الصيغة (hätte)', 'مثال للتمني أو الطلب المهذب'],
        rows: [
          [{ text: 'ich' }, { text: 'hätte', highlight: true }, { text: 'Ich hätte gern ein Glas Wasser.' }],
          [{ text: 'du' }, { text: 'hättest', highlight: true }, { text: 'Hättest du morgen Zeit für mich?' }],
          [{ text: 'er / sie / es' }, { text: 'hätte', highlight: true }, { text: 'Er hätte gern einen besseren Job.' }],
          [{ text: 'wir / sie / Sie' }, { text: 'hätten', highlight: true }, { text: 'Hätten Sie bitte einen Stift für mich?' }],
          [{ text: 'ihr' }, { text: 'hättet', highlight: true }, { text: 'Wenn ihr mehr Geduld hättet, wäre es leichter.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Entschuldigung, hätten Sie vielleicht fünf Minuten Zeit für eine kurze Frage?',
        arabic: 'عفواً، هل لديكم ربما خمس دقائق لسؤال قصير؟',
        highlightToken: 'hätten Sie',
        grammarNote: 'صيغة طلب شديدة التهذيب باستخدام Konjunktiv II من haben مع صيغة الاحترام Sie.',
      },
      {
        german: 'Wenn ich doch nur einen größeren Balkon hätte!',
        arabic: 'آه لو كنتُ أملك شرفة أكبر!',
        highlightToken: 'hätte',
        grammarNote: 'جملة تمني (Wunschsatz) باستخدام wenn ... doch nur + hätte في النهاية.',
        articleHint: 'der',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich hatte gern die Speisekarte, bitte.',
        correct: 'Ich hätte gern die Speisekarte, bitte.',
        whyArabic: 'hatte (بدون Umlaut) تعني «كان لدي في الماضي»، أما للطلب المهذب والتمني فنستخدم hätte.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['اسم', 'فعل'],
      helperLabelArabic: 'أسماء أشياء يمكنك طلبها بأدب أو تمنيها باستخدام hätte',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر الصيغة المهذبة الصحيحة للطلب في المقهى:',
        sentenceWithBlank: 'Guten Tag! Ich ___ gern ein Stück Kuchen und einen Tee.',
        options: ['hatte', 'hätte', 'habe', 'bin'],
        correctIndex: 1,
        explanationArabic: 'التعبير Ich hätte gern هو الصيغة المهذبة المعتادة للطلب.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'أكمل جملة الشرط التخيلي مع الضمير (ihr):',
        sentenceWithBlank: 'Wenn ihr keine Angst ___, würdet ihr schneller sprechen.',
        options: ['habt', 'hattet', 'hättet', 'hätten'],
        correctIndex: 2,
        explanationArabic: 'تصريف hätte في Konjunktiv II مع ihr هو hättet.',
      },
    ],
  },

  {
    id: 'a2_31_konjunktiv2_waere',
    order: 31,
    level: 'A2',
    category: 'verben',
    titleArabic: 'التمني باستخدام wäre',
    titleGerman: 'Konjunktiv II mit wäre',
    summaryArabic: 'نستخدم صيغة Konjunktiv II من الفعل sein (wäre) للتعبير عن أمنيات وأحوال غير واقعية أو نصائح وتقييمات افتراضية مثل «لو كنت مكانك...» أو «سيكون ذلك رائعاً».',
    keyFormula: 'ich wäre  |  du wär(e)st  |  er/sie/es wäre  |  wir wären  |  ihr wär(e)t  |  sie/Sie wären',
    explanationPoints: [
      {
        heading: 'التكوين من war بإضافة Umlaut',
        body: 'تصريف الماضي البسيط لـ sein هو war؛ نضيف له النقطتين (ä) ونهاية -e في المفرد: ich wäre، du wärst (أو wärest)، er/sie/es wäre، wir wären، ihr wärt (أو wäret)، sie/Sie wären.',
      },
      {
        heading: 'تعبيرات ذهبية جاهزة بـ wäre في مستوى A2',
        body: '• Das wäre super / toll / nett! (سيكون ذلك رائعاً/لطفاً منك!). • An deiner Stelle wäre ich vorsichtiger (لو كنتُ مكانك لكنتُ أكثر حذراً). • Wenn ich reich wäre, wäre ich glücklich. • Es wäre schön, wenn du kommst (سيكون جميلاً لو تأتي).',
      },
      {
        heading: 'التمني بعكس الواقع الحاضر',
        body: 'نستخدم wäre مع doch / nur للتمني بتغيير الحالة الحالية (صفة، مكان، مهنة): Wäre das Wetter doch wärmer! أو Wenn ich schon am Meer wäre! (لو كنتُ عند البحر الآن!).',
      },
    ],
    tables: [
      {
        titleArabic: 'تصريف Konjunktiv II للفعل sein (wäre)',
        headers: ['الضمير', 'الصيغة (wäre)', 'الفرق عن الماضي (war)'],
        rows: [
          [{ text: 'ich' }, { text: 'wäre', highlight: true }, { text: 'war (كنتُ فعلاً) ≠ wäre (أتمنى لو كنتُ)' }],
          [{ text: 'du' }, { text: 'wärst / wärest', highlight: true }, { text: 'warst ≠ wärst' }],
          [{ text: 'er / sie / es' }, { text: 'wäre', highlight: true }, { text: 'war ≠ wäre' }],
          [{ text: 'wir / sie / Sie' }, { text: 'wären', highlight: true }, { text: 'waren ≠ wären' }],
          [{ text: 'ihr' }, { text: 'wärt / wäret', highlight: true }, { text: 'wart ≠ wärt' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Das wäre wirklich sehr hilfreich! Vielen Dank im Voraus.',
        arabic: 'سيكون ذلك مفيداً حقاً! شكراً جزيلاً مقدماً.',
        highlightToken: 'wäre',
        grammarNote: 'تعبير مهذب وتخميني إيجابي عن فكرة أو مساعدة مطروحة.',
      },
      {
        german: 'Wenn heute schon Freitag wäre, müssten wir nicht so viel arbeiten.',
        arabic: 'لو كان اليوم الجمعة بالفعل، لما اضطررنا للعمل كل هذا القدر.',
        highlightToken: 'wäre / müssten',
        grammarNote: 'جملة شرط افتراضية غير حقيقية في الحاضر باستخدام wäre و müssten.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'An deiner Stelle war ich jetzt zu Hause.',
        correct: 'An deiner Stelle wäre ich jetzt zu Hause.',
        whyArabic: 'تعبير «لو كنت مكانك» (An deiner Stelle) افتراضي دائماً ويستوجب Konjunktiv II (wäre) وليس war.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['صفة', 'ظرف'],
      helperLabelArabic: 'صفات من قاموسك يمكنك وصف المواقف التمنية بها مع wäre',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أكمل النصيحة بالتعبير الافتراضي الصحيح:',
        sentenceWithBlank: 'An deiner Stelle ___ ich mit dieser Erkältung nicht ins Büro gegangen.',
        options: ['bin', 'war', 'wäre', 'werde'],
        correctIndex: 2,
        explanationArabic: 'مع An deiner Stelle للتخيل والافتراض نستخدم wäre.',
      },
      {
        id: 'ex2',
        type: 'reorder',
        promptArabic: 'رتّب جملة الأمنية التالية:',
        arabicMeaning: 'سيكون من الجميل لو تأتي معنا.',
        tokens: ['Es', 'wäre', 'schön,', 'wenn', 'du', 'mit', 'uns', 'kommst.'],
        correctSentence: 'Es wäre schön, wenn du mit uns kommst.',
        explanationArabic: 'نبدأ بـ Es wäre schön ثم الجملة الفرعية المبدوءة بـ wenn.',
      },
    ],
  },

  {
    id: 'a2_32_konjunktiv2_wuerde',
    order: 32,
    level: 'A2',
    category: 'verben',
    titleArabic: 'التعبير باستخدام würde',
    titleGerman: 'Konjunktiv II mit würde',
    summaryArabic: 'صيغة (würde + Infinitiv) هي الأداة الرئيسية للتعبير عن الطلبات المهذبة والنصائح والأحلام الافتراضية لجميع الأفعال العادية ومعظم الأفعال القوية في الحياة اليومية.',
    keyFormula: 'würde (مصرف في الموقع 2) + ... + Infinitiv (المصدر في نهاية الجملة)',
    explanationPoints: [
      {
        heading: 'لماذا نستخدم würde + Infinitiv بدل تصريف كل فعل في Konjunktiv II؟',
        body: 'في الأفعال المنتظمة يتطابق Konjunktiv II مع الماضي البسيط (ich lernte = تعلمتُ / لو تعلمتُ)، مما يسبب التباساً. لذلك نستخدم الصيغة الواضحة والشائعة جداً: würde + Infinitiv (ich würde lernen). الاستثناء الأهم هو sein و haben والأفعال الناقصة: نستخدم wäre و hätte و könnte/müsste مباشرة بدون würde!',
      },
      {
        heading: 'ثلاثة استخدامات رئيسية لـ würde في مستوى A2',
        body: '1) الطلب المهذب: Würden Sie bitte das Fenster öffnen? (هل تفضلتم بفتح النافذة؟). 2) الأحلام والافتراضات: Ich würde gern eine Weltreise machen (أود القيام برحلة حول العالم). 3) النصيحة اللطيفة: Ich würde zuerst ausruhen (لو مكانك، سأستريح أولاً).',
      },
      {
        heading: 'تصريف würde (أصلها wurde + Umlaut)',
        body: 'ich würde، du würdest، er/sie/es würde، wir würden، ihr würdet، sie/Sie würden. تذكّر أن الفعل الأساسي يذهب دائماً للمصدر في آخر الجملة.',
      },
    ],
    tables: [
      {
        titleArabic: 'تصريف würde وقاعدة استخدامه مقابل الصيغ المباشرة',
        headers: ['الضمير', 'würde', 'مثال باستخدام würde + Infinitiv'],
        rows: [
          [{ text: 'ich' }, { text: 'würde', highlight: true }, { text: 'Ich würde dir sehr gern helfen.' }],
          [{ text: 'du' }, { text: 'würdest' }, { text: 'Würdest du mir kurz dein Buch leihen?' }],
          [{ text: 'er / sie / es' }, { text: 'würde', highlight: true }, { text: 'Er würde am liebsten sofort umziehen.' }],
          [{ text: 'wir / sie / Sie' }, { text: 'würden' }, { text: 'Würden Sie das bitte noch einmal erklären?' }],
          [{ text: 'ihr' }, { text: 'würdet' }, { text: 'Was würdet ihr an meiner Stelle tun?' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Würden Sie mir bitte den Weg zum Hauptbahnhof zeigen?',
        arabic: 'هل تتكرمون بإرشادي إلى الطريق نحو المحطة الرئيسية من فضلكم؟',
        highlightToken: 'Würden ... zeigen',
        grammarNote: 'صيغة سؤال مهذبة جداً باستخدام Würden Sie... والمصدر zeigen في النهاية.',
        articleHint: 'der',
      },
      {
        german: 'Wenn ich mehr Zeit hätte, würde ich noch eine Sprache lernen.',
        arabic: 'لو كان عندي وقت أكثر، لتعلمتُ لغةً أخرى.',
        highlightToken: 'hätte / würde ... lernen',
        grammarNote: 'في جملة الشرط استخدمنا hätte (مباشرة بدون würde)، وفي جملة النتيجة استخدمنا würde + lernen.',
        articleHint: 'die',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Wenn ich Zeit haben würde, würde ich dich besuchen.',
        correct: 'Wenn ich Zeit hätte, würde ich dich besuchen.',
        whyArabic: 'مع الفعلين haben و sein نستخدم الصيغة المباشرة hätte و wäre ولا نستخدم würde haben / würde sein.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['فعل'],
      helperLabelArabic: 'أفعال من قاموسك تُستخدم مع würde لصياغة الطلبات والأمنيات',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أكمل السؤال المهذب مع (Sie):',
        sentenceWithBlank: '___ Sie bitte etwas langsamer sprechen?',
        options: ['Werden', 'Wurden', 'Würden', 'Hätten'],
        correctIndex: 2,
        explanationArabic: 'للطلب المهذب مع فعل مثل sprechen نستخدم صيغة Konjunktiv II: Würden Sie...',
      },
      {
        id: 'ex2',
        type: 'reorder',
        promptArabic: 'رتّب جملة الأمنية الافتراضية التالية:',
        arabicMeaning: 'أود أن أسافر غداً إلى برلين.',
        tokens: ['Ich', 'würde', 'gern', 'morgen', 'nach', 'Berlin', 'fahren.'],
        correctSentence: 'Ich würde gern morgen nach Berlin fahren.',
        explanationArabic: 'würde في الموقع الثاني، والظروف في الوسط، والمصدر fahren في النهاية.',
      },
    ],
  },

  {
    id: 'a2_33_konjunktiv2_modalverben',
    order: 33,
    level: 'A2',
    category: 'verben',
    titleArabic: 'الصيغة الافتراضية للأفعال الناقصة',
    titleGerman: 'Konjunktiv II der Modalverben',
    summaryArabic: 'نستخدم Konjunktiv II للأفعال الناقصة في الطلب المهذب جداً (Könnten Sie...?)، أو الاقتراح والنصيحة (Du solltest...)، أو الضرورة الافتراضية (Ich müsste...).',
    keyFormula: 'könnte, müsste, dürfte, möchte  (تأخذ Umlaut)  |  sollte, wollte  (بدون Umlaut مطلقاً!)',
    explanationPoints: [
      {
        heading: 'القاعدة الإملائية الفارقة: أربعة بـ Umlaut واثنان بدون',
        body: 'مثل الماضي البسيط تماماً ولكن مع عودة الـ Umlaut للأربعة: können → könnte، müssen → müsste، dürfen → dürfte، mögen → möchte. انتبه: الفعلين sollen → sollte و wollen → wollte لا يأخذان Umlaut أبداً (شكلهما مطابق تماماً لصيغة Präteritum!).',
      },
      {
        heading: 'الاستخدام الأشهر في النصيحة: sollte (ينبغي عليك)',
        body: 'نستخدم sollte + Infinitiv لإعطاء نصائح مهذبة وودودة (بدل الأمر المباشر): Du bist müde, du solltest mehr schlafen (أنت متعب، ينبغي أن تنام أكثر)، Man sollte täglich Obst essen.',
      },
      {
        heading: 'الاستخدام الأشهر في الطلب والاستئذان: könnte و dürfte',
        body: 'Könnten Sie mir helfen? (هل يمكنكم مساعدتي؟ - أكثر لطفاً من Können)، و Dürfte ich kurz telefonieren? (هل لي أن أجري اتصالاً سريعاً؟ - شديدة التهذيب).',
      },
    ],
    tables: [
      {
        titleArabic: 'مقارنة الأفعال الناقصة في الماضي البسيط و Konjunktiv II',
        headers: ['المصدر', 'Präteritum (ماضي)', 'Konjunktiv II (افتراض/نصيحة/أدب)', 'الاستخدام الشائع'],
        rows: [
          [{ text: 'können' }, { text: 'konnte' }, { text: 'könnte', highlight: true }, { text: 'إمكانية أو طلب مهذب (Könnten Sie...?)' }],
          [{ text: 'müssen' }, { text: 'musste' }, { text: 'müsste', highlight: true }, { text: 'ضرورة افتراضية (Ich müsste eigentlich gehen)' }],
          [{ text: 'dürfen' }, { text: 'durfte' }, { text: 'dürfte', highlight: true }, { text: 'استئذان لطيف (Dürfte ich fragen...?)' }],
          [{ text: 'sollen' }, { text: 'sollte' }, { text: 'sollte (نفس الشكل)', highlight: true }, { text: 'نصيحة وتوصية (Du solltest zum Arzt gehen)' }],
          [{ text: 'wollen' }, { text: 'wollte' }, { text: 'wollte (نفس الشكل)' }, { text: 'تعبير عن رغبة شرطية' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Du hast starke Kopfschmerzen; du solltest heute unbedingt früh ins Bett gehen.',
        arabic: 'لديك صداع شديد؛ ينبغي عليك اليوم بالتأكيد الذهاب إلى الفراش مبكراً.',
        highlightToken: 'solltest ... gehen',
        grammarNote: 'solltest بدون Umlaut يُعد أداة النصيحة الأساسية في A2.',
      },
      {
        german: 'Könntest du mir morgen beim Umzug helfen? – Ja, das könnte ich machen.',
        arabic: 'هل يمكنك مساعدتي غداً في النقل؟ – نعم، يمكنني فعل ذلك.',
        highlightToken: 'Könntest / könnte',
        grammarNote: 'können يأخذ Umlaut في Konjunktiv II ليميزه عن الماضي konnte.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Du sölltest mehr Wasser trinken.',
        correct: 'Du solltest mehr Wasser trinken.',
        whyArabic: 'الفعلان sollen و wollen لا يأخذان Umlaut في أي زمن أو صيغة: sollte و wollte.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['فعل'],
      keywords: ['könn', 'soll', 'müss', 'dürf'],
      helperLabelArabic: 'الأفعال الناقصة والأفعال الأخرى في قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'قدّم نصيحة مهذبة لصديقك باستخدام الفعل الناقص المناسب:',
        sentenceWithBlank: 'Es regnet stark. Du ___ einen Regenschirm mitnehmen.',
        options: ['sölltest', 'solltest', 'könntest nicht', 'dürftest'],
        correctIndex: 1,
        explanationArabic: 'لتقديم نصيحة لطيفة نستخدم sollte (بدون Umlaut): du solltest.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'اختر الطلب الأكثر أدباً من الضيوف:',
        sentenceWithBlank: '___ ich hier kurz das Licht anmachen?',
        options: ['Durfte', 'Dürfte', 'Solle', 'Musste'],
        correctIndex: 1,
        explanationArabic: 'للاستئذان المهذب جداً نستخدم Konjunktiv II من dürfen: Dürfte ich...?',
      },
    ],
  },

  {
    id: 'a2_34_passiv_praesens',
    order: 34,
    level: 'A2',
    category: 'verben',
    titleArabic: 'أساسيات المبني للمجهول في المضارع',
    titleGerman: 'Passiv im Präsens',
    summaryArabic: 'نستخدم المبني للمجهول (Vorgangspassiv) عندما يكون الحدث أو النتيجة أهم من الشخص الذي قام بالفعل، ويتكوّن من تصريف werden + Partizip II في نهاية الجملة.',
    keyFormula: 'المفعول السابق يصبح فاعلاً (Nominativ) + werden (مصرف) + ... + Partizip II (في النهاية)',
    explanationPoints: [
      {
        heading: 'خطوات التحويل من المعلوم (Aktiv) إلى المجهول (Passiv)',
        body: 'في جملة المعلوم: Der Koch (فاعل) kocht die Suppe (مفعول به Akkusativ). عند البناء للمجهول: 1) يتحول مفعول Akkusativ ليصبح فاعل الجملة الجديد في Nominativ (Die Suppe). 2) نضع الفعل المساعد werden مصرفاً حسب الفاعل الجديد (wird). 3) نضع الفعل الأصلي في Partizip II في نهاية الجملة (gekocht): Die Suppe wird gekocht.',
      },
      {
        heading: 'إذا أردنا ذكر الفاعل الحقيقي في جملة Passiv',
        body: 'إذا كان من قام بالفعل شخصاً أو مؤسسة نستخدم حرف الجر von + Dativ (Das Buch wird von dem Autor geschrieben). وإذا كان وسيلة أو أداة أو سبباً غير عاقل نستخدم غالباً durch + Akkusativ (Die Stadt wird durch ein Fest belebt).',
      },
      {
        heading: 'متى يبدأ المجهول بـ Es (بدون مفعول به في المعلوم)؟',
        body: 'إذا لم يوجد مفعول به Akkusativ في جملة المعلوم (مثل: Man tanzt hier)، نبقي الجملة بصيغة المفرد باستخدام Es في الموقع الأول: Es wird hier viel getanzt (أو Hier wird viel getanzt).',
      },
    ],
    tables: [
      {
        titleArabic: 'مقارنة جمل المعلوم والمجهول في المضارع (Präsens)',
        headers: ['المعلوم (Aktiv)', 'المبني للمجهول (Passiv Präsens)', 'المعنى'],
        rows: [
          [{ text: 'Der Mechaniker repariert das Auto.' }, { text: 'Das Auto wird (vom Mechaniker) repariert.', highlight: true }, { text: 'تُصلَح السيارة (من قِبل الميكانيكي).' }],
          [{ text: 'Die Mitarbeiter schreiben viele Berichte.' }, { text: 'Viele Berichte werden geschrieben.', highlight: true }, { text: 'تُكتب تقارير كثيرة.' }],
          [{ text: 'Man öffnet die Bäckerei um 6 Uhr.' }, { text: 'Die Bäckerei wird um 6 Uhr geöffnet.', highlight: true }, { text: 'يُفتح المخبز الساعة 6.' }],
          [{ text: 'Im Sommer trinkt man viel Wasser.' }, { text: 'Im Sommer wird viel Wasser getrunken.', highlight: true }, { text: 'في الصيف يُشرَب ماء كثير.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Die Zimmer im Hotel werden jeden Vormittag gründlich geputzt.',
        arabic: 'تُنظف غرف الفندق بدقة كل صباح.',
        highlightToken: 'werden ... geputzt',
        grammarNote: 'الفاعل الجديد (Die Zimmer) جمع، لذلك استخدمنا werden مع geputzt في النهاية.',
        articleHint: 'plural',
      },
      {
        german: 'Das Paket wird heute noch von der Post geliefert.',
        arabic: 'سيُسلَّم الطرد اليوم من قِبل البريد.',
        highlightToken: 'wird ... von der Post geliefert',
        grammarNote: 'das Paket مفرد ← wird، والجهة القائمة بالفعل سبقها von + Dativ (von der Post).',
        articleHint: 'das',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Der Brief wird morgen schreiben.',
        correct: 'Der Brief wird morgen geschrieben.',
        whyArabic: 'انتبه! werden + Infinitiv = مستقبل (لن يكتب الرسالةُ نفسَها)، أما للمبني للمجهول فيجب استخدام Partizip II: geschrieben.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['فعل'],
      helperLabelArabic: 'أفعال متعدية من قاموسك يمكن تحويلها إلى المبني للمجهول',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'حول الجملة للمبني للمجهول (Passiv): «الناس يتحدثون هنا الألمانية»',
        sentenceWithBlank: 'Hier ___ Deutsch gesprochen.',
        options: ['ist', 'wird', 'werden', 'hat'],
        correctIndex: 1,
        explanationArabic: 'في Passiv Präsens نستخدم الفعل المساعد werden (wird لأن Deutsch مفرد) + Partizip II (gesprochen).',
      },
      {
        id: 'ex2',
        type: 'reorder',
        promptArabic: 'رتّب جملة المبني للمجهول التالية:',
        arabicMeaning: 'تُفحص الحواسيب كل أسبوع.',
        tokens: ['Die', 'Computer', 'werden', 'jede', 'Woche', 'geprüft.'],
        correctSentence: 'Die Computer werden jede Woche geprüft.',
        explanationArabic: 'Die Computer فاعل جمع ← werden في الموقع الثاني + geprüft (Partizip II) في النهاية.',
      },
    ],
  },
];
