import type { GrammarLesson } from '../../types/grammar';

export const A2_PART3_LESSONS: GrammarLesson[] = [
  // ==================== SECTION 4: KASUS (6) ====================
  {
    id: 'a2_35_akkusativ_und_dativ',
    order: 35,
    level: 'A2',
    category: 'kasus',
    titleArabic: 'التمييز بين النصب والداتيف',
    titleGerman: 'Akkusativ und Dativ',
    summaryArabic: 'يُعد التمييز الدقيق بين حالة النصب (Akkusativ) وحالة الداتيف (Dativ) الركيزة الأساسية لإعراب الأسماء والضمائر والأدوات والصفات في مستوى A2.',
    keyFormula: 'Akkusativ (Wen / Was?): den / einen / ihn  |  Dativ (Wem?): dem / der(مؤنث) / den+n(جمع) / ihm / ihr / ihnen',
    explanationPoints: [
      {
        heading: 'الاختبار العملي السريع: سؤال Wen/Was مقابل سؤال Wem',
        body: 'إذا وقع الفعل مباشرة على شيء أو شخص دون واسطة (مثل sehen, kaufen, fragen, besuchen) نسأل بـ Wen? أو Was? وتكون الحالة Akkusativ. وإذا أشار الفعل إلى المستفيد أو المتأثر بالفعل أو بعد أفعال الداتيف الخاصة (مثل helfen, danken, gehören, gefallen) نسأل بـ Wem? وتكون الحالة Dativ.',
      },
      {
        heading: 'تغير الأدوات في كلا الحالتين',
        body: 'في Akkusativ يتغير المذكر فقط: der → den و ein → einen، بينما تبقى die و das و الجمع كما هي. أما في Dativ فتتغير جميع الأجناس الأربعة: المذكر والمحايد يأخذان dem / einem، المؤنث يأخذ der / einer، والجمع يأخذ den مع إضافة -n لآخر الاسم الجمع (إن لم ينتهِ بـ -n أو -s).',
      },
      {
        heading: 'متى يقرر حرف الجر الحالة بدل الفعل؟',
        body: 'إذا سبق الاسم حرف جر، فإن حرف الجر يفرض حالته الخاصة فوراً بغض النظر عن الفعل (مثلاً: mit يفرض Dativ حتى مع الفعل sehen: Ich sehe meinen Freund mit seinem Bruder).',
      },
    ],
    tables: [
      {
        titleArabic: 'مقارنة شاملة لأدوات التعريف والتنكير في Akkusativ و Dativ',
        headers: ['الجنس / العدد', 'Nominativ', 'Akkusativ (المفعول المباشر)', 'Dativ (غير المباشر / الداتيف)'],
        rows: [
          [{ text: 'مذكر (Maskulin)', articleHint: 'der' }, { text: 'der / ein', articleHint: 'der' }, { text: 'den / einen', articleHint: 'der', highlight: true }, { text: 'dem / einem', articleHint: 'der', highlight: true }],
          [{ text: 'مؤنث (Feminin)', articleHint: 'die' }, { text: 'die / eine', articleHint: 'die' }, { text: 'die / eine', articleHint: 'die' }, { text: 'der / einer', articleHint: 'die', highlight: true }],
          [{ text: 'محايد (Neutral)', articleHint: 'das' }, { text: 'das / ein', articleHint: 'das' }, { text: 'das / ein', articleHint: 'das' }, { text: 'dem / einem', articleHint: 'das', highlight: true }],
          [{ text: 'الجمع (Plural)', articleHint: 'plural' }, { text: 'die / —', articleHint: 'plural' }, { text: 'die / —', articleHint: 'plural' }, { text: 'den (+ -n للاسم)', articleHint: 'plural', highlight: true }],
        ],
      },
    ],
    examples: [
      {
        german: 'Ich besuche heute meinen Bruder und helfe meiner Schwester beim Umzug.',
        arabic: 'أزور اليوم أخي وأساعد أختي في الانتقال.',
        highlightToken: 'meinen Bruder / meiner Schwester',
        grammarNote: 'besuchen يأخذ Akkusativ (meinen)، بينما helfen يأخذ Dativ (meiner للمؤنث).',
        articleHint: 'der',
      },
      {
        german: 'Die Lehrerin erklärt den Kindern die Aufgabe geduldig.',
        arabic: 'تشرح المعلمة للأطفال الواجبَ بصبر.',
        highlightToken: 'den Kindern / die Aufgabe',
        grammarNote: 'den Kindern (Dativ Plural + -n)، و die Aufgabe (Akkusativ Feminin).',
        articleHint: 'plural',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Der Pullover passt mich sehr gut.',
        correct: 'Der Pullover passt mir sehr gut.',
        whyArabic: 'الفعل passen (يناسب) من أفعال الداتيف، لذا نستخدم mir وليس mich.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['فعل', 'اسم'],
      helperLabelArabic: 'أفعال وأسماء من قاموسك للتدرب على حالتي Akkusativ و Dativ',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر الحالة الصحيحة بعد الفعل (danken - يشكر):',
        sentenceWithBlank: 'Wir danken ___ herzlich für Ihre Hilfe.',
        options: ['der Nachbarin', 'die Nachbarin', 'den Nachbarin', 'eine Nachbarin'],
        correctIndex: 0,
        explanationArabic: 'danken يأخذ Dativ دائماً، و die Nachbarin في Dativ المؤنث تصبح der Nachbarin.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'اختر الأداة الصحيحة بعد الفعل (kennen - يعرف):',
        sentenceWithBlank: 'Kennst du ___ neuen Kollegen aus Hamburg?',
        options: ['der', 'dem', 'den', 'des'],
        correctIndex: 2,
        explanationArabic: 'kennen يأخذ Akkusativ، والمذكر المفرد في النصب يأخذ den.',
      },
    ],
  },

  {
    id: 'a2_36_genitiv',
    order: 36,
    level: 'A2',
    category: 'kasus',
    titleArabic: 'أساسيات حالة المضاف إليه',
    titleGerman: 'Genitiv',
    summaryArabic: 'تُعبّر حالة المضاف إليه (Genitiv) عن الملكية أو الانتماء بين اسمين، وتُسأل عنها بـ Wessen? وتأتي أيضاً بعد بعض حروف الجر في مستوى A2 مثل wegen و trotz و während.',
    keyFormula: 'مذكر/محايد: des / eines + الاسم + -s / -es  |  مؤنث/جمع: der / einer + الاسم (بدون s)',
    explanationPoints: [
      {
        heading: 'أدوات Genitiv الأربع',
        body: 'في المذكر والمحايد نستخدم des (للتعريف) و eines (للتنكير) و meines/keines (للملكية والنفي). وفي المؤنث والجمع نستخدم der (للتعريف) و einer (للنفي/التنكير المؤنث) و meiner/keiner.',
      },
      {
        heading: 'متى نضيف -es ومتى -s للاسم المذكر والمحايد؟',
        body: 'الأسماء المذكرة والمحايدة فقط هي التي تأخذ -s أو -es في نهاية الاسم نفسها (بينما المؤنث والجمع لا يأخذان -s في Genitiv إطلاقاً!). القاعدة العملية: الأسماء القصيرة ذات المقطع الواحد أو المنتهية بـ -s, -ß, -x, -z, -sch تأخذ -es (des Mannes, des Hauses, des Kindes, des Buches)، والأسماء الأطول متعددة المقاطع تأخذ -s (des Lehrers, des Computers, des Zimmers).',
      },
      {
        heading: 'البديل اليومي باستخدام von + Dativ',
        body: 'في لغة الحديث اليومية كثيراً ما يُستبدل Genitiv بتركيب von + Dativ (خاصة إذا لم يكن الاسم مسبوقاً بأداة): das Büro des Chefs = das Büro vom Chef. لكن في الكتابة والامتحانات منذ A2 يجب إتقان Genitiv الأصلي.',
      },
    ],
    tables: [
      {
        titleArabic: 'تصريف حالة المضاف إليه (Genitiv) عبر الأجناس',
        headers: ['الجنس / العدد', 'أداة التعريف في Genitiv', 'أداة التنكير/الملكية', 'نهاية الاسم', 'مثال'],
        rows: [
          [{ text: 'مذكر', articleHint: 'der' }, { text: 'des', articleHint: 'der', highlight: true }, { text: 'eines / meines' }, { text: '-s / -es', highlight: true }, { text: 'das Auto des Vaters / des Mannes', articleHint: 'der' }],
          [{ text: 'محايد', articleHint: 'das' }, { text: 'des', articleHint: 'das', highlight: true }, { text: 'eines / meines' }, { text: '-s / -es', highlight: true }, { text: 'das Dach des Hauses', articleHint: 'das' }],
          [{ text: 'مؤنث', articleHint: 'die' }, { text: 'der', articleHint: 'die', highlight: true }, { text: 'einer / meiner' }, { text: 'بدون إضافة' }, { text: 'die Tür der Küche', articleHint: 'die' }],
          [{ text: 'الجمع', articleHint: 'plural' }, { text: 'der', articleHint: 'plural', highlight: true }, { text: 'meiner / keiner' }, { text: 'بدون إضافة' }, { text: 'die Bücher der Studenten', articleHint: 'plural' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Die Öffnungszeiten des neuen Museums stehen am Eingang.',
        arabic: 'ساعات عمل المتحف الجديد مكتوبة عند المدخل.',
        highlightToken: 'des neuen Museums',
        grammarNote: 'das Museum محايد ← في Genitiv يصبح des Museums (مع -s في النهاية).',
        articleHint: 'das',
      },
      {
        german: 'Wessen Tasche ist das? – Das ist die Tasche meiner Kollegin.',
        arabic: 'لمن هذه الحقيبة؟ – هذه حقيبة زميلتي.',
        highlightToken: 'Wessen / meiner Kollegin',
        grammarNote: 'نسأل عن Genitiv بـ Wessen?، والاسم المؤنث (die Kollegin) يأخذ meiner بدون -s.',
        articleHint: 'die',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Das Fenster des Zimmers? جيد. لكن: Das Fenster der Zimmers.',
        correct: 'Das Fenster des Zimmers / Die Tür der Wohnung.',
        whyArabic: 'المذكر والمحايد يأخذان des + s/es، بينما المؤنث والجمع يأخذان der بدون أي s للاسم.',
      },
      {
        wrong: 'Die Farbe die Blumen gefällt mir.',
        correct: 'Die Farbe der Blumen gefällt mir.',
        whyArabic: 'الجمع في حالة المضاف إليه (Genitiv) يأخذ الأداة der وليس die.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['اسم'],
      helperLabelArabic: 'أسماء من قاموسك لربطها بعلاقة مضاف ومضاف إليه (Genitiv)',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر صيغة Genitiv الصحيحة للاسم المحايد (das Kind - مقطع واحد):',
        sentenceWithBlank: 'Die Schuhe ___ stehen im Flur.',
        options: ['dem Kind', 'des Kindes', 'der Kind', 'des Kinder'],
        correctIndex: 1,
        explanationArabic: 'das Kind مفرد محايد قصير، لذا يأخذ des مع النهاية -es: des Kindes.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'أكمل المضاف إليه للاسم المؤنث (die Stadt):',
        sentenceWithBlank: 'Das Zentrum ___ ist heute sehr voll.',
        options: ['des Stadts', 'der Stadts', 'der Stadt', 'dem Stadt'],
        correctIndex: 2,
        explanationArabic: 'die Stadt مؤنث؛ في Genitiv تأخذ الأداة der ولا يُضاف أي حرف للأسماء المؤنثة.',
      },
    ],
  },

  {
    id: 'a2_37_kasus_nach_verben',
    order: 37,
    level: 'A2',
    category: 'kasus',
    titleArabic: 'الحالات الإعرابية بعد الأفعال',
    titleGerman: 'Kasus nach Verben',
    summaryArabic: 'يُحدد الفعل نفسه الحالة الإعرابية للمفعول به في الألمانية: عدد قليل يأخذ الرفع (Nominativ)، والأغلبية الساحقة تأخذ النصب (Akkusativ)، ومجموعة ثابتة مهمة تأخذ الداتيف (Dativ).',
    keyFormula: 'sein/werden/bleiben → Nominativ  |  أغلب الأفعال → Akkusativ  |  helfen, danken, gehören, gefallen... → Dativ',
    explanationPoints: [
      {
        heading: '1) أفعال الرفع (Verben mit Nominativ)',
        body: 'ثلاثة أفعال رئيسية لا تأخذ مفعولاً منصوباً بل تساوي بين الفاعل والخبر في حالة Nominativ: sein (يكون)، werden (يصبح)، bleiben (يبقى): Er ist ein guter Lehrer / Sie bleibt meine beste Freundin.',
      },
      {
        heading: '2) أفعال الداتيف الخالصة (Verben mit Dativ)',
        body: 'يجب حفظ هذه المجموعة عن ظهر قلب في A2 لأن كثيرها يعطي انطباع النصب بالعربية لكنه يأخذ Dativ في الألمانية: helfen (يساعد)، danken (يشكر)، gehören (يخص/يمتلكه)، gefallen (يعجب)، schmecken (يستطعم)، passen (يناسب)، stehen (يليق بـ)، antworten (يجيب)، folgen (يتبع)، gratulieren (يهنئ)، vertrauen (يثق بـ)، fehlen (ينقص/يفتقد)، wehtun (يؤلم).',
      },
      {
        heading: '3) أفعال النصب (Verben mit Akkusativ)',
        body: 'تشكل أكثر من 85% من الأفعال المتعدية مثل: haben, brauchen, suchen, finden, sehen, hören, kennen, lieben, fragen, besuchen, kaufen, essen, trinken, lesen, schreiben, verstehen, anrufen (انتبه: anrufen و fragen و treffen تأخذ Akkusativ عكس العربي أحياناً!).',
      },
    ],
    tables: [
      {
        titleArabic: 'تصنيف الأفعال حسب الحالة الإعرابية التي تطلبها',
        headers: ['الحالة المطلوبة', 'أشهر الأفعال', 'مثال واضح يظهر فيه الفرق'],
        rows: [
          [{ text: 'Nominativ (الرفع)' }, { text: 'sein, werden, bleiben, heißen' }, { text: 'Er wird ein berühmter Arzt.', articleHint: 'der', highlight: true }],
          [{ text: 'Akkusativ (النصب)' }, { text: 'fragen, anrufen, treffen, besuchen, es gibt' }, { text: 'Ich rufe meinen Vater an.', articleHint: 'der', highlight: true }],
          [{ text: 'Dativ (الداتيف)' }, { text: 'helfen, danken, gefallen, gehören, gratulieren, vertrauen' }, { text: 'Ich gratuliere meinem Vater.', articleHint: 'der', highlight: true }],
        ],
      },
    ],
    examples: [
      {
        german: 'Die neue Wohnung gefällt meiner Familie sehr, aber die Miete ist hoch.',
        arabic: 'الشقة الجديدة تعجب عائلتي كثيراً، لكن الإيجار مرتفع.',
        highlightToken: 'gefällt meiner Familie',
        grammarNote: 'gefallen يأخذ Dativ: الفاعل هو die neue Wohnung، والمتذوق (المستفيد) هو meiner Familie في Dativ.',
        articleHint: 'die',
      },
      {
        german: 'Es gibt hier einen ruhigen Park, und ich treffe dort oft meinen Freund.',
        arabic: 'يوجد هنا منتزه هادئ، وألتقي هناك كثيراً بصديقي.',
        highlightToken: 'einen ruhigen Park / meinen Freund',
        grammarNote: 'التعبير es gibt والفعل treffen كلاهما يطلبان Akkusativ.',
        articleHint: 'der',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich rufe dir heute Abend an.',
        correct: 'Ich rufe dich heute Abend an.',
        whyArabic: 'الفعل anrufen (يتصل بـ) يأخذ Akkusativ (dich) وليس Dativ، بعكس الفعل telefonieren الذي يأخذ mit + Dativ.',
      },
      {
        wrong: 'Wir gratulieren dich zum Geburtstag.',
        correct: 'Wir gratulieren dir zum Geburtstag.',
        whyArabic: 'الفعل gratulieren يأخذ Dativ دائماً (dir).',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['فعل'],
      helperLabelArabic: 'أفعال من قاموسك — تدرّب على تحديد حالتها (Nom / Akk / Dat)',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر الضمير الصحيح مع الفعل (vertrauen - يثق بـ):',
        sentenceWithBlank: 'Du kannst ___ absolut vertrauen.',
        options: ['mich', 'mir', 'ich', 'mein'],
        correctIndex: 1,
        explanationArabic: 'vertrauen من أفعال الداتيف: jemandem (Dativ) vertrauen → mir.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'اختر الأداة الصحيحة مع التعبير (es gibt):',
        sentenceWithBlank: 'In unserer Straße gibt es ___ guten Bäcker.',
        options: ['ein', 'einer', 'einen', 'einem'],
        correctIndex: 2,
        explanationArabic: 'التعبير الثابت es gibt يأخذ دائماً حالة Akkusativ (einen للمذكر).',
      },
    ],
  },

  {
    id: 'a2_38_kasus_nach_praepositionen',
    order: 38,
    level: 'A2',
    category: 'kasus',
    titleArabic: 'الحالات الإعرابية بعد حروف الجر',
    titleGerman: 'Kasus nach Präpositionen',
    summaryArabic: 'يُقسَم كل حرف جر في الألمانية إلى أربع عائلات صارمة حسب الحالة التي يفرضها على الاسم التالي له: حروف Akkusativ، حروف Dativ، الحروف الثنائية (Akk/Dat)، وحروف Genitiv.',
    keyFormula: 'Akk: durch, für, gegen, ohne, um  |  Dat: aus, bei, mit, nach, seit, von, zu, gegenüber  |  Gen: wegen, trotz, während, statt',
    explanationPoints: [
      {
        heading: '1) حروف الجر التي تأخذ Akkusativ دائماً',
        body: 'durch (عبر/خلال)، für (لأجل/لمدة)، gegen (ضد/حوالي)، ohne (بدون)، um (حول/في تمام الساعة)، bis (حتى). لا تأخذ هذه الحروف الداتيف أبداً حتى لو لم يكن هناك حركة!',
      },
      {
        heading: '2) حروف الجر التي تأخذ Dativ دائماً',
        body: 'aus (من داخل)، außer (ما عدا)، bei (عند/لدى)، mit (مع/بواسطة)، nach (إلى/بعد)، seit (منذ)، von (من)، zu (إلى)، gegenüber (مقابل). تذكّر أن كثيرها يندمج مع الأداة: beim, vom, zum, zur.',
      },
      {
        heading: '3) الحروف الثنائية و حروف Genitiv في A2',
        body: 'الحروف التسعة (an, auf, hinter, in, neben, über, unter, vor, zwischen) تأخذ Akkusativ مع الحركة (Wohin?) و Dativ مع الثبات (Wo?). أما حروف A2 المضافة مع Genitiv فهي wegen (بسبب)، trotz (رغم)، während (أثناء)، (an)statt (بدلاً من) وتُستخدم في اللغة الفصحى مع des/der.',
      },
    ],
    tables: [
      {
        titleArabic: 'خريطة حروف الجر والحالات الإعرابية الأربع',
        headers: ['الحالة الإعرابية', 'حروف الجر', 'مثال توضيحي'],
        rows: [
          [{ text: 'Akkusativ دائماً' }, { text: 'durch, für, gegen, ohne, um, bis', highlight: true }, { text: 'Ohne meinen Ausweis komme ich nicht rein.' }],
          [{ text: 'Dativ دائماً' }, { text: 'aus, außer, bei, mit, nach, seit, von, zu, gegenüber', highlight: true }, { text: 'Seit einem Monat lerne ich jeden Tag.' }],
          [{ text: 'ثنائية (Akk / Dat)' }, { text: 'an, auf, hinter, in, neben, über, unter, vor, zwischen' }, { text: 'Ich stelle die Vase auf den Tisch (Akk) / Sie steht auf dem Tisch (Dat).' }],
          [{ text: 'Genitiv (A2)' }, { text: 'wegen, trotz, während, (an)statt', highlight: true }, { text: 'Wegen des starken Regens bleiben wir hier.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Ohne einen Stadtplan finden wir den Weg durch das Zentrum nicht.',
        arabic: 'بدون خريطة مدينة لن نجد الطريق عبر وسط المدينة.',
        highlightToken: 'Ohne einen / durch das',
        grammarNote: 'كلا الحرفين ohne و durch يطلبان Akkusativ دائماً.',
        articleHint: 'der',
      },
      {
        german: 'Trotz der Kälte gehen wir nach dem Unterricht mit unseren Freunden spazieren.',
        arabic: 'رغم البرد نذهب بعد الدرس للتنزه مع أصدقائنا.',
        highlightToken: 'Trotz der Kälte / nach dem / mit unseren',
        grammarNote: 'trotz + Genitiv (der Kälte)، بينما nach و mit يأخذان Dativ.',
        articleHint: 'die',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich gehe heute ohne meinem Bruder ins Kino.',
        correct: 'Ich gehe heute ohne meinen Bruder ins Kino.',
        whyArabic: 'حرف الجر ohne يأخذ Akkusativ دائماً (meinen Bruder)، بعكس mit الذي يأخذ Dativ.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['حرف_جر', 'اسم'],
      helperLabelArabic: 'حروف الجر والأسماء الموجودة في قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر الأداة الصحيحة بعد (seit):',
        sentenceWithBlank: 'Er arbeitet schon seit ___ Jahr in Frankfurt.',
        options: ['ein', 'eines', 'einem', 'einen'],
        correctIndex: 2,
        explanationArabic: 'حرف الجر seit يأخذ Dativ دائماً، وكلمة das Jahr في الداتيف تأخذ einem.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'أكمل الجملة بالأداة الصحيحة بعد (für):',
        sentenceWithBlank: 'Dieses Geschenk ist für ___ netten Nachbarn.',
        options: ['der', 'dem', 'den', 'des'],
        correctIndex: 2,
        explanationArabic: 'حرف الجر für يأخذ Akkusativ دائماً: für den netten Nachbarn.',
      },
    ],
  },

  {
    id: 'a2_39_dativ_akkusativ_objekte',
    order: 39,
    level: 'A2',
    category: 'kasus',
    titleArabic: 'مفعولات الداتيف والأكوزاتيف',
    titleGerman: 'Dativ- und Akkusativobjekte',
    summaryArabic: 'في الجمل التي تحتوي على مفعولين، يمثل مفعول الداتيف غالباً المستلم أو المستفيد (الشخص)، بينما يمثل مفعول الأكوزاتيف الشيء المنقول أو المتأثر مباشرة بالفعل.',
    keyFormula: 'Dativobjekt = المستلم / الشخص (Wem?)  |  Akkusativobjekt = الشيء المباشر (Was? / Wen?)',
    explanationPoints: [
      {
        heading: 'دور كل مفعول في المعنى',
        body: 'تخيّل نقل شيء من شخص لآخر: الفعل هو الحركة (geben, schicken, kaufen, leihen, schreiben, kochen)، الشيء الذي ينتقل هو Akkusativobjekt، والشخص الذي يستقبل هذا الشيء أو يُفعل لأجله هو Dativobjekt.',
      },
      {
        heading: 'الداتيف الاختياري للمستفيد (Freier Dativ)',
        body: 'حتى مع أفعال لا تتطلب شخصين أصلاً مثل kaufen, kochen, backen, öffnen, putzen، يمكننا إضافة مفعول Dativ لتوضيح أننا نفعل الشيء لأجل شخص معين: Ich koche meinem Gast einen Tee (أُعدُّ لضيفي شاياً)، Er öffnet der alten Dame die Tür.',
      },
      {
        heading: 'تذكير بضميري الداتيف والأكوزاتيف عند التعويض',
        body: 'إذا عوّضنا الأسماء بضمائر: المذكر/المحايد/المؤنث/الجمع في Akkusativ: ihn, es, sie, sie. وفي Dativ: ihm, ihm, ihr, ihnen.',
      },
    ],
    tables: [
      {
        titleArabic: 'تحليل مفعولي الداتيف والأكوزاتيف في الجمل',
        headers: ['الفعل', 'المفعول الأول: Dativ (Wem?)', 'المفعول الثاني: Akkusativ (Was?)', 'الجملة الكاملة'],
        rows: [
          [{ text: 'leihen (يُقرض)' }, { text: 'meinem Freund', articleHint: 'der', highlight: true }, { text: 'mein Auto', articleHint: 'das', highlight: true }, { text: 'Ich leihe meinem Freund mein Auto.' }],
          [{ text: 'empfehlen (ينصح)' }, { text: 'der Touristin', articleHint: 'die', highlight: true }, { text: 'ein gutes Hotel', articleHint: 'das', highlight: true }, { text: 'Er empfiehlt der Touristin ein gutes Hotel.' }],
          [{ text: 'kaufen (يشتري لـ)' }, { text: 'den Kindern', articleHint: 'plural', highlight: true }, { text: 'ein Eis', articleHint: 'das', highlight: true }, { text: 'Die Mutter kauft den Kindern ein Eis.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Der Kellner bringt dem Gast sofort eine frische Tasse Kaffee.',
        arabic: 'يحضر النادل للضيف فوراً فنجان قهوة طازجاً.',
        highlightToken: 'dem Gast / eine frische Tasse',
        grammarNote: 'dem Gast هو المستلم (Dativ)، و eine frische Tasse هو الشيء المُحضر (Akkusativ).',
        articleHint: 'der',
      },
      {
        german: 'Kannst du deinem kleinen Bruder bitte die Schuhe zubinden?',
        arabic: 'هل يمكنك ربط حذاء أخيك الصغير من فضلك؟',
        highlightToken: 'deinem kleinen Bruder / die Schuhe',
        grammarNote: 'الأخ هو المستفيد (Dativ) والأحذية هي المفعول المباشر (Akkusativ).',
        articleHint: 'der',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich kaufe mein Freund ein Geschenk.',
        correct: 'Ich kaufe meinem Freund ein Geschenk.',
        whyArabic: 'الصديق هو المستفيد (Dativ) والهدية هي المفعول المباشر (Akkusativ)، فلا بد من einem/meinem في Dativ.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['فعل', 'اسم'],
      helperLabelArabic: 'أفعال وأسماء لتكوين جمل تحتوي على مفعول داتيف ومفعول أكوزاتيف',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'حدّد الدور الصحيح لكلمة (einer Kollegin) في الجملة (Ich zeige einer Kollegin die Fotos):',
        sentenceWithBlank: 'Ich zeige ___ die Fotos vom Urlaub.',
        options: ['مفعول Akkusativ (الشيء)', 'مفعول Dativ (الشخص المستلم)', 'فاعل Nominativ', 'مضاف إليه Genitiv'],
        correctIndex: 1,
        explanationArabic: 'المؤنث einer Kollegin هنا هو المستلم الذي نُريه الصور (Wem zeige ich? → Dativobjekt).',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'أكمل الجملة بالمفعولين الصحيحين:',
        sentenceWithBlank: 'Der Arzt verschreibt ___ ___ starkes Medikament.',
        options: ['den Patienten / ein', 'dem Patienten / ein', 'dem Patienten / einen', 'der Patient / ein'],
        correctIndex: 1,
        explanationArabic: 'المريض يتبع N-Deklination وفي Dativ يصبح dem Patienten، والدواء das Medikament في Akkusativ يأخذ ein.',
      },
    ],
  },

  {
    id: 'a2_40_reihenfolge_objekte',
    order: 40,
    level: 'A2',
    category: 'kasus',
    titleArabic: 'ترتيب المفعولات داخل الجملة',
    titleGerman: 'Reihenfolge der Objekte',
    summaryArabic: 'عندما تجتمع المفعولات (الاسمان أو الضميران أو اسم وضمير) في الجملة الألمانية، يتغير ترتيبها وفق قواعد دقيقة تحافظ على سلاسة الجملة ووضوحها.',
    keyFormula: 'اسمان: Dativ ← Akkusativ  |  ضميران: Akkusativ ← Dativ  |  اسم + ضمير: الضمير أولاً دائماً',
    explanationPoints: [
      {
        heading: 'الحالة 1: اسمان ظاهران (Nomen + Nomen)',
        body: 'في الترتيب الطبيعي المحايد، يأتي مفعول Dativ أولاً ثم مفعول Akkusativ: Ich gebe meinem Lehrer (Dat) das Heft (Akk).',
      },
      {
        heading: 'الحالة 2: ضمير شخصي + اسم (Pronomen + Nomen)',
        body: 'الضمير دائماً أخف وزناً من الاسم في الجملة الألمانية، لذلك يتقدم الضمير مباشرةً بعد الفعل ويترك الاسم في الخلف، أياً كانت حالته! • ضمير داتيف قبل اسم أكوزاتيف: Ich gebe ihm (Dat) das Heft (Akk). • ضمير أكوزاتيف قبل اسم داتيف: Ich gebe es (Akk) meinem Lehrer (Dat).',
      },
      {
        heading: 'الحالة 3: ضميران شخصيان (Pronomen + Pronomen) + التقديم للتأكيد',
        body: 'عند وجود ضميرين، يأتي ضمير Akkusativ أولاً ثم ضمير Dativ: Ich gebe es (Akk) ihm (Dat). ملاحظة: في الجملة المبدوءة بالفاعل أو الظرف، إن كان الفاعل اسماً وكان هناك ضمير مفعول، يتقدم الضمير أحياناً في الوسط بعد الفعل قبل الفاعل الاسمي: Gestern hat es (Akk) mir (Dat) mein Vater (Nom) gegeben.',
      },
    ],
    tables: [
      {
        titleArabic: 'ملخص قواعد ترتيب المفعولات في الألمانية (A2)',
        headers: ['التركيبة', 'القاعدة', 'مثال صحيح'],
        rows: [
          [{ text: 'اسم + اسم' }, { text: 'Dativ ثم Akkusativ', highlight: true }, { text: 'Sie schickt ihrer Tante (Dat) einen Brief (Akk).' }],
          [{ text: 'ضمير + اسم' }, { text: 'الضمير يتقدم على الاسم دائماً', highlight: true }, { text: 'Sie schickt ihn (Akk) ihrer Tante (Dat).' }],
          [{ text: 'اسم + ضمير' }, { text: 'الضمير يتقدم على الاسم أيضاً', highlight: true }, { text: 'Sie schickt ihr (Dat) einen Brief (Akk).' }],
          [{ text: 'ضمير + ضمير' }, { text: 'Akkusativ ثم Dativ', highlight: true }, { text: 'Sie schickt ihn (Akk) ihr (Dat).' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Wann gibst du mir das Buch zurück? – Ich bringe es dir morgen mit.',
        arabic: 'متى تعيد لي الكتاب؟ – سأحضره لك غداً معي.',
        highlightToken: 'mir das Buch / es dir',
        grammarNote: 'في السؤال الضمير mir سبق الاسم das Buch؛ في الإجابة ضمير Akkusativ (es) سبق ضمير Dativ (dir).',
        articleHint: 'das',
      },
      {
        german: 'Der Chef hat seinem Team die neuen Pläne erklärt, und wir haben sie ihm schon bestätigt.',
        arabic: 'شرح المدير لفريقه الخطط الجديدة، وقد أكدناها له بالفعل.',
        highlightToken: 'seinem Team die neuen Pläne / sie ihm',
        grammarNote: 'اسمان: Dat ثم Akk؛ ضميران: Akk (sie) ثم Dat (ihm).',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich zeige der Klasse es sofort.',
        correct: 'Ich zeige es der Klasse sofort.',
        whyArabic: 'الضمير (es) يتقدم على الاسم (der Klasse) حتى لو كان الضمير في حالة Akkusativ والاسم في حالة Dativ.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['فعل', 'ضمير'],
      helperLabelArabic: 'أفعال ثنائية المفعول وضمائر من قاموسك للتدرب على الترتيب',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر الجملة ذات الترتيب الصحيح للضمير والاسم (das Foto = Akkusativ، meiner Mutter = Dativ):',
        sentenceWithBlank: '___',
        options: [
          'Ich schicke meiner Mutter es.',
          'Ich schicke es meiner Mutter.',
          'Meiner Mutter ich schicke es.',
          'Ich es schicke meiner Mutter.',
        ],
        correctIndex: 1,
        explanationArabic: 'الضمير (es) يجب أن يسبق الاسم الظاهر (meiner Mutter) دائماً.',
      },
      {
        id: 'ex2',
        type: 'reorder',
        promptArabic: 'رتّب الجملة عند تحويل المفعولين إلى ضميرين:',
        arabicMeaning: 'سأعطيها إياها غداً (الزهرة = sie، والأم = ihr).',
        tokens: ['Ich', 'gebe', 'sie', 'ihr', 'morgen.'],
        correctSentence: 'Ich gebe sie ihr morgen.',
        explanationArabic: 'عند اجتماع ضميرين يسبق ضمير Akkusativ (sie) أولاً ثم ضمير Dativ (ihr).',
      },
    ],
  },

  // ==================== SECTION 5: ADJEKTIVE (12) ====================
  {
    id: 'a2_41_adjektiv_bestimmt',
    order: 41,
    level: 'A2',
    category: 'adjektive',
    titleArabic: 'تصريف الصفات مع أدوات التعريف',
    titleGerman: 'Adjektivdeklination mit bestimmtem Artikel',
    summaryArabic: 'عندما تسبق الصفة اسمها وتُسبق بأداة تعريف (der, die, das, den, dem) أو كلمات مشابهة مثل dieser/jeder/welcher، تأخذ الصفة إما -e أو -en فقط!',
    keyFormula: '5 خانات فقط تأخذ -e (الرفع للمفرد الثلاثة + النصب للمؤنث والمحايد)  |  وباقي الخانات كلها تأخذ -en!',
    explanationPoints: [
      {
        heading: 'قاعدة «المسدس / الخانات الخمس» السهلة',
        body: 'لأن أداة التعريف تحمل بالفعل إشارة الجنس والحالة بقوة، تكتفي الصفة بنهايات ضعيفة (-e أو -en). تأخذ الصفة -e فقط في: 1) Nominativ مذكر (der nette Mann)، 2) Nominativ مؤنث (die nette Frau)، 3) Nominativ محايد (das nette Kind)، 4) Akkusativ مؤنث (die nette Frau)، 5) Akkusativ محايد (das nette Kind).',
      },
      {
        heading: 'كل ما عدا الخانات الخمس يأخذ -en',
        body: 'المذكر Akkusativ يأخذ -en (den netten Mann)، وجميع حالات Dativ (dem/der/den) وجميع حالات Genitiv (des/der) وجميع حالات الجمع (Nominativ و Akkusativ و Dativ و Genitiv) تأخذ -en بلا استثناء!',
      },
      {
        heading: 'كلمات تعمل مثل أداة التعريف تماماً',
        body: 'تتبع نفس هذا الجدول الأدوات: dieser (هذا)، jener (ذلك)، jeder (كل)، welcher (أي)، alle (الكل في الجمع)، beide (كلاهما في الجمع). مثل: jeder neue Tag، alle guten Freunde.',
      },
    ],
    tables: [
      {
        titleArabic: 'جدول تصريف الصفات مع أداة التعريف (der / die / das / die)',
        headers: ['الحالة الإعرابية', 'مذكر', 'مؤنث', 'محايد', 'جمع'],
        rows: [
          [{ text: 'Nominativ' }, { text: 'der neue Tisch (-e)', articleHint: 'der', highlight: true }, { text: 'die neue Lampe (-e)', articleHint: 'die', highlight: true }, { text: 'das neue Buch (-e)', articleHint: 'das', highlight: true }, { text: 'die neuen Tische (-en)', articleHint: 'plural' }],
          [{ text: 'Akkusativ' }, { text: 'den neuen Tisch (-en)', articleHint: 'der' }, { text: 'die neue Lampe (-e)', articleHint: 'die', highlight: true }, { text: 'das neue Buch (-e)', articleHint: 'das', highlight: true }, { text: 'die neuen Tische (-en)', articleHint: 'plural' }],
          [{ text: 'Dativ' }, { text: 'dem neuen Tisch (-en)', articleHint: 'der' }, { text: 'der neuen Lampe (-en)', articleHint: 'die' }, { text: 'dem neuen Buch (-en)', articleHint: 'das' }, { text: 'den neuen Tischen (-en)', articleHint: 'plural' }],
          [{ text: 'Genitiv' }, { text: 'des neuen Tisches (-en)', articleHint: 'der' }, { text: 'der neuen Lampe (-en)', articleHint: 'die' }, { text: 'des neuen Buches (-en)', articleHint: 'das' }, { text: 'der neuen Tische (-en)', articleHint: 'plural' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Der blaue Mantel gefällt mir besser als die rote Jacke.',
        arabic: 'المعطف الأزرق يعجبني أكثر من السترة الحمراء.',
        highlightToken: 'Der blaue / die rote',
        grammarNote: 'كلاهما في Nominativ مفرد ← نهاية الصفة -e.',
        articleHint: 'der',
      },
      {
        german: 'Ich sitze auf dem bequemen Sofa und lese den spannenden Roman.',
        arabic: 'أجلس على الأريكة المريحة وأقرأ الرواية المشوّقة.',
        highlightToken: 'dem bequemen / den spannenden',
        grammarNote: 'dem (Dativ) و den (Akkusativ مذكر) خارج الخانات الخمس ← نهاية -en.',
        articleHint: 'das',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich trinke gern den kalte Saft.',
        correct: 'Ich trinke gern den kalten Saft.',
        whyArabic: 'المذكر في حالة Akkusativ (den) يأخذ -en في الصفة وليس -e.',
      },
      {
        wrong: 'Die kleine Kinder spielen im Park.',
        correct: 'Die kleinen Kinder spielen im Park.',
        whyArabic: 'الجمع بعد أداة التعريف die يأخذ -en دائماً في الصفة، حتى في حالة الرفع.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['صفة', 'اسم'],
      helperLabelArabic: 'صفات وأسماء من قاموسك لتركيب جمل بأداة التعريف',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر التصريف الصحيح للصفة بعد (das - محايد في الرفع/النصب):',
        sentenceWithBlank: 'Sie kauft das ___ Kleid im Schaufenster.',
        options: ['schöner', 'schöne', 'schönen', 'schönes'],
        correctIndex: 1,
        explanationArabic: 'das Kleid محايد في Akkusativ بعد أداة التعريف das، وهو ضمن الخانات الخمس التي تأخذ -e.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'أكمل الصفة في حالة Dativ المؤنث بعد (mit der):',
        sentenceWithBlank: 'Ich spreche mit der ___ Nachbarin.',
        options: ['freundliche', 'freundlicher', 'freundlichen', 'freundliches'],
        correctIndex: 2,
        explanationArabic: 'جميع حالات Dativ بعد أداة التعريف تأخذ النهاية -en: mit der freundlichen Nachbarin.',
      },
    ],
  },

  {
    id: 'a2_42_adjektiv_unbestimmt',
    order: 42,
    level: 'A2',
    category: 'adjektive',
    titleArabic: 'تصريف الصفات مع أدوات التنكير',
    titleGerman: 'Adjektivdeklination mit unbestimmtem Artikel',
    summaryArabic: 'بما أن أداة التنكير ein لا تُظهر جنس المذكر أو المحايد في حالة الرفع (ein في الحالتين!)، تتكفل الصفة بإظهار جنس الاسم عبر النهايات القوية (-er للمذكر، -es للمحايد)، بينما تأخذ المؤنث -e.',
    keyFormula: 'Nominativ: ein guter Mann (-er) | eine gute Frau (-e) | ein gutes Kind (-es)  —  و Akkusativ مذكر والـ Dativ/Genitiv كلهم -en',
    explanationPoints: [
      {
        heading: 'متى تظهر علامة الجنس على الصفة؟',
        body: 'في Nominativ مذكر (ein) و Nominativ/Akkusativ محايد (ein)، أداة التنكير خالية من النهاية، لذا تعوض الصفة ذلك وتأخذ علامة الجنس: ein junger Mann (-er مثل der)، ein altes Haus (-es مثل das).',
      },
      {
        heading: 'المؤنث في Nominativ و Akkusativ',
        body: 'الأداة eine تحمل بالفعل حرف -e، فتأخذ الصفة أيضاً -e فقط: eine nette Lehrerin (الرفع والنصب).',
      },
      {
        heading: 'الباقي كله -en (Akk مذكر + Dativ + Genitiv)',
        body: 'بمجرد أن تأخذ الأداة نهاية واضحة (einen, einem, einer, eines)، تسترخي الصفة وتأخذ النهاية -en في جميع الحالات: einen neuen Laptop، mit einer netten Kollegin، in einem kleinen Café.',
      },
    ],
    tables: [
      {
        titleArabic: 'جدول تصريف الصفات بعد أداة التنكير (ein / eine)',
        headers: ['الحالة الإعرابية', 'مذكر (der)', 'مؤنث (die)', 'محايد (das)'],
        rows: [
          [{ text: 'Nominativ' }, { text: 'ein neuer Tisch (-er)', articleHint: 'der', highlight: true }, { text: 'eine neue Lampe (-e)', articleHint: 'die', highlight: true }, { text: 'ein neues Buch (-es)', articleHint: 'das', highlight: true }],
          [{ text: 'Akkusativ' }, { text: 'einen neuen Tisch (-en)', articleHint: 'der' }, { text: 'eine neue Lampe (-e)', articleHint: 'die', highlight: true }, { text: 'ein neues Buch (-es)', articleHint: 'das', highlight: true }],
          [{ text: 'Dativ' }, { text: 'einem neuen Tisch (-en)', articleHint: 'der' }, { text: 'einer neuen Lampe (-en)', articleHint: 'die' }, { text: 'einem neuen Buch (-en)', articleHint: 'das' }],
          [{ text: 'Genitiv' }, { text: 'eines neuen Tisches (-en)', articleHint: 'der' }, { text: 'einer neuen Lampe (-en)', articleHint: 'die' }, { text: 'eines neuen Buches (-en)', articleHint: 'das' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Das ist ein spannender Film, aber ich habe heute ein interessantes Buch gekauft.',
        arabic: 'هذا فيلم مشوّق، لكنني اشتريت اليوم كتاباً مثيراً للاهتمام.',
        highlightToken: 'ein spannender / ein interessantes',
        grammarNote: 'der Film (مذكر رفع) ← -er؛ das Buch (محايد نصب) ← -es.',
        articleHint: 'der',
      },
      {
        german: 'Sie arbeitet in einem modernen Büro und hat einen freundlichen Chef.',
        arabic: 'هي تعمل في مكتب حديث ولديها مدير ودود.',
        highlightToken: 'einem modernen / einen freundlichen',
        grammarNote: 'einem (Dativ) و einen (Akkusativ مذكر) كلاهما يأخذ -en.',
        articleHint: 'das',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Mein Vater hat ein großes Garten und ein schöne Haus.',
        correct: 'Mein Vater hat einen großen Garten und ein schönes Haus.',
        whyArabic: 'der Garten مذكر وفي النصب بعد haben يأخذ einen großen؛ و das Haus محايد فيأخذ ein schönes.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['صفة', 'اسم'],
      helperLabelArabic: 'صفات وأسماء من قاموسك للتدرب مع أدوات التنكير',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر التصريف الصحيح للصفات بعد (ein) مع الاسم المذكر (der Beruf) في الرفع:',
        sentenceWithBlank: 'Lehrer ist ein ___ Beruf.',
        options: ['schöne', 'schöner', 'schönes', 'schönen'],
        correctIndex: 1,
        explanationArabic: 'der Beruf مذكر، وبعد sein (Nominativ) مع أداة التنكير ein تأخذ الصفة -er: ein schöner Beruf.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'أكمل الصفة للاسم المحايد (das Hotel) في حالة Akkusativ:',
        sentenceWithBlank: 'Wir suchen ein ___ Hotel am Meer.',
        options: ['ruhiger', 'ruhige', 'ruhiges', 'ruhigen'],
        correctIndex: 2,
        explanationArabic: 'das Hotel محايد في Akkusativ بعد ein، لذلك تأخذ الصفة -es: ein ruhiges Hotel.',
      },
    ],
  },

  {
    id: 'a2_43_adjektiv_ohne_artikel',
    order: 43,
    level: 'A2',
    category: 'adjektive',
    titleArabic: 'تصريف الصفات بدون أداة تعريف',
    titleGerman: 'Adjektivdeklination ohne Artikel',
    summaryArabic: 'عندما يأتي الاسم بدون أي أداة قبله (مثل الجمع النكرة، أو الأسماء غير المعدودة كالماء والقهوة والحليب)، تأخذ الصفة نفسها نهاية أداة التعريف القوية (-er, -e, -es, -en, -em).',
    keyFormula: 'نهاية الصفة = نفس الحرف الأخير لأداة التعريف (der→-er | die→-e | das→-es | dem→-em | den→-en) — ما عدا Genitiv مذكر/محايد فتأخذ -en',
    explanationPoints: [
      {
        heading: 'القاعدة البسيطة: الصفة ترتدي ثوب الأداة',
        body: 'في غياب الأداة، نحتاج إلى معرفة جنس الاسم وحالته، فتأخذ الصفة نفس نهاية أداة التعريف! مذكر Nom: guter Kaffee (مثل der)؛ مؤنث Nom/Akk: frische Milch (مثل die)؛ محايد Nom/Akk: kaltes Wasser (مثل das)؛ Dativ مذكر/محايد: mit kaltem Wasser (مثل dem)؛ Dativ مؤنث: mit frischer Milch (مثل der)؛ جمع Nom/Akk: frische Äpfel (مثل die).',
      },
      {
        heading: 'الاستثناء الوحيد في الجدول: Genitiv للمذكر والمحايد',
        body: 'في حالة المضاف إليه (Genitiv) للمذكر والمحايد (مثل trotz starken Regens أو der Geruch frischen Kaffees)، يأخذ الاسم نفسه -s/-es، لذا لا نكرر -s على الصفة بل تأخذ الصفة -en بدل -es! أما في المؤنث والجمع في Genitiv فتأخذ الصفة -er (مثل der).',
      },
      {
        heading: 'متى نستخدم الصفة بدون أداة كثيراً؟',
        body: '1) في الجمع النكرة: nette Leute، alte Häuser. 2) مع السوائل والمواد والكميات غير المعدودة: warmes Brot، dunkle Schokolade، schwarzer Tee. 3) بعد الأرقام والكلمات غير المتصرفة مثل viel/wenig/etwas/mehr: zwei rote Äpfel، viel frisches Obst.',
      },
    ],
    tables: [
      {
        titleArabic: 'جدول تصريف الصفات القوي (بدون أداة تعريف - Nullartikel)',
        headers: ['الحالة الإعرابية', 'مذكر', 'مؤنث', 'محايد', 'جمع'],
        rows: [
          [{ text: 'Nominativ' }, { text: 'frischer Käse (-er)', articleHint: 'der', highlight: true }, { text: 'frische Butter (-e)', articleHint: 'die', highlight: true }, { text: 'frisches Brot (-es)', articleHint: 'das', highlight: true }, { text: 'frische Brötchen (-e)', articleHint: 'plural', highlight: true }],
          [{ text: 'Akkusativ' }, { text: 'frischen Käse (-en)', articleHint: 'der', highlight: true }, { text: 'frische Butter (-e)', articleHint: 'die' }, { text: 'frisches Brot (-es)', articleHint: 'das', highlight: true }, { text: 'frische Brötchen (-e)', articleHint: 'plural' }],
          [{ text: 'Dativ' }, { text: 'frischem Käse (-em)', articleHint: 'der', highlight: true }, { text: 'frischer Butter (-er)', articleHint: 'die', highlight: true }, { text: 'frischem Brot (-em)', articleHint: 'das', highlight: true }, { text: 'frischen Brötchen (-en)', articleHint: 'plural' }],
          [{ text: 'Genitiv' }, { text: 'frischen Käses (-en)', articleHint: 'der' }, { text: 'frischer Butter (-er)', articleHint: 'die' }, { text: 'frischen Brotes (-en)', articleHint: 'das' }, { text: 'frischer Brötchen (-er)', articleHint: 'plural' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Morgens trinke ich gern starken Kaffee und esse warmes Brot mit frischer Marmelade.',
        arabic: 'صباحاً أحب شرب القهوة القوية وأكل الخبز الدافئ مع المربى الطازجة.',
        highlightToken: 'starken / warmes / frischer',
        grammarNote: 'der Kaffee (Akk → -en مثل den)، das Brot (Akk → -es مثل das)، die Marmelade (Dat بعد mit → -er مثل der).',
        articleHint: 'das',
      },
      {
        german: 'Bei gutem Wetter sitzen viele nette Nachbarn im Garten.',
        arabic: 'في الطقس الجيد يجلس كثير من الجيران اللطفاء في الحديقة.',
        highlightToken: 'gutem Wetter / nette Nachbarn',
        grammarNote: 'bei يأخذ Dativ و das Wetter محايد ← gutem (-em مثل dem).',
        articleHint: 'das',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich möchte ein Glas mit kalten Wasser, bitte.',
        correct: 'Ich möchte ein Glas mit kaltem Wasser, bitte.',
        whyArabic: 'بدون أداة بعد mit (Dativ)، يأخذ الاسم المحايد das Wasser نهاية dem على الصفة: kaltem.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['صفة', 'اسم'],
      helperLabelArabic: 'أطعمة ومشروبات وصفات من قاموسك بدون أداة تعريف',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أكمل الصفة لـ (das Olivenöl - محايد) بعد حرف الجر mit (Dativ) بدون أداة:',
        sentenceWithBlank: 'Der Salat schmeckt mit ___ Olivenöl am besten.',
        options: ['frischen', 'frisches', 'frischem', 'frischer'],
        correctIndex: 2,
        explanationArabic: 'بدون أداة في حالة Dativ المحايد، تأخذ الصفة نهاية dem وهي -em: frischem.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'اختر التصريف الصحيح لـ (der Tee - مذكر) في حالة Akkusativ بدون أداة:',
        sentenceWithBlank: 'Ich trinke am Nachmittag gern ___ Tee.',
        options: ['grüner', 'grüne', 'grünes', 'grünen'],
        correctIndex: 3,
        explanationArabic: 'trinken يأخذ Akkusativ، و der Tee مذكر، فنهاية den هي -en: grünen Tee.',
      },
    ],
  },

  {
    id: 'a2_44_adjektiv_plural',
    order: 44,
    level: 'A2',
    category: 'adjektive',
    titleArabic: 'تصريف الصفات في الجمع',
    titleGerman: 'Adjektivdeklination im Plural',
    summaryArabic: 'يعتمد تصريف الصفة في الجمع على ما يسبقها: إذا سُبقت بمحدد جمع (مثل die, meine, keine, diese, alle) تأخذ الصفة دائماً -en، وإذا جاءت بدون أداة أو بعد رقم تأخذ -e في الرفع والنصب و -en في الداتيف!',
    keyFormula: 'مع محدد (die / meine / keine / alle + صفة): -en دائماً!  |  بدون أداة أو بعد رقم/viele/einige: Nom/Akk -e · Dat -en · Gen -er',
    explanationPoints: [
      {
        heading: 'النوع الأول: جمع مع أداة/محدد (النهاية دائماً -en)',
        body: 'بعد die، meine/deine/seine...، keine، diese، welche، alle، beide، sämtliche، تأخذ الصفة النهاية -en في جميع الحالات الإعرابية الأربعة: die neuen Bücher (Nom)، ich lese deine spannenden Bücher (Akk)، mit allen guten Freunden (Dat)، die Preise dieser schönen Wohnungen (Gen).',
      },
      {
        heading: 'النوع الثاني: جمع بدون أداة أو بعد أرقام وكلمات كمية (النهاية القوية)',
        body: 'إذا لم توجد أداة، أو وُجد رقم (zwei, drei, zehn) أو كلمات جمع غير محددة تتصرف كصفات مثل viele, wenige, einige, mehrere, manche, etliche: تأخذ الصفة في Nominativ و Akkusativ النهاية -e (zwei kleine Kinder، viele neue Wörter)، وفي Dativ النهاية -en (mit vielen netten Leuten)، وفي Genitiv النهاية -er (trotz vieler schwerer Fehler).',
      },
      {
        heading: 'انتبه للفرق الدقيق بين alle و viele',
        body: 'الكلمة alle تعمل كأداة تعريف، لذلك تأخذ الصفة بعدها -en: alle neuen Wörter. أما viele و einige و mehrere فتتصرف مثل الصفات نفسها، لذلك تأخذ الصفة بعدها نفس نهايتها: viele neue Wörter (Nom/Akk -e)!',
      },
    ],
    tables: [
      {
        titleArabic: 'الفرق الكامل في تصريف الصفات في الجمع (Plural)',
        headers: ['الحالة الإعرابية', 'بعد محدد (die / meine / keine / alle)', 'بدون أداة / بعد رقم / viele / einige'],
        rows: [
          [{ text: 'Nominativ' }, { text: 'die / meine / alle neuen Kurse (-en)', articleHint: 'plural', highlight: true }, { text: 'viele / drei neue Kurse (-e)', articleHint: 'plural', highlight: true }],
          [{ text: 'Akkusativ' }, { text: 'die / keine / alle neuen Kurse (-en)', articleHint: 'plural', highlight: true }, { text: 'viele / drei neue Kurse (-e)', articleHint: 'plural', highlight: true }],
          [{ text: 'Dativ' }, { text: 'den / meinen neuen Kursen (-en)', articleHint: 'plural' }, { text: 'vielen / drei neuen Kursen (-en)', articleHint: 'plural' }],
          [{ text: 'Genitiv' }, { text: 'der / meiner neuen Kurse (-en)', articleHint: 'plural' }, { text: 'vieler / dreier neuer Kurse (-er)', articleHint: 'plural' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Alle großen Geschäfte sind geöffnet, und viele kleine Läden bieten Rabatte an.',
        arabic: 'جميع المتاجر الكبيرة مفتوحة، وكثير من الدكاكين الصغيرة تقدم تخفيضات.',
        highlightToken: 'Alle großen / viele kleine',
        grammarNote: 'لاحظ الفارق النموذجي: بعد alle ← -en (großen)، وبعد viele ← -e (kleine).',
        articleHint: 'plural',
      },
      {
        german: 'Meine beiden jüngeren Brüder wohnen noch bei unseren Eltern.',
        arabic: 'أخواي الأصغران كلاهما ما زالا يسكنان عند والدينا.',
        highlightToken: 'Meine beiden jüngeren',
        grammarNote: 'بعد أداة الملكية meine في الجمع تأخذ الصفة -en دائماً.',
        articleHint: 'plural',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich habe drei guten Freunde in München.',
        correct: 'Ich habe drei gute Freunde in München.',
        whyArabic: 'الأرقام لا تعد أدوات تعريف؛ لذلك تأخذ الصفة بعد الرقم في Akkusativ الجمع نهاية قوية -e: drei gute Freunde.',
      },
      {
        wrong: 'Die neue Kollegen sind sehr hilfsbereit.',
        correct: 'Die neuen Kollegen sind sehr hilfsbereit.',
        whyArabic: 'بعد أداة التعريف die في الجمع تأخذ الصفة دائماً النهاية -en.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['صفة', 'اسم'],
      articles: ['die (Pl.)'],
      helperLabelArabic: 'أسماء جمع وصفات من قاموسك للتطبيق المباشر',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر النهاية الصحيحة للجمع بعد الرقم (zwei) في حالة Akkusativ:',
        sentenceWithBlank: 'Auf dem Markt habe ich zwei ___ Melonen gekauft.',
        options: ['frischen', 'frische', 'frischer', 'frisches'],
        correctIndex: 1,
        explanationArabic: 'الأرقام لا تأخذ نهاية التعريف، لذلك في الجمع المنصوب بعد رقم تأخذ الصفة -e: zwei frische Melonen.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'اختر النهاية الصحيحة للجمع بعد (keine) في حالة Akkusativ:',
        sentenceWithBlank: 'Heute habe ich leider keine ___ Nachrichten.',
        options: ['gute', 'gutes', 'guten', 'guter'],
        correctIndex: 2,
        explanationArabic: 'أداة النفي keine في الجمع تعمل كمحدد وتلزم الصفة بالنهاية -en: keine guten Nachrichten.',
      },
    ],
  },

  {
    id: 'a2_45_adjektive_possessiv',
    order: 45,
    level: 'A2',
    category: 'adjektive',
    titleArabic: 'الصفات بعد أدوات الملكية',
    titleGerman: 'Adjektive nach Possessivartikeln',
    summaryArabic: 'تتبع الصفات بعد أدوات الملكية (mein, dein, sein, ihr, unser, euer, Ihr) نمط أداة التنكير (ein) في المفرد، ونمط أداة التعريف (die) في الجمع!',
    keyFormula: 'المفرد: مثل ein (mein guter / meine gute / mein gutes)  |  الجمع: دائماً -en (meine guten ...)',
    explanationPoints: [
      {
        heading: 'القاعدة في المفرد: مطابقة تامة لـ ein/eine',
        body: 'لأن أدوات الملكية في المفرد (mein, dein, sein...) لا تحمل نهاية في المذكر الرفع ولا في المحايد (الرفع والنصب)، تعطي الصفة علامة الجنس: mein alter Hund (-er)، meine alte Katze (-e)، mein altes Auto (-es). أما في النصب المذكر وجميع حالات Dativ و Genitiv فتأخذ الصفة -en: meinen alten Hund، mit meinem alten Hund.',
      },
      {
        heading: 'القاعدة في الجمع: نهاية -en في كل الحالات!',
        body: 'على عكس أداة التنكير التي ليس لها جمع، لأدوات الملكية جمع (meine, deine, unsere...)؛ وفي الجمع تعمل مثل die فتجعل الصفة تنتهي بـ -en دائماً: meine netten Nachbarn (Nom/Akk)، mit meinen netten Nachbarn (Dat)، die Häuser meiner netten Nachbarn (Gen).',
      },
      {
        heading: 'انتبه لـ unser و euer مع الإضافات',
        body: 'عند إضافة نهاية إلى euer تسقط الـ e قبل r: euer → eure, euren, eurem (وليس eueren). والصفة بعده تتبع القاعدة نفسها: eure neuen Schuhe، mit eurem neuen Lehrer.',
      },
    ],
    tables: [
      {
        titleArabic: 'تصريف الصفات بعد أدوات الملكية (مثال: mein / meine)',
        headers: ['الحالة الإعرابية', 'مذكر', 'مؤنث', 'محايد', 'جمع (دائماً -en)'],
        rows: [
          [{ text: 'Nominativ' }, { text: 'mein kleiner Sohn (-er)', articleHint: 'der', highlight: true }, { text: 'meine kleine Tochter (-e)', articleHint: 'die' }, { text: 'mein kleines Kind (-es)', articleHint: 'das', highlight: true }, { text: 'meine kleinen Kinder (-en)', articleHint: 'plural', highlight: true }],
          [{ text: 'Akkusativ' }, { text: 'meinen kleinen Sohn (-en)', articleHint: 'der' }, { text: 'meine kleine Tochter (-e)', articleHint: 'die' }, { text: 'mein kleines Kind (-es)', articleHint: 'das', highlight: true }, { text: 'meine kleinen Kinder (-en)', articleHint: 'plural', highlight: true }],
          [{ text: 'Dativ' }, { text: 'meinem kleinen Sohn (-en)', articleHint: 'der' }, { text: 'meiner kleinen Tochter (-en)', articleHint: 'die' }, { text: 'meinem kleinen Kind (-en)', articleHint: 'das' }, { text: 'meinen kleinen Kindern (-en)', articleHint: 'plural' }],
          [{ text: 'Genitiv' }, { text: 'meines kleinen Sohnes (-en)', articleHint: 'der' }, { text: 'meiner kleinen Tochter (-en)', articleHint: 'die' }, { text: 'meines kleinen Kindes (-en)', articleHint: 'das' }, { text: 'meiner kleinen Kinder (-en)', articleHint: 'plural' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Unser neues Projekt läuft gut, und unsere erfahrenen Kollegen helfen uns.',
        arabic: 'مشروعنا الجديد يسير بشكل جيد، وزملاؤنا ذوو الخبرة يساعدوننا.',
        highlightToken: 'Unser neues / unsere erfahrenen',
        grammarNote: 'das Projekt محايد مفرد ← unser neues (-es)؛ die Kollegen جمع ← unsere erfahrenen (-en).',
        articleHint: 'das',
      },
      {
        german: 'Ich danke meinem lieben Vater für seinen tollen Rat.',
        arabic: 'أشكر والدي العزيز على نصيحته الرائعة.',
        highlightToken: 'meinem lieben / seinen tollen',
        grammarNote: 'meinem (Dativ) و seinen (Akkusativ مذكر) كلاهما يأخذ -en في الصفة.',
        articleHint: 'der',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Seine neue Freunde wohnen in der Nähe.',
        correct: 'Seine neuen Freunde wohnen in der Nähe.',
        whyArabic: 'الجمع بعد أداة الملكية seine يأخذ -en دائماً في الصفة.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['صفة', 'اسم'],
      helperLabelArabic: 'صفات وأسماء من قاموسك للربط مع أدوات الملكية',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر التصريف الصحيح بعد (sein) للاسم المذكر (der Computer) في الرفع:',
        sentenceWithBlank: 'Sein ___ Computer funktioniert schon wieder nicht.',
        options: ['alt', 'alte', 'alter', 'alten'],
        correctIndex: 2,
        explanationArabic: 'der Computer مذكر مفرد في Nominativ بعد أداة الملكية sein ← alter.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'أكمل الصفة بعد أداة الملكية في الجمع (ihre - كتبها):',
        sentenceWithBlank: 'Sie legt ihre ___ Bücher auf den Schreibtisch.',
        options: ['schwere', 'schweren', 'schweres', 'schwerer'],
        correctIndex: 1,
        explanationArabic: 'في الجمع بعد أداة الملكية تأخذ الصفة -en دائماً في جميع الحالات.',
      },
    ],
  },

  {
    id: 'a2_46_adjektive_kein',
    order: 46,
    level: 'A2',
    category: 'adjektive',
    titleArabic: 'الصفات بعد أدوات النفي',
    titleGerman: 'Adjektive nach kein',
    summaryArabic: 'تتبع الصفات بعد أداة النفي (kein / keine) نفس قواعد أدوات الملكية تماماً: في المفرد تتبع نمط ein (مع -er/-e/-es في الرفع)، وفي الجمع تأخذ -en في جميع الحالات.',
    keyFormula: 'مفرد: kein + -er (مذكر) / -e (مؤنث) / -es (محايد)  |  نصب مذكر و Dativ و Genitiv و الجمع كله: -en',
    explanationPoints: [
      {
        heading: 'المفرد بعد kein في Nominativ و Akkusativ',
        body: 'في حالة الرفع: kein guter Film (مذكر)، keine gute Idee (مؤنث)، kein gutes Beispiel (محايد). وفي حالة النصب (بعد haben / sehen / brauchen): keinen guten Film، keine gute Idee، kein gutes Beispiel.',
      },
      {
        heading: 'الجمع بعد keine يأخذ دائماً -en',
        body: 'لأن kein تُنفي الأسماء الجمع (على عكس ein)، فتظهر كثيراً قبل الجمع، ودائماً تأخذ الصفة بعدها -en: Ich habe keine freien Termine (ليس لدي مواعيد شاغرة)، Wir haben keine großen Probleme.',
      },
      {
        heading: 'الفرق المهم عند المقارنة مع وجود الصفة بدون أداة',
        body: 'لاحظ التبدّل الواضح في الجمع: Ich habe freie Zeit (مؤنث مفرد ← -e)، Ich habe keine freie Zeit (-e أيضاً)، لكن في الجمع: Ich habe neue Bücher (-e بدون أداة) مقابل Ich habe keine neuen Bücher (-en بعد keine)!',
      },
    ],
    tables: [
      {
        titleArabic: 'تصريف الصفات بعد أداة النفي kein / keine',
        headers: ['الحالة الإعرابية', 'مذكر', 'مؤنث', 'محايد', 'جمع'],
        rows: [
          [{ text: 'Nominativ' }, { text: 'kein guter Platz (-er)', articleHint: 'der', highlight: true }, { text: 'keine gute Lösung (-e)', articleHint: 'die' }, { text: 'kein gutes Wort (-es)', articleHint: 'das', highlight: true }, { text: 'keine guten Plätze (-en)', articleHint: 'plural', highlight: true }],
          [{ text: 'Akkusativ' }, { text: 'keinen guten Platz (-en)', articleHint: 'der' }, { text: 'keine gute Lösung (-e)', articleHint: 'die' }, { text: 'kein gutes Wort (-es)', articleHint: 'das', highlight: true }, { text: 'keine guten Plätze (-en)', articleHint: 'plural', highlight: true }],
          [{ text: 'Dativ' }, { text: 'keinem guten Platz (-en)', articleHint: 'der' }, { text: 'keiner guten Lösung (-en)', articleHint: 'die' }, { text: 'keinem guten Wort (-en)', articleHint: 'das' }, { text: 'keinen guten Plätzen (-en)', articleHint: 'plural' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Leider gibt es heute kein frisches Brot und keine reifen Tomaten mehr.',
        arabic: 'للأسف لم يعد يوجد اليوم خبز طازج ولا طماطم ناضجة.',
        highlightToken: 'kein frisches / keine reifen',
        grammarNote: 'das Brot محايد (Akk) ← frisches؛ die Tomaten جمع ← reifen (-en بعد keine).',
        articleHint: 'das',
      },
      {
        german: 'Er hat keinen passenden Anzug für die Hochzeit gefunden.',
        arabic: 'لم يجد بدلة مناسبة لحفل الزفاف.',
        highlightToken: 'keinen passenden',
        grammarNote: 'der Anzug مذكر في Akkusativ ← keinen + نهاية -en.',
        articleHint: 'der',
      },
    ],
    commonMistakes: [
      {
        wrong: 'In diesem Dorf gibt es keine gute Restaurants.',
        correct: 'In diesem Dorf gibt es keine guten Restaurants.',
        whyArabic: 'الجمع المنفي بـ keine يأخذ النهاية -en في الصفة: keine guten Restaurants.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['صفة', 'اسم'],
      helperLabelArabic: 'صفات وأسماء من قاموسك للتدرب على نفيها بـ kein مع الصفة',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أكمل الجملة بالصفة المناسبة بعد (kein) للاسم المحايد (das Problem):',
        sentenceWithBlank: 'Das ist wirklich kein ___ Problem.',
        options: ['groß', 'große', 'großer', 'großes'],
        correctIndex: 3,
        explanationArabic: 'das Problem محايد وفي حالة الرفع بعد kein تأخذ الصفة -es: kein großes Problem.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'اختر التصريف الصحيح بعد (keine) مع الاسم الجمع (die Fehler):',
        sentenceWithBlank: 'Sie macht beim Sprechen fast keine ___ Fehler mehr.',
        options: ['große', 'großen', 'großes', 'großer'],
        correctIndex: 1,
        explanationArabic: 'بعد keine في الجمع تأخذ الصفة دائماً -en: keine großen Fehler.',
      },
    ],
  },

  {
    id: 'a2_47_komparativ_a2',
    order: 47,
    level: 'A2',
    category: 'adjektive',
    titleArabic: 'صيغة المقارنة',
    titleGerman: 'Komparativ',
    summaryArabic: 'نكوّن صيغة المقارنة (أكبر، أجمل، أسرع) بإضافة -er إلى الصفة، مع وضع Umlaut في عدد محدد من الصفات ذات المقطع الواحد، وإضافة نهاية الإعراب عند وضعها قبل الاسم!',
    keyFormula: 'صفة + -er  (+ Umlaut في صفات قصيرة شائعة)  |  قبل الاسم: الصفة في Komparativ + نهاية التصريف (ein schnelleres Auto)',
    explanationPoints: [
      {
        heading: 'التكوين الأساسي وتغييرات الهجاء والـ Umlaut',
        body: 'القاعدة العامة: klein → kleiner، schnell → schneller. 1) كثير من الصفات ذات المقطع الواحد بحروف a, o, u تأخذ Umlaut: alt → älter، groß → größer، jung → jünger، kalt → kälter، warm → wärmer، kurz → kürzer، lang → länger، stark → stärker، klug → klüger، gesund → gesünder. 2) الصفات المنتهية بـ -el تسقط الـ e قبل r: dunkel → dunkler، وكذا الصفات بـ -er بعد حرف علة مثل teuer → teurer.',
      },
      {
        heading: 'الجديد في A2: Komparativ قبل الاسم (الصفات الموصوفة)',
        body: 'في A1 نستخدم المقارنة غالباً كخبر (Mein Zimmer ist größer). في A2 نضع المقارنة قبل الاسم فتأخذ لاحقة -er ثم نهاية الإعراب المعتادة! مثال: Wir suchen eine größere Wohnung (نبحث عن شقة أكبر)، Er kauft einen schnelleren Computer (يشتري حاسوباً أسرع).',
      },
      {
        heading: 'كلمات تعزيز المقارنة',
        body: 'يمكن تقوية درجة المقارنة بكلمات مثل viel (بكثير) أو deutlich (بوضوح) أو etwas / ein bisschen (قليلاً): Heute ist es viel wärmer als gestern، Diese Tasche ist ein bisschen leichter.',
      },
    ],
    tables: [
      {
        titleArabic: 'أهم قواعد تكوين Komparativ وتصريفه قبل الاسم',
        headers: ['الصفة الأساسية', 'Komparativ (خبر)', 'Komparativ قبل اسم', 'ملاحظة'],
        rows: [
          [{ text: 'billig / modern' }, { text: 'billiger / moderner', highlight: true }, { text: 'ein billigeres Handy' }, { text: 'إضافة -er مباشرة' }],
          [{ text: 'alt / groß / kalt' }, { text: 'älter / größer / kälter', highlight: true }, { text: 'eine größere Wohnung' }, { text: 'Umlaut على a, o, u في مقطع واحد' }],
          [{ text: 'teuer / dunkel' }, { text: 'teurer / dunkler', highlight: true }, { text: 'ein teureres Hotel' }, { text: 'حذف e الوسطى قبل -er' }],
          [{ text: 'schnell (كصفة موصوفة)' }, { text: 'schneller' }, { text: 'mit dem schnelleren Zug', highlight: true }, { text: 'لاحقة المقارنة -er + نهاية الإعراب -en' }],
        ],
      },
    ],
    examples: [
      {
        german: 'In der Stadt sind die Wohnungen leider viel teurer als auf dem Land.',
        arabic: 'في المدينة الشقق للأسف أغلى بكثير مما هي عليه في الريف.',
        highlightToken: 'viel teurer',
        grammarNote: 'teuer تفقد الـ e الوسطى في المقارنة لتصبح teurer.',
      },
      {
        german: 'Ich möchte morgen einen längeren Spaziergang im kühleren Wald machen.',
        arabic: 'أود غداً القيام بنزهة أطول في الغابة الأكثر برودة.',
        highlightToken: 'einen längeren / im kühleren',
        grammarNote: 'lang → länger + نهاية النصب المذكر -en؛ kühl → kühler + نهاية الداتيف -en.',
        articleHint: 'der',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Mein Bruder ist alter als ich und sein Auto ist teuerer.',
        correct: 'Mein Bruder ist älter als ich und sein Auto ist teurer.',
        whyArabic: 'alt تأخذ Umlaut (älter)، و teuer تسقط الـ e الوسطى (teurer).',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['صفة'],
      helperLabelArabic: 'صفات من قاموسك لتحويلها إلى صيغة المقارنة Komparativ',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر صيغة المقارنة الصحيحة للصفة (dunkel - مظلم):',
        sentenceWithBlank: 'Im Winter wird es schon am Nachmittag ___ .',
        options: ['dunkeler', 'dünkler', 'dunkler', 'am dunkel'],
        correctIndex: 2,
        explanationArabic: 'الصفات المنتهية بـ -el تحذف الـ e قبل إضافة -er (بدون Umlaut): dunkler.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'أكمل الصفة المقارنة قبل الاسم المحايد (das Haus) في Akkusativ:',
        sentenceWithBlank: 'Die Familie sucht ein ___ Haus mit Garten.',
        options: ['größere', 'größeres', 'größer', 'größeren'],
        correctIndex: 1,
        explanationArabic: 'نكوّن Komparativ (größer) ثم نضيف نهاية التنكير المحايد -es: ein größeres Haus.',
      },
    ],
  },

  {
    id: 'a2_48_superlativ_a2',
    order: 48,
    level: 'A2',
    category: 'adjektive',
    titleArabic: 'صيغة التفضيل',
    titleGerman: 'Superlativ',
    summaryArabic: 'يُعبّر التفضيل (Superlativ) عن أعلى درجة في الصفة، وله شكلان: شكل خبري مع am ...-sten في نهاية الجملة، وشكل نعتي قبل الاسم مع أداة التعريف der/die/das ...-ste.',
    keyFormula: 'الخبر: am + صفة + -(e)sten  |  قبل الاسم: der / die / das + صفة + -(e)ste (+ نهاية التصريف)',
    explanationPoints: [
      {
        heading: 'القاعدة الصوتية لإضافة -esten بدلاً من -sten',
        body: 'نضيف عادةً -sten (schnell → am schnellsten)، لكن إذا انتهت الصفة بـ -d, -t, -s, -ß, -z, -sch, -x نضيف -e- لتسهيل النطق فتصبح -esten: kalt → am kältesten، alt → am ältesten، kurz → am kürzesten، heiß → am heißesten، frisch → am frischesten. الاستثناء المشهور: groß → am größten (بدون -e-!).',
      },
      {
        heading: 'الفرق الدقيق بين (am ...-sten) و (der/die/das ...-ste)',
        body: 'عندما تأتي الصفة في آخر الجملة كخبر أو ظرف للفعل، نستخدم صيغة am (تنتهي بـ -en دائماً): Dieses Buch ist am interessantesten / Sie läuft am schnellsten. أما عندما تأتي الصفة مباشرة قبل اسم، فنستبدل am بأداة التعريف المناسبة ونصرّف النهاية حسب الإعراب: Das ist das interessanteste Buch، Er wohnt in der größten Stadt.',
      },
      {
        heading: 'الصفات ذات Umlaut تحتفظ به في Superlativ أيضاً',
        body: 'نفس الصفات التي أخذت Umlaut في Komparativ تحتفظ به في Superlativ: jung → jünger → am jüngsten، stark → stärker → am stärksten، warm → wärmer → am wärmsten.',
      },
    ],
    tables: [
      {
        titleArabic: 'تكوين التفضيل (Superlativ) في الموقعين الخبري والنعتي',
        headers: ['الصفة', 'صيغة الخبر (am ...-sten)', 'صيغة قبل الاسم (der/die/das ...-ste)'],
        rows: [
          [{ text: 'klein / schön' }, { text: 'am kleinsten / am schönsten' }, { text: 'das kleinste Zimmer / die schönste Stadt', highlight: true }],
          [{ text: 'alt / kalt / kurz' }, { text: 'am ältesten / am kältesten / am kürzesten', highlight: true }, { text: 'der älteste Bruder (-este)' }],
          [{ text: 'groß (استثناء مهم)' }, { text: 'am größten', highlight: true }, { text: 'der größte Park', articleHint: 'der' }],
          [{ text: 'teuer / dunkel' }, { text: 'am teuersten / am dunkelsten' }, { text: 'die teuerste Uhr / der dunkelste Monat' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Der Juli ist oft der heißeste Monat des Jahres, aber im August ist es hier am schönsten.',
        arabic: 'شهر يوليو هو غالباً الشهر الأكثر حرارة في السنة، لكن في أغسطس يكون الجو هنا الأجمل.',
        highlightToken: 'der heißeste / am schönsten',
        grammarNote: 'heiß ينتهي بـ ß فأخذ -este؛ والصفة قبل الاسم تأخذ der ...-e، وفي الخبر am ...-sten.',
        articleHint: 'der',
      },
      {
        german: 'Wir haben im besten und günstigsten Restaurant der Altstadt gegessen.',
        arabic: 'أكلنا في أفضل وأرخص مطعم في البلدة القديمة.',
        highlightToken: 'im besten und günstigsten',
        grammarNote: 'في حالة Dativ (im = in dem) تأخذ صفة التفضيل قبل الاسم النهاية -en: günstigsten.',
        articleHint: 'das',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Das ist der großeste Berg in Deutschland.',
        correct: 'Das ist der größte Berg in Deutschland.',
        whyArabic: 'الصفة groß استثناء ولا تأخذ حرف e إضافياً في التفضيل: am größten / der größte.',
      },
      {
        wrong: 'Heute ist es am kaltsten.',
        correct: 'Heute ist es am kältesten.',
        whyArabic: 'كلمة kalt تنتهي بـ t وتأخذ Umlaut، لذلك نضيف -esten: am kältesten.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['صفة'],
      helperLabelArabic: 'صفات من قاموسك لتحويلها إلى صيغة التفضيل Superlativ',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر صيغة التفضيل الصحيحة للصفة (kurz - قصير) في الخبر:',
        sentenceWithBlank: 'Welcher Weg zum Bahnhof ist ___ ?',
        options: ['am kurzsten', 'am kürzsten', 'am kürzesten', 'der kürzesten'],
        correctIndex: 2,
        explanationArabic: 'kurz تأخذ Umlaut وتنتهي بـ z، لذلك نضيف -esten لتسهيل النطق: am kürzesten.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'اختر التفضيل الصحيح قبل الاسم المؤنث (die Sprache) في الرفع:',
        sentenceWithBlank: 'Für mich ist Deutsch ___ Sprache Europas.',
        options: ['am interessantesten', 'die interessanteste', 'der interessanteste', 'das interessanteste'],
        correctIndex: 1,
        explanationArabic: 'الصفة جاءت قبل الاسم المؤنث die Sprache مباشرة، فنستخدم die interessanteste بدون am.',
      },
    ],
  },

  {
    id: 'a2_49_unregelmaessige_steigerung',
    order: 49,
    level: 'A2',
    category: 'adjektive',
    titleArabic: 'المقارنة والتفضيل غير المنتظم',
    titleGerman: 'Unregelmäßige Steigerung',
    summaryArabic: 'مجموعة صغيرة ومهمة جداً من الصفات والظروف تتغير جذورها كلياً في المقارنة والتفضيل ولا تتبع قاعدة إضافة -er / -sten القياسية.',
    keyFormula: 'gut → besser → am besten  |  viel → mehr → am meisten  |  gern → lieber → am liebsten  |  hoch → höher → am höchsten  |  nah → näher → am nächsten',
    explanationPoints: [
      {
        heading: 'الصفات الثلاث الشاذة جذرياً (gut, viel, gern)',
        body: 'هذه الثلاثة أساسية في كل محادثة A2: 1) gut (جيد) → besser (أفضل) → am besten / der beste (الأفضل). 2) viel (كثير) → mehr (أكثر، ولا تتصرف قبل الاسم: mehr Zeit) → am meisten / die meisten (الأغلب/الأكثر). 3) gern (بسرور/يحب) → lieber (يفضّل) → am liebsten (الأحب إليه).',
      },
      {
        heading: 'تغيرات إملائية خاصة: hoch و nah',
        body: '1) الصفة hoch (عالي) تفقد حرف c في المقارنة وعندما تُصرَّف قبل الاسم: ein hohes Haus، في المقارنة: höher، وفي التفضيل يعود الـ c: am höchsten / der höchste Berg! 2) الصفة nah (قريب) تأخذ Umlaut وتُغير h إلى ch في التفضيل: nah → näher → am nächsten / die nächste Straße.',
      },
      {
        heading: 'تذكّر تصريف besser و höher و nächst- قبل الاسم',
        body: 'قبل الاسم تأخذ هذه الأشكال نهايات التصريف العادية: ein besseres Handy (هاتف أفضل)، im nächsten Monat (في الشهر القادم)، die meisten Leute (معظم الناس).',
      },
    ],
    tables: [
      {
        titleArabic: 'جدول المقارنة والتفضيل غير المنتظم الكامل لـ A2',
        headers: ['Positiv (الأصل)', 'Komparativ (المقارنة)', 'Superlativ (الخبر)', 'Superlativ (قبل الاسم)'],
        rows: [
          [{ text: 'gut (جيد)' }, { text: 'besser', highlight: true }, { text: 'am besten', highlight: true }, { text: 'der / die / das beste' }],
          [{ text: 'viel (كثير)' }, { text: 'mehr (ثابتة)', highlight: true }, { text: 'am meisten', highlight: true }, { text: 'die meisten (معظم)' }],
          [{ text: 'gern (يحب/بسرور)' }, { text: 'lieber', highlight: true }, { text: 'am liebsten', highlight: true }, { text: '— (ظرف غالباً)' }],
          [{ text: 'hoch (مرتفع)' }, { text: 'höher (بدون c!)', highlight: true }, { text: 'am höchsten', highlight: true }, { text: 'der / die / das höchste' }],
          [{ text: 'nah (قريب)' }, { text: 'näher', highlight: true }, { text: 'am nächsten', highlight: true }, { text: 'der / die / das nächste' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Ich trinke gern Tee, aber Kaffee trinke ich noch lieber, und am liebsten trinke ich Kakao.',
        arabic: 'أحب شرب الشاي، لكنني أفضل القهوة أكثر، وأكثر ما أحب شربه هو الكاكاو.',
        highlightToken: 'gern / lieber / am liebsten',
        grammarNote: 'تدرج التفضيلات الشخصية باستخدام الظرف الشاذ gern.',
      },
      {
        german: 'Die Zugspitze ist der höchste Berg Deutschlands, und die nächste Station ist Garmisch.',
        arabic: 'تسوغشبيتسه هي أعلى قمة في ألمانيا، وأقرب محطة هي غارميش.',
        highlightToken: 'der höchste / die nächste',
        grammarNote: 'hoch → höchste (مع c)، و nah → nächste (مع ch).',
        articleHint: 'der',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Dieses Restaurant ist guter als das andere.',
        correct: 'Dieses Restaurant ist besser als das andere.',
        whyArabic: 'لا وجود لكلمة guter في المقارنة؛ الصيغة الشاذة من gut هي besser.',
      },
      {
        wrong: 'Das Gebäude ist hocher als der Turm.',
        correct: 'Das Gebäude ist höher als der Turm.',
        whyArabic: 'في المقارنة يسقط حرف c من hoch وتأخذ Umlaut لتصبح höher.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['صفة', 'ظرف'],
      keywords: ['gut', 'viel', 'gern', 'hoch', 'nah'],
      helperLabelArabic: 'الصفات والظروف ذات التصريف غير المنتظم في قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أكمل المقارنة للصفة (hoch) في الجملة:',
        sentenceWithBlank: 'Die Mieten in München sind ___ als in Leipzig.',
        options: ['hocher', 'höcher', 'höher', 'am höchsten'],
        correctIndex: 2,
        explanationArabic: 'المقارنة من hoch هي höher (بإسقاط c وإضافة Umlaut).',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'اختر الكلمة الصحيحة للتعبير عن «معظم الطلاب»:',
        sentenceWithBlank: 'Die ___ Studenten wohnen in einer WG.',
        options: ['mehren', 'meisten', 'vielsten', 'besten'],
        correctIndex: 1,
        explanationArabic: 'التفضيل من viel قبل اسم جمع معرف هو die meisten.',
      },
    ],
  },

  {
    id: 'a2_50_vergleiche_als',
    order: 50,
    level: 'A2',
    category: 'adjektive',
    titleArabic: 'المقارنة باستخدام als',
    titleGerman: 'Vergleiche mit als',
    summaryArabic: 'نستخدم أداة المقارنة als دائماً عندما يوجد اختلاف أو تفاضل بين طرفين، سواء مع صيغة المقارنة (Komparativ) أو مع كلمات الاختلاف مثل anders.',
    keyFormula: 'Komparativ + als  (أو anders + als)  ←  نستخدم als عند وجود فرق، ولا نستخدم wie أبداً بعد Komparativ!',
    explanationPoints: [
      {
        heading: 'القاعدة الحديدية: بعد Komparativ يأتي als دائماً',
        body: 'في كثير من اللهجات العامية يُخلط بين wie و als، لكن في الألمانية القياسية الفصحى (وفي امتحانات A2 وما فوق): إذا كانت الصفة في Komparativ (schneller, älter, besser, mehr)، فالأداة الإجبارية هي als: Berlin ist größer als Hamburg.',
      },
      {
        heading: 'مقارنة الأفعال والجمل الكاملة بـ als',
        body: 'يمكن أن يأتي بعد als اسم، أو ضمير (في نفس حالة الطرف الأول غالباً: Du bist größer als ich)، أو عبارة زمنية (Heute ist es wärmer als gestern)، أو حتى جملة فرعية مع als gedacht / als erwartet: Das Examen war leichter, als ich gedacht habe.',
      },
      {
        heading: 'المقارنة بالاختلاف (anders als)',
        body: 'كلمة anders (مختلف) تتبعها als أيضاً لأنها تعبر عن اختلاف وليس تساوٍ: Er spricht heute anders als früher (يتحدث اليوم بشكل مختلف عن السابق).',
      },
    ],
    tables: [
      {
        titleArabic: 'نماذج المقارنة بالاختلاف باستخدام als',
        headers: ['نوع المقارنة', 'التركيب', 'المثال'],
        rows: [
          [{ text: 'اسم مع اسم / ضمير' }, { text: 'Komparativ + als + اسم/ضمير', highlight: true }, { text: 'Mein Bruder ist zwei Jahre jünger als ich.' }],
          [{ text: 'مع الزمن أو المكان' }, { text: 'Komparativ + als + ظرف', highlight: true }, { text: 'Im Sommer gibt es hier mehr Touristen als im Winter.' }],
          [{ text: 'تعبير الاختلاف' }, { text: 'anders + als', highlight: true }, { text: 'Alles kam ganz anders als geplant.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Mit dem Schnellzug braucht man nach Köln weniger Zeit als mit dem Auto.',
        arabic: 'بالقطار السريع يحتاج المرء إلى كولونيا وقتاً أقل مما يحتاجه بالسيارة.',
        highlightToken: 'weniger ... als',
        grammarNote: 'weniger صيغة مقارنة تفيد النقص، لذا تلتزم بـ als (ومقارنة حرفي الجر mit).',
      },
      {
        german: 'Diese Übung ist viel einfacher, als ich zuerst dachte.',
        arabic: 'هذا التمرين أسهل بكثير مما ظننتُ في البداية.',
        highlightToken: 'einfacher, als',
        grammarNote: 'جاء بعد als جملة كاملة، فوضعت فاصلة قبل als وذهب الفعل dachte إلى النهاية.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Mein neues Zimmer ist heller wie mein altes Zimmer.',
        correct: 'Mein neues Zimmer ist heller als mein altes Zimmer.',
        whyArabic: 'مع صيغة المقارنة (heller) نستخدم als دائماً وليس wie.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['صفة', 'أداة_ربط'],
      helperLabelArabic: 'صفات من قاموسك للمقارنة بينها باستخدام als',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر أداة المقارنة الصحيحة:',
        sentenceWithBlank: 'Im August ist das Wetter meist wärmer ___ im Mai.',
        options: ['wie', 'als', 'so', 'ob'],
        correctIndex: 1,
        explanationArabic: 'بسبب وجود صيغة المقارنة wärmer، الأداة الصحيحة هي als.',
      },
      {
        id: 'ex2',
        type: 'reorder',
        promptArabic: 'رتّب جملة المقارنة التالية:',
        arabicMeaning: 'اللغة الألمانية ليست أصعب من لغات أخرى.',
        tokens: ['Deutsch', 'ist', 'nicht', 'schwieriger', 'als', 'andere', 'Sprachen.'],
        correctSentence: 'Deutsch ist nicht schwieriger als andere Sprachen.',
        explanationArabic: 'تأتي صيغة المقارنة schwieriger متبوعةً مباشرة بأداة المقارنة als.',
      },
    ],
  },

  {
    id: 'a2_51_vergleiche_wie',
    order: 51,
    level: 'A2',
    category: 'adjektive',
    titleArabic: 'المقارنة باستخدام wie',
    titleGerman: 'Vergleiche mit wie',
    summaryArabic: 'نستخدم الأداة wie للتعبير عن التطابق أو التشابه بين طرفين مع الصفة في حالتها الأساسية (Positiv)، أو لتشبيه فعل أو حال بأمر آخر.',
    keyFormula: '(genau)so + Positiv (الصفة الأصلية) + wie  |  فعل + wie + اسم/ضمير  (لا يأتي Komparativ أبداً مع wie)',
    explanationPoints: [
      {
        heading: 'الفرق الحاسم بين wie و als',
        body: 'wie تعني التساوي والتشابه (=)، بينما als تعني الاختلاف والمفاضلة (≠ / > / <). لذلك لا تُضاف -er للصفة قبل wie أبداً: Maria ist genauso klug wie Lukas (ماريا ذكية تماماً مثل لوكاس).',
      },
      {
        heading: 'التشبيه بدون صفة (كما / مثل)',
        body: 'تُستخدم wie أيضاً للتشبيه المباشر بالأسماء أو الظروف: Er schwimmt wie ein Fisch (يسبح كالسمكة)، Mach es bitte so wie gestern (افعلها كما بالأمس)، Ich fühle mich wie zu Hause (أشعر وكأنني في بيتي).',
      },
      {
        heading: 'حالة الضمير أو الاسم بعد wie',
        body: 'يأخذ الاسم أو الضمير بعد wie نفس الحالة الإعرابية للطرف الذي يُقارن به! إذا قارنت الفاعل: Du bist so groß wie ich (Nominativ). وإذا قارنت المفعول به: Ich mag dich genauso gern wie ihn (Akkusativ).',
      },
    ],
    tables: [
      {
        titleArabic: 'أنماط استخدام أداة التشبيه والمقارنة wie',
        headers: ['الاستخدام', 'التركيب', 'المثال'],
        rows: [
          [{ text: 'تساوي في الصفة' }, { text: 'so + Positiv + wie', highlight: true }, { text: 'Der Pullover ist so weich wie Wolle.' }],
          [{ text: 'تطابق كامل في الصفة' }, { text: 'genauso / ebenso + Positiv + wie', highlight: true }, { text: 'Der Zug ist genauso schnell wie das Auto.' }],
          [{ text: 'تشبيه بالاسم' }, { text: 'فعل + wie + اسم', highlight: true }, { text: 'Sie singt wie eine Profisängerin.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Dieser rote Mantel kostet genau so viel wie der schwarze Mantel.',
        arabic: 'هذا المعطف الأحمر يكلف تماماً مثل المعطف الأسود.',
        highlightToken: 'genau so viel wie',
        grammarNote: 'viel في حالتها الأساسية (Positiv) مع wie للتعبير عن تساوي السعر.',
        articleHint: 'der',
      },
      {
        german: 'Heute arbeitet das System genauso stabil wie gestern.',
        arabic: 'اليوم يعمل النظام باستقرار تام مثل أمس.',
        highlightToken: 'genauso stabil wie',
        grammarNote: 'الصفة stabil بقيت في شكلها الأساسي مع genauso ... wie.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Mein Koffer ist so schwerer wie dein Koffer.',
        correct: 'Mein Koffer ist so schwer wie dein Koffer.',
        whyArabic: 'مع wie نستخدم الصفة الأساسية (schwer) بدون إضافة -er.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['صفة', 'أداة_ربط'],
      helperLabelArabic: 'صفات من قاموسك لاستخدامها في جمل التساوي بـ wie',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر الأداة المناسبة للتعبير عن التشابه والتساوي:',
        sentenceWithBlank: 'Dein neues Zimmer ist genauso hell ___ das Wohnzimmer.',
        options: ['als', 'wie', 'denn', 'ob'],
        correctIndex: 1,
        explanationArabic: 'مع genauso والصفة في شكلها الأساسي (hell) نستخدم wie.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'أكمل الجملة التشبيهية بحالة الضمير الصحيحة (تطابق الفاعل):',
        sentenceWithBlank: 'Meine Schwester spricht so fließend Deutsch wie ___ .',
        options: ['mich', 'mir', 'ich', 'mein'],
        correctIndex: 2,
        explanationArabic: 'المقارنة هنا بين فاعلين (Meine Schwester و ich)، لذلك يأتي الضمير في Nominativ: ich.',
      },
    ],
  },

  {
    id: 'a2_52_so_wie',
    order: 52,
    level: 'A2',
    category: 'adjektive',
    titleArabic: 'التعبير عن التساوي',
    titleGerman: 'So … wie',
    summaryArabic: 'يُستخدم القالب (so ... wie) ومشتقاته (genauso ... wie / nicht so ... wie) للتعبير الدقيق عن التساوي في الدرجة أو نفي التساوي بطريقة مهذبة بديلة عن المقارنة المباشرة.',
    keyFormula: 'التساوي: (genau)so + صفة (Positiv) + wie  |  عدم التساوي: nicht so + صفة (Positiv) + wie',
    explanationPoints: [
      {
        heading: 'التساوي المثبت: so ... wie و genauso / ebenso ... wie',
        body: 'نضع بين so و wie الصفة أو الظرف في حالته الأساسية (Positiv). وللتأكيد على التطابق التام، نضيف genau أو eben قبل so في كلمة واحدة غالباً: genauso (تماماً مثل) أو ebenso (كذلك مثل): Der Kaffee schmeckt genauso gut wie im Café.',
      },
      {
        heading: 'التعبير عن عدم التساوي بأسلوب لطيف: nicht so ... wie',
        body: 'غالباً ما يفضل الألمان قول «ليست باهظة مثل...» بدل «أرخص من...»: Diese Stadt ist nicht so laut wie Berlin (هذه المدينة ليست صاخبة مثل برلين). هنا نبقى أيضاً مع الصفة الأساسية ومع الأداة wie (وليس als!).',
      },
      {
        heading: 'أحياناً تعادل nicht so ... wie جملة Komparativ + als',
        body: 'المعنى متكافئ بين الجملتين: Köln ist nicht so groß wie Berlin = Berlin ist größer als Köln (أو Köln ist kleiner als Berlin). انتبه لوضع الصفة الأساسية مع wie في الأولى، وKomparativ مع als في الثانية.',
      },
    ],
    tables: [
      {
        titleArabic: 'تنويعات قالب التساوي وعدم التساوي (so … wie)',
        headers: ['القالب', 'الدلالة', 'مثال تطبيقي'],
        rows: [
          [{ text: 'so + صفة + wie', highlight: true }, { text: 'تساوي عادي' }, { text: 'Er ist so alt wie mein Bruder.' }],
          [{ text: 'genauso / ebenso + صفة + wie', highlight: true }, { text: 'تطابق تام (100%)' }, { text: 'Das Taxi ist genauso teuer wie früher.' }],
          [{ text: 'nicht so + صفة + wie', highlight: true }, { text: 'عدم تساوي (أقل درجة)' }, { text: 'Der Film war nicht so gut wie das Buch.' }],
          [{ text: 'doppelt / halb so + صفة + wie', highlight: true }, { text: 'مضاعفة أو نصف' }, { text: 'Diese Tasche ist doppelt so schwer wie meine.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Die Prüfung war diesmal nicht so schwierig wie im letzten Semester.',
        arabic: 'لم يكن الامتحان هذه المرة صعباً مثل الفصل الدراسي الماضي.',
        highlightToken: 'nicht so schwierig wie',
        grammarNote: 'nicht so + Positiv (schwierig) + wie تنفي التساوي وتفيد أنه كان أسهل.',
        articleHint: 'die',
      },
      {
        german: 'Meine neue Wohnung ist fast doppelt so groß wie die alte.',
        arabic: 'شقتي الجديدة مساحتها ضعف مساحة الشقة القديمة تقريباً.',
        highlightToken: 'doppelt so groß wie',
        grammarNote: 'مع المضاعفة doppelt so نستخدم أيضاً الصفة الأساسية (groß) و wie.',
        articleHint: 'die',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Der Bus ist nicht so schnell als die U-Bahn.',
        correct: 'Der Bus ist nicht so schnell wie die U-Bahn.',
        whyArabic: 'بوجود التركيب so ... تكون الأداة المرافقة دائماً wie حتى مع النفي (nicht so ... wie).',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['صفة'],
      helperLabelArabic: 'صفات من قاموسك للتدرب على قوالب التساوي وعدم التساوي',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أكمل جملة عدم التساوي بالقالب الصحيح:',
        sentenceWithBlank: 'Im Herbst ist die Sonne nicht ___ warm ___ im Juli.',
        options: ['als / wie', 'so / wie', 'mehr / als', 'so / als'],
        correctIndex: 1,
        explanationArabic: 'القالب القياسي لنفي التساوي هو nicht so + Positiv + wie.',
      },
      {
        id: 'ex2',
        type: 'reorder',
        promptArabic: 'رتّب جملة التساوي التالية:',
        arabicMeaning: 'العمل اليوم تماماً بنفس متعة الأمس.',
        tokens: ['Die', 'Arbeit', 'macht', 'heute', 'genauso', 'viel', 'Spaß', 'wie', 'gestern.'],
        correctSentence: 'Die Arbeit macht heute genauso viel Spaß wie gestern.',
        explanationArabic: 'يتوسط التعبير genauso viel Spaß القالب قبل wie gestern.',
      },
    ],
  },
];
