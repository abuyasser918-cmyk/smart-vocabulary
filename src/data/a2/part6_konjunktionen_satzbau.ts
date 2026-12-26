import type { GrammarLesson } from '../../types/grammar';

export const A2_PART6_LESSONS: GrammarLesson[] = [
  // ==================== SECTION 8: KONJUNKTIONEN UND KONNEKTOREN (14) ====================
  {
    id: 'a2_81_deshalb',
    order: 81,
    level: 'A2',
    category: 'konjunktionen',
    titleArabic: 'لذلك',
    titleGerman: 'Deshalb',
    summaryArabic: 'تُعبّر الأداة deshalb (لذلك / ولهذا السبب) عن النتيجة المترتبة على الجملة السابقة، وتُعد ظرف ربط يحتل الموقع الأول في الجملة الثانية مما يفرض وضع الفعل في الموقع الثاني قبل الفاعل.',
    keyFormula: 'الجملة 1 (السبب). Deshalb + الفعل المصرف (الموقع 2) + الفاعل + ... (النتيجة)',
    explanationPoints: [
      {
        heading: 'الفرق الحاسِم في الترتيب بين weil و denn و deshalb',
        body: '• weil تعطي السبب وتضع الفعل في النهاية (جملة فرعية). • denn تعطي السبب وتأخذ الموقع 0 (يبقى الفاعل ثم الفعل). • deshalb تعطي النتيجة وتحتل الموقع 1؛ لذلك يتبعها الفعل مباشرة في الموقع 2 ثم الفاعل (Inversion): Es regnet. Deshalb bleibe ich zu Hause.',
      },
      {
        heading: 'إمكانية وضع deshalb في وسط الجملة أيضاً',
        body: 'يمكن وضع deshalb بعد الفعل أيضاً إذا بدأنا بالفاعل، وهذا شائع في المحادثة: Ich bin müde. Ich gehe deshalb früh ins Bett.',
      },
      {
        heading: 'الربط بفاصلة أو فاصلة منقوطة أو نقطة',
        body: 'لأن الجملتين رئيسيتان (Hauptsätze)، نفصل بينهما غالباً بنقطة (.) أو فاصلة منقوطة (;) أو يمكن ربطهما بـ und: Es ist kalt, und deshalb trage ich einen Mantel.',
      },
    ],
    tables: [
      {
        titleArabic: 'مقارنة بنية الجملة مع deshalb مقابل weil و denn',
        headers: ['الأداة', 'نوع المعنى', 'موقع الأداة', 'مثال صحيح'],
        rows: [
          [{ text: 'deshalb', highlight: true }, { text: 'النتيجة (لذلك)' }, { text: 'الموقع 1 (الفعل فوراً بعدها)' }, { text: 'Ich bin krank. Deshalb bleibe ich zu Hause.', highlight: true }],
          [{ text: 'weil' }, { text: 'السبب (لأن)' }, { text: 'أداة فرعية (الفعل في النهاية)' }, { text: 'Ich bleibe zu Hause, weil ich krank bin.' }],
          [{ text: 'denn' }, { text: 'السبب (لأن)' }, { text: 'الموقع 0 (الفاعل ثم الفعل)' }, { text: 'Ich bleibe zu Hause, denn ich bin krank.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Der Bus hatte heute Verspätung. Deshalb bin ich zu spät zur Arbeit gekommen.',
        arabic: 'تأخرت الحافلة اليوم. لذلك وصلتُ متأخراً إلى العمل.',
        highlightToken: 'Deshalb bin ich',
        grammarNote: 'Deshalb في الموقع 1، فجاء الفعل المساعد bin في الموقع 2 ثم الفاعل ich.',
        articleHint: 'der',
      },
      {
        german: 'Morgen schreiben wir einen wichtigen Test; deshalb lernen wir heute zusammen.',
        arabic: 'غداً سنكتب اختباراً مهماً؛ لذلك ندرس اليوم معاً.',
        highlightToken: 'deshalb lernen wir',
        grammarNote: 'النتيجة بعد السبب؛ لذلك استُخدمت deshalb مع الفاعل بعد الفعل.',
        articleHint: 'der',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich habe Fieber. Deshalb ich gehe heute zum Arzt.',
        correct: 'Ich habe Fieber. Deshalb gehe ich heute zum Arzt.',
        whyArabic: 'deshalb تشغل الموقع الأول في الجملة، ولأن الفعل يجب أن يكون في الموقع الثاني، يأتي الفعل gehe قبل ich.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['أداة_ربط', 'ظرف'],
      keywords: ['deshalb'],
      helperLabelArabic: 'أدوات ربط وظروف من قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر الترتيب الصحيح بعد (Deshalb):',
        sentenceWithBlank: 'Die Geschäfte sind heute geschlossen. Deshalb ___ .',
        options: [
          'wir kochen zu Hause',
          'kochen wir zu Hause',
          'wir zu Hause kochen',
          'zu Hause kochen wir',
        ],
        correctIndex: 1,
        explanationArabic: 'Deshalb تحتل الموقع 1، فيجب أن يأتي الفعل kochen في الموقع 2 مباشرة ثم الفاعل wir.',
      },
      {
        id: 'ex2',
        type: 'reorder',
        promptArabic: 'رتّب جملة النتيجة التالية:',
        arabicMeaning: 'الجو بارد جداً؛ لذلك أرتدي معطفاً دافئاً.',
        tokens: ['Es', 'ist', 'kalt;', 'deshalb', 'ziehe', 'ich', 'einen', 'Mantel', 'an.'],
        correctSentence: 'Es ist kalt; deshalb ziehe ich einen Mantel an.',
        explanationArabic: 'بعد deshalb يأتي الفعل المنفصل ziehe في الموقع 2 والبادئة an في النهاية.',
      },
    ],
  },

  {
    id: 'a2_82_deswegen',
    order: 82,
    level: 'A2',
    category: 'konjunktionen',
    titleArabic: 'لهذا السبب',
    titleGerman: 'Deswegen',
    summaryArabic: 'تُطابق الأداة deswegen (لهذا السبب) الأداة deshalb تماماً في المعنى والتركيب النحوي، إذ تشير إلى النتيجة وتحتل الموقع الأول مع وضع الفعل بعدها مباشرةً.',
    keyFormula: 'السبب. Deswegen + الفعل (الموقع 2) + الفاعل + ...',
    explanationPoints: [
      {
        heading: 'العلاقة مع حرف الجر wegen (بسبب)',
        body: 'لاحظ أن الكلمة مركبة من des + wegen (لهذا السبب)، فهي تذكرك مباشرة بأن الجزء الأول هو السبب وأن جملة deswegen هي النتيجة الناتجة عنه.',
      },
      {
        heading: 'القاعدة النحوية: الموقع 1 (أو في الوسط)',
        body: 'تماماً مثل deshalb: إذا بدأت الجملة بـ Deswegen يأتي الفعل في الموقع الثاني مباشرة (Deswegen fahre ich nicht). ويجوز أيضاً وضعها في الوسط بعد الفعل وغالباً بعد الضمير: Ich fahre deswegen heute nicht.',
      },
      {
        heading: 'التنويع الأسلوبي في الكتابة والمحادثة',
        body: 'استخدام deswegen إلى جانب deshalb و darum يجعل حديثك ورسائلك في مستوى A2 أكثر طبيعيةً وغنىً بدل تكرار كلمة واحدة في كل فقرة.',
      },
    ],
    tables: [
      {
        titleArabic: 'مواقع deswegen في الجملة الألمانية',
        headers: ['الموضع', 'التركيب', 'مثال'],
        rows: [
          [{ text: 'الموقع الأول (بداية الجملة)' }, { text: 'Deswegen + فعل + فاعل + ...', highlight: true }, { text: 'Der Weg war weit. Deswegen nahmen wir ein Taxi.' }],
          [{ text: 'وسط الجملة (Mittelfeld)' }, { text: 'فاعل + فعل + (ضمير) + deswegen' }, { text: 'Wir nahmen deswegen ein Taxi.' }],
          [{ text: 'بعد und في نفس الجملة' }, { text: '..., und deswegen + فعل + فاعل' }, { text: 'Es schneit stark, und deswegen fahren die Züge langsam.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Ich habe mein Portemonnaie vergessen. Deswegen konnte ich das Buch nicht kaufen.',
        arabic: 'نسيتُ محفظتي. لهذا السبب لم أستطع شراء الكتاب.',
        highlightToken: 'Deswegen konnte ich',
        grammarNote: 'deswegen في الموقع 1، والفعل الناقص الماضي konnte في الموقع 2.',
        articleHint: 'das',
      },
      {
        german: 'Die Wohnung liegt direkt neben der Baustelle; deswegen ist es hier oft laut.',
        arabic: 'تقع الشقة مباشرة بجانب ورشة البناء؛ لهذا السبب يكون الجو هنا صاخباً غالباً.',
        highlightToken: 'deswegen ist es',
        grammarNote: 'استُخدمت deswegen لتعليل النتيجة (الضجيج).',
        articleHint: 'die',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Es gibt keinen Kaffee mehr, deswegen ich muss einkaufen gehen.',
        correct: 'Es gibt keinen Kaffee mehr; deswegen muss ich einkaufen gehen.',
        whyArabic: 'deswegen تُسبب قلب الفاعل والفعل (muss ich)، والأصح فصل الجملتين الرئيسيتين بنقطة أو فاصلة منقوطة (أو und deswegen).',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['أداة_ربط', 'ظرف'],
      keywords: ['deswegen', 'wegen'],
      helperLabelArabic: 'روابط وظروف سببية من قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أكمل الجملة الثانية بالترتيب الصحيح بعد (Deswegen):',
        sentenceWithBlank: 'Meine Brille ist kaputt. Deswegen ___ .',
        options: [
          'ich kann nicht gut lesen',
          'kann ich nicht gut lesen',
          'nicht gut kann ich lesen',
          'ich nicht gut lesen kann',
        ],
        correctIndex: 1,
        explanationArabic: 'تحتل Deswegen الموقع 1، فيأتي الفعل المصرف kann في الموقع 2 قبل الضمير ich.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'ما الرابط المنطقي الأنسب لملء الفراغ بين السبب والنتيجة؟',
        sentenceWithBlank: 'Der Supermarkt hat heute Ruhetag; ___ müssen wir bis morgen warten.',
        options: ['obwohl', 'deswegen', 'denn', 'trotzdem'],
        correctIndex: 1,
        explanationArabic: 'الانتظار للغد نتيجة منطقية لإغلاق المتجر، والترتيب (فعل ثم فاعل) يناسب deswegen.',
      },
    ],
  },

  {
    id: 'a2_83_darum',
    order: 83,
    level: 'A2',
    category: 'konjunktionen',
    titleArabic: 'لهذا',
    titleGerman: 'Darum',
    summaryArabic: 'الأداة darum (لهذا / لأجل ذلك) هي ثالث الثلاثي السببي (deshalb, deswegen, darum) وتعمل بنفس القاعدة النحوية تماماً: تدل على النتيجة وتحتل الموقع الأول مع قلب الفاعل والفعل.',
    keyFormula: 'السبب. Darum + الفعل المصرف (الموقع 2) + الفاعل + ...  |  السؤال عنها: Warum? ← الإجابة: Darum!',
    explanationPoints: [
      {
        heading: 'التكامل بين السؤال Warum? والإجابة Darum',
        body: 'في الحوارات اليومية تشتهر darum بالذات لأنها تشبه موسيقياً السؤال Warum? (لماذا؟ ← لهذا!): Warum lernst du Deutsch? – Ich möchte in Wien studieren. Darum lerne ich Deutsch.',
      },
      {
        heading: 'أين تقع darum؟',
        body: 'في الموقع الأول قبل الفعل مباشرة (Darum habe ich dich angerufen)، أو في وسط الجملة بعد الفعل والضمير (Ich habe dich darum angerufen). لاحظ أن الثلاثة (deshalb, deswegen, darum) متكافئون تماماً ويمكن استبدال أحدهم بالآخر في جمل النتيجة.',
      },
      {
        heading: 'الفرق عن darum كظرف ضميري للفعل (sich kümmern um)',
        body: 'انتبه: إذا ارتبطت darum بفعل يأخذ حرف الجر um مثل sich kümmern um أو bitten um (مثل Ich kümmere mich darum = سأهتم بذلك الأمر)، فهنا هي ضمير ظرفي (da + r + um) وليست أداة ربط سببية!',
      },
    ],
    tables: [
      {
        titleArabic: 'الثلاثي السببي المتكافئ (deshalb · deswegen · darum)',
        headers: ['الأداة', 'نوع المعنى', 'الفرق الأسلوبي', 'مثال'],
        rows: [
          [{ text: 'deshalb', highlight: true }, { text: 'النتيجة (لذلك)' }, { text: 'شائع جداً في الحديث والكتابة' }, { text: 'Ich habe Hunger. Deshalb esse ich jetzt.' }],
          [{ text: 'deswegen', highlight: true }, { text: 'النتيجة (لهذا السبب)' }, { text: 'يبرز السبب بوضوح' }, { text: 'Ich habe Hunger. Deswegen esse ich jetzt.' }],
          [{ text: 'darum', highlight: true }, { text: 'النتيجة (لهذا)' }, { text: 'خفيف وشائع في المحادثة بعد Warum?' }, { text: 'Ich habe Hunger. Darum esse ich jetzt.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Die Prüfung ist schon nächste Woche; darum üben wir jeden Nachmittag zwei Stunden.',
        arabic: 'الامتحان الأسبوع القادم بالفعل؛ لهذا نتدرب كل عصر لمدة ساعتين.',
        highlightToken: 'darum üben wir',
        grammarNote: 'darum في الموقع الأول من الجملة الثانية تبعه الفعل üben مباشرة.',
        articleHint: 'die',
      },
      {
        german: 'Ich wollte dich nicht stören, darum habe ich dir nur eine kurze SMS geschickt.',
        arabic: 'لم أرد إزعاجك، لهذا أرسلت لك رسالة قصيرة فقط.',
        highlightToken: 'darum habe ich',
        grammarNote: 'الفعل المساعد habe في الموقع 2 بعد darum.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Es hat stark geregnet, darum wir sind nicht in den Park gegangen.',
        correct: 'Es hat stark geregnet, darum sind wir nicht in den Park gegangen.',
        whyArabic: 'داروم (darum) تشغل الموقع 1؛ لذلك يجب أن يأتي المساعد sind قبل الضمير wir.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['أداة_ربط', 'ظرف'],
      keywords: ['darum'],
      helperLabelArabic: 'روابط وظروف سببية من قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أكمل جملة النتيجة بعد (Darum):',
        sentenceWithBlank: 'Das Wetter ist heute herrlich. Darum ___ eine Radtour.',
        options: ['wir machen', 'machen wir', 'wir machen heute', 'gemacht wir'],
        correctIndex: 1,
        explanationArabic: 'تتطلب Darum وضع الفعل machen في الموقع الثاني مباشرة قبل wir.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'اختر الجملة التي تعبر فيها darum عن النتيجة (وليس حرف جر um):',
        sentenceWithBlank: '___',
        options: [
          'Ich kümmere mich später darum.',
          'Er hat darum gebeten.',
          'Ich habe wenig Zeit. Darum nehme ich ein Taxi.',
          'Es geht darum, pünktlich zu sein.',
        ],
        correctIndex: 2,
        explanationArabic: 'في الخيار الثالث ربطت Darum بين السبب والنتيجة (لذلك آخذ تاكسي).',
      },
    ],
  },

  {
    id: 'a2_84_trotzdem',
    order: 84,
    level: 'A2',
    category: 'konjunktionen',
    titleArabic: 'بالرغم من ذلك',
    titleGerman: 'Trotzdem',
    summaryArabic: 'تُعبّر الأداة trotzdem (بالرغم من ذلك / ومع ذلك) عن نتيجة غير متوقعة أو معاكسة للجملة الأولى، وتعمل نحويّاً كظرف ربط يحتل الموقع الأول قبل الفعل مباشرة.',
    keyFormula: 'الجملة 1 (الظرف المانع). Trotzdem + الفعل (الموقع 2) + الفاعل + ... (الفعل عكس المتوقع)',
    explanationPoints: [
      {
        heading: 'المعنى المنطقي: عكس deshalb تماماً!',
        body: 'في deshalb النتيجة منطقية: Es regnet. Deshalb nehme ich einen Schirm. أما في trotzdem فالنتيجة تتحدى السبب وتخالفه: Es regnet. Trotzdem gehe ich ohne Schirm raus (تمطر. بالرغم من ذلك أخرج بدون مظلة!).',
      },
      {
        heading: 'الفرق الهيكلي بين trotzdem و obwohl',
        body: 'كلاهما يؤدي نفس المعنى، لكن الترتيب مختلف كلياً: • obwohl تبدأ جملة السبب المانع وتضع فعلها في النهاية: Obwohl ich müde bin, lerne ich weiter. • trotzdem تبدأ جملة النتيجة الثانية وتضع الفعل مباشرة في الموقع 2: Ich bin müde. Trotzdem lerne ich weiter.',
      },
      {
        heading: 'جواز وضع trotzdem في وسط الجملة',
        body: 'مثل لذلك، يمكنك قول: Ich bin müde. Ich lerne trotzdem weiter (تأتي trotzdem بعد الفعل والفاعل في الوسط).',
      },
    ],
    tables: [
      {
        titleArabic: 'تطبيق عملي: مقارنة trotzdem مع deshalb و obwohl',
        headers: ['الأداة', 'العلاقة', 'الترتيب', 'المثال'],
        rows: [
          [{ text: 'trotzdem', highlight: true }, { text: 'نتيجة عكس المتوقع' }, { text: 'الموقع 1 + فعل + فاعل' }, { text: 'Das Hotel ist teuer. Trotzdem buchen wir es.', highlight: true }],
          [{ text: 'deshalb' }, { text: 'نتيجة منطقية متوقعة' }, { text: 'الموقع 1 + فعل + فاعل' }, { text: 'Das Hotel ist teuer. Deshalb buchen wir es nicht.' }],
          [{ text: 'obwohl' }, { text: 'السبب المانع' }, { text: 'جملة فرعية (الفعل في الآخر)' }, { text: 'Obwohl das Hotel teuer ist, buchen wir es.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Der Film hatte schlechte Kritiken. Trotzdem hat er mir sehr gut gefallen.',
        arabic: 'حصل الفيلم على تقييمات سيئة. بالرغم من ذلك أعجبني كثيراً.',
        highlightToken: 'Trotzdem hat er',
        grammarNote: 'نتيجة معاكسة للتقييم السيء، مع الفعل المساعد hat في الموقع 2 بعد Trotzdem.',
        articleHint: 'der',
      },
      {
        german: 'Sie hatte große Angst vor der Prüfung, trotzdem hat sie ruhig geantwortet.',
        arabic: 'كانت خائفة جداً من الامتحان، ومع ذلك أجابت بهدوء.',
        highlightToken: 'trotzdem hat sie',
        grammarNote: 'رغم الخوف كانت الإجابة هادئة (تحدي للسبب).',
        articleHint: 'die',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich habe Kopfschmerzen. Trotzdem ich gehe zur Arbeit.',
        correct: 'Ich habe Kopfschmerzen. Trotzdem gehe ich zur Arbeit.',
        whyArabic: 'trotzdem ظرف ربط في الموقع 1، فيتلوه الفعل gehe مباشرةً قبل الفاعل ich.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['أداة_ربط', 'ظرف'],
      keywords: ['trotzdem', 'obwohl'],
      helperLabelArabic: 'روابط التناقض والمفاجأة من قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر الرابط المنطقي المناسب للموقف:',
        sentenceWithBlank: 'Die Jacke war im Angebot nicht reduziert; ___ habe ich sie gekauft.',
        options: ['deshalb', 'trotzdem', 'denn', 'weil'],
        correctIndex: 1,
        explanationArabic: 'شراء السترة رغم عدم وجود تخفيض نتيجة معاكسة ← trotzdem.',
      },
      {
        id: 'ex2',
        type: 'reorder',
        promptArabic: 'رتّب جملة التناقض التالية:',
        arabicMeaning: 'الشارع زلق؛ بالرغم من ذلك يقود بسرعة.',
        tokens: ['Die', 'Straße', 'ist', 'glatt;', 'trotzdem', 'fährt', 'er', 'schnell.'],
        correctSentence: 'Die Straße ist glatt; trotzdem fährt er schnell.',
        explanationArabic: 'تحتل trotzdem الموقع الأول في الجزء الثاني ويليها الفعل fährt قبل الفاعل er.',
      },
    ],
  },

  {
    id: 'a2_85_ausserdem',
    order: 85,
    level: 'A2',
    category: 'konjunktionen',
    titleArabic: 'بالإضافة إلى ذلك',
    titleGerman: 'Außerdem',
    summaryArabic: 'نستخدم الأداة außerdem (بالإضافة إلى ذلك / علاوةً على ذلك) لإضافة معلومة جديدة أو حجة إضافية تدعم الجملة السابقة، وتحتل غالباً الموقع الأول مع وضع الفعل بعدها.',
    keyFormula: 'فكرة أولى. Außerdem + الفعل (الموقع 2) + الفاعل + ... (معلومة إضافية)',
    explanationPoints: [
      {
        heading: 'الوظيفة الحوارية لـ außerdem',
        body: 'في الكتابة والتعبير الشفهي بمستوى A2 (خاصة رسائل الإيميل وإبداء الرأي)، تُستخدم außerdem لربط سببين أو ميزتين أو طلبين بشكل منظم وأرقى من تكرار und دائماً.',
      },
      {
        heading: 'البنية النحوية في البداية والوسط',
        body: '• في بداية الجملة (الأشهر): Die Wohnung ist sehr hell. Außerdem hat sie einen schönen Balkon. • في وسط الجملة: Sie hat außerdem einen schönen Balkon. لاحظ دائماً بقاء الفعل في الموقع الثاني.',
      },
      {
        heading: 'الفرق بين außerdem و außer (كحرف جر)',
        body: 'außer + Dativ تعني «ما عدا / باستثناء» (Alle kommen außer mir)، بينما außerdem تعني «بالإضافة إلى ذلك / فضلاً عن هذا» وتضيف شيئاً ولا تستثنيه!',
      },
    ],
    tables: [
      {
        titleArabic: 'استخدام außerdem لإضافة الأفكار والحجج',
        headers: ['الموقع', 'التركيب', 'مثال'],
        rows: [
          [{ text: 'الموقع الأول' }, { text: 'Außerdem + فعل + فاعل + ...', highlight: true }, { text: 'Das Hotel liegt zentral. Außerdem ist es sehr ruhig.' }],
          [{ text: 'وسط الجملة' }, { text: 'فاعل + فعل + außerdem + ...' }, { text: 'Das Hotel ist ruhig und bietet außerdem ein tolles Frühstück.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Dieser Sprachkurs hat eine nette Lehrerin. Außerdem sind die Gruppen schön klein.',
        arabic: 'تضم دورة اللغة هذه معلمةً لطيفة. بالإضافة إلى ذلك، المجموعات صغيرة وممتعة.',
        highlightToken: 'Außerdem sind die Gruppen',
        grammarNote: 'إضافة ميزة ثانية باستخدام Außerdem في الموقع 1 والفعل sind في الموقع 2.',
        articleHint: 'plural',
      },
      {
        german: 'Ich habe heute leider keine Zeit; außerdem fühle ich mich etwas erkältet.',
        arabic: 'ليس لدي وقت اليوم للأسف؛ وبالإضافة إلى ذلك أشعر ببعض الزكام.',
        highlightToken: 'außerdem fühle ich mich',
        grammarNote: 'الضمير الانعكاسي mich يأتي بعد الفاعل ich.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Die Stadt hat viele Museen. Außerdem es gibt schöne Cafés.',
        correct: 'Die Stadt hat viele Museen. Außerdem gibt es schöne Cafés.',
        whyArabic: 'بعد Außerdem في الموقع 1 يجب أن يأتي الفعل gibt فوراً قبل الضمير es.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['أداة_ربط', 'ظرف'],
      keywords: ['außerdem'],
      helperLabelArabic: 'روابط الإضافة من قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أكمل الجملة الإضافية بالترتيب الصحيح بعد (Außerdem):',
        sentenceWithBlank: 'Das Fahrrad ist leicht. Außerdem ___ .',
        options: [
          'der Preis ist günstig',
          'ist der Preis günstig',
          'günstig der Preis ist',
          'es ist der Preis günstig',
        ],
        correctIndex: 1,
        explanationArabic: 'تأخذ Außerdem الموقع الأول فيأتي الفعل ist في الموقع الثاني قبل الفاعل der Preis.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'اختر الرابط الصحيح لإضافة سبب ثانٍ مساند:',
        sentenceWithBlank: 'Ich kaufe dieses Handy nicht, weil die Kamera schwach ist. ___ ist der Akku zu klein.',
        options: ['Trotzdem', 'Außerdem', 'Sonst', 'Zuerst'],
        correctIndex: 1,
        explanationArabic: 'صغر البطارية سبب إضافي يُضاف إلى ضعف الكاميرا ← Außerdem.',
      },
    ],
  },

  {
    id: 'a2_86_dann',
    order: 86,
    level: 'A2',
    category: 'konjunktionen',
    titleArabic: 'ثم',
    titleGerman: 'Dann',
    summaryArabic: 'يُستخدم الرابط الزمني والمنطقي dann (ثم / حينها) لترتيب خطوات متتالية في الزمن، أو لتوضيح النتيجة المترتبة في الجمل الشرطية، ويأتي الفعل مباشرةً بعده إذا بدأ الجملة.',
    keyFormula: 'خطوة 1. Dann + الفعل (الموقع 2) + الفاعل + ... (خطوة 2)  |  أو: Wenn ..., dann + الفعل + الفاعل',
    explanationPoints: [
      {
        heading: 'الاستخدام الأول: تسلسل الأحداث والخطوات (ثم)',
        body: 'في سرد الروتين اليومي أو الوصفات أو إرشادات الطريق: Zuerst putze ich mir die Zähne, dann frühstücke ich. لاحظ أن dann تشغل الموقع 1 إن بدأت جملة جديدة، فيتبعها الفعل مباشرة.',
      },
      {
        heading: 'الاستخدام الثاني: ربط جملة الشرط بـ wenn ... dann',
        body: 'عندما تبدأ بجملة الشرط بـ Wenn، يجوز إضافة dann في بداية الجملة الرئيسية لتقوية الربط: Wenn du fertig bist, dann gehen wir zusammen los (عندما تنتهي، حينها ننطلق معاً).',
      },
      {
        heading: 'الفرق الدقيق بين dann و denn',
        body: 'لا تخلط الإملاء والنطق: dann (بالألف a) تعني «ثم» للترتيب الزمني؛ أما denn (بالفتحة e) فتعني «لأن» للسبب!',
      },
    ],
    tables: [
      {
        titleArabic: 'استخدامات dann في الجمل المتسلسلة والشرطية',
        headers: ['السياق', 'التركيب', 'مثال'],
        rows: [
          [{ text: 'تسلسل زمني (في البداية)' }, { text: '..., dann + فعل + فاعل', highlight: true }, { text: 'Ich trinke Kaffee. Dann fahre ich zur Arbeit.' }],
          [{ text: 'بعد und في جملة واحدة' }, { text: '... und dann + فعل + فاعل' }, { text: 'Wir gehen einkaufen und dann kochen wir.' }],
          [{ text: 'تعزيز الشرط (wenn ... dann)' }, { text: 'Wenn ..., dann + فعل + فاعل', highlight: true }, { text: 'Wenn das Wetter gut ist, dann grillen wir.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Am Morgen dusche ich zuerst, dann ziehe ich mich an und danach frühstücke ich.',
        arabic: 'في الصباح أستحم أولاً، ثم أرتدي ملابسي وبعد ذلك أتناول الإفطار.',
        highlightToken: 'dann ziehe ich',
        grammarNote: 'بعد dann في هذا الجزء يأتي الفعل ziehe مباشرة ثم الفاعل ich.',
      },
      {
        german: 'Wenn du mir deine Adresse schickst, dann komme ich morgen gern vorbei.',
        arabic: 'إذا أرسلتَ لي عنوانك، فسآتي لزيارتك غداً بكل سرور.',
        highlightToken: ', dann komme ich',
        grammarNote: 'تأكيد جواب الشرط بـ dann بعد الفاصلة.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich mache die Hausaufgaben, dann ich spiele Fußball.',
        correct: 'Ich mache die Hausaufgaben, dann spiele ich Fußball.',
        whyArabic: 'إذا بدأت الجملة الثانية بـ dann يجب وضع الفعل spiele قبل الفاعل ich.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['أداة_ربط', 'ظرف'],
      keywords: ['dann'],
      helperLabelArabic: 'ظروف وروابط التسلسل الزمني من قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر الكلمة الصحيحة إملائياً للتسلسل الزمني (ثم):',
        sentenceWithBlank: 'Zuerst lernen wir die neuen Wörter, ___ machen wir die Übungen.',
        options: ['denn', 'dann', 'ob', 'weil'],
        correctIndex: 1,
        explanationArabic: 'للترتيب الزمني بمعنى «ثم» نكتب dann بحرف a.',
      },
      {
        id: 'ex2',
        type: 'reorder',
        promptArabic: 'رتّب الخطوتين التاليتين:',
        arabicMeaning: 'نغسل التفاح أولاً ثم نقطّعه.',
        tokens: ['Wir', 'waschen', 'die', 'Äpfel', 'und', 'dann', 'schneiden', 'wir', 'sie.'],
        correctSentence: 'Wir waschen die Äpfel und dann schneiden wir sie.',
        explanationArabic: 'بعد und dann يأتي الفعل schneiden في الموقع الثاني للجزء الثاني قبل الفاعل wir.',
      },
    ],
  },

  {
    id: 'a2_87_danach',
    order: 87,
    level: 'A2',
    category: 'konjunktionen',
    titleArabic: 'بعد ذلك',
    titleGerman: 'Danach',
    summaryArabic: 'يدل ظرف الربط danach (بعد ذلك) على أن الحدث الثاني يقع فقط بعد انتهاء الحدث الأول تماماً، ويحتل الموقع الأول مع وضع الفعل في الموقع الثاني.',
    keyFormula: 'حدث مكتمل 1. Danach + الفعل (الموقع 2) + الفاعل + ... (حدث 2 لاحق)',
    explanationPoints: [
      {
        heading: 'الفرق الدقيق بين danach و dann',
        body: 'في حين أن dann عامة جداً للتتابع وقد تعني «عندئذ» أو «ثم»، تؤكد danach (مركبة من da + nach) تحديداً على معنى «بعد انتهاء ذلك الحدث»: Wir haben eine Stunde gelernt. Danach haben wir eine Pause gemacht (بعد انتهاء الساعة أخذنا استراحة).',
      },
      {
        heading: 'عكس danach: davor (قبل ذلك)',
        body: 'يجتمع في مستوى A2 معرفة الثنائي: danach (بعد ذلك ← بعد حدث مذكور) مقابل davor (قبل ذلك ← قبل حدث مذكور): Um 14 Uhr habe ich einen Termin. Davor muss ich noch essen.',
      },
      {
        heading: 'الترتيب النحوي الثابت',
        body: 'مثل جميع ظروف الربط (Konjunktionaladverbien)، تأخذ danach الموقع 1 ويأتي الفعل المصرف في الموقع 2 (Danach tranken wir Kaffee) أو الموقع 3 في الوسط (Wir tranken danach Kaffee).',
      },
    ],
    tables: [
      {
        titleArabic: 'مقارنة أدوات البعدية الزمنية: danach مقابل nach و nachdem',
        headers: ['الأداة', 'النوع النحوي', 'البنية', 'مثال'],
        rows: [
          [{ text: 'danach', highlight: true }, { text: 'ظرف ربط (جملة رئيسية)' }, { text: 'Danach + فعل + فاعل' }, { text: 'Wir essen zu Mittag. Danach gehen wir spazieren.', highlight: true }],
          [{ text: 'nach' }, { text: 'حرف جر + Dativ' }, { text: 'Nach + اسم (Dativ) + فعل' }, { text: 'Nach dem Mittagessen gehen wir spazieren.' }],
          [{ text: 'davor (عكسه)' }, { text: 'ظرف ربط (قبل ذلك)' }, { text: 'Davor + فعل + فاعل' }, { text: 'Um 13 Uhr essen wir. Davor arbeiten wir.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Am Samstag habe ich meine Wohnung geputzt. Danach bin ich ins Kino gegangen.',
        arabic: 'يوم السبت نظفتُ شقتي. بعد ذلك ذهبتُ إلى السينما.',
        highlightToken: 'Danach bin ich',
        grammarNote: 'تم التنظيف أولاً، ثم بدأ الذهاب للسينما بعد انتهائه مع inversion.',
        articleHint: 'die',
      },
      {
        german: 'Wir besuchen zuerst das Schloss und machen danach eine Bootstour auf dem Fluss.',
        arabic: 'نزور القصر أولاً ونقوم بعد ذلك بجولة بالقارب في النهر.',
        highlightToken: 'machen danach',
        grammarNote: 'جاءت danach في وسط الجملة الثانية بعد الفعل المشترك machen.',
        articleHint: 'das',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Der Film endet um 22 Uhr. Nach das gehen wir nach Hause.',
        correct: 'Der Film endet um 22 Uhr. Danach gehen wir nach Hause.',
        whyArabic: 'لا نقول nach das للتعبير عن «بعد ذلك»، بل ندمج da + nach لتصبح danach!',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['أداة_ربط', 'ظرف'],
      keywords: ['danach', 'nach'],
      helperLabelArabic: 'ظروف زمنية وحروف جر من قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'استبدل «بعد هذا الحدث (nach dem Konzert)» بظرف الربط الصحيح:',
        sentenceWithBlank: 'Das Konzert war um 23 Uhr zu Ende. ___ sind wir sofort nach Hause gefahren.',
        options: ['Nach das', 'Danach', 'Deshalb', 'Trotzdem'],
        correctIndex: 1,
        explanationArabic: 'التركيب الصحيح للرجوع إلى جملة سابقة بعد حرف الجر nach هو danach (وليس nach das).',
      },
      {
        id: 'ex2',
        type: 'reorder',
        promptArabic: 'رتّب الجملة الزمنية التالية:',
        arabicMeaning: 'سأرسل البريد الإلكتروني؛ وبعد ذلك سأغلق الحاسوب.',
        tokens: ['Ich', 'schicke', 'die', 'E-Mail;', 'danach', 'mache', 'ich', 'den', 'Laptop', 'aus.'],
        correctSentence: 'Ich schicke die E-Mail; danach mache ich den Laptop aus.',
        explanationArabic: 'بعد danach يأتي الفعل المنفصل mache في الموقع الثاني وتبقى البادئة aus في النهاية.',
      },
    ],
  },

  {
    id: 'a2_88_sonst',
    order: 88,
    level: 'A2',
    category: 'konjunktionen',
    titleArabic: 'وإلا',
    titleGerman: 'Sonst',
    summaryArabic: 'يُعبّر ظرف الربط sonst (وإلا / وإذا لم تفعل ذلك) عن النتيجة السلبية أو البديل الذي سيقع إذا لم يتحقق الشرط أو النصيحة في الجملة الأولى، ويأخذ الموقع الأول أو الوسط مع وضع الفعل بعده.',
    keyFormula: 'نصيحة / أمر / شرط واجب. Sonst + الفعل (الموقع 2) + الفاعل + ... (النتيجة لو لم يحدث)',
    explanationPoints: [
      {
        heading: 'الوظيفة الدلالية لـ sonst: تحذير أو بديل شرطي سلبي',
        body: 'تختصر sonst جملة كاملة معناها «وإذا لم يحدث هذا...»: Beeil dich, sonst verpassen wir den Zug! (استعجل، وإلا فسنفوّت القطار! = وإذا لم تستعجل...). Nimm eine Jacke mit, sonst wird dir kalt (خذ سترةً، وإلا ستشعر بالبرد).',
      },
      {
        heading: 'صيغتان صحيحتان مع sonst: فاصلة أم نقطة؟',
        body: 'في اللغة الألمانية يُسمح قبل sonst بالفاصلة (,) أو بالفاصلة المنقوطة (;) أو النقطة (.)، وفي كل الحالات يقف الفعل مباشرةً بعد sonst إذا جاءت في بداية الجزء الثاني: Lern jeden Tag, sonst vergisst du die Wörter.',
      },
      {
        heading: 'معنى آخر شائع لـ sonst في الأسئلة والمحادثة',
        body: 'تأتي sonst أيضاً بمعنى «عادةً / بخلاف ذلك / أي شيء آخر؟»: Was möchtest du sonst noch? (ماذا تريد أيضاً غير ذلك؟)، Sonst geht es mir gut (بخلاف ذلك أنا بخير).',
      },
    ],
    tables: [
      {
        titleArabic: 'استخدامات sonst كأداة ربط شرطية سلبية وكظرف',
        headers: ['المعنى', 'السياق', 'مثال'],
        rows: [
          [{ text: 'وإلا (تحذير بعد أمر/نصيحة)', highlight: true }, { text: 'أمر / müssen / sollen ... , sonst + فعل + فاعل' }, { text: 'Schreib die Adresse auf, sonst vergisst du sie!', highlight: true }],
          [{ text: 'وإلا (حالة افتراضية)' }, { text: 'مع Konjunktiv II (wäre / hätte / würde)' }, { text: 'Zum Glück hat mein Freund geholfen, sonst hätte ich es nicht geschafft.' }],
          [{ text: 'غير ذلك / أي شيء آخر' }, { text: 'في الأسئلة والإجابات اليومية' }, { text: 'Sonst gibt es heute nichts Neues.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Wir müssen jetzt losgehen, sonst kommen wir zu spät zum Termin.',
        arabic: 'يجب أن ننطلق الآن، وإلا سنصل متأخرين عن الموعد.',
        highlightToken: ', sonst kommen wir',
        grammarNote: 'sonst في الموقع الأول للجزء الثاني فيتبعه الفعل kommen مباشرة قبل wir.',
        articleHint: 'der',
      },
      {
        german: 'Vergiss deinen Regenschirm nicht, sonst wirst du heute noch nass!',
        arabic: 'لا تنسَ مظلتك، وإلا فستتبلل اليوم!',
        highlightToken: ', sonst wirst du',
        grammarNote: 'النتيجة التحذيرية بعد صيغة الأمر.',
        articleHint: 'der',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Du musst früher aufstehen, sonst du verpasst den Bus.',
        correct: 'Du musst früher aufstehen, sonst verpasst du den Bus.',
        whyArabic: 'sonst تشغل الموقع الأول؛ لذلك يجب وضع الفعل verpasst قبل الفاعل du.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['أداة_ربط', 'ظرف'],
      keywords: ['sonst'],
      helperLabelArabic: 'أفعال وأدوات تحذير من قاموسك للاستخدام مع sonst',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر الرابط المنطقي المناسب للجملة التحذيرية:',
        sentenceWithBlank: 'Speichere das Dokument oft, ___ gehen bei einem Stromausfall alle Daten verloren.',
        options: ['deshalb', 'sonst', 'außerdem', 'zuerst'],
        correctIndex: 1,
        explanationArabic: 'المعنى «احفظ المستند كثيراً، وإلا ستضيع البيانات عند انقطاع الكهرباء» ← sonst.',
      },
      {
        id: 'ex2',
        type: 'reorder',
        promptArabic: 'رتّب الجملة مع sonst في الوسط:',
        arabicMeaning: 'اتصل بي، وإلا فسأكون قلقاً.',
        tokens: ['Ruf', 'mich', 'an,', 'sonst', 'mache', 'ich', 'mir', 'Sorgen.'],
        correctSentence: 'Ruf mich an, sonst mache ich mir Sorgen.',
        explanationArabic: 'بعد الفاصلة و sonst يأتي الفعل mache مباشرة قبل الفاعل ich والضمير mir.',
      },
    ],
  },

  {
    id: 'a2_89_zuerst',
    order: 89,
    level: 'A2',
    category: 'konjunktionen',
    titleArabic: 'أولًا',
    titleGerman: 'Zuerst',
    summaryArabic: 'يُستخدم ظرف الترتيب zuerst (أولاً / في البداية) لافتتاح سلسلة من الخطوات أو الأحداث، ويتبعه غالباً dann ثم danach ثم schließlich، ويضع الفعل مباشرةً بعده إذا تصدّر الجملة.',
    keyFormula: 'Zuerst + الفعل (الموقع 2) + الفاعل ... → dann ... → danach ... → schließlich ...',
    explanationPoints: [
      {
        heading: 'الفرق الدقيق بين zuerst و erst',
        body: '• zuerst تعني الترتيب الأول في سلسلة خطوات (أولاً أفعل كذا، ثم كذا): Zuerst lese ich den Text, dann beantworte ich die Fragen. • أما erst فلها معانٍ أخرى أهمها «فقط / ليس قبل الآن / لأول مرة» (Es ist erst 8 Uhr = الساعة الثامنة فقط؛ Er kommt erst morgen = لن يأتي قبل الغد). لا تستخدم eerst/erst محل zuerst في سرد الخطوات إذا لم تقصد «فقط».',
      },
      {
        heading: 'مواضع zuerst في الجملة',
        body: 'غالباً في الموقع الأول لإبراز الخطوة الأولى (Zuerst waschen wir das Gemüse)، أو في وسط الجملة بعد الفعل والفاعل (Wir waschen zuerst das Gemüse).',
      },
      {
        heading: 'سلسلة السرد المتكاملة في كتابة A2',
        body: 'في امتحان الكتابة A2، يرفع استخدام سلسلة (Zuerst ... Dann ... Danach ... Schließlich ...) مستوى النص بوضوح ويُظهر تنظيم الأفكار.',
      },
    ],
    tables: [
      {
        titleArabic: 'الفرق بين zuerst و erst وتسلسل الخطوات',
        headers: ['الكلمة', 'المعنى الدقيق', 'مثال'],
        rows: [
          [{ text: 'zuerst', highlight: true }, { text: 'أولاً (الخطوة رقم 1 في سلسلة)' }, { text: 'Zuerst koche ich Wasser, dann gebe ich den Tee dazu.', highlight: true }],
          [{ text: 'erst' }, { text: 'فقط / ليس قبل / أول مرة' }, { text: 'Der Zug fährt erst um 14 Uhr ab. / Ich wohne erst seit Mai hier.' }],
          [{ text: 'als Erstes (بديل شائع)' }, { text: 'كأول شيء' }, { text: 'Als Erstes öffne ich das Fenster.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Zuerst müssen wir die Fahrkarten kaufen, dann können wir zum Gleis 4 gehen.',
        arabic: 'أولاً يجب أن نشتري التذاكر، ثم يمكننا الذهاب إلى الرصيف 4.',
        highlightToken: 'Zuerst müssen wir',
        grammarNote: 'zuerst في الموقع 1، والفعل الناقص müssen في الموقع 2.',
        articleHint: 'plural',
      },
      {
        german: 'Wenn Sie eine Firma gründen möchten, brauchen Sie zuerst einen guten Plan.',
        arabic: 'إذا أردتَ تأسيس شركة، فأنت تحتاج أولاً إلى خطة جيدة.',
        highlightToken: 'zuerst einen guten Plan',
        grammarNote: 'هنا zuerst في وسط الجملة بعد الفعل والفاعل.',
        articleHint: 'der',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Zuerst ich frühstücke, dann gehe ich aus dem Haus.',
        correct: 'Zuerst frühstücke ich, dann gehe ich aus dem Haus.',
        whyArabic: 'zuerst تشغل الموقع الأول؛ فيجب تقديم الفعل frühstücke على الفاعل ich.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['ظرف', 'أداة_ربط'],
      keywords: ['zuerst', 'erst', 'dann'],
      helperLabelArabic: 'ظروف الترتيب في قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر أداة الترتيب المناسبة لافتتاح خطوات الوصفة:',
        sentenceWithBlank: '___ schneidet man die Zwiebeln klein, danach brät man sie in der Pfanne an.',
        options: ['Schließlich', 'Zuerst', 'Sonst', 'Deshalb'],
        correctIndex: 1,
        explanationArabic: 'تقطيع البصل هو الخطوة الأولى قبل القلي ← Zuerst.',
      },
      {
        id: 'ex2',
        type: 'reorder',
        promptArabic: 'رتّب الخطوة الأولى التالية:',
        arabicMeaning: 'أولاً نرتب الغرفة ثم نذهب للتنزه.',
        tokens: ['Zuerst', 'räumen', 'wir', 'das', 'Zimmer', 'auf,', 'dann', 'gehen', 'wir', 'spazieren.'],
        correctSentence: 'Zuerst räumen wir das Zimmer auf, dann gehen wir spazieren.',
        explanationArabic: 'الفعل المنفصل aufräumen في الموقع 2 (räumen) بعد Zuerst وتنتهي جملته بـ auf.',
      },
    ],
  },

  {
    id: 'a2_90_schliesslich',
    order: 90,
    level: 'A2',
    category: 'konjunktionen',
    titleArabic: 'أخيرًا',
    titleGerman: 'Schließlich',
    summaryArabic: 'تُستخدم schließlich بمعنيين مهمين في A2: 1) «أخيراً / في نهاية المطاف» لاختتام سلسلة أحداث طويلة، 2) «ففي نهاية الأمر / بما أن» لتقديم تبرير أو حجة منطقية مقنعة.',
    keyFormula: '1) ختام السلسلة: Zuerst ... Dann ... Schließlich + فعل + فاعل  |  2) تبرير: ..., schließlich + فعل + فاعل',
    explanationPoints: [
      {
        heading: 'المعنى الأول: ختام التسلسل الزمني (أخيراً / في النهاية)',
        body: 'بعد خطوات أو انتظار طويل نصل إلى النتيجة النهائية: Wir haben zwei Stunden diskutiert und schließlich haben wir eine Lösung gefunden (ناقشنا ساعتين وأخيراً وجدنا حلاً). ومثلها zum Schluss أو am Ende.',
      },
      {
        heading: 'المعنى الثاني: التبرير والتذكير (ففي نهاية المطاف / لأن)',
        body: 'في منتصف الحوار لتقديم حجة منطقية يعرفها المستمع: Du solltest jetzt schlafen gehen; schließlich musst du morgen um 6 Uhr aufstehen (ينبغي أن تنام الآن، ففي نهاية الأمر عليك الاستيقاظ غداً في السادسة!).',
      },
      {
        heading: 'موقع الفعل مع schließlich',
        body: 'عندما تبدأ بها الجملة تحتل الموقع 1، فيأتي الفعل مباشرة بعدها في الموقع 2: Schließlich kamen wir glücklich im Hotel an.',
      },
    ],
    tables: [
      {
        titleArabic: 'استخداما schließlich: الختام الزمني مقابل التبرير',
        headers: ['المعنى', 'أدوات متقاربة', 'مثال واضح'],
        rows: [
          [{ text: 'أخيراً (نهاية تسلسل / بعد جهد)' }, { text: 'am Ende / zum Schluss' }, { text: 'Zuerst suchten wir lange, schließlich fanden wir das Café.', highlight: true }],
          [{ text: 'ففي نهاية المطاف (تعليل)' }, { text: 'immerhin / ja (للتبرير)' }, { text: 'Nimm den Mantel mit! Schließlich ist es Januar.', highlight: true }],
        ],
      },
    ],
    examples: [
      {
        german: 'Zuerst hat es geregnet, dann wurde es windig und schließlich schien doch noch die Sonne.',
        arabic: 'أولاً أمطرت، ثم صار الجو عاصفاً، وأخيراً أشرقت الشمس.',
        highlightToken: 'schließlich schien',
        grammarNote: 'اختتام تسلسل الأحداث الجوية مع الفعل في الموقع 2 بعد schließlich.',
        articleHint: 'die',
      },
      {
        german: 'Wir müssen diesen Text sorgfältig prüfen; schließlich schicken wir ihn an alle Kunden.',
        arabic: 'يجب أن نفحص هذا النص بعناية؛ ففي نهاية الأمر سنرسله إلى جميع العملاء.',
        highlightToken: 'schließlich schicken wir',
        grammarNote: 'schließlich هنا تعلل سبب أهمية الفحص الدقيق.',
        articleHint: 'plural',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Wir haben lange gewartet. Schließlich der Zug ist angekommen.',
        correct: 'Wir haben lange gewartet. Schließlich ist der Zug angekommen.',
        whyArabic: 'Schließlich في الموقع 1، لذا يأتي المساعد ist في الموقع 2 قبل الفاعل der Zug.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['ظرف', 'أداة_ربط'],
      keywords: ['schließlich', 'endlich'],
      helperLabelArabic: 'ظروف النهاية والتبرير في قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر أداة الختام الصحيحة لإكمال التسلسل:',
        sentenceWithBlank: 'Zuerst packten wir die Koffer, danach schlossen wir die Wohnung ab, und ___ fuhren wir zum Flughafen.',
        options: ['zuerst', 'schließlich', 'obwohl', 'sonst'],
        correctIndex: 1,
        explanationArabic: 'الذهاب للمطار هو الخطوة الختامية بعد تجهيز الحقائب وإغلاق الشقة ← schließlich.',
      },
      {
        id: 'ex2',
        type: 'reorder',
        promptArabic: 'رتّب جملة التبرير التالية:',
        arabicMeaning: 'ينبغي أن ترتاح؛ ففي نهاية الأمر عملتَ اليوم كثيراً.',
        tokens: ['Du', 'solltest', 'dich', 'ausruhen;', 'schließlich', 'hast', 'du', 'heute', 'viel', 'gearbeitet.'],
        correctSentence: 'Du solltest dich ausruhen; schließlich hast du heute viel gearbeitet.',
        explanationArabic: 'بعد schließlich يأتي الفعل المساعد hast مباشرة قبل الضمير du.',
      },
    ],
  },

  {
    id: 'a2_91_entweder_oder',
    order: 91,
    level: 'A2',
    category: 'konjunktionen',
    titleArabic: 'إما … أو',
    titleGerman: 'Entweder … oder',
    summaryArabic: 'يُستخدم الرابط المزدوج (entweder ... oder = إما ... أو) لتقديم خيارين متقابلين (غالباً اختيار واحد فقط منهما)، ويمكنه ربط كلمات مفردة أو أفعال أو جملتين كاملتين.',
    keyFormula: '1) ربط عنصرين: Ich nehme entweder Tee oder Kaffee.  |  2) ربط جملتين: Entweder (الموقع 0 أو 1) ..., oder + فاعل + فعل (الموقع 0 دائماً)',
    explanationPoints: [
      {
        heading: 'عند ربط اسمين أو صفتين أو فعلين',
        body: 'تقع entweder مباشرة قبل الخيار الأول و oder قبل الخيار الثاني: Wir fahren entweder mit dem Zug oder mit dem Bus (نفس حرف الجر يُكرر غالباً)، Er spricht entweder Deutsch oder Englisch.',
      },
      {
        heading: 'الترتيب عند ربط جملتين كاملتين',
        body: '• الأداة oder هي أداة الموقع 0 دائماً (الفاعل ثم الفعل بعدها: ..., oder wir bleiben zu Hause). • أما entweder في بداية الجملة فيصح فيها وجهان مقبولان تماماً: إما في الموقع 0 (Entweder wir gehen ins Kino, oder wir bleiben zu Hause) أو في الموقع 1 مع قلب الفاعل والفعل (Entweder gehen wir ins Kino, oder wir bleiben zu Hause — وهو شائع جداً).',
      },
      {
        heading: 'تُوضع فاصلة غالباً قبل oder عند ربط جملتين كاملتين',
        body: 'في ربط الأسماء القصيرة لا نضع فاصلة (Entweder Montag oder Dienstag)، أما عند ربط جملتين كاملتين فيُفضَّل وضع فاصلة قبل oder لوضوح القراءة.',
      },
    ],
    tables: [
      {
        titleArabic: 'أشكال الربط باستخدام entweder … oder',
        headers: ['المربوط', 'النمط', 'مثال'],
        rows: [
          [{ text: 'اسمان / جار ومجرور' }, { text: 'فعل + entweder A oder B' }, { text: 'Ich trinke morgens entweder Kaffee oder grünen Tee.', highlight: true }],
          [{ text: 'جملتان (entweder موقع 1)' }, { text: 'Entweder + فعل + فاعل، oder + فاعل + فعل' }, { text: 'Entweder lernen wir heute, oder wir verschieben den Test.', highlight: true }],
          [{ text: 'جملتان (entweder موقع 0)' }, { text: 'Entweder + فاعل + فعل، oder + فاعل + فعل' }, { text: 'Entweder du hilfst mir jetzt, oder ich mache es allein.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Am Samstag fahren wir entweder an den See oder wir besuchen meine Großeltern.',
        arabic: 'يوم السبت إما أن نذهب إلى البحيرة أو نزور أجدادي.',
        highlightToken: 'entweder ... oder',
        grammarNote: 'في الجزء الثاني بعد oder جاء الفاعل wir ثم الفعل besuchen لأن oder في الموقع 0.',
        articleHint: 'der',
      },
      {
        german: 'Sie können den Kurs entweder online oder vor Ort in der Schule besuchen.',
        arabic: 'يمكنكم حضور الدورة إما عبر الإنترنت أو حضورياً في المدرسة.',
        highlightToken: 'entweder online oder vor Ort',
        grammarNote: 'تقديم خيارين واضحين في نفس الجملة قبل الفعل المصدري besuchen.',
        articleHint: 'die',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Entweder gehen wir spazieren, oder bleiben wir zu Hause (بترك الفاعل بعد الفعل مع oder).',
        correct: 'Entweder gehen wir spazieren, oder wir bleiben zu Hause.',
        whyArabic: 'الأداة oder تأخذ الموقع 0 دائماً؛ لذلك في الجملة الثانية الكاملة يأتي الفاعل wir أولاً ثم الفعل bleiben.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['أداة_ربط'],
      keywords: ['entweder', 'oder'],
      helperLabelArabic: 'أدوات الربط الموجودة في قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أكمل الاختيار المزدوج بأداته الصحيحة:',
        sentenceWithBlank: 'Wir können ___ mit dem Zug fahren ___ das Auto nehmen.',
        options: ['entweder / noch', 'weder / oder', 'entweder / oder', 'sowohl / als auch'],
        correctIndex: 2,
        explanationArabic: 'ثنائي الخيارات في الألمانية هو entweder ... oder.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'اختر الصيغة الصحيحة بعد (oder) لجملة كاملة:',
        sentenceWithBlank: 'Entweder du rufst ihn sofort an, oder ___ .',
        options: [
          'schreibst du ihm eine E-Mail',
          'du schreibst ihm eine E-Mail',
          'ihm eine E-Mail du schreibst',
          'schreibst ihm eine E-Mail',
        ],
        correctIndex: 1,
        explanationArabic: 'oder تشغل الموقع 0، لذلك يبدأ الجزء الجديد بالفاعل du ثم الفعل schreibst.',
      },
    ],
  },

  {
    id: 'a2_92_weder_noch',
    order: 92,
    level: 'A2',
    category: 'konjunktionen',
    titleArabic: 'لا … ولا',
    titleGerman: 'Weder … noch',
    summaryArabic: 'يُستخدم الرابط المزدوج (weder ... noch = لا ... ولا) لنفي خيارين أو أمرين معاً في نفس الجملة — والقاعدة الأهم أنه ينفي بنفسه فلا نستخدم معه nicht أو kein أبداً!',
    keyFormula: 'weder A noch B (بدون nicht وبدون kein أبداً!)  ←  Ich trinke weder Kaffee noch Tee.',
    explanationPoints: [
      {
        heading: 'النفي المزدوج الممنوع (لا تضع nicht أو kein!)',
        body: 'لأن weder ... noch تحمل معنى النفي بالكامل («لا هذا ولا ذاك»)، فإن إضافة nicht أو kein يُعد خطأً نحوياً فادحاً: نقول Ich habe weder Zeit noch Lust (وليس: keine Zeit!).',
      },
      {
        heading: 'ربط الأسماء والصفات والأفعال',
        body: '• أسماء: Er isst weder Fleisch noch Fisch. • صفات: Das Zimmer ist weder groß noch hell. • أفعال (في النهاية أو مع فعل مساعد): Ich kann weder schwimmen noch Rad fahren.',
      },
      {
        heading: 'انتبه لـ noch عند ربط جملتين كاملتين',
        body: 'إذا ربطت weder ... noch جملتين كاملتين، تأتي weder في البداية (الموقع 1 ← فعل + فاعل) و noch أيضاً في الموقع 1 في الجملة الثانية (← فعل + فاعل): Weder habe ich ihn gesehen, noch hat er mir geschrieben.',
      },
    ],
    tables: [
      {
        titleArabic: 'تطبيقات الرابط النافي (weder … noch)',
        headers: ['المربوط', 'المثال الصحيح (بدون nicht/kein)', 'المعنى'],
        rows: [
          [{ text: 'مفعولان / اسمان' }, { text: 'Sie trinkt weder Kaffee noch Tee.', highlight: true }, { text: 'لا تشرب لا قهوة ولا شاي.' }],
          [{ text: 'صفتان' }, { text: 'Der Weg war weder lang noch schwer.', highlight: true }, { text: 'لم يكن الطريق لا طويلاً ولا صعباً.' }],
          [{ text: 'فعلان' }, { text: 'Er kann weder kochen noch backen.', highlight: true }, { text: 'لا يستطيع لا الطبخ ولا الخَبز.' }],
          [{ text: 'جملتان كاملتان' }, { text: 'Weder hat er angerufen, noch hat er geschrieben.' }, { text: 'لم يتصل ولم يكتب.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Am Sonntag habe ich weder Zeit noch Geld für einen langen Ausflug.',
        arabic: 'يوم الأحد ليس لدي لا وقت ولا مال لرحلة طويلة.',
        highlightToken: 'weder Zeit noch Geld',
        grammarNote: 'حُذفت أداة النفي keine تماماً لأن weder ... noch تكفي للنفي.',
        articleHint: 'das',
      },
      {
        german: 'Dieses Hotel ist leider weder besonders sauber noch ruhig gelegen.',
        arabic: 'هذا الفندق للأسف ليس نظيفاً بشكل خاص ولا يقع في مكان هادئ.',
        highlightToken: 'weder ... sauber noch ruhig',
        grammarNote: 'نفي صفتين معاً بدون nicht.',
        articleHint: 'das',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich habe weder keinen Bruder noch keine Schwester.',
        correct: 'Ich habe weder einen Bruder noch eine Schwester.',
        whyArabic: 'لا نجمع بين weder ... noch وأداة النفي kein/nicht؛ في حالة وجود أداة مفرد معدود نستخدم أداة التنكير einen / eine.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['أداة_ربط'],
      keywords: ['weder', 'noch'],
      helperLabelArabic: 'أدوات نفي وربط من قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر الجملة الصحيحة نحوياً لـ «لا أملك سيارة ولا دراجة»:',
        sentenceWithBlank: '___',
        options: [
          'Ich habe weder kein Auto noch kein Fahrrad.',
          'Ich habe nicht weder ein Auto noch ein Fahrrad.',
          'Ich habe weder ein Auto noch ein Fahrrad.',
          'Ich habe weder ein Auto oder ein Fahrrad.',
        ],
        correctIndex: 2,
        explanationArabic: 'weder ... noch تنفي الجملة بذاتها وتأتي مع أداة التنكير ein، ولا تأخذ kein ولا nicht.',
      },
      {
        id: 'ex2',
        type: 'reorder',
        promptArabic: 'رتّب جملة النفي المزدوج التالية:',
        arabicMeaning: 'الفيلم لم يكن لا مشوقاً ولا مضحكاً.',
        tokens: ['Der', 'Film', 'war', 'weder', 'spannend', 'noch', 'lustig.'],
        correctSentence: 'Der Film war weder spannend noch lustig.',
        explanationArabic: 'توضع weder قبل الصفة الأولى و noch قبل الصفة الثانية مباشرة.',
      },
    ],
  },

  {
    id: 'a2_93_nicht_nur_sondern_auch',
    order: 93,
    level: 'A2',
    category: 'konjunktionen',
    titleArabic: 'ليس فقط … بل أيضًا',
    titleGerman: 'Nicht nur … sondern auch',
    summaryArabic: 'يربط القالب المزدوج (nicht nur ... sondern auch) بين عنصرين أو فكرتين إيجابيتين لإظهار الإضافة والتأكيد على الشمول: «ليس فقط أ، بل أيضاً ب».',
    keyFormula: 'nicht nur A, sondern auch B  |  مع جملتين بفعلين: الأفعال تحافظ على موقعها الطبيعي، وتُوضع فاصلة قبل sondern',
    explanationPoints: [
      {
        heading: '1) ربط عناصر متشابهة داخل جملة واحدة',
        body: 'نضع nicht nur قبل العنصر الأول و sondern auch قبل العنصر الثاني: Er spricht nicht nur Deutsch, sondern auch Spanisch und Arabisch. لاحظ أن القواعد الفصحى تفضل وضع فاصلة قبل sondern دائماً حتى بين الكلمات المفردة.',
      },
      {
        heading: '2) ربط صفتين أو فعلين',
        body: '• صفات: Die Wohnung ist nicht nur groß, sondern auch hell und modern. • أفعال (في النهاية إذا كانت متحدة): Wir können am Samstag nicht nur einkaufen, sondern auch ins Kino gehen.',
      },
      {
        heading: '3) تصريف الفعل إذا ربط القالب فاعلين!',
        body: 'إذا جاء القالب في موقع الفاعل وربط بين شخصين أو شيئين (Nicht nur Paul, sondern auch seine Eltern)، يتبع الفعل غالباً الفاعل الأقرب إليه بعد sondern auch (هنا: kommen)! مثل: Nicht nur der Lehrer, sondern auch alle Schüler freuen sich.',
      },
    ],
    tables: [
      {
        titleArabic: 'استخدامات (nicht nur … sondern auch) في ربط الأسماء والصفات والجمل',
        headers: ['العناصر المربوطة', 'المثال', 'ملاحظة'],
        rows: [
          [{ text: 'مفعولان / لغتان' }, { text: 'Sie lernt nicht nur Englisch, sondern auch Deutsch.', highlight: true }, { text: 'فاصلة قبل sondern دائماً' }],
          [{ text: 'صفتان' }, { text: 'Das Essen schmeckt nicht nur gut, sondern ist auch gesund.', highlight: true }, { text: 'إبراز ميزتين معاً' }],
          [{ text: 'فاعلان مختلفان في العدد' }, { text: 'Nicht nur Anna, sondern auch ihre Brüder kommen mit.', highlight: true }, { text: 'الفعل يتبع الأقرب (ihre Brüder → kommen)' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Sport ist nicht nur gut für die Gesundheit, sondern macht auch viel Spaß.',
        arabic: 'الرياضة ليست مفيدة للصحة فحسب، بل إنها ممتعة جداً أيضاً.',
        highlightToken: 'nicht nur ... sondern ... auch',
        grammarNote: 'يجوز الفصل بين sondern و auch إذا جاء الفعل بينهما في جملة جديدة (sondern macht auch...).',
        articleHint: 'die',
      },
      {
        german: 'In diesem Kurs üben wir nicht nur die Grammatik, sondern auch das freie Sprechen.',
        arabic: 'في هذه الدورة لا نتدرب على القواعد فقط، بل على التحدث الحر أيضاً.',
        highlightToken: 'nicht nur die Grammatik, sondern auch',
        grammarNote: 'توازن تام في حالة النصب بين الاسمين المعرفين.',
        articleHint: 'die',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Er kauft nicht nur ein Buch, aber auch ein Heft.',
        correct: 'Er kauft nicht nur ein Buch, sondern auch ein Heft.',
        whyArabic: 'النظير الثابت لـ nicht nur في الألمانية هو sondern auch وليس aber auch.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['أداة_ربط', 'صفة'],
      keywords: ['nicht', 'sondern', 'auch'],
      helperLabelArabic: 'أدوات الربط والصفات من قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أكمل القالب المزدوج بالكلمة المناسبة:',
        sentenceWithBlank: 'Dieses Hotel ist nicht nur sehr modern, ___ liegt auch direkt am Strand.',
        options: ['aber', 'denn', 'sondern', 'noch'],
        correctIndex: 2,
        explanationArabic: 'التوأم النحوي لـ nicht nur هو sondern (+ auch).',
      },
      {
        id: 'ex2',
        type: 'reorder',
        promptArabic: 'رتّب الجملة التالية:',
        arabicMeaning: 'لينا لا تعزف على البيانو فقط، بل تغني أيضاً بشكل رائع.',
        tokens: ['Lena', 'spielt', 'nicht', 'nur', 'Klavier,', 'sondern', 'singt', 'auch', 'wunderbar.'],
        correctSentence: 'Lena spielt nicht nur Klavier, sondern singt auch wunderbar.',
        explanationArabic: 'تُوضع فاصلة قبل sondern، ويتقدم الفعل singt قبل auch.',
      },
    ],
  },

  {
    id: 'a2_94_sowohl_als_auch',
    order: 94,
    level: 'A2',
    category: 'konjunktionen',
    titleArabic: 'كلا … و',
    titleGerman: 'Sowohl … als auch',
    summaryArabic: 'يُستخدم الرابط المزدوج (sowohl ... als auch = كل من ... و... / سواء ... أم ...) للجمع المتساوي بين شيئين أو صفتين أو ظرفين — وبدون فاصلة بين جزأيه!',
    keyFormula: 'sowohl A als auch B  (بدون فاصلة!)  |  إذا ربط فاعلين مفردين: يأتي الفعل غالباً في صيغة الجمع!',
    explanationPoints: [
      {
        heading: '1) بدون فاصلة وبدون تغيير ترتيب الفعل',
        body: 'على عكس nicht nur ..., sondern auch التي تحتاج فاصلة قبل sondern، لا نضع فاصلة بين sowohl و als auch: Sie spricht sowohl Arabisch als auch Deutsch (تتحدث كلاً من العربية والألمانية).',
      },
      {
        heading: '2) تصريف الفعل عند ربط فاعلين مفردين',
        body: 'عندما يجمع القالب شخصين أو شيئين في موقع الفاعل (مثل: Sowohl der Lehrer als auch der Schüler)، يعاملان معاً كجمع فيأتي الفعل في صيغة الجمع عادةً: Sowohl mein Vater als auch meine Mutter arbeiten in Köln (كلاهما يعملان في كولونيا).',
      },
      {
        heading: '3) قيود الاستخدام: لا يربط جملتين كاملتين بفعلين مصرفين',
        body: 'يُفضّل استخدام sowohl ... als auch لربط الأسماء أو الصفات أو حروف الجر أو الظروف المتشابهة (sowohl im Sommer als auch im Winter)، وإذا أردت ربط جملتين بفعلين نستخدم nicht nur ..., sondern auch أو und.',
      },
    ],
    tables: [
      {
        titleArabic: 'استخدامات (sowohl … als auch) ومقارنتها مع القوالب الأخرى',
        headers: ['الموضع', 'المثال', 'ملاحظة دقيقة'],
        rows: [
          [{ text: 'ربط مفعولين / لغتين' }, { text: 'Ich mag sowohl Kaffee als auch Tee.', highlight: true }, { text: 'بدون فاصلة' }],
          [{ text: 'ربط فاعلين (فعل جمع!)' }, { text: 'Sowohl Ali als auch Sara kommen heute.', highlight: true }, { text: 'الفعل kommen في الجمع' }],
          [{ text: 'ربط صفتين أو ظرفين' }, { text: 'Das Wetter ist sowohl warm als auch sonnig.', highlight: true }, { text: 'تأكيد تحقق الصفتين معاً' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Die Stadt ist sowohl für junge Leute als auch für Familien sehr attraktiv.',
        arabic: 'المدينة جذابة جداً لكل من الشباب والعائلات على حد سواء.',
        highlightToken: 'sowohl für ... als auch für',
        grammarNote: 'حرف الجر für تكرر في الطرفين لتوضيح التوازي، وبدون فاصلة.',
        articleHint: 'die',
      },
      {
        german: 'Sowohl der Film als auch das Buch haben mir sehr gut gefallen.',
        arabic: 'أعجبني كل من الفيلم والكتاب كثيراً.',
        highlightToken: 'Sowohl ... als auch ... haben',
        grammarNote: 'رغم أن الفيلم مفرد والكتاب مفرد، فالجمع بينهما جعل المساعد haben في الجمع.',
        articleHint: 'der',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Er kauft sowohl ein Hemd, und auch eine Hose.',
        correct: 'Er kauft sowohl ein Hemd als auch eine Hose.',
        whyArabic: 'الشريك الثابت لـ sowohl هو als auch (كلمة als و auch، وليس und auch)، وبدون فاصلة.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['أداة_ربط'],
      keywords: ['sowohl', 'als', 'auch'],
      helperLabelArabic: 'أدوات ربط من قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أكمل القالب المزدوج بالشريك الصحيح:',
        sentenceWithBlank: 'In diesem Laden kann man sowohl bar ___ mit Karte bezahlen.',
        options: ['oder auch', 'als auch', 'sondern auch', 'noch'],
        correctIndex: 1,
        explanationArabic: 'ثنائي الجمع المتكافئ هو sowohl ... als auch.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'اختر التصريف الصحيح للفعل بعد فاعل مزدوج بـ (Sowohl ... als auch):',
        sentenceWithBlank: 'Sowohl mein Onkel als auch meine Tante ___ nächste Woche zu Besuch.',
        options: ['kommt', 'kommen', 'komme', 'gekommen'],
        correctIndex: 1,
        explanationArabic: 'الجمع بين شخصين بـ Sowohl ... als auch يعطي فاعلاً جمعاً (kommen).',
      },
    ],
  },

  // ==================== SECTION 9: SATZBAU (9) ====================
  {
    id: 'a2_95_hauptsatz_nebensatz',
    order: 95,
    level: 'A2',
    category: 'satzbau',
    titleArabic: 'الجملة الرئيسية والفرعية',
    titleGerman: 'Hauptsatz und Nebensatz',
    summaryArabic: 'تقوم الجملة الألمانية المركبة على التمييز الدقيق بين الجملة الرئيسية (Hauptsatz) التي تستقل بذاتها ويقف فعلها في الموقع الثاني، والجملة الفرعية (Nebensatz) التابعة التي يذهب فعلها إلى النهاية.',
    keyFormula: 'Hauptsatz: الفعل في الموقع 2  |  Nebensatz (weil, dass, wenn, ob, Relativsatz...): الفعل في النهاية + فاصلة إلزامية',
    explanationPoints: [
      {
        heading: '1) استقلال الجملة الرئيسية (Hauptsatz)',
        body: 'يمكن للجملة الرئيسية أن تقف وحدها وتعطي معنىً تاماً: Ich lerne Deutsch. وتُربط الجملتان الرئيسيتان بأدوات الموقع 0 (und, oder, aber, denn, sondern) حيث يظل الفعل في الموقع 2 في كلتيهما، أو بروابط الموقع 1 (deshalb, trotzdem, dann) حيث يليها الفعل فوراً.',
      },
      {
        heading: '2) تبعية الجملة الفرعية (Nebensatz)',
        body: 'لا تعطي الجملة الفرعية معنىً مكتملاً وحدها (..., weil ich in Berlin arbeiten möchte)، بل تحتاج إلى جملة رئيسية تسندها. وتبدأ إما بأداة ربط فرعية (Subjunktion: weil, dass, wenn, als, ob, obwohl, damit, bevor, während, bis, seitdem) أو بضمير وصل (der/die/das) أو أداة استفهام غير مباشرة (wo, wann, wie...).',
      },
      {
        heading: '3) الفاصلة إلزامية دائماً بين الرئيسية والفرعية',
        body: 'في الإملاء الألماني لا تُحذف الفاصلة أبداً بين جملة رئيسية وجملة فرعية، سواء بدأت بالرئيسية أو تقدمت الفرعية.',
      },
    ],
    tables: [
      {
        titleArabic: 'الفرق البنيوي بين الجملة الرئيسية والفرعية وأدواتهما',
        headers: ['المقارنة', 'الجملة الرئيسية (Hauptsatz)', 'الجملة الفرعية (Nebensatz)'],
        rows: [
          [{ text: 'الاستقلال بالمعنى' }, { text: 'تقف مستقلة وحدها' }, { text: 'تحتاج جملة رئيسية مكملة' }],
          [{ text: 'موقع الفعل المصرف' }, { text: 'الموقع الثاني (Position 2)', highlight: true }, { text: 'الموقع الأخير (Verbendstellung)', highlight: true }],
          [{ text: 'الأفعال المنفصلة' }, { text: 'تنفصل (Ich stehe früh auf)' }, { text: 'تلتحم آخراً (..., weil ich früh aufstehe)', highlight: true }],
          [{ text: 'الأدوات الشائعة' }, { text: 'und, aber, denn, oder / deshalb, dann' }, { text: 'weil, dass, wenn, als, ob, obwohl, damit, der/die/das' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Ich rufe dich heute Abend an, sobald ich zu Hause bin.',
        arabic: 'سأتصل بك مساء اليوم حالما أصل إلى البيت.',
        highlightToken: 'rufe ... an, sobald ... bin',
        grammarNote: 'الجملة الرئيسية فصلت anrufen، والجملة الفرعية بعد الفاصلة وضعت bin في النهاية.',
      },
      {
        german: 'Er hat das Fenster aufgemacht, weil es im Raum sehr warm war.',
        arabic: 'فتح النافذة لأن الجو كان دافئاً جداً في الغرفة.',
        highlightToken: 'hat ... aufgemacht, weil ... war',
        grammarNote: 'إطار Perfekt في الجملة الرئيسية، والفعل war في آخر الجملة الفرعية.',
        articleHint: 'das',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Wir wissen nicht ob das Büro heute geöffnet ist.',
        correct: 'Wir wissen nicht, ob das Büro heute geöffnet ist.',
        whyArabic: 'يجب وضع فاصلة قبل الجملة الفرعية (ob) لفصلها عن الجملة الرئيسية.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['أداة_ربط', 'فعل'],
      helperLabelArabic: 'أدوات ربط وأفعال من قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أي جملة من الآتي تُعد «جملة فرعية» (Nebensatz)؟',
        sentenceWithBlank: '___',
        options: [
          'Ich bin müde, denn ich habe viel gearbeitet.',
          'Ich bin müde. Deshalb gehe ich schlafen.',
          'Ich gehe schlafen, weil ich sehr müde bin.',
          'Ich bin müde und möchte heute früh schlafen.',
        ],
        correctIndex: 2,
        explanationArabic: 'الأداة weil تحول الجملة الثانية إلى جملة فرعية يذهب فعلها bin للنهاية.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'اختر الجملة المضبوطة نحوياً وترقيماً:',
        sentenceWithBlank: '___',
        options: [
          'Sie sagt dass sie morgen keine Zeit hat.',
          'Sie sagt, dass sie hat morgen keine Zeit.',
          'Sie sagt, dass sie morgen keine Zeit hat.',
          'Sie sagt, dass hat sie morgen keine Zeit.',
        ],
        correctIndex: 2,
        explanationArabic: 'فاصلة قبل dass + الفعل المصرف hat في نهاية الجملة الفرعية.',
      },
    ],
  },

  {
    id: 'a2_96_nebensatz_vor_hauptsatz',
    order: 96,
    level: 'A2',
    category: 'satzbau',
    titleArabic: 'تقديم الجملة الفرعية',
    titleGerman: 'Nebensatz vor dem Hauptsatz',
    summaryArabic: 'عندما تبدأ الجملة الألمانية بجملة فرعية (مثل Weil أو Wenn أو Als أو Obwohl)، تشغل الجملة الفرعية كلها «الموقع الأول» للجملة الكاملة، لذلك يقف الفعل المصرف للجملة الرئيسية مباشرةً بعد الفاصلة!',
    keyFormula: '[الجملة الفرعية كاملةً ... + فعل 1]  ,  + [فعل 2 (الجملة الرئيسية)] + الفاعل + ...  ←  قاعدة (فعل ، فعل)!',
    explanationPoints: [
      {
        heading: 'القاعدة الذهبية: «فعل ، فعل» (Verb – Komma – Verb)',
        body: 'في البداية تشغل الجملة الفرعية كلها الموقع الأول (Position 1)، إذن أي عنصر يلي الفاصلة هو الموقع الثاني (Position 2)! ولأن الموقع الثاني محجوز دائماً للفعل المصرف للجملة الرئيسية، يلتقي الفعلان وجهاً لوجه عند الفاصلة: Wenn du Zeit hast, kommst du mit. / Als ich ankam, regnete es.',
      },
      {
        heading: 'الخطأ الأكثر شيوعاً الذي يجب تجنبه',
        body: 'يقع كثيرون في خطأ وضع الفاعل بعد الفاصلة (Wenn es regnet, wir bleiben zu Hause ✗). الصواب: Wenn es regnet, bleiben wir zu Hause ✓ لأن جملة Wenn قد احتلت الموقع الأول مسبقاً!',
      },
      {
        heading: 'متى نقدم الجملة الفرعية في بداية الكلام؟',
        body: 'نقدم الجملة الفرعية غالباً للربط الزمني (Als..., Bevor..., Seitdem...) أو الشرطي (Wenn...) أو لإبراز السبب أو التناقض (Obwohl...) قبل ذكر النتيجة.',
      },
    ],
    tables: [
      {
        titleArabic: 'تحويل ترتيب الجمل وتطبيق قاعدة (فعل ، فعل)',
        headers: ['الرئيسية أولاً (الشكل العادي)', 'الفرعية أولاً (الموقع 1 ← فعل 2 بعد الفاصلة مباشرة!)'],
        rows: [
          [{ text: 'Ich bleibe im Bett, weil ich Fieber habe.' }, { text: 'Weil ich Fieber habe, bleibe ich im Bett.', highlight: true }],
          [{ text: 'Wir gehen ins Schwimmbad, wenn die Sonne scheint.' }, { text: 'Wenn die Sonne scheint, gehen wir ins Schwimmbad.', highlight: true }],
          [{ text: 'Er ging zur Arbeit, obwohl er krank war.' }, { text: 'Obwohl er krank war, ging er zur Arbeit.', highlight: true }],
          [{ text: 'Wir waren froh, als wir dich gesehen haben.' }, { text: 'Als wir dich gesehen haben, waren wir froh.', highlight: true }],
        ],
      },
    ],
    examples: [
      {
        german: 'Obwohl der Test ziemlich schwierig war, haben fast alle Teilnehmer gut abgeschnitten.',
        arabic: 'رغم أن الاختبار كان صعباً نوعاً ما، فقد حقق معظم المشاركين نتائج جيدة.',
        highlightToken: 'war, haben',
        grammarNote: 'انتهت الجملة الفرعية بـ war، فجاء الفعل المساعد haben مباشرة بعد الفاصلة.',
        articleHint: 'der',
      },
      {
        german: 'Bevor wir in den Urlaub fliegen, müssen wir noch die Koffer packen.',
        arabic: 'قبل أن نسافر في العطلة، علينا أن نحزم الحقائب.',
        highlightToken: 'fliegen, müssen',
        grammarNote: 'الالتقاء المثالي للفعلين عند الفاصلة (fliegen, müssen).',
        articleHint: 'plural',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Wenn ich nach Berlin komme, ich besuche das Brandenburger Tor.',
        correct: 'Wenn ich nach Berlin komme, besuche ich das Brandenburger Tor.',
        whyArabic: 'الجملة الفرعية احتلت الموقع الأول، لذلك يجب أن يقع الفعل besuche في الموقع الثاني مباشرة بعد الفاصلة قبل ich.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['أداة_ربط', 'فعل'],
      helperLabelArabic: 'أدوات ربط فرعية وأفعال من قاموسك للتدرب على التقديم',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أكمل الجملة الرئيسية بعد تقديم الجملة الفرعية (Weil...):',
        sentenceWithBlank: 'Weil der Drucker kaputt ist, ___ .',
        options: [
          'wir können nicht drucken',
          'können wir nicht drucken',
          'nicht drucken wir können',
          'wir nicht drucken können',
        ],
        correctIndex: 1,
        explanationArabic: 'تطبيق قاعدة (فعل ، فعل): يلي الفاصلة مباشرة الفعل المصرف können ثم الفاعل wir.',
      },
      {
        id: 'ex2',
        type: 'reorder',
        promptArabic: 'رتّب الجملة المبدوءة بجملة فرعية:',
        arabicMeaning: 'عندما أكون متعباً في المساء، أقرأ قليلاً.',
        tokens: ['Wenn', 'ich', 'abends', 'müde', 'bin,', 'lese', 'ich', 'ein', 'bisschen.'],
        correctSentence: 'Wenn ich abends müde bin, lese ich ein bisschen.',
        explanationArabic: 'بعد الفاصلة يأتي الفعل الرئيسي lese فوراً في الموقع الثاني قبل ich.',
      },
    ],
  },

  {
    id: 'a2_97_satzklammer_a2',
    order: 97,
    level: 'A2',
    category: 'satzbau',
    titleArabic: 'الإطار الفعلي للجملة',
    titleGerman: 'Satzklammer',
    summaryArabic: 'يُشكل الفعلان في الجملة الرئيسية الألمانية (المصرف في الموقع 2 وغير المصرف أو البادئة في النهاية) ما يشبه «قوسين» يضمان بينهما جميع تفاصيل الجملة (Mittelfeld).',
    keyFormula: 'Vorfeld (1)  +  [قوس الفتح: الفعل المصرف (2)]  +  Mittelfeld (الوسط)  +  [قوس الإغلاق: المصدر / Partizip II / البادئة]',
    explanationPoints: [
      {
        heading: 'الحالات الخمس التي تبني Satzklammer في A2',
        body: '1) الأفعال الناقصة: Ich [kann] heute gut [arbeiten]. 2) الماضي المركب Perfekt: Wir [haben] gestern viel [gelernt]. 3) المستقبل والمبني للمجهول (werden): Das Paket [wird] morgen [geliefert]. 4) الأفعال المنفصلة: Der Zug [fährt] um 8 Uhr [ab]. 5) التراكيب الثابتة: Ich [lade] dich zum Essen [ein] / Wir [gehen] heute [spazieren].',
      },
      {
        heading: 'ماذا يقع داخل القوسين (Mittelfeld)؟',
        body: 'يحتوي الوسط على الفاعل (إذا لم يأتِ أولاً)، المفعول به، الضمائر، الظروف الزمنية والمكانية (TeKaMoLo)، وأداة النفي nicht — كلها محصورة داخل الإطار الفعلي قبل الجزء الثاني من الفعل!',
      },
      {
        heading: 'ما الذي يُسمح بخروجه بعد القوس الثاني (Nachfeld) في A2؟',
        body: 'كقاعدة مريحة في السمع والكلام: جمل المقارنة بـ als / wie والجمل الفرعية تأتي غالباً خارج الإطار في النهاية (Nachfeld) لئلا تطول الجملة: Er hat heute schneller gearbeitet [als gestern] / Ich habe nicht gewusst, [dass du kommst].',
      },
    ],
    tables: [
      {
        titleArabic: 'نماذج الإطار الفعلي (Satzklammer) عبر الأزمنة والتراكيب',
        headers: ['التركيب', 'القوس 1 (الموقع 2)', 'الوسط (Mittelfeld)', 'القوس 2 (نهاية الجملة)'],
        rows: [
          [{ text: 'فعل منفصل' }, { text: 'steht', highlight: true }, { text: 'jeden Morgen um 6 Uhr' }, { text: 'auf.', highlight: true }],
          [{ text: 'فعل ناقص' }, { text: 'müssen', highlight: true }, { text: 'bis Freitag das Projekt' }, { text: 'beenden.', highlight: true }],
          [{ text: 'Perfekt' }, { text: 'habe', highlight: true }, { text: 'meinem Freund ein Buch' }, { text: 'geliehen.', highlight: true }],
          [{ text: 'Futur I / Passiv' }, { text: 'wird', highlight: true }, { text: 'die neue Straße im Mai' }, { text: 'eröffnet.', highlight: true }],
        ],
      },
    ],
    examples: [
      {
        german: 'Am Samstag haben wir mit unseren Freunden im Park ein Picknick gemacht.',
        arabic: 'يوم السبت أقمنا نزهة مع أصدقائنا في المنتزه.',
        highlightToken: 'haben ... gemacht',
        grammarNote: 'انفتح الإطار بـ haben في الموقع 2 وأُغلق بـ gemacht في آخر الجملة.',
        articleHint: 'das',
      },
      {
        german: 'Leider muss ich wegen der vielen Arbeit heute etwas länger im Büro bleiben.',
        arabic: 'للأسف يجب أن أبقى اليوم في المكتب وقتاً أطول قليلاً بسبب كثرة العمل.',
        highlightToken: 'muss ... bleiben',
        grammarNote: 'ظلت جميع التفاصيل (الفاعل، السبب، الزمان، المكان) داخل الإطار بين muss و bleiben.',
        articleHint: 'das',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich habe gekauft gestern im Supermarkt frisches Obst.',
        correct: 'Ich habe gestern im Supermarkt frisches Obst gekauft.',
        whyArabic: 'الماضي المركب يشكل إطاراً فعلياً؛ يجب أن يذهب التصريف الثالث gekauft إلى آخر الجملة بعد جميع المكملات.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['فعل'],
      helperLabelArabic: 'أفعال منفصلة ومركبة من قاموسك لبناء الإطار الفعلي',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر الجملة التي تطبق الإطار الفعلي (Satzklammer) بشكل صحيح:',
        sentenceWithBlank: '___',
        options: [
          'Er will besuchen nächste Woche seine Großeltern in Bonn.',
          'Er will nächste Woche seine Großeltern in Bonn besuchen.',
          'Er besuchen will nächste Woche seine Großeltern in Bonn.',
          'Er nächste Woche will seine Großeltern in Bonn besuchen.',
        ],
        correctIndex: 1,
        explanationArabic: 'المصدر besuchen يغلق الإطار الفعلي في آخر الجملة وتقع التفاصيل بين will و besuchen.',
      },
      {
        id: 'ex2',
        type: 'reorder',
        promptArabic: 'رتّب الجملة مع الفعل المنفصل:',
        arabicMeaning: 'سنرتب غداً كل الغرف بدقة.',
        tokens: ['Wir', 'räumen', 'morgen', 'alle', 'Zimmer', 'gründlich', 'auf.'],
        correctSentence: 'Wir räumen morgen alle Zimmer gründlich auf.',
        explanationArabic: 'ينفتح الإطار بـ räumen في الموقع 2 وتغلقه البادئة auf في نهاية الجملة.',
      },
    ],
  },

  {
    id: 'a2_98_tekamolo',
    order: 98,
    level: 'A2',
    category: 'satzbau',
    titleArabic: 'ترتيب الزمان والسبب والطريقة والمكان',
    titleGerman: 'TeKaMoLo',
    summaryArabic: 'يُلخّص المصطلح TeKaMoLo الترتيب الطبيعي والقياسي للظروف والمكملات داخل وسط الجملة الألمانية: الزمان أولاً (Temporal)، ثم السبب (Kausal)، ثم الطريقة (Modal)، وأخيراً المكان (Lokal).',
    keyFormula: 'Te (متى؟)  →  Ka (لماذا؟)  →  Mo (كيف؟ / مع من؟)  →  Lo (أين / إلى أين؟)',
    explanationPoints: [
      {
        heading: 'تفكيك حروف كلمة Te-Ka-Mo-Lo الأربعة',
        body: '• Te = Temporal (الزمان — Wann? / Wie lange?): heute, am Montag, um 9 Uhr.\n• Ka = Kausal (السبب — Warum? / Weshalb?): wegen des Regens, aus Zeitmangel.\n• Mo = Modal (الطريقة/الوسيلة/المرافق — Wie? / Womit? / Mit wem?): gern, mit dem Zug, mit Freunden.\n• Lo = Lokal (المكان/الاتجاه — Wo? / Wohin? / Woher?): im Büro, nach Berlin, zu Hause.',
      },
      {
        heading: 'ليس شرطاً وجود الأربعة معاً في جملة واحدة!',
        body: 'في معظم الجمل نجد عنصرين أو ثلاثة فقط (مثلاً الزمان والمكان: Ich fahre morgen [Te] nach Köln [Lo]، أو الزمان والطريقة والمكان: Ich fahre morgen [Te] mit dem Zug [Mo] nach Köln [Lo]). القاعدة تحفظ الترتيب النسبي بين ما وُجد منها.',
      },
      {
        heading: 'مرونة Vorfeld (الموقع الأول)',
        body: 'يمكن أخذ أي عنصر من TeKaMoLo ووضعه في الموقع الأول للتأكيد (غالباً الزمان مثل Morgen... أو السبب مثل Wegen des Regens...)، وما يتبقى في الوسط يظل مرتباً وفق TeKaMoLo!',
      },
    ],
    tables: [
      {
        titleArabic: 'تحليل جملة كاملة وفق قاعدة TeKaMoLo',
        headers: ['Te (Temporal - متى؟)', 'Ka (Kausal - لماذا؟)', 'Mo (Modal - كيف/بماذا؟)', 'Lo (Lokal - أين/إلى أين؟)'],
        rows: [
          [{ text: 'heute Morgen', highlight: true }, { text: 'wegen des Staus', highlight: true }, { text: 'lieber mit der S-Bahn', highlight: true }, { text: 'ins Büro', highlight: true }],
          [{ text: 'am Wochenende' }, { text: 'aus Müdigkeit' }, { text: 'gemütlich mit einem Buch' }, { text: 'auf dem Sofa' }],
          [{ text: 'im Sommer' }, { text: '— (غير موجود)' }, { text: 'mit meiner Familie' }, { text: 'nach Spanien' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Ich fahre heute (Te) wegen des Staus (Ka) lieber mit dem Fahrrad (Mo) zur Uni (Lo).',
        arabic: 'أذهب اليوم بسبب الزحام بالأحرى بالدراجة إلى الجامعة.',
        highlightToken: 'heute / wegen des Staus / mit dem Fahrrad / zur Uni',
        grammarNote: 'الترتيب القياسي الكامل للأربعة من الزمان حتى المكان.',
        articleHint: 'die',
      },
      {
        german: 'Wir haben am Samstag (Te) sehr fröhlich (Mo) bei meinen Eltern (Lo) gefeiert.',
        arabic: 'احتفلنا يوم السبت بسعادة غامرة عند والديّ.',
        highlightToken: 'am Samstag / sehr fröhlich / bei meinen Eltern',
        grammarNote: 'اجتمع هنا الزمان والطريقة والمكان بترتيب Te-Mo-Lo قبل gefeiert.',
        articleHint: 'plural',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Sie fliegt nach London am Freitag mit ihren Kollegen.',
        correct: 'Sie fliegt am Freitag mit ihren Kollegen nach London.',
        whyArabic: 'الترتيب الطبيعي يضع الزمان (am Freitag) ثم الطريقة/المرافق (mit ihren Kollegen) وأخيراً المكان (nach London).',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['ظرف', 'حرف_جر'],
      helperLabelArabic: 'ظروف الزمان والمكان وحروف الجر من قاموسك للتدرب على TeKaMoLo',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر الجملة المرتبة وفق قاعدة (TeKaMoLo):',
        sentenceWithBlank: '___',
        options: [
          'Er geht in den Park jeden Abend mit seinem Hund.',
          'Er geht jeden Abend mit seinem Hund in den Park.',
          'Er geht mit seinem Hund in den Park jeden Abend.',
          'Er geht in den Park mit seinem Hund jeden Abend.',
        ],
        correctIndex: 1,
        explanationArabic: 'الزمان (jeden Abend = Te) ثم المرافق/الطريقة (mit seinem Hund = Mo) ثم المكان (in den Park = Lo).',
      },
      {
        id: 'ex2',
        type: 'reorder',
        promptArabic: 'رتّب الجملة وفق TeKaMoLo:',
        arabicMeaning: 'سأسافر غداً بالقطار إلى هامبورغ.',
        tokens: ['Ich', 'fahre', 'morgen', 'mit', 'dem', 'Zug', 'nach', 'Hamburg.'],
        correctSentence: 'Ich fahre morgen mit dem Zug nach Hamburg.',
        explanationArabic: 'morgen (Te) ← mit dem Zug (Mo) ← nach Hamburg (Lo).',
      },
    ],
  },

  {
    id: 'a2_99_stellung_pronomen',
    order: 99,
    level: 'A2',
    category: 'satzbau',
    titleArabic: 'ترتيب الضمائر',
    titleGerman: 'Stellung der Pronomen',
    summaryArabic: 'تتمتع الضمائر الشخصية والانعكاسية بأولوية متقدمة في الجملة الألمانية: فهي تلتصق مباشرةً بعد الفعل المصرف، وتسبق الأسماء الظاهرة (حتى لو كان الاسم فاعلاً!)، ومع تتابع ضميرين يسبق ضمير النصب (Akk) ضمير الداتيف (Dat).',
    keyFormula: '1) الضمير قبل الاسم دائماً (حتى قبل الفاعل الاسمي في التقديم!)  |  2) ضميران مفعولان: Akkusativ ← Dativ',
    explanationPoints: [
      {
        heading: 'القاعدة الأولى: الضمير يسبق الاسم الظاهر دائماً',
        body: 'في جملة عادية قد نضع الفاعل أولاً: Morgen gibt mein Vater (الفاعل) mir (الضمير) das Geld. لكن إذا كان المفعول به ضميراً والفاعل اسماً ظاهراً بعد الفعل، يتقدم الضمير قبل الفاعل الاسمي غالباً! Morgen gibt es mir mein Vater / Gestern hat ihn mein Bruder besucht.',
      },
      {
        heading: 'القاعدة الثانية: ترتيب الضميرين المفعولين (Akkusativ قبل Dativ)',
        body: 'عند وجود ضمير شخصي في Akkusativ وآخر في Dativ، يقف ضمير النصب أولاً: Ich erkläre es (Akk) dir (Dat). / Wann zeigst du sie (Akk) uns (Dat)? (بعكس الأسماء الظاهرة تماماً حيث يسبق Dativ!).',
      },
      {
        heading: 'القاعدة الثالثة: الضمائر تسبق ظروف TeKaMoLo وأداة النفي nicht',
        body: 'لا نضع الضمير في آخر الجملة بعد الزمان أو المكان، بل يتقدم مباشرة بعد الفعل وقبل الزمان والمكان والنفي: Ich habe ihn gestern im Café gesehen (وليس: gestern im Café ihn).',
      },
    ],
    tables: [
      {
        titleArabic: 'مواقع الضمائر في الجملة الألمانية',
        headers: ['الحالة', 'الترتيب الصحيح', 'مثال'],
        rows: [
          [{ text: 'ضميران مفعولان (Akk + Dat)' }, { text: 'Akkusativ أولاً ← ثم Dativ', highlight: true }, { text: 'Sie schickt es (Akk) mir (Dat) morgen.' }],
          [{ text: 'ضمير + ظرف زمني/مكاني' }, { text: 'الضمير قبل الظرف و TeKaMoLo', highlight: true }, { text: 'Ich habe dich heute früh im Büro gesucht.' }],
          [{ text: 'ضمير + نفي nicht' }, { text: 'الضمير قبل nicht دائماً', highlight: true }, { text: 'Ich verstehe ihn leider nicht.' }],
          [{ text: 'ضمير + فاعل اسمي (بعد التقديم)' }, { text: 'الضمير قبل الفاعل الاسمي', highlight: true }, { text: 'Heute hat es meine Schwester gekocht.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Brauchst du mein Wörterbuch noch? – Nein, ich gebe es dir sofort zurück.',
        arabic: 'هل ما زلت بحاجة لقاموسي؟ – لا، سأعيده لك فوراً.',
        highlightToken: 'es dir sofort',
        grammarNote: 'ضمير النصب es سبق ضمير الداتيف dir، وكلاهما سبق الظرف الزمني sofort.',
        articleHint: 'das',
      },
      {
        german: 'Gestern hat sich meine Freundin über deinen Anruf sehr gefreut.',
        arabic: 'أمس فرحت صديقتي كثيراً باتصالك.',
        highlightToken: 'hat sich meine Freundin',
        grammarNote: 'الضمير الانعكاسي sich سبق الفاعل الاسمي (meine Freundin) مباشرة بعد الفعل.',
        articleHint: 'die',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich werde morgen im Kurs es dir erklären.',
        correct: 'Ich werde es dir morgen im Kurs erklären.',
        whyArabic: 'الضمائر (es dir) تتقدم إلى بداية Mittelfeld مباشرة بعد الفعل المصرف، وقبل الزمان والمكان.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['ضمير', 'فعل'],
      helperLabelArabic: 'ضمائر وأفعال من قاموسك للتدرب على ترتيب الضمائر',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر الجملة الصحيحة لترتيب الضمائر والظروف:',
        sentenceWithBlank: '___',
        options: [
          'Ich habe gestern ihn im Zug getroffen.',
          'Ich habe ihn gestern im Zug getroffen.',
          'Ich habe im Zug ihn gestern getroffen.',
          'Ich habe gestern im Zug ihn getroffen.',
        ],
        correctIndex: 1,
        explanationArabic: 'الضمير الشخصي ihn يقف مباشرة بعد الفعل المساعد habe وقبل الظروف.',
      },
      {
        id: 'ex2',
        type: 'reorder',
        promptArabic: 'رتّب الجملة مع ضميري المفعول وظرف الزمان:',
        arabicMeaning: 'سأرسلها له في المساء.',
        tokens: ['Ich', 'schicke', 'sie', 'ihm', 'am', 'Abend.'],
        correctSentence: 'Ich schicke sie ihm am Abend.',
        explanationArabic: 'ضمير النصب sie يسبق ضمير الداتيف ihm، وكلاهما يسبق الظرف الزمني am Abend.',
      },
    ],
  },

  {
    id: 'a2_100_stellung_objekte',
    order: 100,
    level: 'A2',
    category: 'satzbau',
    titleArabic: 'ترتيب المفعولات',
    titleGerman: 'Stellung der Objekte',
    summaryArabic: 'يُنظّم ترتيب المفعولات داخل الجملة الألمانية علاقةَ المفعول الشخصي (Dativ) والمفعول الشيئي (Akkusativ) وموقعهما بالنسبة لعناصر TeKaMoLo والنفي.',
    keyFormula: '1) اسمان: Dativ ← Akkusativ (غالباً بعد الزمن)  |  2) إذا كان المفعول نكرة أو معلوماً جديداً يتأخر لنهاية الوسط قرب الفعل',
    explanationPoints: [
      {
        heading: 'أين تقع المفعولات الاسمية داخل TeKaMoLo؟',
        body: 'بصورة عامة: المفعولات المعرفة (مثل meinem Chef أو den Brief) تأتي قبل الظروف أو بعد الزمن مباشرة، بينما الأسماء النكرة أو الجديدة (ein Geschenk) تأتي بعد الظروف قرب نهاية الجملة لأنها تحمل المعلومة الجديدة! مثال: Ich kaufe heute (Te) in der Stadt (Lo) ein Geschenk (Akk نكرة جديد) — أو بعد الزمن: Ich bringe meinem Kollegen (Dat معرفة) morgen (Te) die Unterlagen (Akk) mit.',
      },
      {
        heading: 'الترتيب القياسي للمفعولين غير الضميريين',
        body: 'دائماً: مفعول الداتيف (الشخص: dem Kunden) يسبق مفعول الأكوزاتيف (الشيء: die Rechnung). مثل: Der Kellner bringt dem Gast die Speisekarte.',
      },
      {
        heading: 'المفعول الذي يدخل في جملة فرعية (Verbendstellung)',
        body: 'عندما تنتقل هذه الجملة لتصبح جملة فرعية، يبقى نفس ترتيب المفعولات والضمائر داخلها تماماً قبل ذهاب الفعل إلى النهاية: ..., weil ich es meinem Bruder gegeben habe / ..., weil ich meinem Bruder das Buch gegeben habe.',
      },
    ],
    tables: [
      {
        titleArabic: 'مقارنة ترتيب المفعولات الاسمية والمعرفة/النكرة',
        headers: ['الحالة', 'القاعدة', 'مثال'],
        rows: [
          [{ text: 'مفعولان اسمان (Dat + Akk)' }, { text: 'Dativ قبل Akkusativ' }, { text: 'Ich schreibe meiner Freundin eine Karte.', highlight: true }],
          [{ text: 'مفعول معرفة مع ظروف' }, { text: 'المفعول المعرفة يتقدم بعد الفعل/الزمن' }, { text: 'Ich habe den Brief heute früh abgeschickt.' }],
          [{ text: 'مفعول نكرة (معلومة جديدة)' }, { text: 'يتأخر بعد الظروف قرب نهاية الإطار', highlight: true }, { text: 'Ich habe heute in der Stadt einen Mantel gekauft.', highlight: true }],
        ],
      },
    ],
    examples: [
      {
        german: 'Die Firma hat allen Mitarbeitern letzte Woche eine wichtige E-Mail geschickt.',
        arabic: 'أرسلت الشركة لجميع الموظفين الأسبوع الماضي بريداً إلكترونياً مهماً.',
        highlightToken: 'allen Mitarbeitern / eine wichtige E-Mail',
        grammarNote: 'تقدم مفعول Dativ المعرف (allen Mitarbeitern) وتأخر مفعول Akkusativ النكرة (eine wichtige E-Mail).',
        articleHint: 'plural',
      },
      {
        german: 'Kannst du deinem Nachbarn bitte morgen das Werkzeug zurückgeben?',
        arabic: 'هل يمكنك إعادة الأداة لجارك غداً من فضلك؟',
        highlightToken: 'deinem Nachbarn / das Werkzeug',
        grammarNote: 'Dativ الشخصي أولاً، ثم الظروف، ثم Akkusativ الشيئي قبل المصدر.',
        articleHint: 'der',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Der Lehrer erklärt die Aufgabe den Kindern.',
        correct: 'Der Lehrer erklärt den Kindern die Aufgabe.',
        whyArabic: 'الترتيب الطبيعي المحايد لمفعولين اسميين هو Dativ (den Kindern) ثم Akkusativ (die Aufgabe).',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['فعل', 'اسم'],
      helperLabelArabic: 'أفعال وأسماء من قاموسك لبناء جمل متعددة المفعولات',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر الترتيب الطبيعي المحايد للجملة ذات المفعولين:',
        sentenceWithBlank: '___',
        options: [
          'Ich schenke eine Blume meiner Mutter.',
          'Ich schenke meiner Mutter eine Blume.',
          'Meiner Mutter eine Blume ich schenke.',
          'Ich meine Mutter eine Blume schenke.',
        ],
        correctIndex: 1,
        explanationArabic: 'مع الاسمين الظاهرين يسبق مفعول الداتيف (meiner Mutter) مفعول الأكوزاتيف (eine Blume).',
      },
      {
        id: 'ex2',
        type: 'reorder',
        promptArabic: 'رتّب الجملة في نهاية جملة فرعية مع مفعولين:',
        arabicMeaning: '... لأنني سأشتري غداً في المركز التجاري معطفاً جديداً.',
        tokens: ['...,', 'weil', 'ich', 'morgen', 'im', 'Zentrum', 'einen', 'neuen', 'Mantel', 'kaufe.'],
        correctSentence: '..., weil ich morgen im Zentrum einen neuen Mantel kaufe.',
        explanationArabic: 'يأتي الزمان والمكان ثم المفعول النكرة الجديد ثم الفعل في النهاية.',
      },
    ],
  },

  {
    id: 'a2_101_stellung_nicht',
    order: 101,
    level: 'A2',
    category: 'satzbau',
    titleArabic: 'موقع أداة النفي',
    titleGerman: 'Stellung von nicht',
    summaryArabic: 'يعتمد موضع أداة النفي nicht في مستوى A2 على نوع النفي: في نفي الجملة بأكملها (Satznegation) تقترب nicht من النهاية لكنها تسبق الصفات والمكملات الفعلية والجزء الثاني من الفعل؛ أما في النفي الجزئي فتوضع مباشرةً قبل الكلمة المنفية.',
    keyFormula: '1) نفي جملة: بعد المفعولات والزمان  |  2) لكن دائماً قبل: الصفة الخبرية، الظرف المكاني/الاتجاهي، الجار والمجرور المرتبط بالفعل، والجزء الثاني من الفعل',
    explanationPoints: [
      {
        heading: 'متى تقف nicht في نهاية الجملة تماماً؟',
        body: 'عند وجود فعل واحد فقط ومعه فاعل ومفعول معرفة أو ظروف زمنية فقط: Ich verstehe die Frage nicht / Er besucht uns heute nicht. هنا لا يوجد بعد nicht جزء ثانٍ من الفعل ولا صفة ولا مكان مرتبط بالفعل.',
      },
      {
        heading: 'متى تقف nicht قبل النهاية (القائمة الذهبية التي تسبقها nicht دائماً!)',
        body: 'تقف nicht دائماً **قبل** العناصر التالية:\n1) الجزء الثاني من الفعل (المصدر / Partizip II / البادئة): Ich habe das Buch nicht gelesen / Ich rufe heute nicht an.\n2) الصفات الخبرية والأسماء مع sein/werden: Das Wetter ist heute nicht kalt / Er ist nicht mein Bruder.\n3) المكان والاتجاه المرتبطين بالفعل: Wir wohnen nicht in München / Sie fährt morgen nicht nach Berlin.\n4) حروف الجر الثابتة للأفعال: Ich interessiere mich nicht für Fußball.',
      },
      {
        heading: 'النفي الجزئي (Sondernegation): قبل العنصر المنفي مباشرة مع بديل بـ sondern',
        body: 'عندما تنفي عنصراً محدداً فقط وتصححه: Wir fahren nicht morgen, sondern übermorgen (ليس غداً، بل بعد غد)، Ich treffe nicht dich, sondern deinen Bruder.',
      },
    ],
    tables: [
      {
        titleArabic: 'قواعد موضع nicht في الجملة (نفي كامل مقابل جزئي)',
        headers: ['العنصر في الجملة', 'موضع nicht', 'مثال دقيق'],
        rows: [
          [{ text: 'فعل واحد + مفعول به فقط' }, { text: 'في نهاية الجملة' }, { text: 'Ich kaufe das Kleid nicht.', highlight: true }],
          [{ text: 'فعل مركب (Perfekt / Modalverb / منفصل)' }, { text: 'قبل الجزء الثاني من الفعل مباشرة', highlight: true }, { text: 'Ich habe den Film nicht gesehen.', highlight: true }],
          [{ text: 'صفة خبرية أو جار ومجرور مكاني' }, { text: 'قبل الصفة أو المكان مباشرة', highlight: true }, { text: 'Sie kommt heute nicht zur Party.', highlight: true }],
          [{ text: 'الزمان (heute, oft, lange)' }, { text: 'بعد الزمان المحدد غالباً', highlight: true }, { text: 'Er arbeitet am Sonntag nicht.' }],
          [{ text: 'نفي جزئي (مع sondern)' }, { text: 'مباشرة قبل الكلمة المنفية', highlight: true }, { text: 'Wir fliegen nicht nach Rom, sondern nach Madrid.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Leider kann ich morgen Abend nicht mit meinen Freunden ins Kino gehen.',
        arabic: 'للأسف لا أستطيع غداً مساءً الذهاب مع أصدقائي إلى السينما.',
        highlightToken: 'nicht mit meinen Freunden ins Kino gehen',
        grammarNote: 'جاءت nicht بعد الظرف الزمني (morgen Abend) وقبل الوجهة والمصدر.',
        articleHint: 'das',
      },
      {
        german: 'Ich habe mich gestern nicht über das Wetter geärgert, sondern über den Stau.',
        arabic: 'لم أنزعج أمس من الطقس، بل من الازدحام المروري.',
        highlightToken: 'nicht über das Wetter',
        grammarNote: 'وقعت nicht مباشرة قبل التركيب الحرفي الذي ينفيه ثم صححه بـ sondern.',
        articleHint: 'der',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich habe gelesen das Buch nicht.',
        correct: 'Ich habe das Buch nicht gelesen.',
        whyArabic: 'nicht تأتي داخل الإطار الفعلي قبل التصريف الثالث gelesen وليس بعده.',
      },
      {
        wrong: 'Wir wohnen in Berlin nicht.',
        correct: 'Wir wohnen nicht in Berlin.',
        whyArabic: 'مع المكان المرتبط بـ wohnen تأتي nicht قبل العبارة المكانية (nicht in Berlin).',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['ظرف', 'فعل'],
      keywords: ['nicht'],
      helperLabelArabic: 'أفعال وظروف من قاموسك للتدرب على موضع nicht الدقيق',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر الموضع الصحيح لأداة النفي (nicht) في جملة تحتوي على صفة خبرية:',
        sentenceWithBlank: '___',
        options: [
          'Diese Aufgabe ist leicht nicht heute.',
          'Diese Aufgabe ist heute leicht nicht.',
          'Diese Aufgabe ist heute nicht leicht.',
          'Nicht diese Aufgabe ist heute leicht.',
        ],
        correctIndex: 2,
        explanationArabic: 'تقف nicht بعد الظرف الزمني (heute) ومباشرةً قبل الصفة الخبرية (leicht).',
      },
      {
        id: 'ex2',
        type: 'reorder',
        promptArabic: 'رتّب الجملة المنفية في زمن Perfekt:',
        arabicMeaning: 'لم أفهم هذه القاعدة جيداً بالأمس.',
        tokens: ['Ich', 'habe', 'diese', 'Regel', 'gestern', 'nicht', 'gut', 'verstanden.'],
        correctSentence: 'Ich habe diese Regel gestern nicht gut verstanden.',
        explanationArabic: 'تقع nicht بعد المفعول المعرفة والزمان وقبل الظرف الكيفي gut والمصدر/التصريف الثالث verstanden.',
      },
    ],
  },

  {
    id: 'a2_102_infinitivsatz',
    order: 102,
    level: 'A2',
    category: 'satzbau',
    titleArabic: 'الجملة المصدرية',
    titleGerman: 'Infinitivsatz',
    summaryArabic: 'تختصر الجملة المصدرية (Infinitivsatz) جملة فرعية كاملة دون الحاجة لتكرار الفاعل أو تصريف الفعل، وتُبنى باستخدام zu + Infinitiv أو مع الأدوات المركبة um ... zu، ohne ... zu، و (an)statt ... zu.',
    keyFormula: 'جملة رئيسية + , + (um / ohne / statt) + ... + zu + Infinitiv (أو مع منفصل: بادئة + zu + فعل)',
    explanationPoints: [
      {
        heading: 'الأنواع الأربعة للجمل المصدرية في مستوى A2',
        body: '1) zu + Infinitiv (بعد أفعال وتراكيب مثل versuchen, hoffen, Es ist wichtig): Ich versuche, pünktlich zu sein.\n2) um ... zu + Infinitiv (للغاية والهدف = لكي): Ich lerne, um eine gute Arbeit zu finden.\n3) ohne ... zu + Infinitiv (للحال المنفي = بدون أن): Er ging weg, ohne ein Wort zu sagen.\n4) statt / anstatt ... zu + Infinitiv (للاستبدال = بدلاً من أن): Statt zu lernen, spielt er Videospiele.',
      },
      {
        heading: 'الشرط الذهبي الوحيد للجملة المصدرية',
        body: 'بما أنه لا يوجد فاعل مذكور ولا فعل مصرف داخل الجملة المصدرية، يجب أن يكون الفاعل المقصود هو نفسه فاعل الجملة الرئيسية (أو مفهوماً من سياق المخاطب مثل: Ich rate dir, mehr zu schlafen). إذا اختلف الفاعلان تماماً نلجأ لـ dass / damit / ohne dass / statt dass.',
      },
      {
        heading: 'لا تنسَ وضع الفاصلة والأفعال المنفصلة',
        body: 'نضع فاصلة دائماً قبل um / ohne / statt (وقبل جمل zu الطويلة). وفي الفعل المنفصل تدخل zu داخل الكلمة: ohne mich anzurufen (دون أن يتصل بي)، statt fernzusehen (بدلاً من مشاهدة التلفاز).',
      },
    ],
    tables: [
      {
        titleArabic: 'مقارنة الأدوات الأربع للجملة المصدرية (Infinitivsatz) في A2',
        headers: ['الأداة', 'المعنى', 'مثال تطبيقي'],
        rows: [
          [{ text: 'zu + Infinitiv', highlight: true }, { text: 'أن / الـ مصدر' }, { text: 'Ich habe vergessen, die Tür abzuschließen.' }],
          [{ text: 'um ... zu + Infinitiv', highlight: true }, { text: 'لكي / من أجل أن (هدف)' }, { text: 'Sie fährt nach Bonn, um ihre Tante zu besuchen.' }],
          [{ text: 'ohne ... zu + Infinitiv', highlight: true }, { text: 'بدون أن' }, { text: 'Er verließ das Zimmer, ohne Tschüss zu sagen.' }],
          [{ text: '(an)statt ... zu + Infinitiv', highlight: true }, { text: 'بدلاً من أن' }, { text: 'Statt zu arbeiten, schaut er aus dem Fenster.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Er hat den Text unterschrieben, ohne ihn vorher genau zu lesen.',
        arabic: 'وقّع على النص بدون أن يقرأه بدقة مسبقاً.',
        highlightToken: ', ohne ... zu lesen',
        grammarNote: 'فاعل الجملتين واحد (er)، واستُخدمت ohne ... zu لنفي قيامه بالقراءة.',
        articleHint: 'der',
      },
      {
        german: 'Statt am Wochenende zu Hause zu sitzen, machen wir lieber einen Ausflug.',
        arabic: 'بدلاً من أن نجلس في البيت في عطلة نهاية الأسبوع، نفضل القيام بنزهة.',
        highlightToken: 'Statt ... zu sitzen,',
        grammarNote: 'يمكن تقديم الجملة المصدرية في البداية مثل الجمل الفرعية، يليها الفعل الرئيسي machen مباشرة بعد الفاصلة.',
        articleHint: 'das',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Sie ging aus der Wohnung, ohne die Tür zu abschließen.',
        correct: 'Sie ging aus der Wohnung, ohne die Tür abzuschließen.',
        whyArabic: 'abschließen فعل منفصل؛ لذا تدخل zu بين ab و schließen لتصبح كلمة واحدة: abzuschließen.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['فعل', 'أداة_ربط'],
      keywords: ['ohne', 'statt', 'um'],
      helperLabelArabic: 'أفعال وأدوات من قاموسك لبناء الجمل المصدرية',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر الأداة المصدرية الصحيحة للمعنى «بدون أن»:',
        sentenceWithBlank: 'Mein Nachbar ging heute aus dem Haus, ___ ein Wort zu sagen.',
        options: ['um', 'ohne', 'statt', 'damit'],
        correctIndex: 1,
        explanationArabic: 'المعنى «دون أن ينطق بكلمة» يتطلب ohne ... zu.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'اختر التركيب الصحيح بمعنى «بدلاً من مشاهدة التلفاز (fernsehen)»:',
        sentenceWithBlank: '___, sollten wir lieber spazieren gehen.',
        options: [
          'Statt zu fernsehen',
          'Statt fernzusehen',
          'Ohne fernsehen zu',
          'Um fernzusehen',
        ],
        correctIndex: 1,
        explanationArabic: 'fernsehen فعل منفصل، فتدخل zu بين البادئة fern و sehen في كلمة واحدة: fernzusehen.',
      },
    ],
  },

  {
    id: 'a2_103_um_zu',
    order: 103,
    level: 'A2',
    category: 'satzbau',
    titleArabic: 'التعبير عن الهدف باستخدام لكي',
    titleGerman: 'Um … zu',
    summaryArabic: 'يُعد القالب المصدري (um ... zu + Infinitiv) الأسلوب الأشهر في الألمانية للتعبير عن الغاية أو الهدف (Wozu?) عندما يكون الفاعل في الجملتين واحداً تماماً.',
    keyFormula: 'جملة رئيسية + , + um + (مكملات المفعول والظرف) + zu + Infinitiv (المصدر في النهاية)  ←  نفس الفاعل فقط!',
    explanationPoints: [
      {
        heading: 'شرط الإلزام: وحدة الفاعل (Subjektidentität)',
        body: 'لكي تستعمل um ... zu، يجب أن يكون الشخص الذي يريد تحقيق الهدف هو نفسه الذي يقوم بالفعل الأول: Ich lerne Deutsch, um in Deutschland zu studieren (أنا أتعلم لكي أدرس أنا). إذا اختلف الفاعلان (أنا أعطيك المال لكي تشتري أنت)، يُمنع um ... zu ونستخدم damit!',
      },
      {
        heading: 'موقع um و zu و الفاصلة',
        body: 'نضع فاصلة دائماً قبل um. تأتي um في أول جملة الهدف، ثم تأتي المفعولات والظروف في الوسط، وتقف zu قبل المصدر في آخر نقطة من الجملة (أو بين جزأي الفعل المنفصل مثل um früh aufzustehen).',
      },
      {
        heading: 'تقديم um ... zu في بداية الجملة للتأكيد على الهدف',
        body: 'يجوز تماماً البدء بالهدف لإبرازه: Um fit zu bleiben, jogge ich dreimal pro Woche (لكي أبقى بصحة جيدة، أركض ثلاث مرات أسبوعياً). لاحظ أن الفعل الرئيسي jogge يأتي مباشرة بعد الفاصلة!',
      },
    ],
    tables: [
      {
        titleArabic: 'أمثلة نموذجية لقالب الهدف (um … zu) ومقارنته بـ damit',
        headers: ['السؤال (Wozu? لماذا؟)', 'الإجابة بـ um … zu (نفس الفاعل)', 'ملاحظة'],
        rows: [
          [{ text: 'Wozu sparst du Geld?' }, { text: 'Ich spare Geld, um mir ein Auto zu kaufen.', highlight: true }, { text: 'الفاعل هو ich في الحالتين' }],
          [{ text: 'Wozu gehst du in die Bibliothek?' }, { text: 'Ich gehe dorthin, um in Ruhe zu lernen.', highlight: true }, { text: 'المفعول والظرف بين um و zu' }],
          [{ text: 'Wozu stellt man den Wecker?' }, { text: 'Um morgens pünktlich aufzustehen, stelle ich ihn.', highlight: true }, { text: 'فعل منفصل + تقديم للهدف في البداية' }],
          [{ text: 'عند اختلاف الفاعلين (مقارنة)' }, { text: 'Ich rufe an, damit du Bescheid weißt.', highlight: true }, { text: 'هنا damit لأن الفاعل تغيّر (ich ≠ du)' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Sie geht in den Supermarkt, um frisches Obst und Gemüse einzukaufen.',
        arabic: 'تذهب إلى السوبرماركت لكي تتسوق فاكهةً وخضروات طازجة.',
        highlightToken: ', um ... einzukaufen',
        grammarNote: 'الفاعل واحد (Sie)، و einkaufen فعل منفصل اندمجت معه zu لتصبح einzukaufen.',
        articleHint: 'das',
      },
      {
        german: 'Um keine Fehler zu machen, liest er den Brief noch einmal langsam durch.',
        arabic: 'لكي لا يرتكب أي أخطاء، يقرأ الرسالة مرة أخرى ببطء.',
        highlightToken: 'Um keine Fehler zu machen, liest',
        grammarNote: 'تقديم جملة um ... zu في الموقع الأول وضع الفعل liest مباشرة بعد الفاصلة.',
        articleHint: 'plural',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich fahre nach München, um ich meine Freunde besuchen.',
        correct: 'Ich fahre nach München, um meine Freunde zu besuchen.',
        whyArabic: 'لا نذكر الفاعل (ich) داخل جملة um ... zu إطلاقاً، ولا بد من وضع zu قبل المصدر في النهاية.',
      },
      {
        wrong: 'Der Lehrer spricht laut, um die Studenten alles zu verstehen.',
        correct: 'Der Lehrer spricht laut, damit die Studenten alles verstehen.',
        whyArabic: 'بسبب اختلاف الفاعلين (المعلم ≠ الطلاب) لا يجوز استخدام um ... zu، بل damit.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['فعل', 'أداة_ربط'],
      keywords: ['um', 'damit'],
      helperLabelArabic: 'أفعال من قاموسك لبناء جمل الهدف باستخدام um ... zu',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أكمل جملة الهدف لنفس الفاعل بالفعل (buchen - يحجز):',
        sentenceWithBlank: 'Wir gehen ins Reisebüro, um unseren Flug ___ .',
        options: ['buchen', 'zu buchen', 'gebucht', 'damit buchen'],
        correctIndex: 1,
        explanationArabic: 'في قالب الهدف (um ... zu) يأتي المصدر بعد zu في النهاية: zu buchen.',
      },
      {
        id: 'ex2',
        type: 'reorder',
        promptArabic: 'رتّب جملة الهدف المبدوءة بـ Um:',
        arabicMeaning: 'لكي أفهم كل شيء جيداً، أجلس في الصف الأول.',
        tokens: ['Um', 'alles', 'gut', 'zu', 'verstehen,', 'sitze', 'ich', 'in', 'der', 'ersten', 'Reihe.'],
        correctSentence: 'Um alles gut zu verstehen, sitze ich in der ersten Reihe.',
        explanationArabic: 'تنتهي جملة الهدف بـ zu verstehen، ويتبع الفاصلة الفعل الرئيسي sitze مباشرة.',
      },
    ],
  },
];
