import type { GrammarLesson } from '../../types/grammar';

export const A1_PART5_LESSONS: GrammarLesson[] = [
  // ==================== SECTION 11: ZAHLEN UND ZEIT (6) ====================
  {
    id: 'a1_78_kardinalzahlen',
    order: 78,
    level: 'A1',
    category: 'zahlen_zeit',
    titleArabic: 'الأعداد الأصلية (Kardinalzahlen)',
    titleGerman: 'Kardinalzahlen',
    summaryArabic: 'تُستخدم الأعداد الأصلية (0, 1, 2, 3...) للعدّ والأسعار وأرقام الهواتف والسنوات. في الألمانية يُنطق الآحاد قبل العشرات بعد الرقم 20!',
    keyFormula: '13-19: ...zehn  |  20,30..: ...zig  |  21: ein-und-zwanzig (الآحاد + und + العشرات)',
    explanationPoints: [
      {
        heading: 'قاعدة «الآحاد ثم العشرات» من 21 إلى 99',
        body: 'تماماً مثل «واحد وعشرون» في العربية، نقول في الألمانية einundzwanzig (1+و+20)، خمسة وثلاثون = fünfunddreißig. انتبه أن 1 تفقد حرف s لتصبح ein- (في 21, 31, 41...).',
      },
      {
        heading: 'شواذ الإملاء الأساسية في الأعداد',
        body: '16 = sechzehn (بدون s) و 60 = sechzig.  17 = siebzehn (بدون en) و 70 = siebzig.  30 = dreißig (بـ ß وليس z).  1 كرقم مستقل = eins، ولكن قبل اسم = ein/eine (ein Euro, eine Woche).',
      },
    ],
    tables: [
      {
        titleArabic: 'الأعداد الأساسية وتكوينها من 0 إلى 1000',
        headers: ['المجموعة', 'الأعداد والأمثلة'],
        rows: [
          [{ text: '0 – 12', highlight: true }, { text: 'null, eins, zwei, drei, vier, fünf, sechs, sieben, acht, neun, zehn, elf, zwölf' }],
          [{ text: '13 – 19', highlight: true }, { text: 'dreizehn, vierzehn, fünfzehn, sechzehn, siebzehn, achtzehn, neunzehn' }],
          [{ text: 'العشرات (20 – 90)', highlight: true }, { text: 'zwanzig, dreißig, vierzig, fünfzig, sechzig, siebzig, achtzig, neunzig' }],
          [{ text: 'أعداد مركبة', highlight: true }, { text: '21 einundzwanzig · 45 fünfundvierzig · 99 neunundneunzig' }],
          [{ text: 'المئات والآلاف', highlight: true }, { text: '100 (ein)hundert · 250 zweihundertfünfzig · 1000 (ein)tausend' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Die Hose kostet neununddreißig Euro und fünfundneunzig Cent.',
        arabic: 'ثمن البنطلون تسعة وثلاثون يورو وخمسة وتسعون سنتاً.',
        highlightToken: 'neununddreißig / fünfundneunzig',
        grammarNote: 'تُكتب الأعداد دون مليون متصلة ككلمة واحدة في الألمانية.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich bin zwanzig-vier Jahre alt.',
        correct: 'Ich bin vierundzwanzig Jahre alt.',
        whyArabic: 'نقرأ الآحاد قبل العشرات ونربطهما بـ und متصلتين: vierundzwanzig.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['اسم', 'أخرى'],
      helperLabelArabic: 'كلمات للعد والتسوق والأعمار في قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'كيف يُكتب الرقم 47 بالألمانية؟',
        sentenceWithBlank: '47 = ___',
        options: ['vierzigundsieben', 'siebenundvierzig', 'siebzehnundvier', 'vierundsiebzig'],
        correctIndex: 1,
        explanationArabic: 'الآحاد (sieben) + und + العشرات (vierzig) = siebenundvierzig.',
      },
    ],
  },

  {
    id: 'a1_79_ordinalzahlen',
    order: 79,
    level: 'A1',
    category: 'zahlen_zeit',
    titleArabic: 'الأعداد الترتيبية (Ordinalzahlen)',
    titleGerman: 'Ordinalzahlen',
    summaryArabic: 'تُستخدم الأعداد الترتيبية (الأول، الثاني، الثالث...) للتواريخ والطوابق والترتيب، وتُكتب برقم متبوع بنقطة مثل: 1. / 2. / 3.',
    keyFormula: '1–19: العدد + te (شواذ: erste, dritte, siebte, achte)  |  20 فما فوق: العدد + ste',
    explanationPoints: [
      {
        heading: 'قاعدة -te مقابل -ste',
        body: 'من 1 إلى 19 نضيف -te (vierte, fünfte)، ومن 20 فصاعداً نضيف -ste (zwanzigste, dreißigste).',
      },
      {
        heading: 'الشواذ الأربعة التي تحفظ فوراً',
        body: '1. = der erste (وليس einste) · 3. = der dritte (وليس dreite) · 7. = der siebte · 8. = der achte (بدون تكرار الـ t).',
      },
    ],
    tables: [
      {
        titleArabic: 'الأعداد الترتيبية مع أداة التعريف (Nominativ) وحرف الجر (am)',
        headers: ['العدد', 'Nominativ (der ...)', 'بعد am / im (الـ Dativ)'],
        rows: [
          [{ text: '1.' }, { text: 'der erste', highlight: true }, { text: 'am ersten (1.)' }],
          [{ text: '2.' }, { text: 'der zweite', highlight: true }, { text: 'am zweiten (2.)' }],
          [{ text: '3.' }, { text: 'der dritte', highlight: true }, { text: 'am dritten (3.)' }],
          [{ text: '7. / 8.' }, { text: 'der siebte / der achte', highlight: true }, { text: 'am siebten / am achten' }],
          [{ text: '20. / 31.' }, { text: 'der zwanzigste / einunddreißigste', highlight: true }, { text: 'am zwanzigsten / einunddreißigsten' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Ich wohne im dritten Stock, und heute ist mein erster Arbeitstag.',
        arabic: 'أسكن في الطابق الثالث، واليوم هو يوم عملي الأول.',
        highlightToken: 'im dritten / mein erster',
        grammarNote: 'بعد im (Dativ) تأخذ الصفة الترتيبية -en (dritten)، وفي الرفع بعد mein مع المذكر -er (erster).',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Heute ist der einste Mai.',
        correct: 'Heute ist der erste Mai.',
        whyArabic: 'العدد الترتيبي من 1 شاذ دائماً: erste وليس einste.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['اسم', 'صفة'],
      helperLabelArabic: 'كلمات للترتيب والطوابق والأيام',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر الشكل الصحيح للعدد الترتيبي 3: Meine Wohnung liegt im ___ Stock.',
        sentenceWithBlank: 'Meine Wohnung liegt im ___ Stock.',
        options: ['dreiten', 'dritten', 'dritte', 'dreisten'],
        correctIndex: 1,
        explanationArabic: 'الترتيبي من 3 هو dritt-، ومع im (Dativ) يأخذ النهاية -en ← dritten.',
      },
    ],
  },

  {
    id: 'a1_80_uhrzeit',
    order: 80,
    level: 'A1',
    category: 'zahlen_zeit',
    titleArabic: 'التعبير عن الساعة (Uhrzeit)',
    titleGerman: 'Uhrzeit',
    summaryArabic: 'يوجد في الألمانية طريقتان للساعة: الطريقة الرسمية (24 ساعة: الساعة + Uhr + الدقائق) والطريقة العامية اليومية (باستخدام nach, vor, halb).',
    keyFormula: 'رسمي: Es ist 14 Uhr 30.  |  عامي: halb + الساعة التالية! (14:30 = halb drei)',
    explanationPoints: [
      {
        heading: 'السؤال عن الساعة والرد',
        body: 'Wie spät ist es? / Wie viel Uhr ist es? — Es ist ... Uhr. وعند السؤال عن موعد حدث نستخدم Wann? أو Um wie viel Uhr? ونرد بـ um.',
      },
      {
        heading: 'سرّ كلمة halb في الألمانية!',
        body: 'في الألمانية «halb drei» (نصف الثلاثة) لا تعني 3:30 بل تعني «نصف ساعة قبل الثلاثة» أي **2:30**! دائماً زد رقم الساعة بمقدار 1 مع halb.',
      },
    ],
    tables: [
      {
        titleArabic: 'مقارنة الطريقة الرسمية والطريقة اليومية للساعة',
        headers: ['الوقت', 'الطريقة الرسمية (فورية)', 'الطريقة اليومية (المحادثة)'],
        rows: [
          [{ text: '08:00' }, { text: 'acht Uhr', highlight: true }, { text: 'acht (Uhr)' }],
          [{ text: '08:15' }, { text: 'acht Uhr fünfzehn', highlight: true }, { text: 'Viertel nach acht' }],
          [{ text: '08:30' }, { text: 'acht Uhr dreißig', highlight: true }, { text: 'halb neun (نصف للتاسعة!)' }],
          [{ text: '08:45' }, { text: 'acht Uhr fünfundvierzig', highlight: true }, { text: 'Viertel vor neun' }],
          [{ text: '08:25 / 08:35' }, { text: 'acht Uhr 25 / 35', highlight: true }, { text: 'fünf vor halb neun / fünf nach halb neun' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Wie spät ist es? — Es ist Viertel vor zehn, und mein Zug fährt um 10 Uhr 15 ab.',
        arabic: 'كم الساعة؟ — الساعة العاشرة إلا ربعاً، وقطاري ينطلق الساعة 10:15.',
        highlightToken: 'Viertel vor zehn / um 10 Uhr 15',
        grammarNote: 'الجمع بين الطريقة اليومية والرسمية طبيعي جداً في الحياة اليومية.',
      },
    ],
    commonMistakes: [
      {
        wrong: '07:30 = Es ist halb sieben.',
        correct: '07:30 = Es ist halb acht.',
        whyArabic: 'الساعة 7:30 هي منتصف الطريق نحو الساعة 8، لذا تُقال halb acht.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['ظرف', 'اسم'],
      keywords: ['Uhr', 'spät', 'halb', 'Viertel'],
      helperLabelArabic: 'كلمات الوقت والساعات في قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'كيف تقرأ الساعة 15:30 بالطريقة اليومية؟',
        sentenceWithBlank: '15:30 = Es ist ___.',
        options: ['halb drei', 'halb vier', 'Viertel nach drei', 'drei Uhr dreißig vor'],
        correctIndex: 1,
        explanationArabic: '15:30 تعني الثالثة والنصف، أي نصف ساعة قبل الرابعة ← halb vier.',
      },
    ],
  },

  {
    id: 'a1_81_datum',
    order: 81,
    level: 'A1',
    category: 'zahlen_zeit',
    titleArabic: 'التعبير عن التاريخ (Datum)',
    titleGerman: 'Datum',
    summaryArabic: 'يُقرأ التاريخ في الألمانية باستخدام الأعداد الترتيبية: بعد Heute ist نستخدم der ... (-te/-ste)، وبعد حرف الجر am نستخدم -ten/-sten.',
    keyFormula: 'Welcher Tag ist heute? → Heute ist der 5. Mai (fünfte).  |  Wann? → Am 5. Mai (fünften).',
    explanationPoints: [
      {
        heading: 'التمييز بين der + -e و am + -en',
        body: 'في الإخبار عن تاريخ اليوم (Nominativ): Heute ist der zwölfte April (12.4.). وعند تحديد موعد حدث في تاريخ معين (Dativ مع am): Mein Geburtstag ist am zwölften April.',
      },
      {
        heading: 'قراءة السنوات',
        body: 'السنوات قبل 2000 تُقرأ على جزئين: 1998 = neunzehnhundertachtundneunzig. ومن 2000 فصاعداً تُقرأ كألف: 2026 = zweitausendsechsundzwanzig.',
      },
    ],
    tables: [
      {
        titleArabic: 'قراءة التواريخ في السؤال والجواب',
        headers: ['السؤال', 'التركيب', 'مثال'],
        rows: [
          [{ text: 'Welches Datum ist heute?' }, { text: 'der + الترتيبي + -e' }, { text: 'Heute ist der 1. (erste) Januar.', highlight: true }],
          [{ text: 'Wann hast du Geburtstag?' }, { text: 'am + الترتيبي + -en' }, { text: 'Am 14. (vierzehnten) Oktober.', highlight: true }],
          [{ text: 'في الرسائل (في الأعلى)' }, { text: 'المدينة، den + الترتيبي + -en' }, { text: 'Berlin, den 20. (zwanzigsten) Mai 2026', highlight: true }],
        ],
      },
    ],
    examples: [
      {
        german: 'Am dritten Oktober ist in Deutschland ein Feiertag.',
        arabic: 'في الثالث من أكتوبر توجد عطلة رسمية في ألمانيا.',
        highlightToken: 'Am dritten Oktober',
        grammarNote: 'بوجود am ينتهي العدد الترتيبي بـ -en (dritten).',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Mein Kurs beginnt am drei Mai.',
        correct: 'Mein Kurs beginnt am dritten Mai.',
        whyArabic: 'التاريخ في الألمانية يستخدم العدد الترتيبي وليس الأصلي، ومع am ينتهي بـ -en.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['اسم'],
      helperLabelArabic: 'الأشهر والمناسبات في قاموسك لتركيب التواريخ',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'كيف تقرأ التاريخ في: Unsere Prüfung ist am 21. Juli.',
        sentenceWithBlank: 'Unsere Prüfung ist am ___ Juli.',
        options: ['einundzwanzig', 'einundzwanzigste', 'einundzwanzigsten', 'zwanziger'],
        correctIndex: 2,
        explanationArabic: '21 أكبر من 20 (نضيف -ste)، وبسبب وجود am يأخذ النهاية -n ← einundzwanzigsten.',
      },
    ],
  },

  {
    id: 'a1_82_mengenangaben',
    order: 82,
    level: 'A1',
    category: 'zahlen_zeit',
    titleArabic: 'التعبير عن الكميات (Mengenangaben)',
    titleGerman: 'Mengenangaben',
    summaryArabic: 'كيف نعبر عن الأوزان والعبوات والكميات عند التسوق في السوبرماركت والمطاعم (Kilo, Gramm, Liter, Flasche, Packung, Stück).',
    keyFormula: 'العدد + وحدة القياس/العبوة + الاسم (بدون أداة وبدون of): eine Flasche Wasser / zwei Kilo Äpfel',
    explanationPoints: [
      {
        heading: 'قاعدة مهمة: لا نستخدم von بين الكمية والمادة!',
        body: 'في الإنجليزية نقول «a cup of coffee»، أما في الألمانية فنضع الكلمتين بجانب بعضهما مباشرة بدون حرف جر: eine Tasse Kaffee (فنجان قهوة)، ein Glas Wasser (كوب ماء).',
      },
      {
        heading: 'وحدات الوزن والقياس تبقى مفردة بعد الأرقام',
        body: 'المذكر والمحايد من وحدات القياس والعملات لا يُجمع بعد الأعداد: 200 Gramm (وليس Gramme)، 2 Liter، 3 Kilo، 5 Euro. أما المؤنث مثل Tasse, Flasche, Packung فيُجمع: zwei Tassen Tee، drei Flaschen Milch.',
      },
    ],
    tables: [
      {
        titleArabic: 'أهم وحدات الكميات والعبوات في A1',
        headers: ['الوحدة / العبوة', 'الجمع', 'مثال للتسوق'],
        rows: [
          [{ text: 'das Gramm / das Kilo', articleHint: 'das' }, { text: 'ثابت بعد الأعداد', highlight: true }, { text: 'Ich möchte 500 Gramm Käse / 2 Kilo Tomaten.' }],
          [{ text: 'der Liter', articleHint: 'der' }, { text: 'ثابت بعد الأعداد', highlight: true }, { text: 'Wir brauchen zwei Liter Saft.' }],
          [{ text: 'die Flasche / das Glas', articleHint: 'die' }, { text: 'Flaschen / Gläser' }, { text: 'Bitte zwei Flaschen Wasser und ein Glas Tee!' }],
          [{ text: 'die Packung / die Dose', articleHint: 'die' }, { text: 'Packungen / Dosen' }, { text: 'Eine Packung Nudeln und zwei Dosen Suppe.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Ich hätte gern ein Kilo Kartoffeln, ein Pfund Butter und drei Brötchen.',
        arabic: 'أود من فضلك كيلو بطاطس ونصف كيلو زبدة وثلاث خبزات.',
        highlightToken: 'ein Kilo / ein Pfund',
        grammarNote: 'Pfund يساوي 500 جرام (نصف كيلو) في ألمانيا.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich trinke eine Tasse von Kaffee und kaufe zwei Kilos Äpfel.',
        correct: 'Ich trinke eine Tasse Kaffee und kaufe zwei Kilo Äpfel.',
        whyArabic: 'لا نضع von، وكلمة Kilo تبقى مفردة بعد الأرقام.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['اسم'],
      helperLabelArabic: 'أطعمة ومشروبات من قاموسك لطلبها بوحدات الكمية',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر الجملة الصحيحة عند طلب كوبين من القهوة:',
        sentenceWithBlank: 'Wir bestellen ___.',
        options: ['zwei Tasse Kaffee', 'zwei Tassen von Kaffee', 'zwei Tassen Kaffee', 'zwei Tassen Kaffees'],
        correctIndex: 2,
        explanationArabic: 'Tasse اسم مؤنث يُجمع (zwei Tassen) ويليها اسم المشروب مباشرة بدون حرف جر.',
      },
    ],
  },

  {
    id: 'a1_83_zeitangaben',
    order: 83,
    level: 'A1',
    category: 'zahlen_zeit',
    titleArabic: 'التعبيرات الزمنية (Zeitangaben)',
    titleGerman: 'Zeitangaben',
    summaryArabic: 'مجموعة التعبيرات الزمنية المركبة التي تحدد الفترة بدقة في A1، مثل: jeden Tag (كل يوم)، nächste Woche (الأسبوع القادم)، letzten Monat (الشهر الماضي)، في حالة النصب!',
    keyFormula: 'التعبيرات الزمنية بدون حرف جر (jeden / nächsten / letzten / diesen) تأتي دائماً في حالة Akkusativ!',
    explanationPoints: [
      {
        heading: 'الزمن بدون حرف جر = Akkusativ!',
        body: 'مع der Tag و der Monat و das Jahr و die Woche: إذا لم نضع حرف جر قبلها تكون منصوبة (Akkusativ): jeden Tag (كل يوم)، nächsten Freitag (الجمعة القادمة)، letzten Sommer (الصيف الماضي)، diese Woche (هذا الأسبوع).',
      },
      {
        heading: 'فروق زمنية مفيدة',
        body: 'am Anfang (في البداية) · in der Mitte (في المنتصف) · am Ende (في النهاية) · vor einer Woche (قبل أسبوع) · in einer Woche (بعد/خلال أسبوع في المستقبل) · für drei Tage (لمدة 3 أيام).',
      },
    ],
    tables: [
      {
        titleArabic: 'أهم التعبيرات الزمنية اليومية في A1',
        headers: ['التعبير الزمني', 'الحالة', 'المعنى والمثال'],
        rows: [
          [{ text: 'jeden Tag / jede Woche / jedes Jahr', highlight: true }, { text: 'Akkusativ' }, { text: 'كل يوم / كل أسبوع / كل سنة' }],
          [{ text: 'nächsten Montag / nächste Woche', highlight: true }, { text: 'Akkusativ' }, { text: 'الإثنين القادم / الأسبوع القادم' }],
          [{ text: 'letzten Monat / letztes Jahr', highlight: true }, { text: 'Akkusativ' }, { text: 'الشهر الماضي / العام الماضي' }],
          [{ text: 'vor + Dativ / in + Dativ', highlight: true }, { text: 'Dativ' }, { text: 'vor zwei Tagen (قبل يومين) / in zwei Tagen (خلال يومين)' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Nächsten Monat fahre ich für eine Woche nach Wien.',
        arabic: 'الشهر القادم أسافر لمدة أسبوع إلى فيينا.',
        highlightToken: 'Nächsten Monat / für eine Woche',
        grammarNote: 'der Monat بدون حرف جر دخل في Akkusativ ← Nächsten Monat.',
        articleHint: 'der',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Jeder Tag lerne ich zwanzig Minuten.',
        correct: 'Jeden Tag lerne ich zwanzig Minuten.',
        whyArabic: 'التعبيرات الزمنية غير المسبوقة بحرف جر تأخذ حالة Akkusativ ← Jeden Tag.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['ظرف', 'اسم'],
      helperLabelArabic: 'كلمات زمنية وأيام من قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أكمل التعبير الزمني مع (der Abend): Ich lese ___ Abend ein bisschen.',
        sentenceWithBlank: 'Ich lese ___ Abend ein bisschen.',
        options: ['jeder', 'jede', 'jedes', 'jeden'],
        correctIndex: 3,
        explanationArabic: 'الزمن بدون حرف جر يكون في Akkusativ، ومع المذكر der Abend يصبح jeden.',
      },
    ],
  },

  // ==================== SECTION 12: FRAGEWÖRTER (15) ====================
  {
    id: 'a1_84_wer',
    order: 84,
    level: 'A1',
    category: 'fragewoerter',
    titleArabic: 'أداة الاستفهام Wer (من؟)',
    titleGerman: 'Wer',
    summaryArabic: 'تُستخدم Wer للسؤال عن الفاعل العاقل (شخص أو أشخاص) في حالة الرفع (Nominativ)، والفعل بعدها يُصرف دائماً بصيغة المفرد الغائب (er/sie/es).',
    keyFormula: 'Wer + الفعل بالمفرد (ist / kommt / arbeitet...)؟',
    explanationPoints: [
      {
        heading: 'Wer تسأل عن الفاعل فقط',
        body: 'عندما نسأل «من يفعل كذا؟» أو «من هذا؟» نستخدم Wer: Wer ist das? (من هذا؟) — Das ist mein Bruder.',
      },
      {
        heading: 'الفعل مع Wer مفرد دائماً',
        body: 'حتى لو كانت الإجابة عن جمع، يأخذ الفعل بعد Wer تصريف المفرد الغائب (er/sie/es): Wer kommt heute zur Party? — Ali und Sara kommen.',
      },
    ],
    tables: [
      {
        titleArabic: 'نماذج أسئلة بـ Wer وإجاباتها',
        headers: ['السؤال', 'الإجابة المتوقعة'],
        rows: [
          [{ text: 'Wer ist am Telefon?', highlight: true }, { text: 'Hier spricht Frau Müller.' }],
          [{ text: 'Wer hilft mir beim Umzug?', highlight: true }, { text: 'Deine Freunde helfen dir.' }],
          [{ text: 'Wer hat das Buch geschrieben?', highlight: true }, { text: 'Goethe hat es geschrieben.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Wer bezahlt heute den Kaffee? — Ich bezahle gern!',
        arabic: 'من سيدفع ثمن القهوة اليوم؟ — أنا أدفع بكل سرور!',
        highlightToken: 'Wer bezahlt',
        grammarNote: 'جاء الفعل bezahlt مصرفاً في المفرد بعد Wer.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Wer kommen heute Abend?',
        correct: 'Wer kommt heute Abend?',
        whyArabic: 'أداة الاستفهام Wer تعامل دائماً معاملة المفرد الغائب (kommt).',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['ضمير', 'اسم'],
      helperLabelArabic: 'أشخاص ومهن من قاموسك للإجابة عن أسئلة Wer',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أكمل السؤال: ___ spricht hier Arabisch?',
        sentenceWithBlank: '___ spricht hier Arabisch?',
        options: ['Was', 'Wer', 'Wen', 'Wo'],
        correctIndex: 1,
        explanationArabic: 'للسؤال عن الشخص الفاعل العاقل نستخدم Wer.',
      },
    ],
  },

  {
    id: 'a1_85_was',
    order: 85,
    level: 'A1',
    category: 'fragewoerter',
    titleArabic: 'أداة الاستفهام Was (ماذا / ما؟)',
    titleGerman: 'Was',
    summaryArabic: 'تُستخدم Was للسؤال عن الأشياء والأفعال والأفكار والمهن (غير العاقل) في حالتي الرفع (Nominativ) والنصب (Akkusativ).',
    keyFormula: 'Was + الفعل + الفاعل؟  (مثل: Was machst du? / Was ist das? / Was kostet das?)',
    explanationPoints: [
      {
        heading: 'تُستخدم في Nominativ و Akkusativ معاً',
        body: 'لا تتغير كلمة Was بين الرفع والنصب: Was liegt da? (فاعل) و Was kaufst du? (مفعول به).',
      },
      {
        heading: 'السؤال عن المهنة بـ Was',
        body: 'في الألمانية نسأل عن المهنة بـ Was: Was sind Sie von Beruf? (ما مهنتك؟) — Ich bin Arzt.',
      },
    ],
    tables: [
      {
        titleArabic: 'أشهر الأسئلة اليومية بأداة Was',
        headers: ['السؤال', 'الاستخدام'],
        rows: [
          [{ text: 'Was ist das?', highlight: true }, { text: 'للسؤال عن تعريف شيء' }],
          [{ text: 'Was machst du am Wochenende?', highlight: true }, { text: 'للسؤال عن النشاط' }],
          [{ text: 'Was möchten Sie trinken?', highlight: true }, { text: 'في المطعم والمقهى' }],
          [{ text: 'Was bedeutet dieses Wort?', highlight: true }, { text: 'للسؤال عن المعنى' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Was brauchst du noch für die Reise? — Ich brauche nur meinen Reisepass.',
        arabic: 'ماذا تحتاج أيضاً للسفر؟ — أحتاج جواز سفري فقط.',
        highlightToken: 'Was brauchst du',
        grammarNote: 'Was تسأل عن الشيء غير العاقل المطلوب.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Wer kostet dieses Buch?',
        correct: 'Was kostet dieses Buch?',
        whyArabic: 'Wer للعاقل فقط؛ وللسعر والأشياء نستخدم Was.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['فعل', 'اسم'],
      helperLabelArabic: 'أشياء وأفعال من قاموسك للإجابة عن أسئلة Was',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أكمل السؤال عن المهنة: ___ sind Sie von Beruf?',
        sentenceWithBlank: '___ sind Sie von Beruf?',
        options: ['Wer', 'Wie', 'Was', 'Wo'],
        correctIndex: 2,
        explanationArabic: 'السؤال القياسي عن المهنة في الألمانية يبدأ بـ Was.',
      },
    ],
  },

  {
    id: 'a1_86_wo',
    order: 86,
    level: 'A1',
    category: 'fragewoerter',
    titleArabic: 'أداة الاستفهام Wo (أين؟)',
    titleGerman: 'Wo',
    summaryArabic: 'تُستخدم Wo للسؤال عن الموقع الثابت أو مكان التواجد بدون انتقال، وتستدعي غالباً الإجابة بحرف جر + حالة Dativ (مثل in, an, auf, bei).',
    keyFormula: 'Wo + الفعل (ist / wohnt / liegt / arbeitet...)؟  ←  الإجابة بحرف جر + Dativ (im, auf dem, bei)',
    explanationPoints: [
      {
        heading: 'Wo للموقع الساكن فقط',
        body: 'أين تسكن؟ أين المحطة؟ أين الكتاب؟ كلها مواقع ثابتة تستخدم Wo: Wo ist der Bahnhof? — Er ist dort links.',
      },
    ],
    tables: [
      {
        titleArabic: 'أسئلة Wo وإجاباتها بالـ Dativ',
        headers: ['السؤال (Wo)', 'الإجابة (ثبات + Dativ)'],
        rows: [
          [{ text: 'Wo wohnst du?' }, { text: 'Ich wohne in Frankfurt.', highlight: true }],
          [{ text: 'Wo arbeitet deine Mutter?' }, { text: 'Sie arbeitet in einem Krankenhaus.', highlight: true }],
          [{ text: 'Wo ist mein Schlüssel?' }, { text: 'Er liegt auf dem Schreibtisch.', highlight: true }],
        ],
      },
    ],
    examples: [
      {
        german: 'Entschuldigung, wo finde ich hier eine Apotheke?',
        arabic: 'عفواً، أين أجد هنا صيدلية؟',
        highlightToken: 'wo',
        grammarNote: 'السؤال عن موقع الصيدلية الثابت يستخدم Wo.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Wo gehst du heute Abend?',
        correct: 'Wohin gehst du heute Abend?',
        whyArabic: 'الفعل gehen يدل على حركة واتجاه إلى وجهة، لذا نستخدم Wohin وليس Wo.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['اسم', 'حرف_جر'],
      helperLabelArabic: 'أماكن من قاموسك للإجابة عن أسئلة Wo',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر أداة الاستفهام المناسبة للثبات: ___ liegt das Heft?',
        sentenceWithBlank: '___ liegt das Heft?',
        options: ['Woher', 'Wohin', 'Wo', 'Wann'],
        correctIndex: 2,
        explanationArabic: 'liegen فعل ثبات يسأل عن الموقع الحالي ← Wo.',
      },
    ],
  },

  {
    id: 'a1_87_wohin',
    order: 87,
    level: 'A1',
    category: 'fragewoerter',
    titleArabic: 'أداة الاستفهام Wohin (إلى أين؟)',
    titleGerman: 'Wohin',
    summaryArabic: 'تُستخدم Wohin للسؤال عن الوجهة والاتجاه والحركة (مع أفعال مثل gehen, fahren, fliegen, legen, stellen).',
    keyFormula: 'Wohin + فعل حركة + الفاعل؟  ←  الإجابة بـ: nach / zu (+Dat) / in / auf (+Akk)',
    explanationPoints: [
      {
        heading: 'الفرق الدقيق بين Wo و Wohin و Woher',
        body: 'Wo? = أين (ثبات) · Wohin? = إلى أين (الوجهة) · Woher? = من أين (نقطة البداية/الأصل).',
      },
      {
        heading: 'إمكانية فصل hin في الحديث (ملاحظة مفيدة)',
        body: 'يُقال أحياناً في المحادثة اليومية: Wo gehst du hin? وهي تساوي تماماً Wohin gehst du?',
      },
    ],
    tables: [
      {
        titleArabic: 'نماذج أسئلة Wohin وإجاباتها',
        headers: ['السؤال (Wohin)', 'الإجابة بالاتجاه'],
        rows: [
          [{ text: 'Wohin fährst du im Urlaub?' }, { text: 'Ich fahre nach Spanien / ans Meer.', highlight: true }],
          [{ text: 'Wohin gehst du jetzt?' }, { text: 'Ich gehe zum Supermarkt / ins Kino.', highlight: true }],
          [{ text: 'Wohin legst du die Brille?' }, { text: 'Ich lege sie auf den Tisch.', highlight: true }],
        ],
      },
    ],
    examples: [
      {
        german: 'Wohin fliegt ihr im August? — Wir fliegen nach Kairo.',
        arabic: 'إلى أين تطيرون في أغسطس؟ — سنطير إلى القاهرة.',
        highlightToken: 'Wohin fliegt',
        grammarNote: 'fliegen فعل حركة نحو وجهة، لذا يسأل عنه بـ Wohin.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Wohin bist du?',
        correct: 'Wo bist du? / Wohin gehst du?',
        whyArabic: 'فعل sein ثابت ولا يدل على انتقال؛ نستخدم معه Wo.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['فعل', 'اسم'],
      helperLabelArabic: 'أفعال حركة ووجهات من قاموسك مع Wohin',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أكمل: ___ möchtest du am Wochenende fahren?',
        sentenceWithBlank: '___ möchtest du am Wochenende fahren?',
        options: ['Wo', 'Woher', 'Wohin', 'Wer'],
        correctIndex: 2,
        explanationArabic: 'مع فعل الانتقال fahren للسؤال عن الوجهة نستخدم Wohin.',
      },
    ],
  },

  {
    id: 'a1_88_woher',
    order: 88,
    level: 'A1',
    category: 'fragewoerter',
    titleArabic: 'أداة الاستفهام Woher (من أين؟)',
    titleGerman: 'Woher',
    summaryArabic: 'تُستخدم Woher للسؤال عن الموطن الأصلي أو مكان القدوم والمصدر، وتأتي الإجابة غالباً بحرفي الجر aus أو von.',
    keyFormula: 'Woher + kommen (+ الفاعل)؟  ←  الإجابة بـ: aus (بلد/مدينة/مكان مغلق) / von (شخص/جهة)',
    explanationPoints: [
      {
        heading: 'أول سؤال في كل تعارف ألماني',
        body: 'Woher kommen Sie? / Woher kommst du? — Ich komme aus Ägypten / aus Marokko / aus dem Irak.',
      },
      {
        heading: 'السؤال عن نقطة الانطلاق اليومية',
        body: 'Woher kommst du gerade? — Ich komme gerade von der Arbeit / aus dem Supermarkt.',
      },
    ],
    tables: [
      {
        titleArabic: 'الإجابة عن Woher باستخدام aus و von',
        headers: ['السؤال', 'الإجابة', 'القاعدة'],
        rows: [
          [{ text: 'Woher kommt Lina?' }, { text: 'Sie kommt aus dem Libanon.', highlight: true }, { text: 'الدول المذكرة (der Libanon) تأخذ aus dem' }],
          [{ text: 'Woher kommst du?' }, { text: 'Ich komme aus Tunesien.', highlight: true }, { text: 'الدول بدون أداة تأخذ aus' }],
          [{ text: 'Woher kommt der Zug?' }, { text: 'Er kommt aus Hamburg.', highlight: true }, { text: 'المدن تأخذ aus' }],
          [{ text: 'Woher kommst du gerade?' }, { text: 'Ich komme vom Arzt.', highlight: true }, { text: 'الأشخاص يأخذون von (+ Dat)' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Woher wissen Sie das? — Ich habe es in der Zeitung gelesen.',
        arabic: 'من أين تعرف ذلك؟ — لقد قرأته في الصحيفة.',
        highlightToken: 'Woher wissen Sie',
        grammarNote: 'تُستخدم Woher أيضاً للسؤال عن مصدر المعلومة.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Wo kommst du?',
        correct: 'Woher kommst du?',
        whyArabic: '«من أين تأتي؟» تتطلب أداة المصدر Woher وليس Wo.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['حرف_جر', 'فعل'],
      keywords: ['aus', 'von', 'kommen'],
      helperLabelArabic: 'كلمات القدوم والأصل في قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر السؤال المناسب للإجابة: Ich komme aus dem Sudan.',
        sentenceWithBlank: '___ kommst du?',
        options: ['Wo', 'Wohin', 'Woher', 'Wann'],
        correctIndex: 2,
        explanationArabic: 'بما أن الإجابة تبدأ بـ aus (من)، فالسؤال هو Woher.',
      },
    ],
  },

  {
    id: 'a1_89_wann',
    order: 89,
    level: 'A1',
    category: 'fragewoerter',
    titleArabic: 'أداة الاستفهام Wann (متى؟)',
    titleGerman: 'Wann',
    summaryArabic: 'تُستخدم Wann للسؤال عن الوقت العام (اليوم، التاريخ، الشهر، الفصل، أو الساعة)، وتُجاب بـ am / um / im أو بظروف الزمان.',
    keyFormula: 'Wann + الفعل + الفاعل؟  ←  الإجابة: heute / morgen / um 8 Uhr / am Montag / im Sommer',
    explanationPoints: [
      {
        heading: 'السؤال المحدد جداً عن الساعة',
        body: 'يمكن دائماً استخدام Wann لجميع الأزمنة: Wann beginnt der Film? وللسؤال عن الساعة بالضبط يُستخدم أيضاً: Um wie viel Uhr beginnt der Film?',
      },
    ],
    tables: [
      {
        titleArabic: 'نماذج أسئلة Wann وإجاباتها المتنوعة',
        headers: ['السؤال', 'نوع الإجابة', 'مثال للإجابة'],
        rows: [
          [{ text: 'Wann fährst du ab?' }, { text: 'ساعة (um)' }, { text: 'Um 9:30 Uhr.', highlight: true }],
          [{ text: 'Wann hast du Deutschkurs?' }, { text: 'يوم (am)' }, { text: 'Am Dienstag und Donnerstag.', highlight: true }],
          [{ text: 'Wann reist ihr nach Berlin?' }, { text: 'شهر/فصل (im)' }, { text: 'Im September.', highlight: true }],
          [{ text: 'Wann kommst du zurück?' }, { text: 'ظرف زمان' }, { text: 'Übermorgen Abend.', highlight: true }],
        ],
      },
    ],
    examples: [
      {
        german: 'Wann macht der Supermarkt auf? — Schon um 7 Uhr morgens.',
        arabic: 'متى يفتح السوبرماركت؟ — منذ الساعة السابعة صباحاً.',
        highlightToken: 'Wann ... um 7 Uhr',
        grammarNote: 'السؤال عن موعد الافتتاح بـ Wann والإجابة بـ um + الساعة.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Wenn beginnt das Konzert?',
        correct: 'Wann beginnt das Konzert?',
        whyArabic: 'أداة السؤال المباشر عن الوقت هي Wann (بحرف a)، أما wenn فهي أداة شرط/ربط بمعنى «إذا/عندما».',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['ظرف'],
      helperLabelArabic: 'ظروف الزمان في قاموسك للإجابة عن أسئلة Wann',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أكمل السؤال: ___ hast du deinen Arzttermin?',
        sentenceWithBlank: '___ hast du deinen Arzttermin?',
        options: ['Wenn', 'Wann', 'Wie', 'Wer'],
        correctIndex: 1,
        explanationArabic: 'للسؤال عن الموعد والزمن نستخدم Wann.',
      },
    ],
  },

  {
    id: 'a1_90_wie',
    order: 90,
    level: 'A1',
    category: 'fragewoerter',
    titleArabic: 'أداة الاستفهام Wie (كيف / ما؟)',
    titleGerman: 'Wie',
    summaryArabic: 'تُستخدم Wie للسؤال عن الكيفية والحال، والاسم، والعمر، ورقم الهاتف، والصفات المختلفة.',
    keyFormula: 'Wie + الفعل؟  |  Wie geht es? · Wie heißen Sie? · Wie alt sind Sie? · Wie spät ist es?',
    explanationPoints: [
      {
        heading: 'تراكيب Wie الأساسية في A1',
        body: 'Wie heißen Sie? (ما اسمك؟) · Wie geht es dir? (كيف حالك؟) · Wie alt bist du? (كم عمرك؟) · Wie ist Ihre Telefonnummer? (ما رقم هاتفك؟) · Wie schmeckt das Essen? (كيف طعم الأكل؟) · Wie wird das geschrieben? (كيف يُكتب ذلك؟).',
      },
    ],
    tables: [
      {
        titleArabic: 'أشهر استخدامات Wie والمركبات المشتقة منها',
        headers: ['السؤال', 'المعنى', 'مثال الإجابة'],
        rows: [
          [{ text: 'Wie geht es Ihnen?', highlight: true }, { text: 'كيف حال حضرتك؟' }, { text: 'Danke, mir geht es gut!' }],
          [{ text: 'Wie ist Ihr Nachname?', highlight: true }, { text: 'ما اسم عائلتك؟' }, { text: 'Mein Nachname ist Al-Mansour.' }],
          [{ text: 'Wie alt ist dein Sohn?', highlight: true }, { text: 'كم عمر ابنك؟' }, { text: 'Er ist zehn Jahre alt.' }],
          [{ text: 'Wie groß / weit / schwer ...?', highlight: true }, { text: 'ما طول / بُعد / وزن...؟' }, { text: 'Es ist 3 Kilometer weit.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Wie war dein Wochenende? — Es war super, danke!',
        arabic: 'كيف كانت عطلة نهاية أسبوعك؟ — كانت رائعة، شكراً!',
        highlightToken: 'Wie war',
        grammarNote: 'جاءت Wie للسؤال عن التقييم والحال في الماضي.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Was ist Ihr Name? / Was heißen Sie?',
        correct: 'Wie ist Ihr Name? / Wie heißen Sie?',
        whyArabic: 'في الألمانية نسأل عن الاسم ورقم الهاتف والعنوان باستخدام Wie وليس Was!',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['صفة', 'ظرف'],
      helperLabelArabic: 'صفات من قاموسك للإجابة عن أسئلة Wie',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أكمل السؤال عن العنوان: ___ ist Ihre Adresse bitte?',
        sentenceWithBlank: '___ ist Ihre Adresse bitte?',
        options: ['Was', 'Wer', 'Wie', 'Wann'],
        correctIndex: 2,
        explanationArabic: 'الاسم والعنوان والهاتف والبريد الإلكتروني يُسأل عنها دائماً بـ Wie.',
      },
    ],
  },

  {
    id: 'a1_91_warum',
    order: 91,
    level: 'A1',
    category: 'fragewoerter',
    titleArabic: 'أداة الاستفهام Warum (لماذا؟)',
    titleGerman: 'Warum',
    summaryArabic: 'تُستخدم Warum للسؤال عن السبب أو الغرض، ويُجاب عنها غالباً بجملة سبب تبدأ بـ denn أو بحرف الجر wegen.',
    keyFormula: 'Warum + الفعل + الفاعل؟  ←  الإجابة: ... , denn + السبب',
    explanationPoints: [
      {
        heading: 'السؤال عن السبب والإجابة عليه في A1',
        body: 'Warum lernst du Deutsch? — Ich lerne Deutsch, denn ich möchte in Deutschland studieren. (أو اختصاراً: Für meinen Beruf / Aus Interesse).',
      },
    ],
    tables: [
      {
        titleArabic: 'طرق الإجابة عن Warum في مستوى A1',
        headers: ['السؤال', 'الإجابة بـ denn', 'إجابة مختصرة'],
        rows: [
          [{ text: 'Warum kommst du heute später?' }, { text: 'Denn mein Zug hat Verspätung.', highlight: true }, { text: 'Wegen des Zugs.' }],
          [{ text: 'Warum bleibst du zu Hause?' }, { text: 'Ich bleibe zu Hause, denn ich habe Fieber.', highlight: true }, { text: 'Ich bin krank.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Warum lernen Sie gerade jetzt Medizin? — Denn ich möchte Menschen helfen.',
        arabic: 'لماذا تدرس الطب الآن تحديداً؟ — لأنني أريد مساعدة الناس.',
        highlightToken: 'Warum ... Denn',
        grammarNote: 'تُجيب denn عن Warum بأبسط بناء نحوي في مستوى A1.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Warum du gehst schon nach Hause?',
        correct: 'Warum gehst du schon nach Hause?',
        whyArabic: 'الفعل المصرف gehst يجب أن يحتل الموقع الثاني بعد أداة الاستفهام Warum.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['أداة_ربط', 'فعل'],
      keywords: ['denn'],
      helperLabelArabic: 'أفعال للربط بين أسئلة Warum وإجابات denn',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'reorder',
        promptArabic: 'كوّن سؤالاً بـ Warum:',
        arabicMeaning: 'لماذا لا تشرب قهوة اليوم؟',
        tokens: ['keinen Kaffee?', 'trinkst', 'Warum', 'du', 'heute'],
        correctSentence: 'Warum trinkst du heute keinen Kaffee?',
        explanationArabic: 'Warum (1) + الفعل trinkst (2) + الفاعل du (3).',
      },
    ],
  },

  {
    id: 'a1_92_wie_viel',
    order: 92,
    level: 'A1',
    category: 'fragewoerter',
    titleArabic: 'أداة الاستفهام Wie viel (كم للكمية والسعر؟)',
    titleGerman: 'Wie viel',
    summaryArabic: 'تُستخدم Wie viel (بالمفرد) للسؤال عن السعر أو الكمية غير المعدودة (مثل الماء، الوقت، المال، السكر، الدقيق).',
    keyFormula: 'Wie viel + (اسم مفرد غير معدود) + الفعل؟  |  Wie viel kostet ...?',
    explanationPoints: [
      {
        heading: 'للسعر والأسماء غير المعدودة',
        body: 'Wie viel kostet das? (كم يكلف هذا؟) · Wie viel Zeit haben wir? (كم من الوقت لدينا؟) · Wie viel Milch brauchst du? (كم من الحليب تحتاج؟).',
      },
    ],
    tables: [
      {
        titleArabic: 'استخدامات Wie viel في الحياة اليومية',
        headers: ['السؤال', 'الاستخدام'],
        rows: [
          [{ text: 'Wie viel kostet ein Kilo Äpfel?', highlight: true }, { text: 'السؤال عن السعر' }],
          [{ text: 'Wie viel Geld hast du dabei?', highlight: true }, { text: 'السؤال عن النقود (غير معدود)' }],
          [{ text: 'Wie viel Zucker möchtest du im Tee?', highlight: true }, { text: 'السؤال عن كمية مادة' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Entschuldigung, wie viel kostet diese Tasche hier?',
        arabic: 'عذراً، كم ثمن هذه الحقيبة هنا؟',
        highlightToken: 'wie viel kostet',
        grammarNote: 'kosten مع المفرد يكون مصرفاً: kostet؛ ومع الجمع: Wie viel kosten die Schuhe?',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Wie viele Geld hast du?',
        correct: 'Wie viel Geld hast du?',
        whyArabic: 'كلمة Geld (المال) غير معدودة مفردة فتأخذ Wie viel بدون حرف -e.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['اسم'],
      helperLabelArabic: 'مواد وأطعمة غير معدودة للسؤال عنها بـ Wie viel',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أكمل السؤال عن الوقت (غير معدود): ___ Zeit brauchen Sie für die Aufgabe?',
        sentenceWithBlank: '___ Zeit brauchen Sie für die Aufgabe?',
        options: ['Wie viele', 'Wie viel', 'Wie oft', 'Wie lange'],
        correctIndex: 1,
        explanationArabic: 'الوقت (die Zeit) غير معدود هنا ومفرد، لذا نستخدم Wie viel.',
      },
    ],
  },

  {
    id: 'a1_93_wie_viele',
    order: 93,
    level: 'A1',
    category: 'fragewoerter',
    titleArabic: 'أداة الاستفهام Wie viele (كم للعدد؟)',
    titleGerman: 'Wie viele',
    summaryArabic: 'تُستخدم Wie viele (مع حرف -e) للسؤال عن عدد الأشياء أو الأشخاص القابلة للعدّ، ويأتي الاسم والفعل بعدها دائماً بصيغة الجمع!',
    keyFormula: 'Wie viele + اسم جمع + فعل في صيغة الجمع؟',
    explanationPoints: [
      {
        heading: 'تطبيق سهل للتمييز عن Wie viel',
        body: 'هل يمكنك وضع رقم قبل الاسم (3 إخوة، 5 غرف، 10 طلاب)؟ إذاً هو معدود ← استخدم Wie viele + جمع: Wie viele Geschwister hast du? / Wie viele Zimmer hat die Wohnung?',
      },
    ],
    tables: [
      {
        titleArabic: 'الفرق المباشر بين Wie viel و Wie viele',
        headers: ['المقارنة', 'Wie viel (مفرد / كمية)', 'Wie viele (جمع / عدد)'],
        rows: [
          [{ text: 'السؤال' }, { text: 'Wie viel Wasser trinkst du?', highlight: true }, { text: 'Wie viele Gläser Wasser trinkst du?', highlight: true }],
          [{ text: 'تصريف الفعل' }, { text: 'Wie viel kostet das Hemd?' }, { text: 'Wie viele Hemden liegen dort?' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Wie viele Personen kommen heute zum Abendessen?',
        arabic: 'كم شخصاً سيأتي اليوم إلى العشاء؟',
        highlightToken: 'Wie viele Personen kommen',
        grammarNote: 'Personen جمع، والفعل kommen مصرف مع الجمع.',
        articleHint: 'plural',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Wie viel Kinder haben Sie?',
        correct: 'Wie viele Kinder haben Sie?',
        whyArabic: 'Kinder اسم جمع معدود، لذا يجب إضافة -e لتصبح Wie viele.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['اسم'],
      helperLabelArabic: 'أسماء معدودة من قاموسك لعدها بـ Wie viele',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أكمل: ___ Sprachen sprichst du?',
        sentenceWithBlank: '___ Sprachen sprichst du?',
        options: ['Wie viel', 'Wie viele', 'Wie lange', 'Welche'],
        correctIndex: 1,
        explanationArabic: 'Sprachen (لغات) اسم جمع معدود، لذا نستخدم Wie viele.',
      },
    ],
  },

  {
    id: 'a1_94_wie_lange',
    order: 94,
    level: 'A1',
    category: 'fragewoerter',
    titleArabic: 'أداة الاستفهام Wie lange (كم المدة؟)',
    titleGerman: 'Wie lange',
    summaryArabic: 'تُستخدم Wie lange للسؤال عن طول الفترة الزمنية التي يستغرقها حدث ما (دقائق، ساعات، أيام، سنوات)، وتُجاب عادة بـ seit أو für أو من... إلى.',
    keyFormula: 'Wie lange + الفعل + الفاعل؟  ←  الإجابة: zwei Stunden / seit einem Jahr / von 9 bis 12 Uhr',
    explanationPoints: [
      {
        heading: 'الفرق بين Wann و Wie lange',
        body: 'Wann تبحث عن نقطة بداية أو لحظة معينة (الساعة 8)، أما Wie lange فتبحث عن طول المدة (لمدة ساعتين): Wann beginnt der Kurs? (Um 9 Uhr). — Wie lange dauert der Kurs? (Drei Stunden).',
      },
    ],
    tables: [
      {
        titleArabic: 'نماذج أسئلة المدة الزمنية وإجاباتها',
        headers: ['السؤال بـ Wie lange', 'الإجابة بالمدة'],
        rows: [
          [{ text: 'Wie lange lernst du schon Deutsch?' }, { text: 'Seit sechs Monaten.', highlight: true }],
          [{ text: 'Wie lange dauert die Fahrt?' }, { text: 'Ungefähr zwei Stunden.', highlight: true }],
          [{ text: 'Wie lange bleiben Sie in München?' }, { text: 'Für fünf Tage / Bis Freitag.', highlight: true }],
        ],
      },
    ],
    examples: [
      {
        german: 'Wie lange schläfst du am Sonntag? — Meistens bis zehn Uhr.',
        arabic: 'كم المدة التي تنامها يوم الأحد؟ — في الغالب حتى الساعة العاشرة.',
        highlightToken: 'Wie lange schläfst du',
        grammarNote: 'السؤال عن امتداد النوم الزمني يستخدم Wie lange.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Wie viel dauert der Film?',
        correct: 'Wie lange dauert der Film?',
        whyArabic: 'للسؤال عن المدة الزمنية نستخدم دائماً Wie lange وليس Wie viel.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['ظرف', 'فعل'],
      keywords: ['dauern', 'seit', 'bis', 'lange'],
      helperLabelArabic: 'أفعال وظروف المدة الزمنية في قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر السؤال المناسب للإجابة: Der Flug dauert vier Stunden.',
        sentenceWithBlank: '___ dauert der Flug?',
        options: ['Wann', 'Wie oft', 'Wie lange', 'Wie viel'],
        correctIndex: 2,
        explanationArabic: 'الإجابة هي مدة زمنية (أربع ساعات)، فالسؤال يكون بـ Wie lange.',
      },
    ],
  },

  {
    id: 'a1_95_wie_oft',
    order: 95,
    level: 'A1',
    category: 'fragewoerter',
    titleArabic: 'أداة الاستفهام Wie oft (كم مرة؟)',
    titleGerman: 'Wie oft',
    summaryArabic: 'تُستخدم Wie oft للسؤال عن معدل التكرار (كم مرة في اليوم/الأسبوع)، ويُجاب عنها بظروف التكرار (immer, oft, selten, nie) أو بعدد المرات (einmal, zweimal...).',
    keyFormula: 'Wie oft + الفعل؟  ←  الإجابة: einmal (مرة) / zweimal (مرتين) / oft / jeden Tag',
    explanationPoints: [
      {
        heading: 'تركيب عدد المرات بكلمة -mal',
        body: 'للتعبير عن عدد المرات نضيف -mal للرقم: einmal (مرة واحدة)، zweimal (مرتين)، dreimal (ثلاث مرات) ثم نذكر الفترة: zweimal pro Woche / zweimal in der Woche (مرتين في الأسبوع).',
      },
    ],
    tables: [
      {
        titleArabic: 'الإجابة عن Wie oft بالتكرار أو بعدد المرات',
        headers: ['السؤال', 'إجابة بعدد المرات', 'إجابة بظرف تكرار'],
        rows: [
          [{ text: 'Wie oft machst du Sport?' }, { text: 'Dreimal pro Woche.', highlight: true }, { text: 'Oft / Manchmal.' }],
          [{ text: 'Wie oft putzt man die Zähne?' }, { text: 'Zweimal am Tag.', highlight: true }, { text: 'Immer morgens und abends.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Wie oft besuchst du deine Großeltern? — Einmal im Monat.',
        arabic: 'كم مرة تزور جديك؟ — مرة واحدة في الشهر.',
        highlightToken: 'Wie oft / Einmal im Monat',
        grammarNote: 'الدمج بين einmal و im Monat / pro Woche طبيعي وشائع جداً.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich gehe zwei Malen ins Fitnessstudio pro Woche.',
        correct: 'Ich gehe zweimal pro Woche ins Fitnessstudio.',
        whyArabic: 'الكلمة zweimal (مرتين) تبقى مفردة ولا تُجمع ولا تحتاج مسافة.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['ظرف'],
      keywords: ['oft', 'immer', 'manchmal', 'nie', 'selten'],
      helperLabelArabic: 'ظروف التكرار للإجابة عن أسئلة Wie oft',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر السؤال المناسب للإجابة: Ich fahre zweimal im Jahr in Urlaub.',
        sentenceWithBlank: '___ fährst du in Urlaub?',
        options: ['Wie lange', 'Wie oft', 'Wann', 'Wie viel'],
        correctIndex: 1,
        explanationArabic: 'zweimal im Jahr (مرتين في السنة) تدل على معدل التكرار ← Wie oft.',
      },
    ],
  },

  {
    id: 'a1_96_welcher',
    order: 96,
    level: 'A1',
    category: 'fragewoerter',
    titleArabic: 'أداة الاستفهام Welcher, welche, welches (أيّ؟)',
    titleGerman: 'Welcher, welche, welches',
    summaryArabic: 'تُستخدم welch- للسؤال عن الاختيار بين عدة خيارات محددة (أي قميص؟ أي باص؟)، وتأخذ نفس نهايات أدوات التعريف der/die/das تماماً.',
    keyFormula: 'der → welcher  |  die → welche  |  das → welches  |  die Pl. → welche  |  den (Akk.m) → welchen',
    explanationPoints: [
      {
        heading: 'الاختيار المحدد',
        body: 'في المتجر أو الموقف: Welcher Pullover gefällt dir? (أي كنزة تعجبك؟) — Dieser hier! لاحظ أن نهاية welcher تطابق نهاية dieser وأداة التعريف der.',
      },
      {
        heading: 'التصريف في الرفع والنصب والداتيف',
        body: 'في النصب المذكر: Welchen Bus nimmst du? (der Bus → welchen). وفي الداتيف: In welchem Monat fliegst du? (der Monat → welchem).',
      },
    ],
    tables: [
      {
        titleArabic: 'تصريف أداة الاستفهام welch- حسب الجنس والحالة',
        headers: ['الحالة', 'مذكر', 'مؤنث', 'محايد', 'جمع'],
        rows: [
          [{ text: 'Nominativ' }, { text: 'welcher', articleHint: 'der', highlight: true }, { text: 'welche', articleHint: 'die', highlight: true }, { text: 'welches', articleHint: 'das', highlight: true }, { text: 'welche', articleHint: 'plural', highlight: true }],
          [{ text: 'Akkusativ' }, { text: 'welchen', articleHint: 'der', highlight: true }, { text: 'welche', articleHint: 'die' }, { text: 'welches', articleHint: 'das' }, { text: 'welche', articleHint: 'plural' }],
          [{ text: 'Dativ' }, { text: 'welchem', articleHint: 'der', highlight: true }, { text: 'welcher', articleHint: 'die', highlight: true }, { text: 'welchem', articleHint: 'das', highlight: true }, { text: 'welchen', articleHint: 'plural', highlight: true }],
        ],
      },
    ],
    examples: [
      {
        german: 'Welchen Film möchtest du heute sehen? — Diesen neuen Film hier.',
        arabic: 'أي فيلم تود مشاهدته اليوم؟ — هذا الفيلم الجديد هنا.',
        highlightToken: 'Welchen Film',
        grammarNote: 'der Film مفعول به لـ sehen (Akkusativ) فأخذت أداة الاستفهام نهاية -en ← Welchen.',
        articleHint: 'der',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Welche Buch liest du gerade?',
        correct: 'Welches Buch liest du gerade?',
        whyArabic: 'das Buch محايد، لذا تأخذ أداة الاستفهام نهاية -es ← Welches Buch.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['اسم'],
      helperLabelArabic: 'أسماء بأدواتها من قاموسك لاختيار Welcher / Welche / Welches المناسب لها',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أكمل مع (die Farbe مؤنث): ___ Farbe magst du am liebsten?',
        sentenceWithBlank: '___ Farbe magst du am liebsten?',
        options: ['Welcher', 'Welche', 'Welches', 'Welchen'],
        correctIndex: 1,
        explanationArabic: 'die Farbe اسم مؤنث، لذا تأخذ أداة الاستفهام welche.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'أكمل مع (der Zug مذكر في النصب): ___ Zug nehmen wir nach Berlin?',
        sentenceWithBlank: '___ Zug nehmen wir nach Berlin?',
        options: ['Welcher', 'Welches', 'Welchen', 'Welchem'],
        correctIndex: 2,
        explanationArabic: 'Zug مذكر ومفعول به للفعل nehmen (Akkusativ)، لذا تصبح Welchen.',
      },
    ],
  },

  {
    id: 'a1_97_wen',
    order: 97,
    level: 'A1',
    category: 'fragewoerter',
    titleArabic: 'أداة الاستفهام Wen (من في حالة النصب؟)',
    titleGerman: 'Wen',
    summaryArabic: 'Wen هي الصيغة المنصوبة (Akkusativ) من كلمة Wer، وتُستخدم للسؤال عن المفعول به المباشر العاقل (من زرت؟ من قابلت؟ من تحب؟).',
    keyFormula: 'Wer (الفاعل الذي فعل)  |  Wen (المفعول به الذي وقع عليه الفعل)  +  الفعل + الفاعل؟',
    explanationPoints: [
      {
        heading: 'التمييز الذهبي بين Wer و Wen',
        body: 'في جملة: «أنا أزور أخي»، الفاعل هو «أنا» (Ich) والمفعول به هو «أخي» (meinen Bruder). لذلك عندما نسأل عن أخي نسأل بـ Wen: Wen besuchst du heute? — Ich besuche meinen Bruder.',
      },
      {
        heading: 'مع حروف جر Akkusativ',
        body: 'Für wen ist das Geschenk? (لمن هذه الهدية؟) — Für meinen Vater.',
      },
    ],
    tables: [
      {
        titleArabic: 'الفرق الدقيق بين Wer (رفع) و Wen (نصب)',
        headers: ['الجملة الأصلية', 'السؤال المناسب', 'الإعراب'],
        rows: [
          [{ text: 'Paul ruft Anna an.' }, { text: 'Wer ruft Anna an? → Paul.', highlight: true }, { text: 'Paul فاعل (Nominativ)' }],
          [{ text: 'Paul ruft Anna an.' }, { text: 'Wen ruft Paul an? → Anna.', highlight: true }, { text: 'Anna مفعول به (Akkusativ)' }],
          [{ text: 'Das Buch ist für den Lehrer.' }, { text: 'Für wen ist das Buch?', highlight: true }, { text: 'بعد für دائماً Akkusativ' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Wen lädst du zu deiner Geburtstagsparty ein?',
        arabic: 'من ستدعو إلى حفلة عيد ميلادك؟',
        highlightToken: 'Wen lädst du',
        grammarNote: 'المدعو هو المفعول به (einladen + Akkusativ) لذا نسأل بـ Wen، والفاعل موجود وهو du.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Wer suchst du hier?',
        correct: 'Wen suchst du hier?',
        whyArabic: 'الفاعل هو du، والشخص الذي تبحث عنه مفعول به (suchen + Akkusativ)، لذا نستخدم Wen.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['فعل', 'ضمير'],
      helperLabelArabic: 'أفعال النصب في قاموسك لصياغة أسئلة بـ Wen',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أكمل السؤال: ___ triffst du heute Nachmittag im Café?',
        sentenceWithBlank: '___ triffst du heute Nachmittag im Café?',
        options: ['Wer', 'Wen', 'Wem', 'Was'],
        correctIndex: 1,
        explanationArabic: 'الفاعل موجود (du) وفعل treffen يطلب Akkusativ، فنسأل عن الشخص المفعول به بـ Wen.',
      },
    ],
  },

  {
    id: 'a1_98_wem',
    order: 98,
    level: 'A1',
    category: 'fragewoerter',
    titleArabic: 'أداة الاستفهام Wem (لمن / في حالة الداتيف؟)',
    titleGerman: 'Wem',
    summaryArabic: 'Wem هي صيغة الداتيف (Dativ) من كلمة Wer، وتُستخدم للسؤال عن الشخص المتلقي أو بعد أفعال وحروف جر الداتيف (مثل helfen, danken, gehören, mit, bei, zu).',
    keyFormula: 'Wem + فعل داتيف (hilft / gehört / schmeckt / gibt...)؟  |  Mit/Bei/Zu wem ...?',
    explanationPoints: [
      {
        heading: 'متى يجب أن تسأل بـ Wem؟',
        body: '1) مع أفعال الداتيف: Wem gehört das Auto? (لمن تعود ملكية السيارة؟) / Wem hilfst du? (من تساعد؟) / Wem dankst du?  2) مع حروف جر الداتيف: Mit wem fährst du? (مع من تسافر؟) / Bei wem wohnst du? (عند من تسكن؟).',
      },
      {
        heading: 'تذكر المثلث الإعرابي للعاقل',
        body: 'Wer (Nominativ · فاعل) → Wen (Akkusativ · مفعول مباشر) → Wem (Dativ · متلقي/داتيف).',
      },
    ],
    tables: [
      {
        titleArabic: 'جدول أدوات الاستفهام للعاقل في الحالات الثلاث',
        headers: ['الحالة', 'أداة الاستفهام', 'مثال السؤال', 'الإجابة'],
        rows: [
          [{ text: 'Nominativ' }, { text: 'Wer', highlight: true }, { text: 'Wer hilft dir?' }, { text: 'Mein Bruder hilft mir.' }],
          [{ text: 'Akkusativ' }, { text: 'Wen', highlight: true }, { text: 'Wen fragst du?' }, { text: 'Ich frage meinen Lehrer.' }],
          [{ text: 'Dativ' }, { text: 'Wem', highlight: true }, { text: 'Wem antwortest du? / Mit wem sprichst du?' }, { text: 'Ich antworte der Lehrerin. / Mit meinem Freund.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Wem gehört dieser Regenschirm? — Er gehört mir.',
        arabic: 'لمن تعود ملكية هذه المظلة؟ — إنها تخصني أنا.',
        highlightToken: 'Wem gehört',
        grammarNote: 'فعل gehören يفرض دائماً حالة Dativ ← Wem و mir.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Mit wen gehst du ins Kino?',
        correct: 'Mit wem gehst du ins Kino?',
        whyArabic: 'حرف الجر mit يأخذ دائماً Dativ، وصيغة الداتيف من العاقل هي wem وليس wen.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['فعل', 'ضمير'],
      keywords: ['helfen', 'danken', 'gehören', 'mit', 'bei', 'zu'],
      helperLabelArabic: 'أفعال وحروف جر الداتيف لصياغة أسئلة بـ Wem',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أكمل مع فعل الداتيف (helfen): ___ hilfst du bei den Hausaufgaben?',
        sentenceWithBlank: '___ hilfst du bei den Hausaufgaben?',
        options: ['Wer', 'Wen', 'Wem', 'Was'],
        correctIndex: 2,
        explanationArabic: 'فعل helfen يطلب حالة Dativ دائماً، لذا نسأل عن الشخص بـ Wem.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'أكمل مع حرف الجر (mit): Mit ___ fährst du nach Berlin?',
        sentenceWithBlank: 'Mit ___ fährst du nach Berlin?',
        options: ['wer', 'wen', 'wem', 'was'],
        correctIndex: 2,
        explanationArabic: 'mit يطلب Dativ دائماً، لذا نستخدم wem.',
      },
    ],
  },
];
