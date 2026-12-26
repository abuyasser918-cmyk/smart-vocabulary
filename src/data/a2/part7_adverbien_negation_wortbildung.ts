import type { GrammarLesson } from '../../types/grammar';

export const A2_PART7_LESSONS: GrammarLesson[] = [
  // ==================== SECTION 10: ADVERBIEN (10) ====================
  {
    id: 'a2_104_pronominaladverbien_da',
    order: 104,
    level: 'A2',
    category: 'adverbien',
    titleArabic: 'ظروف مثل damit, dafür, darauf',
    titleGerman: 'Pronominaladverbien mit da-',
    summaryArabic: 'نستخدم الظروف الضميرية المبدوءة بـ da- أو dar- مع حرف الجر (مثل damit, dafür, darauf, daran) للإشارة إلى **أشياء أو جمل كاملة** سبق ذكرها — ولا نستخدمها أبداً للإشارة إلى الأشخاص!',
    keyFormula: 'للأشياء والأفكار: da(r) + حرف الجر (damit, darauf, darüber)  |  للأشخاص وجوباً: حرف الجر + الضمير (mit ihm, auf sie)',
    explanationPoints: [
      {
        heading: 'القاعدة الإملائية: متى نضيف حرف -r-؟',
        body: 'نضع da مباشرةً قبل حرف الجر الذي يبدأ بحرف ساكن (da + mit = damit، da + für = dafür، da + von = davon، da + nach = danach). أما إذا بدأ حرف الجر بحرف علة (a, e, i, o, u, ü)، فنفصل بحرف -r- لتسهيل النطق: da + r + auf = darauf، daran، darüber، darum، daraus، darin.',
      },
      {
        heading: 'التمييز الصارم بين الأشياء والأشخاص',
        body: '• عن شيء أو جملة: Wartest du auf den Bus? – Ja, ich warte darauf (أو على حدث: Ich freue mich darauf, dich zu sehen!). • عن شخص: Wartest du auf deinen Freund? – Ja, ich warte auf ihn (ممنوع قول: ich warte darauf للشخص!).',
      },
      {
        heading: 'تمهيد الجمل الفرعية والمصدرية بـ da(r)-',
        body: 'في مستوى A2 يكثر وضع darauf أو daran في الجملة الأولى كإشارة استباقية لجملة dass أو zu في الجملة الثانية: Ich freue mich darauf, dass du kommst / Ich denke oft daran, eine Reise zu machen.',
      },
    ],
    tables: [
      {
        titleArabic: 'جدول الظروف الضميرية da(r)- مقابل الإشارة للأشخاص',
        headers: ['الفعل + حرف الجر', 'عن شيء / فكرة (da(r)-)', 'عن شخص (حرف جر + ضمير)'],
        rows: [
          [{ text: 'warten auf + Akk' }, { text: 'Ich warte darauf (على الباص مثلاً).', highlight: true }, { text: 'Ich warte auf ihn / sie (عليه/عليها).' }],
          [{ text: 'denken an + Akk' }, { text: 'Ich denke oft daran (في الأمر).', highlight: true }, { text: 'Ich denke oft an dich / an sie (فيك).' }],
          [{ text: 'sich freuen über + Akk' }, { text: 'Ich freue mich darüber (بالهدية/الخبر).', highlight: true }, { text: 'Ich freue mich über euch.' }],
          [{ text: 'träumen von + Dat / danken für' }, { text: 'davon / dafür', highlight: true }, { text: 'von ihm / für sie' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Hast du dich schon für den Kurs angemeldet? – Nein, ich kümmere mich heute darum.',
        arabic: 'هل سجلتَ بالفعل في الدورة؟ – لا، سأهتم بذلك الأمر اليوم.',
        highlightToken: 'darum',
        grammarNote: 'sich kümmern um + شيء (الدورة) ← أخذت dar + um = darum.',
        articleHint: 'der',
      },
      {
        german: 'Ich habe ein neues Wörterbuch gekauft. Damit kann ich viel schneller lernen.',
        arabic: 'اشتريتُ قاموساً جديداً. به أستطيع التعلم بسرعة أكبر بكثير.',
        highlightToken: 'Damit',
        grammarNote: 'إشارة للقاموس (شيء) مع حرف الجر mit ← damit في الموقع الأول.',
        articleHint: 'das',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Das ist mein Bruder. Ich spreche oft damit / darüber (عن الشخص).',
        correct: 'Das ist mein Bruder. Ich spreche oft mit ihm / über ihn.',
        whyArabic: 'ظروف da(r)- تُستخدم للأشياء والأفكار فقط، ومع الأشخاص نستخدم حرف الجر + الضمير الشخصي المناسب.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['ظرف', 'حرف_جر'],
      keywords: ['damit', 'dafür', 'darauf', 'daran', 'darüber', 'davon'],
      helperLabelArabic: 'ظروف وحروف جر من قاموسك لبناء da(r)-',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أكمل الجملة بالإشارة إلى شيء (den Ausflug - النزهة) مع الفعل (sich freuen auf):',
        sentenceWithBlank: 'Am Sonntag machen wir einen Ausflug. Wir freuen uns schon sehr ___ .',
        options: ['auf ihn', 'darauf', 'dafür', 'auf es'],
        correctIndex: 1,
        explanationArabic: 'الرحلة شيء/حدث غير عاقل، ومع حرف الجر auf نضيف r للربط: darauf.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'اختر الصيغة الصحيحة عند الإشارة إلى شخص (meine Mutter) مع (sprechen mit):',
        sentenceWithBlank: 'Meine Mutter ruft oft an, und ich spreche gern ___ .',
        options: ['damit', 'mit ihr', 'dabei', 'mit sie'],
        correctIndex: 1,
        explanationArabic: 'الأم شخص، ومع mit نستخدم الداتيف المؤنث: mit ihr (وليس damit).',
      },
    ],
  },

  {
    id: 'a2_105_fragewoerter_wo',
    order: 105,
    level: 'A2',
    category: 'adverbien',
    titleArabic: 'أدوات مثل womit, wofür, worauf',
    titleGerman: 'Fragewörter mit wo-',
    summaryArabic: 'نستخدم أدوات الاستفهام المركبة من wo(r)- + حرف الجر (مثل womit, wofür, worauf, worüber, wovon) للسؤال عن **الأشياء والأحداث والأفكار** المرتبطة بأفعال ذات حروف جر.',
    keyFormula: 'السؤال عن شيء: wo(r) + حرف الجر (Worauf wartest du?)  |  السؤال عن شخص: حرف الجر + wen / wem (Auf wen wartest du?)',
    explanationPoints: [
      {
        heading: 'قاعدة الـ -r- مع الحروف المتحركة',
        body: 'مثل da(r)- تماماً، نصل wo بحرف الجر مباشرةً إذا بدأ بساكن (womit, wofür, wovon, wonach, wobei)، ونضيف حرف -r- إذا بدأ حرف الجر بحرف علة: worauf (على ماذا)، woran (فيمَ)، worüber (عمّا)، worum (حول ماذا).',
      },
      {
        heading: 'الفرق الحاسم في السؤال: شيء مقابل شخص!',
        body: '• عن شيء: Womit fährst du zur Arbeit? (بماذا تسافر؟ – بالقطار) / Worüber sprecht ihr? (عمَّ تتحدثون؟ – عن الفيلم).\n• عن شخص: Mit wem fährst du? (مع من تسافر؟ – مع أخي) / Über wen sprecht ihr? (عن من تتحدثون؟ – عن المدير). هنا نُعرب wen (Akk) أو wem (Dat) حسب حرف الجر!',
      },
      {
        heading: 'استخدامها أيضاً في الأسئلة غير المباشرة',
        body: 'تعمل أدوات wo(r)- أيضاً كرابط للأسئلة غير المباشرة مع ذهاب الفعل للنهاية: Ich weiß nicht, worauf wir warten (لا أعرف ما الذي ننتظره)، Er fragt, womit ich bezahlt habe.',
      },
    ],
    tables: [
      {
        titleArabic: 'جدول أدوات الاستفهام wo(r)- مقابل السؤال عن الأشخاص',
        headers: ['الفعل + حرف الجر', 'السؤال عن شيء / موضوع', 'السؤال عن شخص'],
        rows: [
          [{ text: 'warten auf + Akk' }, { text: 'Worauf wartest du?', highlight: true }, { text: 'Auf wen wartest du? (Akk)', highlight: true }],
          [{ text: 'sich interessieren für + Akk' }, { text: 'Wofür interessierst du dich?', highlight: true }, { text: 'Für wen interessierst du dich? (Akk)' }],
          [{ text: 'sprechen mit + Dat / über + Akk' }, { text: 'Worüber sprecht ihr?', highlight: true }, { text: 'Mit wem / Über wen sprecht ihr?' }],
          [{ text: 'träumen von + Dat / fragen nach + Dat' }, { text: 'Wovon träumst du? / Wonach fragst du?', highlight: true }, { text: 'Von wem träumst du? / Nach wem fragst du?' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Worüber habt ihr gestern Abend so lange diskutiert? – Über den neuen Plan.',
        arabic: 'عمَّ ناقشتم طويلاً مساء أمس؟ – عن الخطة الجديدة.',
        highlightToken: 'Worüber',
        grammarNote: 'الخطة موضوع/شيء، و über يبدأ بحرف علة ← worüber.',
        articleHint: 'der',
      },
      {
        german: 'Mit wem gehst du ins Kino, und womit fahrt ihr dorthin?',
        arabic: 'مع من تذهب إلى السينما، وبماذا تسافرون إلى هناك؟',
        highlightToken: 'Mit wem / womit',
        grammarNote: 'السؤال الأول عن شخص (Mit wem?) والثاني عن وسيلة نقل/شيء (womit?).',
        articleHint: 'das',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Auf was wartest du? أو Worauf wartest du? (لو تقصد صديقك).',
        correct: 'Auf wen wartest du? (للشخص) / Worauf wartest du? (للشيء).',
        whyArabic: 'في الألمانية الفصحى لا نسأل عن الأشياء بـ auf was بل بـ worauf، ولا نسأل بـ worauf عن الأشخاص بل بـ Auf wen.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['ظرف', 'حرف_جر'],
      keywords: ['womit', 'wofür', 'worauf', 'worüber', 'wovon'],
      helperLabelArabic: 'أدوات الاستفهام وحروف الجر في قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر أداة السؤال الصحيحة للسؤال عن «بماذا» تفتح الباب:',
        sentenceWithBlank: '___ hast du die alte Tür geöffnet? – Mit diesem Schlüssel.',
        options: ['Mit wem', 'Womit', 'Worauf', 'Mit was'],
        correctIndex: 1,
        explanationArabic: 'المفتاح شيء، وحرف الجر mit يبدأ بساكن ← Womit.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'اختر السؤال الصحيح عندما تكون الإجابة «عن أستاذي (Über meinen Lehrer)»:',
        sentenceWithBlank: '___ sprecht ihr gerade?',
        options: ['Worüber', 'Über wem', 'Über wen', 'Wovon'],
        correctIndex: 2,
        explanationArabic: 'الأستاذ شخص، وحرف الجر über مع sprechen يأخذ Akkusativ ← Über wen.',
      },
    ],
  },

  {
    id: 'a2_106_temporaladverbien_a2',
    order: 106,
    level: 'A2',
    category: 'adverbien',
    titleArabic: 'ظروف الزمان',
    titleGerman: 'Temporaladverbien',
    summaryArabic: 'في مستوى A2 نوسع ظروف الزمان لتشمل التعبير الدقيق عن الماضي القريب والبعيد (vorhin, neulich, damals, früher)، والحاضر المتزامن (gerade, inzwischen, zurzeit)، والمستقبل القريب (gleich, bald, demnächst).',
    keyFormula: 'الماضي: vorhin (منذ قليل) · neulich (مؤخراً) · damals (آنذاك)  |  الحاضر: inzwischen (في غضون ذلك) · zurzeit  |  المستقبل: gleich · demnächst',
    explanationPoints: [
      {
        heading: 'ظروف الماضي في A2: التدرج في البُعد الزمني',
        body: '• vorhin: منذ دقائق أو ساعات قليلة في نفس اليوم (Er hat vorhin angerufen).\n• neulich / kürzlich: مؤخراً (منذ بضعة أيام أو أسابيع).\n• früher: في السابق / قديماً (عادة أو مرحلة سابقة مقارنة بالآن).\n• damals: آنذاك / في ذلك الوقت المحدد في الماضي (1995 war ich Student; damals war alles billiger).',
      },
      {
        heading: 'ظروف الحاضر والتغيّر الجاري',
        body: '• gerade / im Moment: الآن في هذه اللحظة بالذات.\n• zurzeit: في الوقت الراهن (مرحلة حالية تمتد لأيام/أشهر).\n• inzwischen / mittlerweile: في الأثناء / بحلول الآن (تغير الحال مقارنة بالسابق: Früher war es schwer, inzwischen ist es leicht).',
      },
      {
        heading: 'ظروف المستقبل القريب والترتيب',
        body: '• gleich / sofort: حالاً / بعد لحظة قصيرة جداً.\n• bald / demnächst: قريباً / في المستقبل القريب (أيام أو أسابيع قادمة).\n• بعدها: anschließend / danach / später.',
      },
    ],
    tables: [
      {
        titleArabic: 'خريطة ظروف الزمان المتقدمة في مستوى A2',
        headers: ['الفترة الزمنية', 'الظروف', 'المعنى الدقيق', 'مثال'],
        rows: [
          [{ text: 'ماضٍ قريب جداً' }, { text: 'gerade eben / vorhin', highlight: true }, { text: 'للتو / قبل قليل (نفس اليوم)' }, { text: 'Sie ist vorhin nach Hause gegangen.' }],
          [{ text: 'ماضٍ قريب / بعيد' }, { text: 'neulich / früher / damals', highlight: true }, { text: 'مؤخراً / سابقاً / في ذلك الحين' }, { text: 'Damals gab es noch keine Smartphones.' }],
          [{ text: 'حاضر وتغيّر' }, { text: 'zurzeit / inzwischen', highlight: true }, { text: 'حالياً / في هذه الأثناء' }, { text: 'Inzwischen wohne ich schon drei Jahre hier.' }],
          [{ text: 'مستقبل قريب' }, { text: 'gleich / bald / demnächst', highlight: true }, { text: 'بعد لحظات / قريباً / عما قريب' }, { text: 'Demnächst eröffnen wir ein neues Büro.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Vorhin hat es noch geregnet, aber inzwischen scheint wieder die Sonne.',
        arabic: 'قبل قليل كانت لا تزال تمطر، لكن الشمس أشرقت مجدداً في هذه الأثناء.',
        highlightToken: 'Vorhin ... inzwischen',
        grammarNote: 'vorhin تشير لما قبل ساعات اليوم، و inzwischen تشير للتحول القائم الآن.',
        articleHint: 'die',
      },
      {
        german: 'Neulich habe ich einen alten Schulfreund aus dem Jahr 2015 zufällig getroffen; damals saßen wir nebeneinander.',
        arabic: 'مؤخراً التقيت صدفةً بصديق دراسة قديم من عام 2015؛ آنذاك كنا نجلس بجانب بعضنا.',
        highlightToken: 'Neulich ... damals',
        grammarNote: 'neulich للماضي القريب غير المحدد، و damals للرجوع إلى تلك السنة البعيدة.',
        articleHint: 'der',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Vorhin vor fünf Jahren wohnte ich in Bonn.',
        correct: 'Damals / Vor fünf Jahren wohnte ich in Bonn.',
        whyArabic: 'الظرف vorhin يُستخدم فقط لوقت قصير مضى في نفس اليوم (منذ دقائق/ساعات)، وليس للسنوات الماضية!',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['ظرف'],
      keywords: ['vorhin', 'neulich', 'damals', 'bald', 'inzwischen', 'früher'],
      helperLabelArabic: 'ظروف الزمان المحفوظة في قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر الظرف الزمني المناسب لشيء حدث منذ 10 دقائق فقط في نفس اليوم:',
        sentenceWithBlank: 'Wo ist Jonas? – Er war ___ noch hier, wahrscheinlich ist er in der Küche.',
        options: ['damals', 'vorhin', 'demnächst', 'früher'],
        correctIndex: 1,
        explanationArabic: 'vorhin تعني «منذ قليل / قبل دقائق أو ساعات» في اليوم نفسه.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'اختر الظرف المناسب لمرحلة تاريخية سابقة أو سنة قديمة ذُكرت في الحديث:',
        sentenceWithBlank: 'In den 90er-Jahren gab es hier nur eine kleine Straße; ___ war das Viertel ganz ruhig.',
        options: ['vorhin', 'gleich', 'damals', 'neulich'],
        correctIndex: 2,
        explanationArabic: 'damals تعني «في ذلك الوقت / آنذاك» وتعود لزمن ماضٍ محدد.',
      },
    ],
  },

  {
    id: 'a2_107_lokaladverbien_a2',
    order: 107,
    level: 'A2',
    category: 'adverbien',
    titleArabic: 'ظروف المكان',
    titleGerman: 'Lokaladverbien',
    summaryArabic: 'تُحدد ظروف المكان موقع الشيء في الفراغ دون الحاجة لتكرار الاسم بحرف جر، وتشمل الثنائيات المكانية المتكاملة مثل drinnen/draußen، oben/unten، vorn/hinten، sowie überall/irgendwo.',
    keyFormula: 'ظرف المكان يجيب عن Wo? بدون أداة وبدون حرف جر: oben (فوق), unten (تحت), drinnen (بالداخل), draußen (بالخارج), überall (في كل مكان)',
    explanationPoints: [
      {
        heading: 'أزواج تحديد الموضع داخل المباني والفضاء',
        body: '• drinnen (في الداخل) ↔ draußen (في الخارج): Draußen schneit es, aber drinnen ist es warm.\n• oben (في الأعلى) ↔ unten (في الأسفل): Das Schlafzimmer ist oben, die Küche ist unten.\n• vorn / vorne (في الأمام) ↔ hinten (في الخلف): Im Bus sitze ich gern vorn.\n• links (على اليسار) ↔ rechts (على اليمين) ↔ in der Mitte / gegenüber (في المنتصف / في المقابل).',
      },
      {
        heading: 'ظروف الانتشار وعدم التحديد المكاني',
        body: '• überall (في كل مكان): Ich habe überall gesucht.\n• irgendwo (في مكان ما — غير معروف): Mein Handy liegt irgendwo im Zimmer.\n• nirgendwo / nirgends (في لا مكان): Ich finde es nirgendwo.\n• anderswo / woanders (في مكان آخر): Lass uns woanders essen!',
      },
      {
        heading: 'الموقع القريب والبعيد: hier, da, dort, drüben',
        body: '• hier (هنا — عند المتكلم).\n• dort / drüben (هناك — في الجهة الأخرى أو البعيدة، أو هناك عبر الشارع: dort drüben). لاحظ أن هذه الظروف لا تأخذ حرف جر قبلها غالباً عند الوقوف وحدها: Ich bin hier (وليس in hier!).',
      },
    ],
    tables: [
      {
        titleArabic: 'ثنائيات ظروف المكان الأساسية في مستوى A2',
        headers: ['المعنى (1)', 'العكس (2)', 'مثال تطبيقي'],
        rows: [
          [{ text: 'drinnen (في الداخل)', highlight: true }, { text: 'draußen (في الخارج)', highlight: true }, { text: 'Bei dem schönen Wetter essen wir draußen.' }],
          [{ text: 'oben (في الأعلى)', highlight: true }, { text: 'unten (في الأسفل)', highlight: true }, { text: 'Unser Büro liegt ganz oben im 5. Stock.' }],
          [{ text: 'vorn / vorne (في الأمام)', highlight: true }, { text: 'hinten (في الخلف)', highlight: true }, { text: 'Hinten im Bus sind noch Plätze frei.' }],
          [{ text: 'überall (في كل مكان)', highlight: true }, { text: 'nirgendwo (في لا مكان)', highlight: true }, { text: 'Ich habe überall gesucht, aber es ist nirgendwo.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Die Kinder spielen lieber draußen im Garten als drinnen im Wohnzimmer.',
        arabic: 'يفضل الأطفال اللعب في الخارج في الحديقة على اللعب في الداخل في غرفة المعيشة.',
        highlightToken: 'draußen ... drinnen',
        grammarNote: 'draußen و drinnen تحددان الداخل والخارج وتُتبعان غالباً بعبارة مكانية أدق (im Garten).',
        articleHint: 'plural',
      },
      {
        german: 'Hast du meine Brille gesehen? – Ja, sie liegt dort drüben auf dem Regal.',
        arabic: 'هل رأيت نظارتي؟ – نعم، إنها موضوعة هناك في الجهة المقابلة على الرف.',
        highlightToken: 'dort drüben',
        grammarNote: 'dort drüben تشير إلى مكان مرئي في الطرف الآخر من الغرفة أو الشارع.',
        articleHint: 'die',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Meine Katze schläft in oben auf dem Schrank.',
        correct: 'Meine Katze schläft oben auf dem Schrank.',
        whyArabic: 'ظروف المكان (oben, unten, hier, dort, draußen) لا يُوضع قبلها حرف الجر in.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['ظرف'],
      keywords: ['oben', 'unten', 'drinnen', 'draußen', 'vorn', 'hinten', 'überall'],
      helperLabelArabic: 'ظروف المكان المتوفرة في قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر عكس الظرف (drinnen) لإكمال الجملة:',
        sentenceWithBlank: 'Im Haus ist es stickig; gehen wir ein bisschen nach ___ — (أو نجلس في الخارج: sitzen wir ___).',
        options: ['hinten', 'draußen', 'unten', 'überall'],
        correctIndex: 1,
        explanationArabic: 'عكس drinnen (في الداخل) للموقع الثابت هو draußen (في الخارج).',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'أكمل بالظرف المكاني الذي يعني «في مكان ما غير محدد»:',
        sentenceWithBlank: 'Mein Schlüssel muss ___ in der Tasche sein!',
        options: ['nirgendwo', 'irgendwo', 'drinnen', 'dort'],
        correctIndex: 1,
        explanationArabic: 'irgendwo تعني «في مكان ما» عندما لا نعرف المكان بالضبط.',
      },
    ],
  },

  {
    id: 'a2_108_kausaladverbien',
    order: 108,
    level: 'A2',
    category: 'adverbien',
    titleArabic: 'ظروف السبب',
    titleGerman: 'Kausaladverbien',
    summaryArabic: 'تربط ظروف السبب (مثل deshalb, deswegen, darum, daher, folglich, nämlich) بين جملتين رئيسيتين بعلاقة السبب والنتيجة — مع قاعدة مهمة جداً تخص nämlich التي لا تبدأ الجملة أبداً!',
    keyFormula: 'النتيجة (الموقع 1): deshalb / deswegen / darum / daher + فعل + فاعل  |  التبرير اللاحق: nämlich (في وسط الجملة فقط!)',
    explanationPoints: [
      {
        heading: '1) ظروف النتيجة: deshalb, deswegen, darum, daher (بمعنى لهذا/لذلك)',
        body: 'هذه الأربعة تأتي في الجملة التي تعبر عن النتيجة بعد ذكر السبب: Ich hatte keinen Schirm, daher/deshalb bin ich nass geworden. الأداة daher أكثر ميلاً للأسلوب المكتوب والأنيق.',
      },
      {
        heading: '2) ظرف التبرير الخاص: nämlich (ذلك لأن / فالحقيقة أن)',
        body: 'على عكس deshalb و daher، فإن nämlich تعطي **السبب** للجملة الأولى وليس النتيجة! والقاعدة الحديدية لها: لا تقف nämlich في الموقع الأول في بداية الجملة أبداً، بل تقع دائماً بعد الفعل المصرف في وسط الجملة (Position 3/Mittelfeld): Ich bleibe heute zu Hause; ich bin nämlich krank (أبقى في البيت؛ فأنا مريض).',
      },
      {
        heading: '3) الظروف السببية المتزامنة مع sonst و trotzdem',
        body: 'يمكن تصنيف trotzdem كظرف سبب مضاد (Konzessivadverb: رغم ذلك) و sonst كظرف شرطي سلبي (Konditionaladverb: وإلا)، وكلاهما يشغل الموقع 1 ويجلب الفعل مباشرة في الموقع 2.',
      },
    ],
    tables: [
      {
        titleArabic: 'ظروف السبب والنتيجة في مستوى A2 وموقعها في الجملة',
        headers: ['الظرف', 'يشير إلى', 'الموقع الإلزامي', 'مثال'],
        rows: [
          [{ text: 'deshalb / deswegen / darum / daher', highlight: true }, { text: 'النتيجة (الجملة 2 = النتيجة)' }, { text: 'الموقع 1 (أو الوسط)' }, { text: 'Es regnet. Daher nehme ich den Bus.' }],
          [{ text: 'nämlich', highlight: true }, { text: 'السبب (الجملة 2 = السبب)', highlight: true }, { text: 'وسط الجملة فقط (ممنوع الموقع 1!)', highlight: true }, { text: 'Ich nehme den Bus; es regnet nämlich.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Wir müssen heute pünktlich losfahren; wir haben nämlich um 18 Uhr eine Reservierung.',
        arabic: 'يجب أن ننطلق اليوم في الموعد؛ فلدينا حجز في الساعة 18.',
        highlightToken: 'haben nämlich',
        grammarNote: 'nämlich جاءت بعد الفعل haben لتعطي سبب الجملة الأولى.',
        articleHint: 'die',
      },
      {
        german: 'Die Bahn streikt heute, daher fahren viele Pendler mit dem Fahrrad zur Arbeit.',
        arabic: 'تُضرب السكك الحديدية اليوم، ولذلك يذهب كثير من المتنقلين بالدراجة إلى العمل.',
        highlightToken: 'daher fahren',
        grammarNote: 'daher (تساوي deshalb) في بداية الجملة الناتجة قبل الفعل fahren.',
        articleHint: 'die',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich komme heute nicht. Nämlich bin ich krank.',
        correct: 'Ich komme heute nicht. Ich bin nämlich krank.',
        whyArabic: 'يُمنع وضع nämlich في الموقع الأول في بداية الجملة؛ بل يجب أن تسبقها الجملة بالفاعل والفعل وتقع nämlich بعد الفعل.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['ظرف', 'أداة_ربط'],
      keywords: ['daher', 'nämlich', 'deshalb', 'darum'],
      helperLabelArabic: 'ظروف السبب والتعليل في قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر الجملة الصحيحة لاستخدام الظرف (nämlich):',
        sentenceWithBlank: 'Er trägt heute einen dicken Schal; ___',
        options: [
          'nämlich hat er Halsschmerzen.',
          'er hat nämlich Halsschmerzen.',
          'weil er nämlich Halsschmerzen.',
          'nämlich er hat Halsschmerzen.',
        ],
        correctIndex: 1,
        explanationArabic: 'تقع nämlich في وسط الجملة بعد الفعل المصرف (er hat nämlich) وتعطي سبب الجملة الأولى.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'اختر الظرف المناسب لربط السبب الأول بالنتيجة الثانية:',
        sentenceWithBlank: 'Die Batterie meines Handys ist leer, ___ kann ich niemanden anrufen.',
        options: ['nämlich', 'daher', 'trotzdem', 'zuerst'],
        correctIndex: 1,
        explanationArabic: 'الجزء الثاني نتيجة لنفاد البطارية ويبدأ بموقع 1 قبل الفعل kann ← daher (مثل deshalb).',
      },
    ],
  },

  {
    id: 'a2_109_modaladverbien_a2',
    order: 109,
    level: 'A2',
    category: 'adverbien',
    titleArabic: 'ظروف الطريقة',
    titleGerman: 'Modaladverbien',
    summaryArabic: 'توضح ظروف الطريقة (Wie?) كيفية وقوع الفعل أو موقف المتكلم منه وتقييمه للأمر، مثل: gern, leider, hoffentlich, vielleicht, wahrscheinlich, bestimmt, natürlich, anders.',
    keyFormula: 'عندما تبدأ الجملة بظرف طريقة (Leider / Hoffentlich / Vielleicht)، يليه الفعل المصرف مباشرةً في الموقع 2!',
    explanationPoints: [
      {
        heading: 'ظروف التقييم والشعور والأمنية (Satzadverbien)',
        body: 'تعبر عن موقف المتكلم تجاه الجملة كلها:\n• leider (للأسف): Leider kann ich heute nicht.\n• hoffentlich (آمل أن / إن شاء الله): Hoffentlich scheint morgen die Sonne.\n• zum Glück / glücklicherweise (لحسن الحظ): Zum Glück haben wir den Zug noch erreicht.',
      },
      {
        heading: 'ظروف الاحتمال واليقين (المقياس من 10% إلى 100%)',
        body: '• vielleicht (ربما — احتمال متوسط): Vielleicht regnet es später.\n• wahrscheinlich / vermutlich (على الأرجح — احتمال قوي).\n• bestimmt / sicher (بالتأكيد — يقين).\n• natürlich / selbstverständlich (بالطبع / بديهياً).',
      },
      {
        heading: 'ظروف أسلوب الفعل',
        body: 'مثل gern (بسرور)، ungern (على مضض)، gemeinsam / zusammen (معاً)، allein (وحدي)، anders (بشكل مختلف)، umsonst / kostenlos (مجاناً)، irgendwie (بطريقة ما).',
      },
    ],
    tables: [
      {
        titleArabic: 'أهم ظروف الطريقة والموقف والاحتمال في A2',
        headers: ['المجموعة', 'الظروف', 'مثال في الموقع 1 أو الوسط'],
        rows: [
          [{ text: 'تقييم المتكلم' }, { text: 'leider, hoffentlich, zum Glück', highlight: true }, { text: 'Leider habe ich meine Karte vergessen.' }],
          [{ text: 'درجة الاحتمال' }, { text: 'vielleicht, wahrscheinlich, bestimmt, natürlich', highlight: true }, { text: 'Wahrscheinlich kommt der Zug etwas später.' }],
          [{ text: 'أسلوب القيام بالفعل' }, { text: 'gern, zusammen, allein, irgendwie, anders', highlight: true }, { text: 'Wir lösen das Problem zusammen / irgendwie.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Hoffentlich besteht meine Schwester die Führerscheinprüfung beim ersten Mal.',
        arabic: 'آمل أن تنجح أختي في اختبار رخصة القيادة من المرة الأولى.',
        highlightToken: 'Hoffentlich besteht',
        grammarNote: 'Hoffentlich تغني عن جملة Ich hoffe, dass... مع وضع الفعل besteht مباشرة بعدها.',
        articleHint: 'die',
      },
      {
        german: 'Wir haben das leider anders verstanden, als Sie es gemeint haben.',
        arabic: 'فهمنا ذلك للأسف بشكل مختلف عما قصدتموه.',
        highlightToken: 'leider anders',
        grammarNote: 'دمج ظرف التقييم (leider) وظرف الأسلوب (anders) في وسط الجملة.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Hoffentlich wir sehen uns bald wieder.',
        correct: 'Hoffentlich sehen wir uns bald wieder.',
        whyArabic: 'إذا احتل الظرف hoffentlich الموقع الأول، يأتي الفعل المصرف sehen مباشرة في الموقع الثاني.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['ظرف'],
      keywords: ['leider', 'hoffentlich', 'vielleicht', 'wahrscheinlich', 'zusammen', 'gern'],
      helperLabelArabic: 'ظروف الطريقة والاحتمال والتقييم في قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر الظرف المناسب للتعبير عن «على الأرجح / من المرجح جداً»:',
        sentenceWithBlank: 'Der Himmel ist ganz grau. ___ wird es heute Nachmittag regnen.',
        options: ['Leider', 'Wahrscheinlich', 'Allein', 'Anders'],
        correctIndex: 1,
        explanationArabic: 'تلبد السماء بالغيوم يعطي احتمالاً قوياً جداً للمطر ← Wahrscheinlich.',
      },
      {
        id: 'ex2',
        type: 'reorder',
        promptArabic: 'رتّب الجملة المبدوءة بظرف التقييم (Leider):',
        arabicMeaning: 'للأسف لم أجد تذاكر للقطار السريع.',
        tokens: ['Leider', 'habe', 'ich', 'keine', 'Tickets', 'für', 'den', 'ICE', 'gefunden.'],
        correctSentence: 'Leider habe ich keine Tickets für den ICE gefunden.',
        explanationArabic: 'Leider في الموقع 1 يليها الفعل المساعد habe ثم الفاعل ich والمكملات.',
      },
    ],
  },

  {
    id: 'a2_110_haeufigkeitsadverbien_a2',
    order: 110,
    level: 'A2',
    category: 'adverbien',
    titleArabic: 'ظروف التكرار',
    titleGerman: 'Häufigkeitsadverbien',
    summaryArabic: 'تُجيب ظروف التكرار عن السؤال Wie oft? (كم مرة؟)، وتتنوع بين ظروف التكرار العام على المقياس من 100% إلى 0% وظروف التكرار المحدد زمنياً مثل täglich و wöchentlich و zweimal.',
    keyFormula: 'immer (100%) → meistens → oft / häufig → manchmal / ab und zu → selten → fast nie → nie (0%)',
    explanationPoints: [
      {
        heading: 'التمييز الدقيق في درجات التكرار',
        body: '• immer (دائماً 100%).\n• meistens / meist (في الغالب ~85%).\n• oft / häufig (غالباً / كثيراً ~70%).\n• manchmal (أحياناً ~40%) و ab und zu / hin und wieder (من حين لآخر ~25%).\n• selten (نادراً ~10%).\n• fast nie (نادراً جداً / شبه معدوم ~2%) و nie / niemals (أبداً 0%).',
      },
      {
        heading: 'ظروف التكرار المنتظم المنتهية بـ -lich و -s و -mal',
        body: '• يومي/أسبوعي/شهري/سنوي: täglich (يومياً)، wöchentlich (أسبوعياً)، monatlich (شهرياً)، jährlich (سنوياً).\n• في الأوقات الثابتة بإضافة -s: montags (كل إثنين)، morgens (كل صباح)، abends (كل مساء)، wochentags (أيام العمل).\n• عدد المرات: einmal (مرة)، zweimal (مرتين)، dreimal (3 مرات)، mehrmals (عدة مرات): zweimal pro Woche.',
      },
      {
        heading: 'الموقع الطبيعي لظروف التكرار',
        body: 'تقف غالباً بعد الفعل المصرف والضمير (Ich trinke morgens oft Kaffee)، أو في الموقع الأول للتأكيد (Manchmal gehe ich zu Fuß)، وبمعايير TeKaMoLo تنتمي للزمان/الطريقة وتتقدم على المكان!',
      },
    ],
    tables: [
      {
        titleArabic: 'سُلّم ظروف التكرار والانتظام في مستوى A2',
        headers: ['النسبة / النوع', 'الظروف بالألمانية', 'مثال'],
        rows: [
          [{ text: '100% ← 70%' }, { text: 'immer, meistens, oft, häufig', highlight: true }, { text: 'Meistens fahre ich mit dem Rad zur Arbeit.' }],
          [{ text: '50% ← 15%' }, { text: 'manchmal, ab und zu, gelegentlich' }, { text: 'Ab und zu essen wir am Abend im Restaurant.' }],
          [{ text: '10% ← 0%' }, { text: 'selten, kaum, fast nie, nie', highlight: true }, { text: 'Sie kommt fast nie zu spät zum Unterricht.' }],
          [{ text: 'انتظام دوري (-lich / -s)' }, { text: 'täglich, wöchentlich, montags, abends', highlight: true }, { text: 'Montags habe ich zweimal Training.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Dienstags und donnerstags gehe ich regelmäßig ins Fitnessstudio, aber ab und zu schwimme ich auch.',
        arabic: 'في أيام الثلاثاء والأربعاء والخميس — أقصد الثلاثاء والخميس — أذهب بانتظام إلى النادي الرياضي، لكن من حين لآخر أسبح أيضاً.',
        highlightToken: 'Dienstags und donnerstags / regelmäßig / ab und zu',
        grammarNote: 'الـ -s في آخر اليوم (Dienstags بحرف كبير في بداية الجملة) تدل على التكرار كل أسبوع.',
      },
      {
        german: 'Wir bestellen nur selten Essen, weil wir meistens selbst kochen.',
        arabic: 'نطلب الطعام نادراً فقط، لأننا في الغالب نطبخ بأنفسنا.',
        highlightToken: 'nur selten / meistens',
        grammarNote: 'مقارنة بين قلة التكرار (selten) والغالب (meistens).',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich trinke nie keinen Kaffee.',
        correct: 'Ich trinke nie Kaffee.',
        whyArabic: 'الظرف nie ينفي التكرار بنفسه (0%) فلا يُجمع مع kein أو nicht.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['ظرف'],
      keywords: ['immer', 'oft', 'manchmal', 'selten', 'nie', 'täglich', 'meistens'],
      helperLabelArabic: 'ظروف التكرار المتوفرة في قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر الظرف الذي يدل على «كل يوم إثنين» بانتظام:',
        sentenceWithBlank: '___ findet unser Deutschkurs schon um 8 Uhr statt.',
        options: ['Am Montag', 'Montags', 'Einmal', 'Vorhin'],
        correctIndex: 1,
        explanationArabic: 'إضافة -s لاسم اليوم (montags / Montags في بداية الجملة) تعبر عن التكرار الأسبوعي المعتاد.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'رتّب درجة التكرار الصحيح بين (oft) و (selten):',
        sentenceWithBlank: 'Wir besuchen meine Tante nur ein- oder zweimal im Jahr, also ziemlich ___ .',
        options: ['meistens', 'häufig', 'selten', 'immer'],
        correctIndex: 2,
        explanationArabic: 'مرة أو مرتان في السنة تعني نادراً ← ziemlich selten.',
      },
    ],
  },

  {
    id: 'a2_111_richtungsadverbien',
    order: 111,
    level: 'A2',
    category: 'adverbien',
    titleArabic: 'ظروف الاتجاه',
    titleGerman: 'Richtungsadverbien',
    summaryArabic: 'تُعبّر ظروف الاتجاه (Wohin?) عن الحركة نحو مكان أو اتجاه، ويظهر فيها في مستوى A2 التمييز الرائع بين hin- (ابتعاداً عن المتكلم) و her- (اقتراباً نحو المتكلم) بالإضافة إلى nach oben/links، dorthin، zurück، و weg.',
    keyFormula: 'hin- = بعيداً عن المتكلم (إلى هناك / للخارج)  |  her- = باتجاه المتكلم (إلى هنا / تفضل بالدخول: Herein!)',
    explanationPoints: [
      {
        heading: 'الفرق الأساسي بين hin و her',
        body: '• hin تعني «بعيداً عني إلى نقطة أخرى»: Ich gehe ins Kino; kommst du dorthin (أو dahin)? / Gehst du heute noch hin?\n• her تعني «قادماً باتجاهي حيث أقف أنا»: Komm bitte schnell her! (تعال هنا بسرعة!) / Woher kommst du?',
      },
      {
        heading: 'المركبات الشائعة جداً مع hin- و her- (وفي الحديث: r-)',
        body: 'تُركَّب hin و her مع حروف المكان: hinein (للداخل بعيداً عني) مقابل herein (للداخل نحوي: Herein! تفضل بالدخول!)، hinaus / heraus (للخارج)، hinauf / herauf (للأعلى)، hinunter / herunter (للأسفل). في اللغة اليومية السريعة تُختصر كلاهما غالباً بحرف r- فقط: rein, raus, rauf, runter! مثل: Komm bitte rein! / Geh mal raus!',
      },
      {
        heading: 'ظروف الاتجاه المباشرة مع nach أو بدونها',
        body: '• الاتجاهات الأساسية: geradeaus (مستقيماً للأمام)، nach links (يساراً)، nach rechts (يميناً)، nach oben (للأعلى)، nach unten (للأسفل)، nach vorn/hinten.\n• العودة والانطلاق: zurück (إلى الخلف/عودة)، weg (بعيداً)، fort (مغادراً)، dorthin / dahin (إلى هناك).',
      },
    ],
    tables: [
      {
        titleArabic: 'ظروف الاتجاه: hin- (بعيداً عنك) مقابل her- (نحوك) والاختصار اليومي',
        headers: ['الاتجاه', 'الابتعاد عن المتكلم (hin-)', 'الاقتراب نحو المتكلم (her-)', 'الاختصار في الكلام (r-)'],
        rows: [
          [{ text: 'إلى الداخل (in)' }, { text: 'hineingehen (يدخل للداخل)', highlight: true }, { text: 'hereinkommen (يدخل عندي)', highlight: true }, { text: 'reinkommen / reingehen' }],
          [{ text: 'إلى الخارج (aus)' }, { text: 'hinausgehen', highlight: true }, { text: 'herauskommen', highlight: true }, { text: 'rausgehen / rauskommen' }],
          [{ text: 'إلى الأعلى (auf)' }, { text: 'hinaufgehen / hinaufsteigen' }, { text: 'heraufkommen' }, { text: 'raufgehen / raufkommen' }],
          [{ text: 'إلى الأسفل (unter)' }, { text: 'hinuntergehen' }, { text: 'herunterkommen' }, { text: 'runtergehen / runterkommen' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Ich bin schon im dritten Stock! Kommst du bitte schnell herauf?',
        arabic: 'أنا بالفعل في الطابق الثالث! هل تصعد هنا إليّ بسرعة من فضلك؟',
        highlightToken: 'herauf',
        grammarNote: 'المتكلم في الأعلى والمخاطب يصعد إليه ← حركة باتجاه المتكلم لذا استُخدمت herauf.',
      },
      {
        german: 'Gehen Sie hier geradeaus und an der Ampel nach links, dann sehen Sie das Rathaus.',
        arabic: 'سر هنا بشكل مستقيم وعند الإشارة إلى اليسار، حينها سترى مبنى البلدية.',
        highlightToken: 'geradeaus / nach links',
        grammarNote: 'geradeaus بدون nach، بينما links/rechts/oben/unten في الاتجاه تأخذ nach.',
        articleHint: 'das',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Komm bitte in mein Zimmer hinein!',
        correct: 'Komm bitte in mein Zimmer herein!',
        whyArabic: 'بما أنك داخل غرفتك وتدعو الشخص ليدخل **نحوك**، فالاتجاه إليك يتطلب her- (herein).',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['ظرف', 'فعل'],
      keywords: ['hin', 'her', 'links', 'rechts', 'geradeaus', 'zurück', 'oben'],
      helperLabelArabic: 'ظروف الاتجاه وأفعال الحركة في قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أنت جالس في المقهى وتدعو صديقك الواقف في الباب للدخول إليك. ماذا تقول؟',
        sentenceWithBlank: 'Es ist kalt draußen — komm doch schnell ___ !',
        options: ['hinein', 'herein', 'hinauf', 'weg'],
        correctIndex: 1,
        explanationArabic: 'حركة الشخص باتجاه المتكلم تتطلب her- ← herein (أو بالكلام العامي: rein).',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'أكمل وصف الاتجاه «إلى الأعلى» مع الفعل (gehen):',
        sentenceWithBlank: 'Die Toilette ist im zweiten Stock; gehen Sie bitte dort die Treppe ___ .',
        options: ['oben', 'nach oben', 'unten', 'dort'],
        correctIndex: 1,
        explanationArabic: 'للاتجاه (Wohin?) نستخدم nach oben (أما oben وحدها فللموقع الثابت Wo?).',
      },
    ],
  },

  {
    id: 'a2_112_gradpartikeln',
    order: 112,
    level: 'A2',
    category: 'adverbien',
    titleArabic: 'أدوات تحديد الدرجة',
    titleGerman: 'Gradpartikeln',
    summaryArabic: 'تقف أدوات تحديد الدرجة (Gradpartikeln) مباشرةً قبل الصفة أو الظرف لتعديل شدته ودرجته من القوة المفرطة إلى الضعف الشديد، مثل: extrem, sehr, besonders, ziemlich, zu, etwas, kaum.',
    keyFormula: 'أداة الدرجة + الصفة/الظرف  (مثلاً: sehr warm · ziemlich kalt · zu teuer · ein bisschen müde · kaum hörbar)',
    explanationPoints: [
      {
        heading: 'الفرق المهم بين sehr و zu',
        body: '• sehr تعني «جداً» بدرجة عالية لكنها إيجابية أو محايدة ومقبولة (Das Essen ist sehr lecker = لذيذ جداً). • أما zu فتعني «أكثر من اللازم / بشكل زائد يعيق أو يزعج» (Die Suppe ist zu heiß = ساخنة أكثر من اللازم فلا أستطيع أكلها الآن، Die Hose ist zu teuer = غالية عليّ جداً).',
      },
      {
        heading: 'مقياس الدرجات من الأعلى للأدنى في A2',
        body: 'extrem / total / völlig (تماماً/للغاية 100%) ← besonders (بشكل خاص) ← sehr (جداً) ← recht / ziemlich (نوعاً ما / إلى حد كبير ~70%) ← ganz (جيد نوعاً ما أو تماماً حسب النبرة!) ← etwas / ein bisschen (قليلاً ~25%) ← kaum (بالكاد ~5%) ← überhaupt nicht / gar nicht (على الإطلاق 0%).',
      },
      {
        heading: 'انتبه للمعنى المزدوج لكلمة ganz قبل الصفة!',
        body: 'كلمة ganz تعني «تماماً» مع الصفات المطلقة (ganz sicher = متأكد تماماً، ganz neu = جديد كلياً)، لكنها أمام صفات التقييم تعني «نوعاً ما / لا بأس به» (Der Film war ganz gut = الفيلم كان جيداً لا بأس به — أقل من sehr gut!).',
      },
    ],
    tables: [
      {
        titleArabic: 'سُلّم أدوات تحديد الدرجة (Gradpartikeln) ومعانيها الدقيقة',
        headers: ['الأداة', 'الشدة / الدلالة', 'مثال'],
        rows: [
          [{ text: 'zu (+ الصفة)' }, { text: 'أكثر من الحد المسموح (سلبي غالباً)', highlight: true }, { text: 'Die Wohnung ist leider zu klein für vier Personen.' }],
          [{ text: 'extrem / besonders / sehr' }, { text: 'درجة عالية جداً' }, { text: 'Heute war der Unterricht besonders interessant.' }],
          [{ text: 'ziemlich / recht' }, { text: 'إلى حد كبير / نوعاً ما', highlight: true }, { text: 'Draußen ist es heute ziemlich windig.' }],
          [{ text: 'ganz' }, { text: 'نوعاً ما (مع gut) / تماماً (مع fertig/neu)', highlight: true }, { text: 'Das Essen schmeckt ganz gut. / Bist du ganz sicher?' }],
          [{ text: 'etwas / ein bisschen / kaum' }, { text: 'قليلاً / بالكاد', highlight: true }, { text: 'Ich bin heute ein bisschen müde. / Das hört man kaum.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Dieser Mantel gefällt mir sehr gut, aber leider ist er für mein Budget zu teuer.',
        arabic: 'هذا المعطف يعجبني جداً، لكنه للأسف غالٍ أكثر من اللازم بالنسبة لميزانيتي.',
        highlightToken: 'sehr gut / zu teuer',
        grammarNote: 'مقارنة واضحة بين الإعجاب العالي (sehr) وتجاوز الحد الممكن (zu).',
        articleHint: 'der',
      },
      {
        german: 'Der neue Kollege spricht zwar ziemlich leise, erklärt aber alles sehr verständlich.',
        arabic: 'يتحدث الزميل الجديد بصوت خافت إلى حد ما، لكنه يشرح كل شيء بوضوح جداً.',
        highlightToken: 'ziemlich leise / sehr verständlich',
        grammarNote: 'تحديد درجة الصفات/الظروف بدقة في الوصف.',
        articleHint: 'der',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Vielen Dank! Sie sind zu freundlich! (بمعنى المجاملة «أنت لطيف جداً»).',
        correct: 'Vielen Dank! Sie sind sehr freundlich!',
        whyArabic: 'zu تعني «بزيادة غير مرغوبة/مبالغ فيه»، وللمجاملة والثناء نستخدم sehr أو äußerst وليس zu.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['ظرف', 'صفة'],
      keywords: ['sehr', 'ziemlich', 'besonders', 'etwas', 'ganz', 'kaum'],
      helperLabelArabic: 'أدوات الدرجة والصفات المتوفرة في قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر أداة الدرجة الصحيحة عندما تعني «أكبر من اللازم ولا تناسبني»:',
        sentenceWithBlank: 'Die Schuhe in Größe 44 sind mir leider ___ groß; ich brauche 42.',
        options: ['sehr', 'zu', 'ganz', 'etwas'],
        correctIndex: 1,
        explanationArabic: 'بما أن المقاس 44 غير مناسب لأنه يتجاوز المطلوب، نستخدم zu: zu groß.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'ما معنى جملة (Das Konzert war ganz gut)?',
        sentenceWithBlank: 'Das Konzert war ganz gut.',
        options: [
          'كان الحفل سيئاً جداً',
          'كان الحفل جيداً لا بأس به (مقبول وممتع نوعاً ما)',
          'كان الحفل طويلاً أكثر من اللازم',
          'لم يبدأ الحفل بعد',
        ],
        correctIndex: 1,
        explanationArabic: 'ganz قبل صفات التقييم مثل gut أو schön تخفف القوة وتعني «لا بأس به / جيد نوعاً ما».',
      },
    ],
  },

  {
    id: 'a2_113_modalpartikeln',
    order: 113,
    level: 'A2',
    category: 'adverbien',
    titleArabic: 'أدوات التعبير مثل doch, mal, denn',
    titleGerman: 'Modalpartikeln',
    summaryArabic: 'تُضفي أدوات التعبير والنكهة الكلامية (Modalpartikeln / Abtönungspartikeln مثل mal, doch, denn, ja, halt) على الجملة الألمانية طابعاً ودوداً وطبيعياً يعكس الدهشة أو اللطف أو التذكير دون أن تغيّر المعنى الحرفي.',
    keyFormula: 'دائماً في وسط الجملة (Mittelfeld) وغير منبورة: mal (لطف وتخفيف) · denn (اهتمام بالسؤال) · doch (تذكير أو ترغيب) · ja (معلومة مشتركة أو دهشة)',
    explanationPoints: [
      {
        heading: '1) mal: تخفيف الطلب والأمر ليصبح ودوداً',
        body: 'في الأمر أو الطلب قد يبدو الفعل جافاً (Schau! أو Gib mir das Salz!)؛ بإضافة mal (أصلها einmal) يصبح الطلب خفيفاً وودوداً («لحظة / لو سمحت / من فضلك»): Schau mal! / Kannst du mir mal kurz helfen? / Probieren Sie mal diesen Kuchen!',
      },
      {
        heading: '2) doch: التذكير أو الدعوة المشجعة أو الرد على النفي',
        body: '• للتذكير بحقيقة يعرفها المستمع («كما تعلم / ألا تذكر؟»): Wir haben doch morgen einen Test! • لتشجيع الضيف في الأمر/الدعوة: Komm doch rein! / Setzen Sie sich doch! • في الرد على سؤال منفي: Warst du nicht dort? – Doch!',
      },
      {
        heading: '3) denn (في الأسئلة) و ja (للإشارة لمعلومة ظاهرة أو دهشة)',
        body: '• denn في السؤال (ليست أداة الربط denn بمعنى لأن!): تجعل السؤال أكثر اهتماماً ولطفاً بدون جفاف: Wie geht es dir denn? / Was machst du denn hier? (ماذا تفعل هنا يا ترى؟).\n• ja في الخبر: تدل على دهشة (Das ist ja fantastisch! = يا له من أمر رائع!) أو معلومة متفق عليها (Heute ist ja Sonntag = كما نعلم، اليوم هو الأحد).',
      },
    ],
    tables: [
      {
        titleArabic: 'أهم أدوات النكهة الكلامية (Modalpartikeln) في المحادثة اليومية A2',
        headers: ['الأداة', 'نوع الجملة', 'النبرة والشعور المنقول', 'مثال طبيعي'],
        rows: [
          [{ text: 'mal', highlight: true }, { text: 'أمر / طلب / سؤال' }, { text: 'تخفيف الطلب وجعله لطيفاً وسريعاً' }, { text: 'Kannst du bitte mal das Fenster aufmachen?', highlight: true }],
          [{ text: 'doch', highlight: true }, { text: 'أمر / خبر' }, { text: 'تذكير لطيف أو دعوة مرحبة' }, { text: 'Nimm doch noch ein Stück Kuchen! / Du weißt das doch.', highlight: true }],
          [{ text: 'denn', highlight: true }, { text: 'سؤال (W- أو Ja/Nein)' }, { text: 'فضول ودود واهتمام بالسؤال' }, { text: 'Woher kommst du denn eigentlich?', highlight: true }],
          [{ text: 'ja', highlight: true }, { text: 'جملة خبرية' }, { text: 'دهشة أو تذكير بحقيقة معروفة للطرفين' }, { text: 'Das schmeckt ja richtig gut!' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Komm doch mal kurz her und schau dir dieses schöne Foto an!',
        arabic: 'تعالَ من فضلك هنا للحظة وألقِ نظرة على هذه الصورة الجميلة!',
        highlightToken: 'doch mal',
        grammarNote: 'يجوز دمج doch + mal معاً في صيغة الأمر لجعل الدعوة دافئة جداً.',
        articleHint: 'das',
      },
      {
        german: 'Warum bist du denn heute so früh wach? Es ist ja erst sechs Uhr!',
        arabic: 'لماذا أنتَ مستيقظ مبكراً هكذا اليوم؟ إنها السادسة فقط كما ترى!',
        highlightToken: 'denn / ja',
        grammarNote: 'denn أضفت فضولاً ودوداً على السؤال، و ja أظهرت الدهشة من الوقت المبكر.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Denn was machst du hier? / Mal komm her!',
        correct: 'Was machst du denn hier? / Komm mal her!',
        whyArabic: 'أدوات التعبير (denn, mal, doch, ja) لا تقف أبداً في بداية الجملة بل في وسطها بعد الفعل والضمير.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['ظرف', 'أداة_ربط'],
      keywords: ['doch', 'mal', 'denn', 'ja'],
      helperLabelArabic: 'أدوات التعبير والكلمات الوظيفية من قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر أداة التعبير الأنسب لجعل السؤال ودوداً ومهتماً:',
        sentenceWithBlank: 'Wie spät ist es ___ schon?',
        options: ['ja', 'denn', 'schon nicht', 'aber'],
        correctIndex: 1,
        explanationArabic: 'في الأسئلة نستخدم denn في الوسط لإضفاء نبرة فضول ودود ولباقة.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'اختر الجملة التي تخفف الأمر بأسلوب ودود:',
        sentenceWithBlank: '___',
        options: [
          'Mal probieren Sie die Suppe!',
          'Probieren Sie mal die Suppe!',
          'Probieren mal Sie die Suppe!',
          'Sie probieren die Suppe denn!',
        ],
        correctIndex: 1,
        explanationArabic: 'توضع mal في الوسط بعد الفعل والضمير في صيغة الأمر: Probieren Sie mal...',
      },
    ],
  },

  // ==================== SECTION 11: NEGATION (10) ====================
  {
    id: 'a2_114_noch_nicht',
    order: 114,
    level: 'A2',
    category: 'negation',
    titleArabic: 'ليس بعد',
    titleGerman: 'Noch nicht',
    summaryArabic: 'يُستخدم النفي الزمني (noch nicht = ليس بعد / ما زال لم...) لنفي وقوع حدث متوقع حتى لحظة الكلام، وهو المقابل المنفي المباشر لكلمة schon (بالفعل).',
    keyFormula: 'السؤال بـ schon? (هل ... بالفعل؟)  ←  النفي: Nein, noch nicht!  |  الأزمنة: المضارع أو الماضي Perfekt',
    explanationPoints: [
      {
        heading: 'التقابل الثابت: schon ↔ noch nicht',
        body: 'عندما يُطرح سؤال باستخدام schon: Bist du schon fertig? (هل انتهيت بالفعل؟) أو Hast du schon gegessen?، فإن نفي ذلك الحدث لأن وقته لم يحن بعد هو: Nein, noch nicht (لا، ليس بعد / ما زلتُ لم أنتهِ).',
      },
      {
        heading: 'موضع noch nicht داخل الجملة الكاملة',
        body: 'تعمل noch nicht كوحدة واحدة وتأخذ نفس موضع nicht: تأتي قبل التصريف الثالث أو المصدر أو الصفة الخبرية أو الوجهة: Ich habe das Buch noch nicht gelesen / Der Bus ist noch nicht da / Er ist noch nicht müde.',
      },
      {
        heading: 'الفرق الزمني الدقيق عن nicht mehr',
        body: 'noch nicht تعني أن الحدث **لم يبدأ أو لم يتم بعد** (لكنه متوقع مستقبلاً). أما nicht mehr فتعني أن الحدث **كان موجوداً وانتهى تماماً** (لم يعد).',
      },
    ],
    tables: [
      {
        titleArabic: 'ثنائية schon (بالفعل) مقابل noch nicht (ليس بعد)',
        headers: ['السؤال (schon)', 'النفي المختصر', 'النفي في جملة كاملة'],
        rows: [
          [{ text: 'Ist der Brief schon angekommen?' }, { text: 'Nein, noch nicht.', highlight: true }, { text: 'Der Brief ist noch nicht angekommen.', highlight: true }],
          [{ text: 'Kannst du schon Auto fahren?' }, { text: 'Nein, noch nicht.' }, { text: 'Ich kann noch nicht Auto fahren.' }],
          [{ text: 'Sind deine Eltern schon zu Hause?' }, { text: 'Nein, noch nicht.' }, { text: 'Sie sind noch nicht zu Hause.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Hast du die E-Mail schon beantwortet? – Nein, leider hatte ich noch nicht genug Zeit.',
        arabic: 'هل أجبتَ على البريد الإلكتروني بالفعل؟ – لا، للأسف لم يكن لدي وقت كافٍ بعد.',
        highlightToken: 'noch nicht',
        grammarNote: 'الإجابة على سؤال بـ schon باستخدام noch nicht.',
        articleHint: 'die',
      },
      {
        german: 'Es ist erst 7 Uhr; die meisten Geschäfte haben noch nicht geöffnet.',
        arabic: 'الساعة السابعة فقط؛ معظم المتاجر لم تفتح بعد.',
        highlightToken: 'noch nicht geöffnet',
        grammarNote: 'وقعت noch nicht مباشرة قبل Partizip II (geöffnet).',
        articleHint: 'plural',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Bist du schon fertig? – Nein, ich bin nicht mehr fertig.',
        correct: 'Bist du schon fertig? – Nein, ich bin noch nicht fertig.',
        whyArabic: 'للإجابة بالنفي على سؤال فيه schon (بمعنى لم يتم الأمر بعد) نستخدم noch nicht وليس nicht mehr.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['ظرف', 'فعل'],
      keywords: ['noch', 'nicht', 'schon'],
      helperLabelArabic: 'أفعال وظروف من قاموسك للتدرب على noch nicht',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أجب بالنفي المناسب على السؤال المبدوء بـ (schon):',
        sentenceWithBlank: 'Hast du das neue Museum schon besucht? – Nein, ___ .',
        options: ['nicht mehr', 'noch nicht', 'nie mehr', 'nichts noch'],
        correctIndex: 1,
        explanationArabic: 'المقابل المنفي لكلمة schon هو noch nicht (ليس بعد).',
      },
      {
        id: 'ex2',
        type: 'reorder',
        promptArabic: 'رتّب الجملة المنفية بـ noch nicht:',
        arabicMeaning: 'القطار لم يصل بعدُ إلى المحطة.',
        tokens: ['Der', 'Zug', 'ist', 'noch', 'nicht', 'am', 'Bahnhof', 'angekommen.'],
        correctSentence: 'Der Zug ist noch nicht am Bahnhof angekommen.',
        explanationArabic: 'تأتي noch nicht بعد الفعل المساعد وتسبق المكان والتصريف الثالث angekommen.',
      },
    ],
  },

  {
    id: 'a2_115_nicht_mehr',
    order: 115,
    level: 'A2',
    category: 'negation',
    titleArabic: 'لم يعد',
    titleGerman: 'Nicht mehr',
    summaryArabic: 'يُعبّر النفي (nicht mehr = لم يعد / ما عاد) عن توقف فعل أو حالة كانت موجودة أو مستمرة في الماضي، وهو المقابل المنفي لكلمة noch (ما زال).',
    keyFormula: 'السؤال بـ noch? (هل ما زال...؟)  ←  النفي: Nein, nicht mehr!  |  الحال كان مستمراً ثم توقف',
    explanationPoints: [
      {
        heading: 'التقابل الثابت: noch ↔ nicht mehr',
        body: 'إذا سأل شخص: Wohnst du noch in Köln? (هل ما زلت تسكن في كولونيا؟) وأردت القول إنك انتقلت وتوقف ذلك: Nein, ich wohne nicht mehr dort (لا، لم أعد أسكن هناك). وكذلك: Regnet es noch? – Nein, es regnet nicht mehr (لا، لم تعد تمطر).',
      },
      {
        heading: 'موضع nicht mehr في الجملة',
        body: 'تماماً مثل nicht و noch nicht: تقع nicht mehr كوحدة مترابطة في نهاية الوسط قبل الجزء الثاني من الفعل أو الصفة أو المكان المرتبط بالفعل: Ich kann nicht mehr warten / Das Ticket ist nicht mehr gültig / Er arbeitet nicht mehr bei dieser Firma.',
      },
      {
        heading: 'المقارنة مع kein ... mehr',
        body: 'نستخدم nicht mehr لنفي الأفعال والصفات والظروف والأسماء المعرفة بالأداة (Ich liebe dich nicht mehr / Ich finde das Buch nicht mehr). أما لنفي اسم نكرة أو غير معدود كان موجوداً فنستخدم kein ... mehr!',
      },
    ],
    tables: [
      {
        titleArabic: 'ثنائية noch (ما زال) مقابل nicht mehr (لم يعد)',
        headers: ['السؤال (noch)', 'المعنى', 'النفي الكامل (nicht mehr)'],
        rows: [
          [{ text: 'Arbeitet Herr Klein noch hier?' }, { text: 'هل ما زال يعمل هنا؟' }, { text: 'Nein, er arbeitet nicht mehr hier.', highlight: true }],
          [{ text: 'Hast du noch Fieber? (أو: Bist du noch krank?)' }, { text: 'هل ما زلت مريضاً؟' }, { text: 'Nein, ich bin nicht mehr krank.', highlight: true }],
          [{ text: 'Funktioniert der alte Drucker noch?' }, { text: 'هل ما زالت الطابعة تعمل؟' }, { text: 'Nein, sie funktioniert leider nicht mehr.', highlight: true }],
        ],
      },
    ],
    examples: [
      {
        german: 'Früher habe ich viel Süßes gegessen, aber heute esse ich das nicht mehr so oft.',
        arabic: 'سابقاً كنتُ آكل كثيراً من الحلويات، لكنني اليوم لم أعد آكل ذلك كثيراً.',
        highlightToken: 'nicht mehr',
        grammarNote: 'تغير عادة سابقة إلى التوقف أو الانخفاض ← nicht mehr.',
      },
      {
        german: 'Der Supermarkt hat ab 20 Uhr nicht mehr geöffnet.',
        arabic: 'لم يعد السوبرماركت مفتوحاً ابتداءً من الساعة 20.',
        highlightToken: 'nicht mehr geöffnet',
        grammarNote: 'وقعت nicht mehr قبل الصفة/الحالة geöffnet.',
        articleHint: 'der',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Wohnst du noch bei deinen Eltern? – Nein, ich wohne noch nicht dort.',
        correct: 'Wohnst du noch bei deinen Eltern? – Nein, ich wohne nicht mehr dort.',
        whyArabic: 'لإنهاء حالٍ كان قائماً (المقابل لـ noch) نستخدم nicht mehr (لم يعد) وليس noch nicht.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['ظرف', 'فعل'],
      keywords: ['nicht', 'mehr', 'noch'],
      helperLabelArabic: 'أفعال وظروف من قاموسك للتعبير عن التوقف بـ nicht mehr',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أجب بالنفي الصحيح على السؤال (noch - ما زال):',
        sentenceWithBlank: 'Spielt Lukas noch im Fußballverein? – Nein, er spielt ___ dort.',
        options: ['noch nicht', 'nicht mehr', 'kein mehr', 'nichts mehr'],
        correctIndex: 1,
        explanationArabic: 'المقابل المنفي لكلمة noch في الأفعال هو nicht mehr.',
      },
      {
        id: 'ex2',
        type: 'reorder',
        promptArabic: 'رتّب الجملة المنفية بـ nicht mehr:',
        arabicMeaning: 'للأسف لم يعد لديّ وقت للانتظار / لم أعد أستطيع الانتظار.',
        tokens: ['Ich', 'kann', 'leider', 'nicht', 'mehr', 'länger', 'warten.'],
        correctSentence: 'Ich kann leider nicht mehr länger warten.',
        explanationArabic: 'تأتي nicht mehr بعد الفعل الناقص وظرف التقييم وقبل المصدر warten.',
      },
    ],
  },

  {
    id: 'a2_116_noch_kein',
    order: 116,
    level: 'A2',
    category: 'negation',
    titleArabic: 'لا يوجد حتى الآن',
    titleGerman: 'Noch kein',
    summaryArabic: 'يُنفي القالب (noch kein / noch keine / noch keinen...) الأسماء النكرة وغير المعدودة التي لم تتوفر أو لم تتحقق حتى الآن، ويُعد المقابل المنفي لـ (schon ein).',
    keyFormula: 'السؤال: Hast du schon ein / eine / (جمع)؟  ←  النفي: Nein, ich habe noch kein / keine / keinen ... (تُصرَّف حسب الجنس والحالة!)',
    explanationPoints: [
      {
        heading: 'القاعدة البسيطة: متى noch kein ومتى noch nicht؟',
        body: 'كقاعدة ألمانية ثابتة: إذا كان المنفي اسماً نكرة (يصح معه ein/eine) أو اسماً جمعاً بدون أداة، ننفيه بـ kein (إذن مع الزمن: noch kein)! وإذا كان المنفي فعلاً أو صفة أو اسماً معرفاً بـ der/die/das، ننفيه بـ nicht (إذن: noch nicht)!',
      },
      {
        heading: 'تصريف kein المسبوقة بـ noch لا يتغير إطلاقاً',
        body: 'كلمة noch ثابتة قبل kein، بينما تأخذ kein نهاياتها الإعرابية المعتادة حسب جنس الاسم وحالته: • مذكر رفع: noch kein Zug • مذكر نصب: noch keinen Termin • مؤنث رفع/نصب: noch keine Antwort • محايد رفع/نصب: noch kein Auto • جمع: noch keine Pläne.',
      },
      {
        heading: 'الاستخدام الضميري المستقل: noch keiner / noch keins / noch keine',
        body: 'إذا حُذف الاسم لعدم تكراره: Hast du schon einen Laptop? – Nein, ich habe noch keinen. / Hast du schon ein Ticket? – Nein, noch keins.',
      },
    ],
    tables: [
      {
        titleArabic: 'التقابل بين (schon ein) و (noch kein) عبر الأجناس والحالات',
        headers: ['الجنس / الحالة', 'السؤال (schon + ein)', 'النفي (noch + kein)'],
        rows: [
          [{ text: 'مذكر (Akkusativ)', articleHint: 'der' }, { text: 'Hast du schon einen Führerschein?' }, { text: 'Nein, ich habe noch keinen Führerschein.', articleHint: 'der', highlight: true }],
          [{ text: 'مؤنث (Akkusativ)', articleHint: 'die' }, { text: 'Habt ihr schon eine Wohnung?' }, { text: 'Nein, wir haben noch keine Wohnung.', articleHint: 'die', highlight: true }],
          [{ text: 'محايد (Akkusativ)', articleHint: 'das' }, { text: 'Hat das Kind schon ein Fahrrad?' }, { text: 'Nein, es hat noch kein Fahrrad.', articleHint: 'das', highlight: true }],
          [{ text: 'جمع (بدون أداة)', articleHint: 'plural' }, { text: 'Haben Sie schon Pläne?' }, { text: 'Nein, ich habe noch keine Pläne.', articleHint: 'plural', highlight: true }],
        ],
      },
    ],
    examples: [
      {
        german: 'Es tut mir leid, aber ich habe noch keine Antwort von der Firma bekommen.',
        arabic: 'يؤسفني، لكنني لم أتلقَّ أي رد بعدُ من الشركة.',
        highlightToken: 'noch keine Antwort',
        grammarNote: 'die Antwort مؤنث في Akkusativ، فأخذت kein النهاية -e بعد noch.',
        articleHint: 'die',
      },
      {
        german: 'Wir suchen schon lange, aber wir haben noch keinen passenden Tisch gefunden.',
        arabic: 'نبحث منذ وقت طويل، لكننا لم نجد طاولةً مناسبة بعد.',
        highlightToken: 'noch keinen passenden Tisch',
        grammarNote: 'der Tisch مذكر منصوب ← noch keinen، والصفة بعد kein تأخذ -en.',
        articleHint: 'der',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich habe noch nicht einen Termin beim Arzt.',
        correct: 'Ich habe noch keinen Termin beim Arzt.',
        whyArabic: 'الاسم النكرة (einen Termin) يُنفى بأداة النفي kein وليس بـ nicht ← noch keinen Termin.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['اسم'],
      helperLabelArabic: 'أسماء من قاموسك لنفي وجودها حتى الآن بـ noch kein',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر الصيغة الصحيحة لنفي (einen Job - مذكر في Akkusativ):',
        sentenceWithBlank: 'Er hat sein Studium beendet, aber er hat ___ gefunden.',
        options: ['noch nicht einen Job', 'noch kein Job', 'noch keinen Job', 'keinen Job mehr'],
        correctIndex: 2,
        explanationArabic: 'النفي لاسم نكرة مذكر في Akkusativ لحدث لم يتحقق بعد هو noch keinen Job.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'أكمل النفي للاسم الجمع (die Ergebnisse - نتائج):',
        sentenceWithBlank: 'Der Arzt hat ___ vom Bluttest.',
        options: ['noch keine Ergebnisse', 'noch nicht Ergebnisse', 'noch kein Ergebnisse', 'keine Ergebnisse mehr'],
        correctIndex: 0,
        explanationArabic: 'للجمع غير المعرف الذي لم يتوفر حتى الآن نستخدم noch keine.',
      },
    ],
  },

  {
    id: 'a2_117_kein_mehr',
    order: 117,
    level: 'A2',
    category: 'negation',
    titleArabic: 'لم يعد هناك',
    titleGerman: 'Kein … mehr',
    summaryArabic: 'يُنفي القالب (kein ... mehr = لم يعد يوجد / لم يعد لدي...) وجود اسم نكرة أو مادة أو جمع كانت متوفرةً من قبل ونفدت الآن، وهو المقابل المنفي لـ (noch ein / noch).',
    keyFormula: 'السؤال: Gibt es noch ...? / Hast du noch ...?  ←  النفي: Nein, es gibt kein/keine/keinen + الاسم + mehr!',
    explanationPoints: [
      {
        heading: 'التقابل الثابت: noch + اسم ↔ kein + اسم + mehr',
        body: 'في المطبخ أو المتجر أو الحياة اليومية: Haben wir noch Milch? (هل ما زال عندنا حليب؟) ← Nein, wir haben keine Milch mehr (لا، لم يعد عندنا حليب). Gibt es noch freie Plätze? ← Nein, es gibt keine freien Plätze mehr.',
      },
      {
        heading: 'الاسم يقف بين kein و mehr!',
        body: 'لاحظ أن كلمتي kein و mehr تحيطان بالاسم (مثل إطار صغير): keinen Kaffee mehr (لم تعد هناك قهوة)، keine Zeit mehr (لم يعد هناك وقت)، kein Geld mehr (لم يعد هناك مال). وإذا كان الاسم موصوفاً بصفة، تقع الصفة أيضاً داخل الإطار: keine frischen Brötchen mehr!',
      },
      {
        heading: 'الصيغة الضميرية المختصرة (بدون اسم)',
        body: 'عند الإجابة باختصار عن اسم معروف: Hast du noch Zucker? – Nein, ich habe keinen mehr (لأن der Zucker مذكر في Akkusativ) / Hast du noch Zeit? – Nein, ich habe keine mehr.',
      },
    ],
    tables: [
      {
        titleArabic: 'استخدام (kein … mehr) عبر الأجناس والحالات الإعرابية',
        headers: ['الجنس / الحالة', 'السؤال (noch)', 'النفي (kein + الاسم + mehr)'],
        rows: [
          [{ text: 'مذكر (Akkusativ)', articleHint: 'der' }, { text: 'Haben Sie noch Kaffee?' }, { text: 'Wir haben keinen Kaffee mehr.', articleHint: 'der', highlight: true }],
          [{ text: 'مؤنث (Akkusativ)', articleHint: 'die' }, { text: 'Hast du noch Zeit?' }, { text: 'Ich habe leider keine Zeit mehr.', articleHint: 'die', highlight: true }],
          [{ text: 'محايد (Akkusativ)', articleHint: 'das' }, { text: 'Gibt es noch Brot?' }, { text: 'Es gibt leider kein Brot mehr.', articleHint: 'das', highlight: true }],
          [{ text: 'جمع (Akkusativ)', articleHint: 'plural' }, { text: 'Haben Sie noch Äpfel?' }, { text: 'Nein, ich habe keine Äpfel mehr.', articleHint: 'plural', highlight: true }],
        ],
      },
    ],
    examples: [
      {
        german: 'Tut mir leid, um diese Uhrzeit gibt es keinen Kuchen mehr.',
        arabic: 'آسف، في مثل هذا الوقت لم يعد يوجد كعك.',
        highlightToken: 'keinen Kuchen mehr',
        grammarNote: 'der Kuchen مذكر وبعد es gibt (Akkusativ) يصبح keinen، وتقف mehr بعد الاسم.',
        articleHint: 'der',
      },
      {
        german: 'Mein alter Laptop hat keinen Speicherplatz mehr für neue Fotos.',
        arabic: 'حاسوبي المحمول القديم لم تعد فيه مساحة تخزين لصور جديدة.',
        highlightToken: 'keinen Speicherplatz mehr',
        grammarNote: 'der Speicherplatz مذكر منصوب ← keinen ... mehr.',
        articleHint: 'der',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich habe nicht mehr Geld. / Ich habe keine mehr Zeit.',
        correct: 'Ich habe kein Geld mehr. / Ich habe keine Zeit mehr.',
        whyArabic: '1) نستخدم kein وليس nicht مع الاسم النكرة Geld. 2) الكلمة mehr تأتي **بعد** الاسم (keine Zeit mehr) وليس قبله!',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['اسم'],
      helperLabelArabic: 'أسماء ومواد من قاموسك للتدرب على نفي نفادها بـ kein ... mehr',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أكمل الجملة لتعني «لم يعد يوجد خبز طازج (das Brot - محايد)»:',
        sentenceWithBlank: 'In der Bäckerei gibt es am Abend leider ___ .',
        options: [
          'nicht mehr frisches Brot',
          'kein frisches Brot mehr',
          'kein mehr frisches Brot',
          'noch kein frisches Brot',
        ],
        correctIndex: 1,
        explanationArabic: 'الترتيب الدقيق هو أداة النفي kein + الصفة + الاسم + mehr في النهاية: kein frisches Brot mehr.',
      },
      {
        id: 'ex2',
        type: 'reorder',
        promptArabic: 'رتّب جملة النفي التالية:',
        arabicMeaning: 'لم يعد لديّ أي صبر على الانتظار.',
        tokens: ['Ich', 'habe', 'keine', 'Geduld', 'mehr', 'zu', 'warten.'],
        correctSentence: 'Ich habe keine Geduld mehr zu warten.',
        explanationArabic: 'die Geduld مؤنث ← keine، وتليها mehr مباشرة بعد الاسم.',
      },
    ],
  },

  {
    id: 'a2_118_niemand',
    order: 118,
    level: 'A2',
    category: 'negation',
    titleArabic: 'لا أحد',
    titleGerman: 'Niemand',
    summaryArabic: 'يُنفي الضمير niemand (لا أحد) وجود أي شخص في الجملة، ويُعد المقابل المنفي لـ jemand (شخص ما)، ولا يُجمع مع nicht أو kein أبداً.',
    keyFormula: 'jemand (شخص ما) ↔ niemand (لا أحد)  |  الفعل مفرد دائماً  |  Akk: niemanden · Dat: niemandem',
    explanationPoints: [
      {
        heading: 'المقابل المنفي للضمائر الشخصية غير المحددة (jemand / alle)',
        body: 'إذا سُئلت: Kommt jemand mit? (هل سيأتي أحد معك؟) أو Kennst du jemanden hier?، يكون النفي الطبيعي الكامل: Nein, niemand kommt mit / Nein, ich kenne niemanden hier. ولا نضيف nicht مطلقاً!',
      },
      {
        heading: 'التصريف الدقيق في الحالات الثلاث',
        body: '• Nominativ: niemand (Niemand weiß das).\n• Akkusativ: niemanden (أو niemand في الكلام السريع): Ich habe niemanden im Flur gesehen.\n• Dativ: niemandem (أو niemand في الكلام السريع): Sie hat niemandem etwas gesagt.',
      },
      {
        heading: 'حذف الإضافة الزائدة وموقعه في الجملة',
        body: 'يحتل niemand إما الموقع الأول كفاعل (Niemand hat angerufen) أو موقع المفعول به بعد الفعل (Im Büro war niemand / Ich habe niemandem geholfen). وعند اتباعه بـ sonst تصبح: sonst niemand (لا أحد غيره) أو niemand anders.',
      },
    ],
    tables: [
      {
        titleArabic: 'نفي الأشخاص بـ niemand في الحالات الإعرابية',
        headers: ['الحالة الإعرابية', 'المثبت (jemand)', 'المنفي (niemand)', 'مثال'],
        rows: [
          [{ text: 'Nominativ (فاعل)' }, { text: 'jemand' }, { text: 'niemand', highlight: true }, { text: 'Niemand hat die Tür geöffnet.' }],
          [{ text: 'Akkusativ (مفعول به)' }, { text: 'jemanden' }, { text: 'niemanden', highlight: true }, { text: 'Er kennt hier niemanden.' }],
          [{ text: 'Dativ (مجرور)' }, { text: 'jemandem' }, { text: 'niemandem', highlight: true }, { text: 'Wir haben niemandem davon erzählt.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Obwohl das Licht im Büro an war, habe ich dort niemanden angetroffen.',
        arabic: 'رغم أن الضوء في المكتب كان مضاءً، لم أجد أحداً هناك.',
        highlightToken: 'niemanden',
        grammarNote: 'الفعل antreffen يأخذ Akkusativ، فأخذت niemand نهاية النصب -en.',
        articleHint: 'das',
      },
      {
        german: 'Niemand von meinen Nachbarn weiß, wem dieses weiße Fahrrad gehört.',
        arabic: 'لا أحد من جيراني يعرف لمن تنتمي هذه الدراجة البيضاء.',
        highlightToken: 'Niemand ... weiß',
        grammarNote: 'رغم الإشارة لمجموعة جيران (plural)، يبقى الفعل مع niemand مفرداً (weiß).',
        articleHint: 'das',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich habe niemanden nicht gesehen.',
        correct: 'Ich habe niemanden gesehen.',
        whyArabic: 'لا نجمع في الألمانية القياسية بين نفيين في جملة واحدة؛ niemand تنفي الجملة وحدها دون nicht.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['ضمير', 'فعل'],
      keywords: ['niemand', 'jemand'],
      helperLabelArabic: 'ضمائر وأفعال من قاموسك لاستخدامها مع niemand',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أجب بالنفي عن سؤال الأشخاص (hat jemand...?) في حالة Dativ بعد (mit):',
        sentenceWithBlank: 'Hast du heute mit jemandem telefoniert? – Nein, ich habe mit ___ gesprochen.',
        options: ['niemandem', 'niemanden', 'nicht jemandem', 'niemandes'],
        correctIndex: 0,
        explanationArabic: 'حرف الجر mit يتطلب Dativ؛ لذا الصيغة الصحيحة الدقيقة هي niemandem.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'اختر التصريف الصحيح للفعل بعد الفاعل (Niemand):',
        sentenceWithBlank: 'Niemand ___ diesen schwierigen Text ohne Wörterbuch.',
        options: ['verstehen', 'versteht', 'verstehst', 'verstanden'],
        correctIndex: 1,
        explanationArabic: 'niemand ضمير مفرد غائب يأخذ تصريف er/sie/es: versteht.',
      },
    ],
  },

  {
    id: 'a2_119_nichts',
    order: 119,
    level: 'A2',
    category: 'negation',
    titleArabic: 'لا شيء',
    titleGerman: 'Nichts',
    summaryArabic: 'يُنفي الضمير nichts (لا شيء) الأشياء والمواضيع غير المحددة، وهو المقابل المنفي لـ etwas (شيء ما) و alles (كل شيء)، ولا يتصرف أبداً في أي حالة إعرابية!',
    keyFormula: 'etwas / alles ↔ nichts (كلمة ثابتة بحرف s في الآخر، لا تتغير ولا تأخذ nicht معها)',
    explanationPoints: [
      {
        heading: 'ثابت تماماً: لا يأخذ نهايات إعرابية',
        body: 'سواء كان فاعلاً (Nichts passiert = لا شيء يحدث)، أو مفعولاً به (Ich sehe nichts = لا أرى شيئاً)، أو بعد حرف جر (Ich habe von nichts gewusst = لم أعلم بشيء)، تبقى كلمة nichts ثابتةً كما هي!',
      },
      {
        heading: 'الفرق الدقيق بين nichts و nicht (حرف s يصنع المعنى!)',
        body: '• nicht (بدون s): أداة نفي تعني «لا / ليس» (Ich arbeite nicht = أنا لا أعمل).\n• nichts (بحرف s): ضمير نفي يعني «لا شيء» (Ich arbeite nichts = لا أعمل أي شيء على الإطلاق / Das macht nichts = لا بأس / لا يهم).',
      },
      {
        heading: 'الصفة المحولة لاسم بعد nichts: بحرف كبير و -es',
        body: 'تماماً مثل etwas، إذا جاءت صفة تصف nichts نكتبها بحرف كبير مع نهاية -es: Heute gibt es nichts Neues (لا يوجد جديد اليوم)، Ich wünsche mir nichts Besonderes (لا أتمنى شيئاً خاصاً).',
      },
    ],
    tables: [
      {
        titleArabic: 'مقارنة etwas و alles مع النفي بـ nichts',
        headers: ['السؤال (etwas / alles)', 'النفي بـ nichts', 'المعنى'],
        rows: [
          [{ text: 'Möchtest du etwas trinken?' }, { text: 'Nein danke, ich möchte nichts trinken.', highlight: true }, { text: 'لا شكراً، لا أريد شرب شيء.' }],
          [{ text: 'Hast du alles verstanden?' }, { text: 'Nein, leider habe ich fast nichts verstanden.', highlight: true }, { text: 'لا، للأسف لم أفهم شيئاً تقريباً.' }],
          [{ text: 'Gibt es etwas Neues?' }, { text: 'Nein, es gibt nichts Neues.', highlight: true }, { text: 'لا، لا يوجد أي جديد.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Tut mir leid für die Verspätung! – Das macht doch nichts, ich bin auch erst angekommen.',
        arabic: 'آسف على التأخير! – لا بأس أبداً، أنا أيضاً وصلتُ للتو فقط.',
        highlightToken: 'Das macht doch nichts',
        grammarNote: 'تعبير يومي ثابت جداً باستخدام nichts.',
      },
      {
        german: 'Im Kühlschrank liegt nichts mehr außer einer halben Zitrone.',
        arabic: 'لا يوجد شيء في الثلاجة بعدُ سوى نصف ليمونة.',
        highlightToken: 'nichts mehr',
        grammarNote: 'دمج nichts مع mehr يعطي معنى «لم يعد يوجد شيء».',
        articleHint: 'der',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich habe heute noch nicht nichts gegessen.',
        correct: 'Ich habe heute noch nichts gegessen.',
        whyArabic: 'لا نجمع بين nicht و nichts أبداً؛ للتعبير عن «لم آكل شيئاً بعد» نقول noch nichts.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['ضمير', 'ظرف'],
      keywords: ['nichts', 'etwas', 'alles'],
      helperLabelArabic: 'ضمائر وكلمات من قاموسك للتدرب على nichts',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر بين (nicht) و (nichts) لإكمال الجملة:',
        sentenceWithBlank: 'In diesem dunklen Raum kann man überhaupt ___ sehen.',
        options: ['nicht', 'nichts', 'kein', 'niemand'],
        correctIndex: 1,
        explanationArabic: 'المعنى «لا يمكن للمرء رؤية أي شيء على الإطلاق» ← ضمير المفعول به هو nichts.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'أكمل الصفة المحولة لاسم بعد (nichts):',
        sentenceWithBlank: 'Für das Abendessen brauchst du nichts ___ zu kaufen.',
        options: ['teuer', 'teures', 'Teures', 'Teurer'],
        correctIndex: 2,
        explanationArabic: 'الصفة بعد nichts تتحول لاسم وتُكتب بحرف كبير مع نهاية المحايد -es: nichts Teures.',
      },
    ],
  },

  {
    id: 'a2_120_nie_niemals',
    order: 120,
    level: 'A2',
    category: 'negation',
    titleArabic: 'أبدًا',
    titleGerman: 'Nie und niemals',
    summaryArabic: 'يُنفي الظرفان nie و niemals (أبداً / إطلاقاً) التكرارَ تماماً بنسبة 0%، ويُعدان المقابل المنفي لظروف التكرار المثبتة مثل immer و oft و manchmal و jemals.',
    keyFormula: 'immer / oft / manchmal / jemals ↔ nie / niemals  |  (لا يُجمعان مع nicht مطلقاً!)',
    explanationPoints: [
      {
        heading: 'التقابل التام مع ظروف التكرار',
        body: 'إذا سُئلت بـ Warst du schon einmal in Japan? (هل سبق أن زرتَ اليابان ولو مرة؟) أو Trinkst du oft Cola?، تنفي ذلك قطعياً بـ: Nein, ich war noch nie in Japan (أبداً حتى الآن) أو Ich trinke nie Cola (لا أشرب الكولا أبداً).',
      },
      {
        heading: 'الفرق الأسلوبي بين nie و niemals',
        body: '• nie هي الكلمة اليومية الطبيعية والمحايدة («أبداً»).\n• niemals أكثر تأكيداً وحدّةً وعاطفةً («مستحيل أبداً / قطعاً لن...»): Das würde ich niemals tun! (لن أفعل ذلك أبداً!).',
      },
      {
        heading: 'التراكيب المركبة المهمة مع nie في A2',
        body: '• noch nie (لم يحدث من قبل أبداً حتى الآن): Ich habe so etwas noch nie gesehen.\n• fast nie (شبه معدوم / نادراً جداً): Er kommt fast nie zu spät.\n• nie mehr / nie wieder (لن يتكرر أبداً في المستقبل): Ich mache diesen Fehler nie wieder!',
      },
    ],
    tables: [
      {
        titleArabic: 'صور النفي الزمني بـ nie و niemals في الجملة الألمانية',
        headers: ['التركيب', 'الدلالة الزمنية', 'مثال'],
        rows: [
          [{ text: 'nie / niemals', highlight: true }, { text: 'نفي التكرار عموماً (0%)' }, { text: 'Sie vergisst nie den Geburtstag ihrer Mutter.' }],
          [{ text: 'noch nie', highlight: true }, { text: 'من الماضي حتى الآن (مع Perfekt غالباً)' }, { text: 'Ich bin noch nie geflogen.' }],
          [{ text: 'nie wieder / nie mehr', highlight: true }, { text: 'من الآن فصاعداً للمستقبل' }, { text: 'Ich werde dort nie wieder einkaufen!' }],
          [{ text: 'niemals (مؤكد)', highlight: true }, { text: 'تأكيد قاطع' }, { text: 'Niemals hätte ich das gedacht!' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Mein Großvater war in seinem ganzen Leben noch nie im Krankenhaus.',
        arabic: 'لم يدخل جدي المستشفى أبداً في حياته كلها حتى الآن.',
        highlightToken: 'noch nie',
        grammarNote: 'تجربة حياتية من الماضي للحاضر تُنفى بـ noch nie (بدون nicht).',
        articleHint: 'der',
      },
      {
        german: 'Das Hotel war so laut, dass ich dort niemals wieder übernachten möchte.',
        arabic: 'كان الفندق صاخباً جداً لدرجة أنني لا أرغب في المبيت هناك أبداً مجدداً.',
        highlightToken: 'niemals wieder',
        grammarNote: 'توكيد الرفض المستقبلي باستخدام niemals wieder.',
        articleHint: 'das',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich bin noch nie in Berlin nicht gewesen.',
        correct: 'Ich bin noch nie in Berlin gewesen.',
        whyArabic: 'كلمة nie تحمل معنى النفي بالكامل ولا يجتمع معها nicht في نفس الجملة.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['ظرف'],
      keywords: ['nie', 'niemals', 'immer', 'oft'],
      helperLabelArabic: 'ظروف التكرار والنفي في قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أجب بالنفي القاطع عن سؤال التجربة (schon einmal - هل سبق):',
        sentenceWithBlank: 'Haben Sie schon einmal Ski gefahren? – Nein, das habe ich ___ gemacht.',
        options: ['nicht mehr', 'noch nie', 'nie wieder', 'nicht immer'],
        correctIndex: 1,
        explanationArabic: 'النفي المناسب لتجربة لم تحدث ولو مرة في الحياة حتى الآن هو noch nie.',
      },
      {
        id: 'ex2',
        type: 'reorder',
        promptArabic: 'رتّب الجملة المنفية التالية:',
        arabicMeaning: 'لن أنسى هذه المساعدة أبداً.',
        tokens: ['Ich', 'werde', 'dir', 'diese', 'Hilfe', 'niemals', 'vergessen.'],
        correctSentence: 'Ich werde dir diese Hilfe niemals vergessen.',
        explanationArabic: 'تقع niemals داخل الإطار الفعلي قبل المصدر vergessen في النهاية.',
      },
    ],
  },

  {
    id: 'a2_121_nirgendwo',
    order: 121,
    level: 'A2',
    category: 'negation',
    titleArabic: 'لا مكان',
    titleGerman: 'Nirgendwo',
    summaryArabic: 'يُنفي الظرف المكاني nirgendwo (ومرادفه nirgends) وجود الشيء في أي مكان على الإطلاق، وهو المقابل المنفي لـ überall (في كل مكان) و irgendwo (في مكان ما).',
    keyFormula: 'überall / irgendwo ↔ nirgendwo / nirgends (في لا مكان)  |  للاتجاه: nirgendwohin (إلى لا مكان)',
    explanationPoints: [
      {
        heading: 'نفي المكان الثابت: nirgendwo / nirgends',
        body: 'عندما تبحث عن شيء في كل مكان ولا تجده، تقول: Ich habe meine Schlüssel überall gesucht, aber sie sind nirgendwo! (أو nirgends). ولا نضيف nicht مطلقاً إلى الجملة!',
      },
      {
        heading: 'المقابل الثلاثي المكاني الكامل',
        body: '• مكان محدد أو عام بالشمول: überall (في كل مكان).\n• مكان غير محدد: irgendwo (في مكان ما).\n• النفي الكامل للمكان: nirgendwo / nirgends (في لا مكان / ولا في أي مكان).',
      },
      {
        heading: 'التمييز للاتجاه (Wohin?) والمنشأ (Woher?)',
        body: 'مثل irgendwo ← irgendwohin (إلى مكان ما)، يمكن تركيب الاتجاه مع nirgendwohin (إلى أي مكان — مثلاً: Ich fahre heute nirgendwohin = لن أذهب إلى أي مكان اليوم!).',
      },
    ],
    tables: [
      {
        titleArabic: 'خريطة ظروف المكان الإيجابية والمنفية',
        headers: ['الدلالة', 'السؤال / المثبت', 'النفي المكاني الكامل'],
        rows: [
          [{ text: 'الموقع الثابت (Wo?)' }, { text: 'überall / irgendwo (في مكان ما)' }, { text: 'nirgendwo / nirgends (في لا مكان)', highlight: true }],
          [{ text: 'الاتجاه (Wohin?)' }, { text: 'überallhin / irgendwohin' }, { text: 'nirgendwohin (إلى أي مكان)', highlight: true }],
          [{ text: 'مثال تطبيقي' }, { text: 'Mein Handy muss doch irgendwo liegen!' }, { text: 'Nein, es liegt nirgendwo im Zimmer.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Nirgendwo sonst schmeckt das Eis so gut wie in dieser kleinen Eisdiele.',
        arabic: 'لا يتذوق المرء المثلجات بهذا المذاق الرائع في أي مكان آخر مثل هذا المحل الصغير.',
        highlightToken: 'Nirgendwo sonst',
        grammarNote: 'Nirgendwo في الموقع 1 متبوعةً بالظرف sonst ثم الفعل schmeckt في الموقع 2.',
        articleHint: 'das',
      },
      {
        german: 'Am verregneten Sonntag wollte niemand von uns irgendwohin fahren; wir gingen nirgendwohin.',
        arabic: 'في يوم الأحد الممطر لم يرغب أحد منا في الذهاب لأي مكان؛ لم نذهب إلى أي مكان.',
        highlightToken: 'nirgendwohin',
        grammarNote: 'استُخدمت nirgendwohin مع الفعل الحركي gehen للدلالة على الوجهة (Wohin?).',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich kann meine Brille nirgendwo nicht finden.',
        correct: 'Ich kann meine Brille nirgendwo finden.',
        whyArabic: 'nirgendwo تنفي المكان بنفسها تماماً، فلا نضع معها nicht.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['ظرف'],
      keywords: ['nirgendwo', 'irgendwo', 'überall'],
      helperLabelArabic: 'ظروف المكان المتاحة في قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أكمل النفي المكاني المناسب لإكمال المعنى:',
        sentenceWithBlank: 'Ich habe im Wohnzimmer, in der Küche und im Flur gesucht, aber meine Uhr ist ___ .',
        options: ['irgendwo', 'überall', 'nirgendwo', 'nicht überall'],
        correctIndex: 2,
        explanationArabic: 'لم تُوجد الساعة بعد البحث في كل مكان ← nirgendwo.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'اختر الصيغة الصحيحة مع فعل الحركة (fahren - Wohin?):',
        sentenceWithBlank: 'Im August bleiben wir in unserer Stadt und fahren ___ .',
        options: ['nirgendwoher', 'nirgendwohin', 'überall', 'wohin nicht'],
        correctIndex: 1,
        explanationArabic: 'للاتجاه (Wohin?) مع الفعل fahren نضيف -hin إلى nirgendwo: nirgendwohin.',
      },
    ],
  },

  {
    id: 'a2_122_teilnegation',
    order: 122,
    level: 'A2',
    category: 'negation',
    titleArabic: 'النفي الجزئي',
    titleGerman: 'Teilnegation',
    summaryArabic: 'يُستخدم النفي الجزئي (Sondernegation / Teilnegation) لنفي جزء واحد محدد فقط من الجملة (كالوقت أو الشخص أو المكان أو الصفة) دون نفي الفعل بأكمله، وتوضع nicht مباشرةً أمام العنصر المنفي.',
    keyFormula: 'nicht + [العنصر المحدد المنفي فقط] + ... , sondern + [العنصر الصحيح البديل]',
    explanationPoints: [
      {
        heading: 'القاعدة الذهبية: أين تقف nicht في النفي الجزئي؟',
        body: 'في النفي الجزئي لا تذهب nicht لنهاية الجملة، بل تلتصق مباشرةً **أمام** الكلمة أو العبارة التي تنفيها وتنطق بنبرة تأكيد واضحة: Nicht ich habe das gesagt, sondern Paul! (لم أقل أنا ذلك، بل باول!).',
      },
      {
        heading: 'مقارنة تغيّر المعنى بتحريك nicht داخل نفس الجملة',
        body: 'انظر كيف يتبدل المقصود:\n• Wir fahren nicht morgen nach Bonn (, sondern am Freitag). ← نفي الموعد فقط!\n• Wir fahren morgen nicht nach Bonn (, sondern nach Köln). ← نفي الوجهة فقط!\n• Nicht wir fahren morgen nach Bonn (, sondern unsere Kollegen). ← نفي الفاعل فقط!',
      },
      {
        heading: 'التلازم الشائع مع sondern (بل)',
        body: 'غالباً ما يتبع النفي الجزئي تصحيحٌ في الجزء الثاني من الجملة باستخدام أداة الربط sondern (بل)، لتقديم المعلومة الحقيقية بدلاً من الجزء المنفي.',
      },
    ],
    tables: [
      {
        titleArabic: 'تحريك nicht في الجملة لتغيير الجزء المنفي (Teilnegation)',
        headers: ['الجزء المنفي', 'الجملة الصحيحة', 'المعنى الدقيق'],
        rows: [
          [{ text: 'الفاعل (wer?)' }, { text: 'Nicht Anna kocht heute, sondern Tim.', highlight: true }, { text: 'ليست آنا من تطبخ اليوم، بل تيم.' }],
          [{ text: 'الزمان (wann?)' }, { text: 'Anna kocht nicht heute, sondern morgen.', highlight: true }, { text: 'لن تطبخ آنا اليوم، بل غداً.' }],
          [{ text: 'الطريقة (wie?)' }, { text: 'Anna kocht heute nicht allein, sondern mit Tim.', highlight: true }, { text: 'لن تطبخ وحدها، بل مع تيم.' }],
          [{ text: 'الشيء (was?)' }, { text: 'Anna kocht heute keine Suppe, sondern Nudeln.', highlight: true }, { text: 'نفي الاسم النكرة بـ kein + sondern.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Ich lerne Deutsch nicht nur für meinen Beruf, sondern auch aus großem Interesse.',
        arabic: 'أنا لا أتعلم الألمانية فقط لأجل مهنتي، بل أيضاً بدافع الاهتمام الكبير.',
        highlightToken: 'nicht nur für meinen Beruf, sondern',
        grammarNote: 'جاءت nicht مباشرة قبل العبارة الحرفية für meinen Beruf لتنفي اقتصار الغرض عليها.',
        articleHint: 'der',
      },
      {
        german: 'Wir treffen uns am Samstag nicht vor dem Kino, sondern direkt im Café.',
        arabic: 'لن نلتقي يوم السبت أمام السينما، بل مباشرة في المقهى.',
        highlightToken: 'nicht vor dem Kino, sondern',
        grammarNote: 'اللقاء نفسه قائم يوم السبت، لكن المنفي هو المكان فقط (أمام السينما).',
        articleHint: 'das',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Wir treffen uns vor dem Kino nicht, sondern im Café.',
        correct: 'Wir treffen uns nicht vor dem Kino, sondern im Café.',
        whyArabic: 'لنفي عبارة مكان محددة وتصحيحها بـ sondern، يجب أن تقف nicht **قبل** العبارة المنفية مباشرة.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['ظرف', 'أداة_ربط'],
      keywords: ['nicht', 'sondern'],
      helperLabelArabic: 'كلمات وأدوات ربط من قاموسك للتدرب على النفي الجزئي',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر الجملة التي تنفي «اليوم» فقط وتستبدله بـ «غداً»:',
        sentenceWithBlank: '___',
        options: [
          'Ich fliege am Montag nach Rom nicht, sondern am Dienstag.',
          'Ich fliege nicht am Montag nach Rom, sondern am Dienstag.',
          'Ich nicht fliege am Montag nach Rom, sondern am Dienstag.',
          'Ich fliege am Montag nicht nach Rom, sondern am Dienstag.',
        ],
        correctIndex: 1,
        explanationArabic: 'يجب أن تسبق nicht مباشرةً العنصر الذي تنفيه وتصححه بعد sondern، وهو am Montag.',
      },
      {
        id: 'ex2',
        type: 'reorder',
        promptArabic: 'رتّب جملة النفي الجزئي للوجهة:',
        arabicMeaning: 'هذا القطار لا يسافر إلى هامبورغ، بل إلى بريمن.',
        tokens: ['Dieser', 'Zug', 'fährt', 'nicht', 'nach', 'Hamburg,', 'sondern', 'nach', 'Bremen.'],
        correctSentence: 'Dieser Zug fährt nicht nach Hamburg, sondern nach Bremen.',
        explanationArabic: 'وقعت nicht قبل العبارة المكانية الأولى (nach Hamburg) وتلتها sondern بالبديل.',
      },
    ],
  },

  {
    id: 'a2_123_satznegation',
    order: 123,
    level: 'A2',
    category: 'negation',
    titleArabic: 'نفي الجملة بالكامل',
    titleGerman: 'Satznegation',
    summaryArabic: 'يُنفي القالب الكامل (Satznegation) معنى الجملة كله (الفعل والحدث)، ويمتلك قاعدة موقع دقيقة لـ nicht داخل الجملة حسب نوع الفعل والمكملات الموجودة.',
    keyFormula: 'nicht تأتي: 1) في الآخر تماماً إذا لا يوجد مكمل ثانٍ  |  2) بعد الزمن والمفعول المعرف  |  3) قبل: الصفة، المكان، الحرف الثابت، والجزء الثاني من الفعل',
    explanationPoints: [
      {
        heading: 'القاعدة السهلة لتحديد موقع nicht في نفي الجملة الكاملة',
        body: 'في جملة رئيسية، تتحرك nicht نحو نهاية الجملة (لأنها تنفي الحدث كله المرتبط بالفعل)، فتتجاوز الفاعل والضمير والمفعول المعرف والظرف الزمني. لكنها تتوقف دائماً قبل كل ما يُكمل معنى الفعل أو يغلق الإطار الفعلي!',
      },
      {
        heading: 'العناصر التي تسبقها nicht في نفي الجملة',
        body: '• قبل المصدر أو التصريف الثالث أو البادئة المنفصلة: Ich rufe heute nicht an / Sie kann heute nicht kommen.\n• قبل الصفة والاسم مع sein: Das Wetter ist heute nicht schön / Er ist nicht Lehrer.\n• قبل المكان الإلزامي والوجهة: Ich wohne nicht in Wien / Wir fahren heute nicht nach München.\n• قبل حرف الجر الثابت للفعل: Ich denke heute nicht an die Arbeit.',
      },
      {
        heading: 'في الجملة الفرعية (Nebensatz)',
        body: 'عندما تصبح الجملة فرعية، تقف nicht في نفس مكانها تماماً قبل المكملات والأفعال المجمعة في النهاية: ..., weil ich heute Abend nicht ins Kino gehen kann.',
      },
    ],
    tables: [
      {
        titleArabic: 'مواضع nicht في نفي الجملة الكاملة (Satznegation)',
        headers: ['تركيب الجملة', 'أين تقف nicht؟', 'مثال'],
        rows: [
          [{ text: 'فعل واحد + مفعول معرف / زمان' }, { text: 'في نهاية الجملة تماماً' }, { text: 'Ich kenne diesen Mann leider nicht.', highlight: true }],
          [{ text: 'فعل منفصل / ناقص / ماضي Perfekt' }, { text: 'قبل البادئة / المصدر / Partizip II', highlight: true }, { text: 'Der Zug fährt heute pünktlich nicht? → Der Zug fährt heute nicht ab.' }],
          [{ text: 'مع صفة خبرية أو مكان إجباري' }, { text: 'قبل الصفة أو العبارة المكانية', highlight: true }, { text: 'Meine Kollegen sind heute nicht im Büro.', highlight: true }],
          [{ text: 'مع فعل + حرف جر ثابت' }, { text: 'قبل حرف الجر الثابت مباشرة', highlight: true }, { text: 'Er interessiert sich nicht für Politik.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Wegen des schlechten Wetters findet das Straßenfest heute Abend nicht statt.',
        arabic: 'بسبب الطقس السيء لن يقام مهرجان الشارع مساء اليوم.',
        highlightToken: 'nicht statt',
        grammarNote: 'البادئة المنفصلة statt (من stattfinden) أغلقت الجملة، فوقفت nicht قبلها مباشرة.',
        articleHint: 'das',
      },
      {
        german: 'Sie hat mir meine letzte Frage in der E-Mail leider noch nicht beantwortet.',
        arabic: 'لم تُجب على سؤالي الأخير في البريد الإلكتروني للأسف بعد.',
        highlightToken: 'noch nicht beantwortet',
        grammarNote: 'وقفت nicht بعد الضمائر والمفعولات وقبل التصريف الثالث beantwortet.',
        articleHint: 'die',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich interessiere mich für diesen Sport nicht.',
        correct: 'Ich interessiere mich nicht für diesen Sport.',
        whyArabic: 'حرف الجر الثابت (für diesen Sport) جزء مكمل لمعنى الفعل؛ لذلك تسبقه nicht في النفي الكامل.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['ظرف', 'فعل'],
      keywords: ['nicht'],
      helperLabelArabic: 'أفعال وظروف من قاموسك للتدرب على نفي الجملة الكاملة',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر الجملة المضبوطة في نفي الجملة الكاملة مع الفعل (arbeiten) وحرف الجر المكاني:',
        sentenceWithBlank: '___',
        options: [
          'Mein Onkel arbeitet in dieser Firma nicht mehr.',
          'Mein Onkel arbeitet nicht mehr in dieser Firma.',
          'Nicht mein Onkel arbeitet in dieser Firma mehr.',
          'Mein Onkel nicht mehr arbeitet in dieser Firma.',
        ],
        correctIndex: 1,
        explanationArabic: 'تقف أداة النفي قبل العبارة المكانية المرتبطة بالفعل (nicht mehr in dieser Firma).',
      },
      {
        id: 'ex2',
        type: 'reorder',
        promptArabic: 'رتّب جملة النفي الكامل مع فعل منفصل:',
        arabicMeaning: 'لن أتسوق اليوم في السوبرماركت.',
        tokens: ['Ich', 'kaufe', 'heute', 'im', 'Supermarkt', 'nicht', 'ein.'],
        correctSentence: 'Ich kaufe heute im Supermarkt nicht ein.',
        explanationArabic: 'تقف nicht قبل البادئة المنفصلة ein في آخر الجملة (أو قبل im Supermarkt إذا أردت نفي التسوق هناك تحديداً: nicht im Supermarkt ein، وفي النفي الكلي بعد الظروف قبل ein).',
      },
    ],
  },

  // ==================== SECTION 12: WORTBILDUNG (10) ====================
  {
    id: 'a2_124_praefixe',
    order: 124,
    level: 'A2',
    category: 'wortbildung',
    titleArabic: 'السوابق',
    titleGerman: 'Präfixe',
    summaryArabic: 'تتصل السوابق (Präfixe) ببداية الأفعال والصفات لتغيّر معناها أو اتجاهها؛ في الأفعال تنقسم إلى سوابق منفصلة منبورة وأخرى غير منفصلة مدمجة ولكل منها دلالات تساعد على فهم الكلمات الجديدة.',
    keyFormula: 'سوابق منفصلة (ab-, an-, auf-, aus-, ein-, mit-, vor-, zu-)  |  سوابق غير منفصلة (be-, emp-, ent-, er-, ge-, miss-, ver-, zer-)  |  سوابق الصفات (un-)',
    explanationPoints: [
      {
        heading: '1) السوابق المنفصلة (Trennbare Präfixe) ودلالاتها المكانية',
        body: 'تحمل نبرة الصوت القوية وتنفصل عن الفعل:\n• ein- (للداخل): einsteigen, einziehen (يسكن).\n• aus- (للخارج / إيقاف): aussteigen, ausmachen.\n• auf- (فتح / للأعلى): aufmachen, aufstehen.\n• zu- (إغلاق / باتجاه): zumachen, zuhören.\n• ab- (انفصال / مغادرة): abfahren, abholen.\n• an- (بداية / تشغيل / اتجاه): anmachen, ankommen.\n• mit- (المشاركة معاً): mitkommen, mitbringen.',
      },
      {
        heading: '2) السوابق غير المنفصلة (Untrennbare Präfixe) ودلالاتها المهمة في A2',
        body: 'لا تأخذ نبرة صوت ولا تنفصل ولا تأخذ ge- في الماضي:\n• ver- (خطأ/فقدان/تغير): sich verlaufen (يضيع الطريق)، vergessen، verkaufen.\n• zer- (تدمير وتفتيت): zerbrechen (ينكسر قطعاً)، zerstören.\n• ent- (إزالة/هروب): entdecken (يكتشف)، entschuldigen.\n• be- (تعدية الفعل لشيء): besuchen، bezahlen، beschreiben.\n• miss- (فشل أو سوء): missverstehen (يسيء الفهم).',
      },
      {
        heading: '3) سوابق الأسماء والصفات مثل un- و haupt- و lieblings-',
        body: 'بالإضافة لأفعال، تُغيّر البادئة un- معنى الصفة أو الاسم للعكس (unglücklich، der Unfall)، وتفيد البوادئ الاسمية مثل Haupt- (رئيسي: der Hauptbahnhof) و Lieblings- (المفضل: das Lieblingsessen) تكوين مفردات غنية.',
      },
    ],
    tables: [
      {
        titleArabic: 'أهم السوابق الألمانية ومعانيها في مستوى A2',
        headers: ['السابقة', 'النوع', 'المعنى الغالب', 'أمثلة نموذجية'],
        rows: [
          [{ text: 'ein- / aus-', highlight: true }, { text: 'منفصلة (trennbar)' }, { text: 'دخول / خروج أو إيقاف' }, { text: 'einsteigen / aussteigen / ausmachen' }],
          [{ text: 'auf- / zu-', highlight: true }, { text: 'منفصلة (trennbar)' }, { text: 'فتح / إغلاق' }, { text: 'aufmachen / zumachen / abschließen' }],
          [{ text: 'ver-', highlight: true }, { text: 'غير منفصلة' }, { text: 'تغيّر، نسيان، أو خطأ' }, { text: 'verstehen / verlieren / sich verfahren' }],
          [{ text: 'zer- / ent-', highlight: true }, { text: 'غير منفصلة' }, { text: 'تكسّر / كشف أو إزالة' }, { text: 'zerbrechen / entdecken / entscheiden' }],
          [{ text: 'miss- / un-', highlight: true }, { text: 'عكس / سوء' }, { text: 'سوء الفهم أو النفي التام' }, { text: 'missverstehen / unmöglich / ungesund' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Leider habe ich mich in der fremden Stadt verlaufen und meinen Freund verpasst.',
        arabic: 'للأسف أضعتُ الطريق في المدينة الغريبة وفوتُّ صديقي.',
        highlightToken: 'verlaufen / verpasst',
        grammarNote: 'السابقة ver- هنا أعطت معنى الضياع والخطأ ولم تأخذ ge- في Perfekt.',
        articleHint: 'die',
      },
      {
        german: 'Kannst du bitte das Licht anmachen und danach die Tür wieder zumachen?',
        arabic: 'هل يمكنك تشغيل الضوء من فضلك وبعد ذلك إغلاق الباب مجدداً؟',
        highlightToken: 'anmachen / zumachen',
        grammarNote: 'زوج متقابل من السوابق المنفصلة: an- للتشغيل و zu- للإغلاق.',
        articleHint: 'das',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich habe meinen Weg geverlaufen.',
        correct: 'Ich habe mich verlaufen.',
        whyArabic: 'verlaufen فعل انعكاسي غير منفصل؛ لا يأخذ ge- في Partizip II بل يبقى verlaufen.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['فعل', 'صفة'],
      keywords: ['ver', 'be', 'ent', 'zer', 'auf', 'ein', 'aus'],
      helperLabelArabic: 'كلمات ذات سوابق من قاموسك الشخصي',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أي سابقة تضاف للفعل (fahren - يقود) لتعني «يضيع بالسيارة / يضل الطريق قيادةً»؟',
        sentenceWithBlank: 'Wir haben uns auf der Autobahn ___ .',
        options: ['abgefahren', 'mitgefahren', 'verfahren', 'angefahren'],
        correctIndex: 2,
        explanationArabic: 'السابقة ver- مع بعض الأفعال الانعكاسية تعني الخطأ في الفعل (sich verfahren = يضيع بالسيارة).',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'أي سابقة منفصلة تعاكس (aufmachen - يفتح) في جملة إغلاق النافذة؟',
        sentenceWithBlank: 'Es zieht hier kalt; mach bitte das Fenster ___ !',
        options: ['auf', 'zu', 'an', 'ein'],
        correctIndex: 1,
        explanationArabic: 'عكس aufmachen (يفتح) هو zumachen (يغلق).',
      },
    ],
  },

  {
    id: 'a2_125_suffixe',
    order: 125,
    level: 'A2',
    category: 'wortbildung',
    titleArabic: 'اللواحق',
    titleGerman: 'Suffixe',
    summaryArabic: 'تُضاف اللواحق (Suffixe) إلى نهاية جذر الكلمة لتغيير نوعها النحوي (من فعل إلى اسم، أو من اسم إلى صفة) — وأهم ما يميزها في الألمانية أن لاحقة الاسم تحدد جنسه النحوي (der / die / das) بنسبة 100%!',
    keyFormula: 'die: -ung, -heit, -keit, -schaft, -tät, -ion, -in  |  das: -chen, -lein, -ment, -um  |  der: -er, -ling, -ismus  |  الصفات: -ig, -lich, -bar, -los',
    explanationPoints: [
      {
        heading: '1) لواحق الأسماء تحدد الأداة دائماً!',
        body: 'لن تضطر لتخمين أداة الكلمات المشتقة بعد حفظ لاحقتها:\n• مؤنث (die): -ung (Zeitung), -heit (Freiheit), -keit (Möglichkeit), -schaft (Freundschaft), -tät (Universität), -ion (Information), -in (Lehrerin).\n• محايد (das): -chen (Brötchen), -lein (Büchlein), -ment (Medikament), -um (Zentrum).\n• مذكر (der): -er للمهن والأدوات (Drucker, Lehrer), -ling (Frühling), -ismus (Tourismus).',
      },
      {
        heading: '2) لواحق تكوّن الصفات (Adjektivsuffixe)',
        body: 'تحوّل الاسم أو الفعل إلى صفة قابلة للتصريف:\n• -ig: Regen → regnerisch / Ruhe → ruhig، Sonne → sonnig.\n• -lich: Freund → freundlich، Tag → täglich.\n• -bar: trinken → trinkbar (صالح للشرب).\n• -los: Arbeit → arbeitslos (بدون عمل).',
      },
      {
        heading: '3) لاحقة الظروف والأعداد: -mal و -ens',
        body: 'تساعد لواحق أخرى مثل -mal على تكوين ظروف التكرار (manchmal, zweimal, einmal) و -ens لترتيب النقاط (erstens, zweitens, drittens = أولاً، ثانياً، ثالثاً).',
      },
    ],
    tables: [
      {
        titleArabic: 'خريطة اللواحق الأساسية في A2 وتأثيرها على نوع الكلمة وأداتها',
        headers: ['اللاحقة', 'الناتج النحوي', 'الأداة (للأسماء)', 'أمثلة'],
        rows: [
          [{ text: '-ung / -heit / -keit / -schaft', highlight: true }, { text: 'اسم مؤنث' }, { text: 'die دائماً', articleHint: 'die' }, { text: 'die Wohnung, die Gesundheit, die Sauberkeit, die Freundschaft', articleHint: 'die' }],
          [{ text: '-chen / -lein / -ment / -um', highlight: true }, { text: 'اسم محايد' }, { text: 'das دائماً', articleHint: 'das' }, { text: 'das Mädchen, das Instrument, das Museum', articleHint: 'das' }],
          [{ text: '-er / -or / -ling', highlight: true }, { text: 'اسم مذكر' }, { text: 'der غالباً', articleHint: 'der' }, { text: 'der Fahrer, der Computer, der Schmetterling', articleHint: 'der' }],
          [{ text: '-ig / -lich / -bar / -los', highlight: true }, { text: 'صفة (Adjektiv)' }, { text: '—' }, { text: 'wichtig, pünktlich, essbar, kostenlos' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Die Freundschaft und die Ehrlichkeit sind für eine gute Partnerschaft sehr wichtig.',
        arabic: 'الصداقة والصدق مهمان جداً لشراكة جيدة.',
        highlightToken: '-schaft / -keit',
        grammarNote: 'كل الأسماء ذات اللواحق -schaft و -keit أخذت أداة المؤنث die.',
        articleHint: 'die',
      },
      {
        german: 'Mein neuer Drucker arbeitet schnell, leise und völlig problemlos.',
        arabic: 'طابعتي الجديدة تعمل بسرعة وهدوء وبدون أي مشاكل تماماً.',
        highlightToken: 'Drucker / problemlos',
        grammarNote: 'من drucken اشتُق الجهاز المذكر der Drucker (-er)، ومن Problem اشتُقت الصفة problemlos (-los).',
        articleHint: 'der',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Der Freiheit und das Universität sind wichtige Themen.',
        correct: 'Die Freiheit und die Universität sind wichtige Themen.',
        whyArabic: 'اللاحقتان -heit و -tät تجعلان الاسم مؤنثاً دائماً ويأخذ die.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['اسم', 'صفة'],
      helperLabelArabic: 'أسماء وصفات من قاموسك لتتبع لواحقها وجنسها',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أي لاحقة تُشتق منها أجهزة وأدوات مذكرة مثل (كومبيوتر / طابعة / ثلاجة)؟',
        sentenceWithBlank: 'كلمة (kochen → طباخ/جهاز غليان) أو (kühlen → مبرد) تأخذ اللاحقة ___ وأداة der:',
        options: ['-ung', '-er', '-chen', '-keit'],
        correctIndex: 1,
        explanationArabic: 'اللاحقة -er تشتق من الأفعال اسم الآلة أو الشخص المذكر: der Drucker, der Kocher, der Fahrer.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'ما أداة الكلمة الجديدة (die Nachbarschaft - الجيرة)؟',
        sentenceWithBlank: 'In ___ Nachbarschaft kennen sich alle Leute.',
        options: ['der (في Dativ للمؤنث die)', 'dem (للمحايد das)', 'den (للمذكر der)', 'des'],
        correctIndex: 0,
        explanationArabic: 'اللاحقة -schaft مؤنثة دائماً (die Nachbarschaft)، وبعد in (Wo? ← Dativ) تصبح in der Nachbarschaft.',
      },
    ],
  },

  {
    id: 'a2_126_nomen_ung',
    order: 126,
    level: 'A2',
    category: 'wortbildung',
    titleArabic: 'الأسماء المنتهية بـ ung',
    titleGerman: 'Nomen mit -ung',
    summaryArabic: 'تُشتق الأسماء المنتهية بـ -ung من جذور الأفعال لتعبر عن العملية أو نتيجتها، وجميعها بلا استثناء مؤنثة (die) وجمعها ينتهي بـ -ungen.',
    keyFormula: 'جذر الفعل + -ung  ←  الاسم دائماً مؤنث (die)  |  الجمع دائماً: die ...-ungen',
    explanationPoints: [
      {
        heading: 'القاعدة الذهبية: 100% مؤنث (die)',
        body: 'لا يوجد اسم ينتهي باللاحقة -ung يأخذ der أو das! كل هذه الأسماء مؤنثة تماماً: die Wohnung (الشقة)، die Übung (التمرين)، die Prüfung (الامتحان)، die Zeitung (الجريدة)، die Lösung (الحل).',
      },
      {
        heading: 'طريقة الاشتقاق من الأفعال (تحديث الجذر)',
        body: 'نحذف -en من مصدر الفعل ونضيف -ung:\n• bestellen → die Bestellung (الطلبية)\n• einladen → die Einladung (الدعوة)\n• anmelden → die Anmeldung (التسجيل)\n• erklären → die Erklärung (الشرح)\n• reservieren → die Reservierung (الحجز)\n• انتبه لبعض الأفعال المنتهية بـ -eln أو -ern: handeln → die Handlung (بإسقاط e قبل l).',
      },
      {
        heading: 'الجمع الثابت والـ Fugen-s في التركيب',
        body: '1) الجمع ينتهي دائماً بـ -en: die Wohnungen، die Prüfungen.\n2) إذا دخلت هذه الكلمات كجزء أول في اسم مركب، تأخذ دائماً حرف الربط -s-: die Prüfungsangst، das Wohnungsamt، die Zeitungsseite.',
      },
    ],
    tables: [
      {
        titleArabic: 'أهم الأسماء المشتقة باللاحقة -ung من الأفعال في A2',
        headers: ['الفعل (Infinitiv)', 'الاسم المشتق (المفرد: die)', 'الجمع (die ...-ungen)', 'المعنى'],
        rows: [
          [{ text: 'bestellen' }, { text: 'die Bestellung', articleHint: 'die', highlight: true }, { text: 'die Bestellungen', articleHint: 'plural' }, { text: 'الطلب / الطلبية' }],
          [{ text: 'entscheiden' }, { text: 'die Entscheidung', articleHint: 'die', highlight: true }, { text: 'die Entscheidungen', articleHint: 'plural' }, { text: 'القرار' }],
          [{ text: 'reservieren' }, { text: 'die Reservierung', articleHint: 'die', highlight: true }, { text: 'die Reservierungen', articleHint: 'plural' }, { text: 'الحجز' }],
          [{ text: 'überraschen' }, { text: 'die Überraschung', articleHint: 'die', highlight: true }, { text: 'die Überraschungen', articleHint: 'plural' }, { text: 'المفاجأة' }],
          [{ text: 'untersuchen' }, { text: 'die Untersuchung', articleHint: 'die', highlight: true }, { text: 'die Untersuchungen', articleHint: 'plural' }, { text: 'الفحص الطبي/الدراسة' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Die Entschuldigung kam spät, aber meine Kollegin hat die Erklärung verstanden.',
        arabic: 'جاء الاعتذار متأخراً، لكن زميلتي فهمت الشرح.',
        highlightToken: 'Die Entschuldigung / die Erklärung',
        grammarNote: 'كلاهما مشتق من فعل (entschuldigen, erklären) باللاحقة -ung وأخذ الأداة die.',
        articleHint: 'die',
      },
      {
        german: 'Nach der langen Besprechung haben wir endlich eine gute Lösung gefunden.',
        arabic: 'بعد الاجتماع الطويل وجدنا أخيراً حلاً جيداً.',
        highlightToken: 'der langen Besprechung / eine gute Lösung',
        grammarNote: 'في Dativ أصبحت die Besprechung ← der، وفي Akkusativ أخذت eine.',
        articleHint: 'die',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Der Übersetzung dieses Textes war nicht einfach.',
        correct: 'Die Übersetzung dieses Textes war nicht einfach.',
        whyArabic: 'جميع الأسماء المنتهية بـ -ung مؤنثة (die)، حتى ولو كانت مركبة أو من أفعال طويلة.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['اسم', 'فعل'],
      keywords: ['ung'],
      helperLabelArabic: 'الأسماء المنتهية بـ -ung والأفعال القابلة للاشتقاق في قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اشتق اسماً مؤنثاً من الفعل (beschreiben - يصف) بمعنى «الوصف»:',
        sentenceWithBlank: 'Die ___ des Weges steht genau in der E-Mail.',
        options: ['Beschreiber', 'Beschreibung', 'Beschreibheit', 'Beschreibkeit'],
        correctIndex: 1,
        explanationArabic: 'تُشتق أسماء الأفعال والمفاهيم العملية من الفعل بإضافة -ung إلى الجذر: die Beschreibung.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'اختر الأداة الصحيحة للاسم (Meinung - رأي) بعد (nach - Dativ):',
        sentenceWithBlank: 'Nach ___ Meinung sollte man jeden Tag lesen.',
        options: ['meinem', 'meiner', 'meinen', 'meines'],
        correctIndex: 1,
        explanationArabic: 'die Meinung مؤنث (-ung)، وفي Dativ بعد nach تصبح meiner Meinung.',
      },
    ],
  },

  {
    id: 'a2_127_nomen_heit_keit',
    order: 127,
    level: 'A2',
    category: 'wortbildung',
    titleArabic: 'الأسماء المنتهية بـ heit و keit',
    titleGerman: 'Nomen mit -heit und -keit',
    summaryArabic: 'تُحوّل اللاحقتان -heit و -keit الصفات إلى أسماء مجردة، وتكون كل الأسماء الناتجة عنهما مؤنثة دائماً (die) وجمعها ينتهي بـ -en.',
    keyFormula: 'صفة + -heit / -keit  ←  اسم مؤنث (die) دائماً  |  القاعدة: بعد -ig, -lich, -bar, -sam, -er نضع -keit، وفي الباقي -heit',
    explanationPoints: [
      {
        heading: '1) متى نستخدم -heit؟',
        body: 'تُضاف -heit عادةً للصفات البسيطة ذات المقطع الواحد أو غير المنتهية بلواحق خاصة:\n• frei → die Freiheit (الحرية)\n• gesund → die Gesundheit (الصحة)\n• krank → die Krankheit (المرض)\n• sicher → die Sicherheit (الأمان)\n• schön → die Schönheit (الجمال)\n• dunkel → die Dunkelheit (الظلام)\n•zufrieden → die Zufriedenheit (الرضا).',
      },
      {
        heading: '2) متى نستخدم -keit؟',
        body: 'تُضاف -keit للصفات التي تنتهي أصلاً باللواحق (-ig, -lich, -bar, -sam) أو بـ -er (مثل sauber, bitter):\n• möglich → die Möglichkeit (الإمكانية)\n• freundlich → die Freundlichkeit (الود)\n• höflich → die Höflichkeit (الأدب)\n• pünktlich → die Pünktlichkeit (الالتزام بالمواعيد)\n• sauber → die Sauberkeit (النظافة)\n• dankbar → die Dankbarkeit (الامتنان).',
      },
      {
        heading: '3) الصيغة الوسطى -igkeit للصفات المنتهية بـ -los أو صفات خاصة',
        body: 'بعض الصفات لا تنتهي بـ -ig أصلاً لكنها تأخذ -igkeit في الاسم، أشهرها في A2: arbeitslos → die Arbeitslosigkeit (البطالة)، müde → die Müdigkeit (التعب)، schnell → die Schnelligkeit (السرعة)، genau → die Genauigkeit (الدقة)، süß → die Süßigkeit (الحلوى).',
      },
    ],
    tables: [
      {
        titleArabic: 'متى نختار -heit ومتى -keit أو -igkeit؟ (دليل سريع)',
        headers: ['اللاحقة', 'نهاية الصفة الأصلية', 'أمثلة (الجميع يأخذ die)'],
        rows: [
          [{ text: '-heit', highlight: true }, { text: 'صفات قصيرة أو منتهية بـ -en / -el' }, { text: 'die Freiheit, die Gesundheit, die Wahrheit, die Krankheit', articleHint: 'die' }],
          [{ text: '-keit', highlight: true }, { text: 'صفات منتهية بـ -ig, -lich, -bar, -sam, -er' }, { text: 'die Höflichkeit, die Möglichkeit, die Sauberkeit', articleHint: 'die' }],
          [{ text: '-igkeit', highlight: true }, { text: 'صفات منتهية بـ -los وبعض الصفات الخاصة' }, { text: 'die Arbeitslosigkeit, die Müdigkeit, die Süßigkeiten', articleHint: 'die' }],
        ],
      },
    ],
    examples: [
      {
        german: 'In Deutschland legt man großen Wert auf Pünktlichkeit und Höflichkeit.',
        arabic: 'في ألمانيا يولون أهمية كبيرة للالتزام بالمواعيد واللباقة.',
        highlightToken: 'Pünktlichkeit / Höflichkeit',
        grammarNote: 'من pünktlich و höflich (-lich) ← استُخدمت -keit في الكلمتين.',
        articleHint: 'die',
      },
      {
        german: 'Wegen meiner großen Müdigkeit bin ich gestern schon um 21 Uhr eingeschlafen.',
        arabic: 'بسبب تعبي الشديد نمتُ أمس مبكراً في الساعة 21.',
        highlightToken: 'meiner großen Müdigkeit',
        grammarNote: 'die Müdigkeit مؤنث (-keit) وفي Genitiv بعد wegen تصبح meiner Müdigkeit.',
        articleHint: 'die',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Er wünscht mir viel Glück und ein gutes Gesundheit.',
        correct: 'Er wünscht mir viel Glück und eine gute Gesundheit.',
        whyArabic: 'الاسم die Gesundheit (-heit) مؤنث دائماً، فيأخذ eine gute وليس ein gutes.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['اسم', 'صفة'],
      keywords: ['heit', 'keit'],
      helperLabelArabic: 'أسماء وصفات من قاموسك للربط بين الصفة والاسم المشتق بـ -heit/-keit',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر الاسم المشتق الصحيح من الصفة (freundlich - ودود):',
        sentenceWithBlank: 'Vielen Dank für Ihre große ___ !',
        options: ['Freundlichheit', 'Freundlichkeit', 'Freundlichung', 'Freundlichschaft'],
        correctIndex: 1,
        explanationArabic: 'الصفات المنتهية بـ -lich تأخذ دائماً اللاحقة -keit (وليس -heit): die Freundlichkeit.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'ما أداة الاسم (die Vergangenheit - الماضي)؟',
        sentenceWithBlank: 'In ___ Vergangenheit lebten die Menschen ohne Strom.',
        options: ['dem', 'der', 'des', 'den'],
        correctIndex: 1,
        explanationArabic: 'كل اسم ينتهي بـ -heit مؤنث (die)، وبعد in (Dativ) يصبح in der Vergangenheit.',
      },
    ],
  },

  {
    id: 'a2_128_adjektive_lich',
    order: 128,
    level: 'A2',
    category: 'wortbildung',
    titleArabic: 'الصفات المنتهية بـ lich',
    titleGerman: 'Adjektive mit -lich',
    summaryArabic: 'تُكوّن اللاحقة -lich عدداً هائلاً من الصفات والظروف انطلاقاً من الأسماء والأفعال والصفات الأخرى، وتعبر عن العلاقة الزمنية أو الطبع أو الإمكانية (وغالبًا ما تُسبب Umlaut لحروف a, o, u).',
    keyFormula: 'اسم / فعل + -lich (+ Umlaut غالباً على a, o, u)  ←  صفة أو ظرف قابل للتصريف',
    explanationPoints: [
      {
        heading: '1) اشتقاق صفات من الأسماء الزمنية والمجردة (دائماً بـ Umlaut إن أمكن)',
        body: '• der Tag → täglich (يومي/يومياً)، der Monat → monatlich (شهرياً)، das Jahr → jährlich (سنوياً)، die Stunde → stündlich (كل ساعة)، die Woche → wöchentlich (أسبوعياً).\n• der Freund → freundlich (ودود)، das Glück → glücklich (سعيد)، die Gefahr → gefährlich (خطير)، der Arzt → ärztlich (طبي)، der Sport → sportlich (رياضي).',
      },
      {
        heading: '2) اشتقاق صفات من الأفعال والصفات الأخرى',
        body: '• من الأفعال (غالباً بمعنى يُمكن أو يُسبّب): verstehen → verständlich (مفهوم)، lesen → leserlich (مقروء/واضح الخط)، vergessen → unvergesslich (لا يُنسى)، sterben → sterblich.\n• من الصفات (للتخفيف أو التمييز): rot → rötlich (مائل للحمرة)، krank → kränklich (معتل الصحة)، süß → süßlich.',
      },
      {
        heading: '3) انتبه لعدم الخلط مع الضبط الإملائي للـ -ig مقابل -lich',
        body: 'الكلمات المنتهية بـ -lich لا تتغير عند استخدامها كظرف، وعندما تقف قبل اسم تأخذ نهايات تصريف الصفات العادية: ein pünktlicher Zug (قطار دقيق المواعيد)، bei einem ärztlichen Termin.',
      },
    ],
    tables: [
      {
        titleArabic: 'أهم الصفات المنتهية بـ -lich في مستوى A2 وأصولها',
        headers: ['الكلمة الأصلية', 'الصفة بـ -lich', 'المعنى', 'مثال'],
        rows: [
          [{ text: 'der Tag / die Woche / das Jahr' }, { text: 'täglich / wöchentlich / jährlich', highlight: true }, { text: 'يومي / أسبوعي / سنوي' }, { text: 'Sie trinkt täglich zwei Liter Wasser.' }],
          [{ text: 'der Freund / die Gefahr' }, { text: 'freundlich / gefährlich', highlight: true }, { text: 'ودود / خطير' }, { text: 'Diese Straße ist nachts gefährlich.' }],
          [{ text: 'der Punkt / die Natur' }, { text: 'pünktlich / natürlich', highlight: true }, { text: 'دقيق الموعد / طبيعي-بالطبع' }, { text: 'Komm bitte morgen pünktlich!' }],
          [{ text: 'verstehen / vergessen' }, { text: 'verständlich / unvergesslich', highlight: true }, { text: 'مفهوم / لا يُنسى' }, { text: 'Die Reise war ein unvergessliches Erlebnis.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Die Lehrerin spricht langsam und sehr verständlich, damit alle ihr folgen können.',
        arabic: 'تتحدث المعلمة ببطء وبشكل مفهوم جداً، لكي يستطيع الجميع متابعتها.',
        highlightToken: 'verständlich',
        grammarNote: 'صفة مشتقة من الفعل verstehen باستخدام اللاحقة -lich.',
        articleHint: 'die',
      },
      {
        german: 'Eine gesunde und sportliche Lebensweise macht viele Menschen glücklicher.',
        arabic: 'أسلوب الحياة الصحي والرياضي يجعل كثيراً من الناس أكثر سعادة.',
        highlightToken: 'sportliche / glücklicher',
        grammarNote: 'من der Sport ← sportlich (أخذت نهاية -e مع die Lebensweise)؛ ومن das Glück ← glücklich.',
        articleHint: 'die',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Er treibt viel Sport; er ist sehr sportig.',
        correct: 'Er treibt viel Sport; er ist sehr sportlich.',
        whyArabic: 'الصفة الصحيحة من der Sport هي sportlich وليس sportig (بينما بعض الصفات الأخرى مثل ruhig و lustig تأخذ -ig).',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['صفة', 'اسم'],
      keywords: ['lich', 'freundlich', 'pünktlich', 'täglich', 'glücklich'],
      helperLabelArabic: 'صفات من قاموسك تنتهي بـ -lich أو أسماء مشتقة منها',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اشتق صفة من (die Gefahr - الخطر) بمعنى «خطير»:',
        sentenceWithBlank: 'Bei starkem Glatteis ist das Autofahren sehr ___ .',
        options: ['gefahrig', 'gefährlich', 'gefahrlos', 'gefährbar'],
        correctIndex: 1,
        explanationArabic: 'تُشتق الصفة من die Gefahr بإضافة Umlaut + اللاحقة -lich: gefährlich.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'أكمل الصفة الزمنية من (der Monat - الشهر) قبل اسم مذكر (der Bericht):',
        sentenceWithBlank: 'Wir schreiben einen ___ Bericht für den Chef.',
        options: ['monatlichen', 'monatiger', 'monatliche', 'monatlich'],
        correctIndex: 0,
        explanationArabic: 'من der Monat نشتق monatlich، وفي حالة Akkusativ المذكر بعد einen تأخذ -en: monatlichen.',
      },
    ],
  },

  {
    id: 'a2_129_adjektive_ig',
    order: 129,
    level: 'A2',
    category: 'wortbildung',
    titleArabic: 'الصفات المنتهية بـ ig',
    titleGerman: 'Adjektive mit -ig',
    summaryArabic: 'تُشتق الصفات المنتهية بـ -ig في الغالب من الأسماء (لتعبر عن الاتصاف بوجود ذلك الشيء، خاصة الطقس والمذاق والصفات الشخصية) وكذلك من ظروف الزمان والمكان.',
    keyFormula: 'اسم أو ظرف + -ig  ←  صفة  |  الطقس: sonnig, windig, wolkig  |  الزمن: heute → heutig, gestern → gestrig',
    explanationPoints: [
      {
        heading: '1) اشتقاق صفات الطقس والمذاق والخصائص من الأسماء',
        body: '• الطقس: die Sonne → sonnig (مشمس)، der Wind → windig (عاصف)، die Wolke → wolkig (غائم)، der Nebel → neblig (ضبابي)، das Eis → eisig (متجمد).\n• المذاق والصفات: das Salz → salzig (مالح)، der Zucker → zuckrig، die Ruhe → ruhig (هادئ)، die Traurigkeit / Trauer → traurig (حزين)، die Geduld → geduldig (صبور)، die Lust → lustig (ممتع/مضحك)، die Not → nötig (ضروري).',
      },
      {
        heading: '2) تحويل ظروف الزمان والمكان إلى صفات نعتية بـ -ig!',
        body: 'لا يجوز في الألمانية وضع الظرف heute أو gestern قبل الاسم مباشرةً؛ بل نحوله أولاً إلى صفة بـ -ig ثم نصرفه!\n• heute → heutig (اليوم ← الخاص باليوم): die heutige Zeitung (جريدة اليوم).\n• gestern → gestrig: das gestrige Spiel (مباراة الأمس).\n• dort → dortig (الموجود هناك) / hier → hiesig.',
      },
      {
        heading: '3) صفات الأعمار والمدد المركبة بـ -jährig و -stündig و -tägig',
        body: 'عند وصف المدة قبل الاسم نضيف -ig للمدة: ein zehnjähriger Junge (فتى في العاشرة)، eine dreitägige Reise (رحلة من ثلاثة أيام)، ein zweistündiger Film (فيلم مدته ساعتان).',
      },
    ],
    tables: [
      {
        titleArabic: 'أهم الصفات المشتقة باللاحقة -ig وأصولها في A2',
        headers: ['الأصل (اسم / ظرف)', 'الصفة بـ -ig', 'المعنى', 'مثال'],
        rows: [
          [{ text: 'die Sonne / der Wind / der Nebel' }, { text: 'sonnig / windig / neblig', highlight: true }, { text: 'مشمس / عاصف / ضبابي' }, { text: 'Morgen wird es kühl und windig.' }],
          [{ text: 'die Ruhe / die Geduld / das Salz' }, { text: 'ruhig / geduldig / salzig', highlight: true }, { text: 'هادئ / صبور / مالح' }, { text: 'Die Suppe ist ein wenig zu salzig.' }],
          [{ text: 'heute / gestern / morgen (ظروف)' }, { text: 'heutig- / gestrig- / morgig-', highlight: true }, { text: 'خاص باليوم / بالأمس / بالغد' }, { text: 'Das heutige Wetter gefällt mir gut.', articleHint: 'das' }],
          [{ text: 'zwei Stunden / drei Tage' }, { text: 'zweistündig / dreitägig', highlight: true }, { text: 'مدته ساعتان / ثلاثة أيام' }, { text: 'Wir machen einen dreitägigen Ausflug.', articleHint: 'der' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Am Wochenende soll es sonnig und warm werden; das ist ideal für eine ruhige Wanderung.',
        arabic: 'في عطلة نهاية الأسبوع من المفترض أن يصبح الجو مشمساً ودافئاً؛ هذا مثالي لنزهة مشي هادئة.',
        highlightToken: 'sonnig / ruhige',
        grammarNote: 'من die Sonne ← sonnig؛ ومن die Ruhe ← ruhig (+ نهاية -e قبل الاسم المؤنث).',
        articleHint: 'die',
      },
      {
        german: 'Hast du den wichtigen Artikel in der heutigen Zeitung schon gelesen?',
        arabic: 'هل قرأتَ بالفعل المقال المهم في جريدة اليوم؟',
        highlightToken: 'wichtigen / heutigen',
        grammarNote: 'الظرف heute تحول لصفة باللاحقة -ig (heutig) وصُرّف بعد der إلى heutigen.',
        articleHint: 'die',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Wir sprechen über die heute Nachrichten.',
        correct: 'Wir sprechen über die heutigen Nachrichten.',
        whyArabic: 'heute ظرف لا يُصرّف قبل الاسم؛ لا بد من تحويله أولاً إلى صفة بـ -ig: die heutigen Nachrichten.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['صفة', 'اسم'],
      keywords: ['ig', 'ruhig', 'wichtig', 'sonnig', 'windig', 'traurig'],
      helperLabelArabic: 'صفات الطقس والصفات المنتهية بـ -ig في قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'حوّل الظرف (gestern - أمس) إلى صفة مناسبة قبل الاسم (der Test):',
        sentenceWithBlank: 'Der ___ Test war viel leichter als erwartet.',
        options: ['gestern', 'gesterne', 'gestrige', 'gestriglich'],
        correctIndex: 2,
        explanationArabic: 'الظرف gestern يتحول إلى صفة عبر -ig (gestrig)، ومع أداة التعريف der يأخذ -e: gestrige.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'اشتق صفة الطقس من (der Wind - الريح):',
        sentenceWithBlank: 'An der Nordsee ist es im Herbst oft sehr ___ .',
        options: ['windlich', 'windbar', 'windig', 'windlos'],
        correctIndex: 2,
        explanationArabic: 'صفات الطقس تُشتق غالباً باللاحقة -ig: windig, sonnig, wolkig.',
      },
    ],
  },

  {
    id: 'a2_130_adjektive_bar',
    order: 130,
    level: 'A2',
    category: 'wortbildung',
    titleArabic: 'الصفات المنتهية بـ bar',
    titleGerman: 'Adjektive mit -bar',
    summaryArabic: 'تُشتق الصفات المنتهية بـ -bar غالباً من جذور الأفعال المتعدية لتدل على «إمكانية فعل الشيء أو قابليته له» (= kann ... werden، مثل -able/-ible بالإنجليزية).',
    keyFormula: 'جذر الفعل + -bar  =  يمكن أن يُفعَل به (مثلاً: trinken → trinkbar = قابل للشرب / يمكن شربه)',
    explanationPoints: [
      {
        heading: 'المعنى المجهول الكامن في اللاحقة -bar',
        body: 'عند إضافة -bar لجذر الفعل، تعبر الصفة عن أن الشيء قابل لأن يقع عليه هذا الفعل (معنى قريب من Passiv + können):\n• essen → essbar (صالح للأكل)\n• trinken → trinkbar (صالح للشرب)\n• lesen → lesbar (قابل للقراءة / واضح)\n• bezahlen → bezahlbar (معقول السعر / ممكن الدفع)\n• erreichen → erreichbar (متاح للوصول/التواصل)\n• machen → machbar (ممكن تنفيذه).',
      },
      {
        heading: 'النفي السريع بوضع un- في البداية!',
        body: 'كثير من صفات -bar تأخذ البادئة النافية un- لتعني «يستحيل / غير قابل لـ»:\n• unbezahlbar (باهظ جداً لا يمكن دفعه / لا يُقدّر بثمن)\n• unerreichbar (يتعذر الوصول إليه)\n• unlesbar (غير مقروء إطلاقاً)\n• unvergleichbar (لا مثيل له).',
      },
      {
        heading: 'استثناءات شائعة من الأسماء أيضاً',
        body: 'بعض صفات -bar الشائعة في A2 مشتقة من أسماء وليس أفعالاً، أشهرها: der Dank → dankbar (ممتن/شاكر)، die Frucht → fruchtbar (خصب)، der Nachbar (ليست صفة بل اسم!).',
      },
    ],
    tables: [
      {
        titleArabic: 'أهم صفات اللاحقة -bar ومعادلها بالفعل المبني للمجهول + können',
        headers: ['الفعل الأصلي', 'الصفة بـ -bar', 'المعنى المكافئ', 'عكسها بـ un-'],
        rows: [
          [{ text: 'trinken (يشرب)' }, { text: 'trinkbar', highlight: true }, { text: 'صالح للشرب (kann getrunken werden)' }, { text: 'untrinkbar' }],
          [{ text: 'essen (يأكل)' }, { text: 'essbar', highlight: true }, { text: 'صالح للأكل (kann gegessen werden)' }, { text: 'unessbar' }],
          [{ text: 'bezahlen (يدفع)' }, { text: 'bezahlbar', highlight: true }, { text: 'ممكن الدفع / معقول السعر' }, { text: 'unbezahlbar' }],
          [{ text: 'erreichen (يصل / يتواصل)' }, { text: 'erreichbar', highlight: true }, { text: 'متاح الوصول/التواصل معه' }, { text: 'unerreichbar' }],
          [{ text: 'verstehen / erklären' }, { text: 'erklärbar', highlight: true }, { text: 'قابل للتفسير والشرح' }, { text: 'unerklärbar' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Leider ist meine Chefin heute Nachmittag telefonisch nicht erreichbar.',
        arabic: 'للأسف مديرتي غير متاحة للتواصل عبر الهاتف بعد ظهر اليوم.',
        highlightToken: 'erreichbar',
        grammarNote: 'من الفعل erreichen ← الصفة erreichbar (يمكن الوصول إليه).',
        articleHint: 'die',
      },
      {
        german: 'In diesem Stadtteil sucht man lange nach einer bezahlbaren Wohnung.',
        arabic: 'في هذا الحي يبحث المرء طويلاً عن شقة بسعر معقول.',
        highlightToken: 'einer bezahlbaren Wohnung',
        grammarNote: 'bezahlbar (ممكن دفع تكلفتها) صُرّفت بعد einer في Dativ المؤنث.',
        articleHint: 'die',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Dieses Wasser kann man trinken; es ist trinkig.',
        correct: 'Dieses Wasser kann man trinken; es ist trinkbar.',
        whyArabic: 'للدلالة على قابلية الشيء للفعل نستخدم اللاحقة -bar وليس -ig.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['صفة', 'فعل'],
      keywords: ['bar', 'dankbar', 'erreichbar', 'machbar'],
      helperLabelArabic: 'صفات وأفعال من قاموسك للتدرب على الاشتقاق بـ -bar',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اشتق صفة من الفعل (reparieren - يصلح) لتعني «قابل للإصلاح»:',
        sentenceWithBlank: 'Zum Glück ist das alte Fahrrad noch ___ .',
        options: ['reparierig', 'reparierlos', 'reparierbar', 'reparierlich'],
        correctIndex: 2,
        explanationArabic: 'اللاحقة التي تعني إمكانية وقوع الفعل على الشيء هي -bar: reparierbar.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'ما معنى الصفة (unlesbar) في جملة (Deine Handschrift ist leider unlesbar)?',
        sentenceWithBlank: 'Deine Handschrift ist leider unlesbar.',
        options: [
          'خط يدك جميل جداً',
          'خط يدك لا يمكن قراءته (غير مقروء)',
          'كتبتَ بسرعة عالية',
          'نسيت أن تقرأ النص',
        ],
        correctIndex: 1,
        explanationArabic: 'lesbar (قابل للقراءة) + un- (نفي) = غير مقروء.',
      },
    ],
  },

  {
    id: 'a2_131_adjektive_los',
    order: 131,
    level: 'A2',
    category: 'wortbildung',
    titleArabic: 'الصفات الدالة على انعدام شيء',
    titleGerman: 'Adjektive mit -los',
    summaryArabic: 'تُشتق الصفات المنتهية بـ -los غالباً من الأسماء وتعني «بدون هذا الشيء / خالٍ من» (= ohne + الاسم، مثل -less بالإنجليزية).',
    keyFormula: 'اسم + [حرف ربط -s- أحياناً] + -los  =  ohne + الاسم  (مثلاً: das Problem → problemlos = بدون مشاكل)',
    explanationPoints: [
      {
        heading: 'المعنى الواضح المباشر: ohne + الاسم',
        body: 'في كل مرة ترى -los في آخر صفة، استبدلها ذهنياً بـ ohne:\n• die Arbeit → arbeitslos (بدون عمل = عاطل عن العمل، مع حرف الربط -s-)\n• die Kosten → kostenlos (بدون تكلفة = مجاني)\n• der Fehler → fehlerlos (خالي من الأخطاء)\n• das Problem → problemlos (بلا مشاكل / بسلاسة)\n• der Sinn → sinnlos (بلا معنى/جدوى)\n• das Ende → endlos (بلا نهاية).',
      },
      {
        heading: 'صفات مشاعر وحال جسدي بـ -los في A2',
        body: '• der Schlaf → schlaflos (بلا نوم: eine schlaflose Nacht)\n• die Sprache → sprachlos (مذهول/عاجز عن الكلام)\n• die Hoffnung → hoffnungslos (بلا أمل)\n• die Liebe → lieblos (بلا عاطفة/جاف).',
      },
      {
        heading: 'انتبه: تصريف الصفة بعد -los واشتقاق الاسم منها بـ -igkeit',
        body: '1) قبل الاسم تأخذ النهايات العادية: ein kostenloser Kurs (دورة مجانية)، eine fehlerlose Antwort.\n2) إذا حوّلنا صفة منتهية بـ -los إلى اسم مؤنث، نضع غالباً اللاحقة -igkeit: arbeitslos → die Arbeitslosigkeit، schlaflos → die Schlaflosigkeit!',
      },
    ],
    tables: [
      {
        titleArabic: 'أشهر الصفات المنتهية بـ -los في مستوى A2 وأصلها الاسمي',
        headers: ['الاسم الأصلي', 'الصفة بـ -los', 'المعنى المكافئ (ohne ...)', 'مثال'],
        rows: [
          [{ text: 'die Kosten (التكاليف)' }, { text: 'kostenlos', highlight: true }, { text: 'مجاني (ohne Kosten)' }, { text: 'Der Eintritt ins Museum ist heute kostenlos.' }],
          [{ text: 'die Arbeit (العمل)' }, { text: 'arbeitslos', highlight: true }, { text: 'عاطل عن العمل (ohne Arbeit)' }, { text: 'Er ist leider seit drei Monaten arbeitslos.' }],
          [{ text: 'das Problem (المشكلة)' }, { text: 'problemlos', highlight: true }, { text: 'بسلاسة / بلا مشاكل' }, { text: 'Die Installation funktionierte problemlos.' }],
          [{ text: 'der Fehler / der Schlaf' }, { text: 'fehlerlos / schlaflos', highlight: true }, { text: 'بلا أخطاء / بلا نوم' }, { text: 'Sie hat die Aufgabe fehlerlos gelöst.' }],
          [{ text: 'der Geschmack / die Hilfe' }, { text: 'geschmacklos / hilflos', highlight: true }, { text: 'بلا طعم / عاجز بلا معين' }, { text: 'Die Suppe schmeckt leider etwas geschmacklos.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Die neue App kann man kostenlos herunterladen und problemlos benutzen.',
        arabic: 'يمكن تنزيل التطبيق الجديد مجاناً واستخدامه بدون أي مشاكل.',
        highlightToken: 'kostenlos / problemlos',
        grammarNote: 'جاءت الصفتان كظرفين للفعل بمعنى ohne Kosten و ohne Probleme.',
        articleHint: 'die',
      },
      {
        german: 'Nach der schlechten Nachricht verbrachte ich eine schlaflose Nacht.',
        arabic: 'بعد الخبر السيء قضيتُ ليلةً بلا نوم (أرقاً).',
        highlightToken: 'eine schlaflose Nacht',
        grammarNote: 'من der Schlaf ← schlaflos، وأخذت نهاية المؤنث النكرة -e.',
        articleHint: 'die',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Der Eintritt für Kinder ist ohne kostenlos.',
        correct: 'Der Eintritt für Kinder ist kostenlos. (أو: ohne Kosten)',
        whyArabic: 'اللاحقة -los تعني أصلاً «بدون»، فلا نضع ohne قبل الصفة المنتهية بـ -los.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['صفة', 'اسم'],
      keywords: ['los', 'kostenlos', 'arbeitslos', 'problemlos'],
      helperLabelArabic: 'صفات اللاحقة -los وأسماؤها الأصلية في قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر الصفة التي تعني «بدون غيوم / صافٍ تماماً (من die Wolke)»:',
        sentenceWithBlank: 'Heute haben wir einen ___ blauen Himmel.',
        options: ['wolkigen', 'wolkenlosen', 'wolklichen', 'wolkenbaren'],
        correctIndex: 1,
        explanationArabic: 'بلا غيوم (= ohne Wolken) تعطي الصفة wolkenlos، ومع einen في Akkusativ المذكر تصبح wolkenlosen.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'استبدل العبارة (ohne Fehler - بدون أخطاء) بصفة واحدة:',
        sentenceWithBlank: 'Er hat den ganzen Satz ___ gesprochen.',
        options: ['fehlerig', 'fehlerlos', 'unfehlerlich', 'fehlerbar'],
        correctIndex: 1,
        explanationArabic: 'der Fehler + -los = fehlerlos (خالٍ من الأخطاء).',
      },
    ],
  },

  {
    id: 'a2_132_adjektive_un',
    order: 132,
    level: 'A2',
    category: 'wortbildung',
    titleArabic: 'الصفات ذات المعنى المضاد',
    titleGerman: 'Adjektive mit un-',
    summaryArabic: 'تعكس السابقة النافية (un-) معنى الصفة لتكوّن ضدها مباشرةً (غير ... / عديم ...)، وتكون نبرة الصوت في النطق مشددةً دائماً على المقطع un- نفسه.',
    keyFormula: 'un- + الصفة = العكس المباشر (نفي الصفة)  |  مثل: freundlich ↔ unfreundlich · möglich ↔ unmöglich · gesund ↔ ungesund',
    explanationPoints: [
      {
        heading: 'أكثر الصفات المتضادة شيوعاً بـ un- في مستوى A2',
        body: '• freundlich (ودود) ↔ unfreundlich (فظ/غير ودود)\n• höflich (مؤدب) ↔ unhöflich\n• pünktlich (دقيق) ↔ unpünktlich (متأخر دائماً)\n• glücklich (سعيد) ↔ unglücklich (تعيس)\n• gesund (صحي) ↔ ungesund (غير صحي)\n• möglich (ممكن) ↔ unmöglich (مستحيل)\n• bequem (مريح) ↔ unbequem (غير مريح)\n• interessant (شيّق) ↔ uninteressant (ممل).',
      },
      {
        heading: 'ملاحظة مهمة: ليست كل الصفات تقبل un-!',
        body: 'تتصل un- غالباً بالصفات الدالة على تقييم أو سلوك أو وصف مركب (خاصة المنتهية بـ -lich, -ig, -bar). أما الصفات البسيطة مثل groß أو kalt أو neu أو alt، فلها أضداد خاصة بها (klein, warm, alt, jung) ولا نقول ungross أو unneu أبداً!',
      },
      {
        heading: 'التفريق في النفي بين (nicht + صفة) و (un- + صفة)',
        body: 'صفة un- غالباً ما تكون أقوى وأكثر حدة أو تعبر عن صفة سلبية واضحة: Das ist nicht möglich (هذا غير ممكن في هذا الظرف) مقابل Das ist unmöglich! (هذا مستحيل تماماً!). Er ist unfreundlich (طبعه فظ).',
      },
    ],
    tables: [
      {
        titleArabic: 'جدول الصفات وأضدادها بالسابقة un- في مستوى A2',
        headers: ['الصفة الإيجابية', 'العكس بالسابقة un-', 'المعنى', 'مثال'],
        rows: [
          [{ text: 'pünktlich / höflich' }, { text: 'unpünktlich / unhöflich', highlight: true }, { text: 'غير دقيق / غير مؤدب' }, { text: 'Es ist unhöflich, beim Essen zu telefonieren.' }],
          [{ text: 'gesund / sauber' }, { text: 'ungesund / unsauber', highlight: true }, { text: 'غير صحي / غير نظيف' }, { text: 'Zu viel Zucker ist sehr ungesund.' }],
          [{ text: 'geduldig / zufrieden' }, { text: 'ungeduldig / unzufrieden', highlight: true }, { text: 'قليل الصبر / غير راضٍ' }, { text: 'Die Kunden waren mit dem Service unzufrieden.' }],
          [{ text: 'wichtig / bekannt' }, { text: 'unwichtig / unbekannt', highlight: true }, { text: 'غير مهم / مجهول' }, { text: 'Dieser Autor ist mir völlig unbekannt.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Fast Food schmeckt vielen Leuten gut, aber auf Dauer ist es sehr ungesund.',
        arabic: 'الوجبات السريعة لذيذة لدى كثير من الناس، لكنها على المدى الطويل غير صحية جداً.',
        highlightToken: 'ungesund',
        grammarNote: 'عكس الصفة gesund بإضافة البادئة المنبورة un-.',
        articleHint: 'plural',
      },
      {
        german: 'Der Stuhl im Wartezimmer war leider ziemlich hart und unbequem.',
        arabic: 'كان الكرسي في غرفة الانتظار للأسف قاسياً نوعاً ما وغير مريح.',
        highlightToken: 'unbequem',
        grammarNote: 'unbequem تعبر عن عكس bequem تماماً.',
        articleHint: 'der',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Diese Straße ist sehr unschmal und unalt.',
        correct: 'Diese Straße ist sehr breit und modern / neu.',
        whyArabic: 'الصفات البسيطة الأساسية (مثل alt, schmal, kalt, klein) لها كلمات مضادة مستقلة ولا تأخذ un-.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['صفة'],
      keywords: ['un', 'ungesund', 'unmöglich', 'unfreundlich', 'unzufrieden'],
      helperLabelArabic: 'صفات من قاموسك يمكنك عكس معناها بـ un-',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر الضد الصحيح للصفة (zufrieden - راضٍ):',
        sentenceWithBlank: 'Viele Gäste waren mit dem kalten Essen ___ .',
        options: ['unzufrieden', 'zufriedenlos', 'misszufrieden', 'keinzufrieden'],
        correctIndex: 0,
        explanationArabic: 'عكس zufrieden يتكوّن بالسابقة un-: unzufrieden.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'أي صفة من الآتي **لا** تقبل السابقة un- بل لها كلمة عكس مستقلة؟',
        sentenceWithBlank: '___',
        options: ['interessant', 'möglich', 'freundlich', 'billig (رخيص ← teuer)'],
        correctIndex: 3,
        explanationArabic: 'عكس billig هو teuer (وليس unbillig)، بينما остальные تقبل un- (uninteressant, unmöglich, unfreundlich).',
      },
    ],
  },

  {
    id: 'a2_133_diminutive_chen_lein',
    order: 133,
    level: 'A2',
    category: 'wortbildung',
    titleArabic: 'صيغة التصغير',
    titleGerman: 'Diminutive mit -chen und -lein',
    summaryArabic: 'تُعبّر لاحقتا التصغير (-chen والأدبية/الشعرية -lein) عن صغر الحجم أو التحبب واللطف، وتجعل كل اسم ناتج محايداً (das) دائماً، وتضيف غالباً Umlaut إلى حرف العلة!',
    keyFormula: 'اسم (+ Umlaut لـ a, o, u, au) + -chen / -lein  ←  الأداة دائماً das!  |  الجمع مطابق للمفرد تماماً: die ...-chen',
    explanationPoints: [
      {
        heading: 'القاعدة الذهبية: كل صيغ التصغير محايدة (das)',
        body: 'لا يهم الجنس الأصلي للكلمة! بمجرد إضافة -chen أو -lein يصبح الاسم الجديد محايداً (das):\n• der Tisch (مذكر) → das Tischchen (طاولة صغيرة)\n• die Katze (مؤنث) → das Kätzchen (قطة صغيرة)\n• die Magd → das Mädchen (الفتاة — دائماً das!)\n• das Haus → das Häuschen (منزل صغير)\n• das Brot → das Brötchen (خبز صغير).\nومثلها باللاحقة -lein (تُستخدم خاصة إذا انتهت الكلمة بـ ch/g مثل das Buch → das Büchlein، أو في القصص والأمثال مثل das Tischlein).',
      },
      {
        heading: 'قاعدة الـ Umlaut والهجاء عند التصغير',
        body: '1) تتحول الحروف القابلة للإمالة (a → ä، o → ö، u → ü، au → äu): der Hund → das Hündchen، der Mann → das Männchen، der Baum → das Bäumchen، das Wort → das Wörtchen.\n2) تسقط الـ -e أو الـ -en الأخيرة أحياناً قبل اللاحقة: die Blume → das Blümchen، die Flasche → das Fläschchen، der Garten → das Gärtchen.',
      },
      {
        heading: 'الجمع وصيغة المضاف إليه (Genitiv)',
        body: '• الجمع له نفس شكل المفرد تماماً بدون أي إضافة! (مفرد: das Brötchen ← جمع: die Brötchen).\n• في حالة Genitiv المفرد يأخذ -s فقط: des Mädchens، des Häuschens.',
      },
    ],
    tables: [
      {
        titleArabic: 'تحويل الأسماء إلى صيغة التصغير (-chen و -lein) عبر الأجناس الثلاثة',
        headers: ['الاسم الأصلي وأداته', 'التغيير الصوتي', 'صيغة التصغير (das دائماً!)', 'الجمع (مطابق للمفرد)'],
        rows: [
          [{ text: 'der Hund (مذكر)', articleHint: 'der' }, { text: 'u → ü' }, { text: 'das Hündchen (جرو/كلب صغير)', articleHint: 'das', highlight: true }, { text: 'die Hündchen', articleHint: 'plural' }],
          [{ text: 'die Blume (مؤنث)', articleHint: 'die' }, { text: 'u → ü + حذف e' }, { text: 'das Blümchen (زهرة صغيرة)', articleHint: 'das', highlight: true }, { text: 'die Blümchen', articleHint: 'plural' }],
          [{ text: 'das Haus (محايد)', articleHint: 'das' }, { text: 'au → äu' }, { text: 'das Häuschen (كوخ/بيت صغير)', articleHint: 'das', highlight: true }, { text: 'die Häuschen', articleHint: 'plural' }],
          [{ text: 'das Buch (ينتهي بـ ch)', articleHint: 'das' }, { text: 'u → ü + -lein' }, { text: 'das Büchlein (كتيب)', articleHint: 'das', highlight: true }, { text: 'die Büchlein', articleHint: 'plural' }],
          [{ text: 'das Brot (خبز)', articleHint: 'das' }, { text: 'o → ö' }, { text: 'das Brötchen (خبزة صغيرة)', articleHint: 'das', highlight: true }, { text: 'die Brötchen', articleHint: 'plural' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Am Morgen hole ich frische Brötchen und ein kleines Gläschen Marmelade.',
        arabic: 'في الصباح أحضر خبزاً صغيراً طازجاً ومرطباناً زجاجياً صغيراً من المربى.',
        highlightToken: 'Brötchen / ein kleines Gläschen',
        grammarNote: 'das Brötchen (جمع هنا: die/—)، و das Gläschen محايد من das Glas (أخذ Umlaut + -es في الصفة).',
        articleHint: 'das',
      },
      {
        german: 'Das kleine Kätzchen spielt fröhlich mit einem bunten Bällchen im Gärtchen.',
        arabic: 'القطة الصغيرة تلعب بفرح بكرة صغيرة ملونة في الحديقة الصغيرة.',
        highlightToken: 'Das kleine Kätzchen / Bällchen / Gärtchen',
        grammarNote: 'جميعها أصبحت محايدة بـ -chen رغم أن die Katze مؤنث و der Ball/Garten مذكر.',
        articleHint: 'das',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Die kleine Katze? جيد، لكن: Die kleine Kätzchen schläft auf dem Stuhl.',
        correct: 'Das kleine Kätzchen schläft auf dem Stuhl.',
        whyArabic: 'بمجرد إضافة -chen تتحول الكلمة من المؤنث (die) إلى المحايد (das) دائماً!',
      },
      {
        wrong: 'Ich esse jeden Morgen zwei Brötchens.',
        correct: 'Ich esse jeden Morgen zwei Brötchen.',
        whyArabic: 'أسماء التصغير بـ -chen و -lein لا تأخذ -s أو -n في الجمع، بل يبقى جمعها مطابقاً للمفرد.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['اسم'],
      keywords: ['chen', 'lein'],
      helperLabelArabic: 'أسماء من قاموسك للتدرب على تصغيرها باللاحقتين -chen و -lein',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'حوّل الاسم (die Tasche - حقيبة) إلى صيغة التصغير بـ -chen مع أداته الجديدة:',
        sentenceWithBlank: 'Sie trägt immer ___ mit sich.',
        options: ['eine kleine Täschchen', 'ein kleines Täschchen', 'einen kleinen Täschchen', 'ein kleines Taschchen'],
        correctIndex: 1,
        explanationArabic: 'تأخذ a حرف Umlaut (ä)، وتسقط -e، وتصبح الكلمة محايدة (das / ein + -es): ein kleines Täschchen.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'اختر الجمع الصحيح لكلمة (das Häuschen - بيت صغير):',
        sentenceWithBlank: 'In diesem Dorf stehen viele bunte ___ .',
        options: ['Häuschens', 'Häuschenen', 'Häuschen', 'Häuserchen'],
        correctIndex: 2,
        explanationArabic: 'الجمع للأسماء المنتهية بـ -chen مطابق تماماً للمفرد بدون إضافة أي حرف: viele bunte Häuschen.',
      },
    ],
  },
];
