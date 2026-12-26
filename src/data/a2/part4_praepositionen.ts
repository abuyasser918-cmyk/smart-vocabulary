import type { GrammarLesson } from '../../types/grammar';

export const A2_PART4_LESSONS: GrammarLesson[] = [
  // ==================== SECTION 6: PRÄPOSITIONEN (12) ====================
  {
    id: 'a2_53_wechselpraepositionen_a2',
    order: 53,
    level: 'A2',
    category: 'praepositionen',
    titleArabic: 'حروف الجر ثنائية الحالة',
    titleGerman: 'Wechselpräpositionen',
    summaryArabic: 'في مستوى A2 ندمج الحروف التسعة ثنائية الحالة مع أزواج الأفعال الموضعية والحركية (stehen/stellen, liegen/legen, sitzen/setzen, hängen) لنميّز بدقة بين النصب والداتيف.',
    keyFormula: 'حركة / وضع الشيء (Wohin?) → Akkusativ (stellen, legen, setzen, hängen)  |  سكون / بقاء (Wo?) → Dativ (stehen, liegen, sitzen, hängen)',
    explanationPoints: [
      {
        heading: 'الحروف التسعة التي تأخذ الحالتين',
        body: 'an, auf, hinter, in, neben, über, unter, vor, zwischen. هذه الحروف التسعة لا تنتمي لداتيف فقط ولا لأكوزاتيف فقط، بل يتحدد إعرابها من نوع الفعل في الجملة.',
      },
      {
        heading: 'الأزواج الفعلية الأربعة الحاسمة في A2',
        body: '1) stellen (يضع عمودياً ← Akk) مقابل stehen (يقف ثابتاً ← Dat). 2) legen (يضع أفقياً ← Akk) مقابل liegen (موضوع أفقياً ← Dat). 3) setzen (يُجلس ← Akk) مقابل sitzen (يجلس ← Dat). 4) hängen (يُعلّق بحركة ← Akk، تصريفه: hängte – gehängt) مقابل hängen (معلّق بثبات ← Dat، تصريفه: hing – gehangen!). لاحظ أيضاً: stecken يغرس/مغروس في الجهتين.',
      },
      {
        heading: 'الاختصارات المندمجة في الحالتين',
        body: 'في Akkusativ ندمج: ans (an das), aufs (auf das), ins (in das). وفي Dativ ندمج: am (an dem), im (in dem). مثال: Ich lege das Heft ins Regal (Akk)، الآن Das Heft liegt im Regal (Dat).',
      },
    ],
    tables: [
      {
        titleArabic: 'أزواج الأفعال مع الحروف ثنائية الحالة (Akkusativ مقابل Dativ)',
        headers: ['المعنى', 'فعل الحركة (Wohin? → Akkusativ)', 'فعل السكون (Wo? → Dativ)', 'الماضي Perfekt (الحركة / السكون)'],
        rows: [
          [{ text: 'عمودي (يوقف / يقف)' }, { text: 'Ich stelle die Flasche auf den Tisch.', articleHint: 'der', highlight: true }, { text: 'Die Flasche steht auf dem Tisch.', articleHint: 'der', highlight: true }, { text: 'hat gestellt / hat gestanden' }],
          [{ text: 'أفقي (يضع / يستلقي)' }, { text: 'Ich lege das Buch auf das Bett.', articleHint: 'das', highlight: true }, { text: 'Das Buch liegt auf dem Bett.', articleHint: 'das', highlight: true }, { text: 'hat gelegt / hat gelegen' }],
          [{ text: 'جلوس (يُجلس / يجلس)' }, { text: 'Sie setzt das Kind auf den Stuhl.', articleHint: 'der' }, { text: 'Das Kind sitzt auf dem Stuhl.', articleHint: 'der' }, { text: 'hat gesetzt / hat gesessen' }],
          [{ text: 'تعليق (يُعلق / معلّق)' }, { text: 'Er hängt das Bild an die Wand.', articleHint: 'die', highlight: true }, { text: 'Das Bild hängt an der Wand.', articleHint: 'die', highlight: true }, { text: 'hat gehängt / hat gehangen' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Ich hänge meinen Mantel in den Schrank, und meine Tasche liegt schon auf dem Sofa.',
        arabic: 'أعلّق معطفي في الخزانة، وحقيبتي موضوعة بالفعل على الأريكة.',
        highlightToken: 'in den Schrank / auf dem Sofa',
        grammarNote: 'hängen هنا فعل حركة (Wohin? ← Akk: in den)، بينما liegen فعل سكون (Wo? ← Dat: auf dem).',
        articleHint: 'der',
      },
      {
        german: 'Die Kinder haben die Spielsachen unter das Bett gelegt, jetzt liegen sie unter dem Bett.',
        arabic: 'وضع الأطفال الألعاب تحت السرير، والآن هي موجودة تحت السرير.',
        highlightToken: 'unter das Bett / unter dem Bett',
        grammarNote: 'نفس حرف الجر unter تغيّر إعرابه من das إلى dem بتغيّر الفعل من legen إلى liegen.',
        articleHint: 'das',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich stelle die Vase auf dem Tisch.',
        correct: 'Ich stelle die Vase auf den Tisch.',
        whyArabic: 'الفعل stellen (يضع) يعبر عن حركة ونقل اتجاهي (Wohin?)، لذلك نستخدم Akkusativ (auf den Tisch).',
      },
      {
        wrong: 'Die Lampe hängt über den Esstisch.',
        correct: 'Die Lampe hängt über dem Esstisch.',
        whyArabic: 'هنا المصباح معلّق في مكانه بثبات (Wo?)، وليس شخصاً يعلقه الآن؛ فالحالة Dativ (dem).',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['فعل', 'حرف_جر'],
      keywords: ['stell', 'steh', 'leg', 'lieg', 'setz', 'sitz', 'häng'],
      helperLabelArabic: 'أفعال الموضع والحركة وحروف الجر من قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر الصيغة الصحيحة مع الفعل (legen - يضع أفقياً):',
        sentenceWithBlank: 'Er legt den Brief ___ .',
        options: ['auf dem Schreibtisch', 'auf den Schreibtisch', 'im Schreibtisch', 'am Schreibtisch'],
        correctIndex: 1,
        explanationArabic: 'legen فعل حركة واتجاه (Wohin?) ← نستخدم Akkusativ المذكر: auf den Schreibtisch.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'أكمل بالفعل الصحيح المناسب لـ (im Regal - Dativ):',
        sentenceWithBlank: 'Die alten Wörterbücher ___ schon seit Jahren im Regal.',
        options: ['stellen', 'legen', 'stehen', 'setzen'],
        correctIndex: 2,
        explanationArabic: 'وجود im (= in dem، أي Dativ) يعني حالة سكون (Wo?)، والكتب توصف غالباً بـ stehen (واقف) أو liegen (مستلقية)، وهنا stehen هو فعل السكون الوحيد بين الخيارات.',
      },
    ],
  },

  {
    id: 'a2_54_wo_und_wohin',
    order: 54,
    level: 'A2',
    category: 'praepositionen',
    titleArabic: 'التمييز بين الموقع والاتجاه',
    titleGerman: 'Wo und Wohin',
    summaryArabic: 'يُعد السؤال بـ Wo? (أين - موقع ثابت) و Wohin? (إلى أين - وجهة وحركة) البوصلة الأساسية لاختيار حرف الجر الصحيح والحالة الإعرابية الصحيحة معاً.',
    keyFormula: 'Wo? ← الموقع (in / an / bei / auf + Dativ)  |  Wohin? ← الاتجاه (nach / zu + Dativ  أو  in / an / auf + Akkusativ)',
    explanationPoints: [
      {
        heading: 'خريطة الإجابة عن Wo? (سكون وموقع)',
        body: '• المدن والدول بدون أداة: in + اسم المدينة (in Berlin, in Ägypten). • الدول ذات الأداة: in + Dativ (in der Schweiz, in den USA). • الأماكن المغلقة والغرف: in + Dativ (im Büro, in der Küche). • الأشخاص والمهن والشركات: bei + Dativ (beim Arzt, bei Maria, bei BMW). • المسطحات والمؤسسات المفتوحة: auf + Dativ (auf dem Land, auf der Bank/Post) أو an + Dativ (am Meer, am Bahnhof).',
      },
      {
        heading: 'خريطة الإجابة عن Wohin? (وجهة واتجاه)',
        body: '• المدن والدول بدون أداة + الاتجاهات (links/rechts/oben/Hause): nach (nach Berlin, nach Deutschland, nach Hause). • الدول ذات الأداة: in + Akkusativ (in die Schweiz, in die Türkei, in die USA). • الأماكن المغلقة (الدخول إليها): in + Akkusativ (ins Kino, in die Schule). • الأشخاص والمحطات والوصول للحدود: zu + Dativ (zum Arzt, zur Post, zum Bahnhof). • السواحل والمياه: an + Akkusativ (ans Meer, an den See).',
      },
      {
        heading: 'الاختلاف الدقيق بين zu + Dativ و in + Akkusativ',
        body: 'نستخدم zu + Dativ عندما نقصد التوجه نحو مبنى أو هدف أو شخص (zum Supermarkt, zur Arbeit, zum Bahnhof)، ونستخدم in + Akkusativ عند التأكيد على الدخول إلى داخل المكان (in den Supermarkt hineingehen, ins Bett).',
      },
    ],
    tables: [
      {
        titleArabic: 'الدليل السريع لحروف الجر المكانية: Wo? مقابل Wohin?',
        headers: ['نوع الوجهة / المكان', 'Wo? (أين - موقع)', 'Wohin? (إلى أين - اتجاه)', 'Woher? (من أين)'],
        rows: [
          [{ text: 'مدن ودول بلا أداة' }, { text: 'in Berlin / in Italien', highlight: true }, { text: 'nach Berlin / nach Italien', highlight: true }, { text: 'aus Berlin / aus Italien' }],
          [{ text: 'دول بأداة (die Schweiz / die USA)' }, { text: 'in der Schweiz / in den USA' }, { text: 'in die Schweiz / in die USA', highlight: true }, { text: 'aus der Schweiz / aus den USA' }],
          [{ text: 'أشخاص ومهن (Arzt / Oma)' }, { text: 'beim Arzt / bei Oma', highlight: true }, { text: 'zum Arzt / zu Oma', highlight: true }, { text: 'vom Arzt / von Oma' }],
          [{ text: 'البيت (Hause)' }, { text: 'zu Hause', highlight: true }, { text: 'nach Hause', highlight: true }, { text: 'von zu Hause' }],
          [{ text: 'ماء / شاطئ (Meer / See)' }, { text: 'am Meer / am See' }, { text: 'ans Meer / an den See' }, { text: 'vom Meer / vom See' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Am Samstag fahre ich nach Köln zu meinem Onkel und übernachte dort bei ihm.',
        arabic: 'يوم السبت أسافر إلى كولونيا إلى عمي وأبيت هناك عنده.',
        highlightToken: 'nach Köln / zu meinem Onkel / bei ihm',
        grammarNote: 'مدينة (nach)، شخص بالاتجاه (zu + Dativ)، شخص في السكون (bei + Dativ).',
        articleHint: 'der',
      },
      {
        german: 'Bist du noch zu Hause? – Nein, ich bin schon auf dem Weg nach Hause.',
        arabic: 'هل ما زلت في البيت؟ – لا، أنا بالفعل في طريقي إلى البيت.',
        highlightToken: 'zu Hause / nach Hause',
        grammarNote: 'zu Hause (Wo? = في البيت) مقابل nach Hause (Wohin? = إلى البيت).',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Im Sommer fliegen wir nach die Türkei.',
        correct: 'Im Sommer fliegen wir in die Türkei.',
        whyArabic: 'الدول التي تمتلك أداة تعريف مثل die Türkei و die Schweiz تأخذ in + Akkusativ وليس nach.',
      },
      {
        wrong: 'Ich gehe nach dem Arzt.',
        correct: 'Ich gehe zum Arzt.',
        whyArabic: 'مع الأشخاص والمهن في الاتجاه نستخدم zu + Dativ (= zum) وليس nach.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['حرف_جر', 'ظرف'],
      keywords: ['wo', 'wohin', 'nach', 'zu', 'bei', 'in', 'aus'],
      helperLabelArabic: 'حروف الجر وظروف المكان والاتجاه في قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر حرف الجر الصحيح للسفر إلى سويسرا (die Schweiz - دولة بأداة):',
        sentenceWithBlank: 'Nächsten Winter fahren wir ___ Schweiz zum Skifahren.',
        options: ['nach der', 'nach die', 'in die', 'in der'],
        correctIndex: 2,
        explanationArabic: 'die Schweiz دولة مؤنثة بأداة، ومع السفر إليها (Wohin?) نستخدم in + Akkusativ: in die Schweiz.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'أكمل السؤال وإجابته:',
        sentenceWithBlank: '___ bleibst du heute Abend? – Ich bleibe ___ Hause.',
        options: ['Wohin / nach', 'Wo / zu', 'Wo / nach', 'Wohin / zu'],
        correctIndex: 1,
        explanationArabic: 'الفعل bleiben يدل على السكون والموقع، فالسؤال بـ Wo? والإجابة بـ zu Hause.',
      },
    ],
  },

  {
    id: 'a2_55_lokale_praepositionen_a2',
    order: 55,
    level: 'A2',
    category: 'praepositionen',
    titleArabic: 'حروف جر المكان المتقدمة',
    titleGerman: 'Lokale Präpositionen',
    summaryArabic: 'في مستوى A2 نُضيف إلى حروف المكان الأساسية حروفاً أدق لوصف المسار والمحيط والحدود مثل: durch, um (... herum), an ... vorbei, bis zu, innerhalb, außerhalb.',
    keyFormula: 'durch + Akk (عبر)  |  um + Akk (حول)  |  an + Dat + vorbei (بمحاذاة/مروراً بـ)  |  innerhalb / außerhalb + Gen (داخل/خارج نطاق)',
    explanationPoints: [
      {
        heading: 'حروف الحركة والمسار في المدينة: durch، um، و an ... vorbei',
        body: '• durch + Akkusativ: العبور من داخل شيء (عبر النفق/الحديقة/الباب): Wir gehen durch den Park. • um + Akkusativ (+ herum): الدوران حول محيط شيء: Wir fahren um das Zentrum (herum). • an + Dativ + vorbei: المرور بجانب مبنى أو معلم دون دخوله: Sie gehen am Rathaus vorbei (يمرون أمام دار البلدية).',
      },
      {
        heading: 'bis zu + Dativ للوصول لنقطة محددة',
        body: 'بينما تأخذ bis وحدها أسماء المدن أو الجهات بدون أداة (bis Berlin, bis links)، نستخدم مع الأسماء المعرفة التركيب bis zu + Dativ: Der Bus fährt nur bis zum Hauptbahnhof / bis zur nächsten Kreuzung.',
      },
      {
        heading: 'داخل النطاق وخارجه: innerhalb و außerhalb + Genitiv',
        body: 'تُستخدم innerhalb (داخل حدود) و außerhalb (خارج حدود) لوصف حدود المدينة أو البناية أو المنطقة: Wir wohnen außerhalb der Stadt (خارج المدينة)، Innerhalb des Gebäudes darf man nicht rauchen.',
      },
    ],
    tables: [
      {
        titleArabic: 'حروف جر المكان المتقدمة في مستوى A2',
        headers: ['حرف الجر / التركيب', 'الحالة الإعرابية', 'المعنى', 'مثال'],
        rows: [
          [{ text: 'durch', highlight: true }, { text: 'Akkusativ' }, { text: 'عبر / من خلال' }, { text: 'Der Zug fährt durch den Tunnel.', articleHint: 'der' }],
          [{ text: 'um (... herum)', highlight: true }, { text: 'Akkusativ' }, { text: 'حول' }, { text: 'Alle sitzen um den runden Tisch.', articleHint: 'der' }],
          [{ text: 'an ... vorbei', highlight: true }, { text: 'Dativ' }, { text: 'مارّاً بـ / بجانب' }, { text: 'Fahren Sie an der Ampel vorbei!', articleHint: 'die' }],
          [{ text: 'bis zu', highlight: true }, { text: 'Dativ' }, { text: 'حتى (نقطة معينة)' }, { text: 'Ich gehe mit dir bis zur Haltestelle.', articleHint: 'die' }],
          [{ text: 'außerhalb / innerhalb', highlight: true }, { text: 'Genitiv' }, { text: 'خارج / داخل نطاق' }, { text: 'Das Hotel liegt außerhalb des Zentrums.', articleHint: 'das' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Gehen Sie hier durch die Unterführung, dann an der Post vorbei bis zur Kreuzung.',
        arabic: 'امشِ هنا عبر النفق الأرضي، ثم مرّ بجانب البريد حتى التقاطع.',
        highlightToken: 'durch die / an der Post vorbei / bis zur Kreuzung',
        grammarNote: 'جمع عملي لوصف الطريق باستخدام الحروف المتقدمة في A2.',
        articleHint: 'die',
      },
      {
        german: 'Viele Familien suchen heute eine günstige Wohnung außerhalb der Großstadt.',
        arabic: 'تبحث كثير من العائلات اليوم عن شقة مناسبة السعر خارج المدينة الكبرى.',
        highlightToken: 'außerhalb der Großstadt',
        grammarNote: 'die Großstadt مؤنث وفي Genitiv بعد außerhalb تأخذ der.',
        articleHint: 'die',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Gehen Sie an die Kirche vorbei.',
        correct: 'Gehen Sie an der Kirche vorbei.',
        whyArabic: 'التركيب an ... vorbei يدل على مرور بمحاذاة المكان (Wo?) ويأخذ دائماً حالة Dativ (an der Kirche vorbei).',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['حرف_جر', 'اسم'],
      helperLabelArabic: 'أسماء أماكن ومعالم وحروف جر من قاموسك لوصف الطريق',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أكمل وصف الطريق بالتركيب الصحيح بعد (an ... vorbei):',
        sentenceWithBlank: 'Sie fahren zuerst ___ großen Park vorbei.',
        options: ['am', 'an den', 'ans', 'auf dem'],
        correctIndex: 0,
        explanationArabic: 'an ... vorbei يأخذ Dativ، ومع المذكر der Park يصبح an dem = am.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'اختر التركيب الصحيح للوصول «حتى المطار (der Flughafen)»:',
        sentenceWithBlank: 'Diese S-Bahn fährt direkt ___ Flughafen.',
        options: ['bis den', 'bis zum', 'bis nach', 'bis am'],
        correctIndex: 1,
        explanationArabic: 'مع اسم معرف بالأداة نستخدم bis zu + Dativ ← bis zum Flughafen.',
      },
    ],
  },

  {
    id: 'a2_56_temporale_praepositionen_a2',
    order: 56,
    level: 'A2',
    category: 'praepositionen',
    titleArabic: 'حروف جر الزمان المتقدمة',
    titleGerman: 'Temporale Präpositionen',
    summaryArabic: 'في A2 نتقن استخدام حروف الجر الزمنية الدقيقة مثل in للمستقبل (خلال)، während (أثناء)، innerhalb (في غضون)، zwischen (بين)، ab (ابتداءً من)، و für (لمدة).',
    keyFormula: 'in + Dat (بعد مدة في المستقبل)  |  für + Akk (المدة المخططة)  |  während / innerhalb + Gen (أثناء / في غضون)',
    explanationPoints: [
      {
        heading: 'الفرق الزمني الدقيق بين in و vor و nach',
        body: '• in + Dativ (للمستقبل): «بعد / في غضون كذا من الآن»: In zwei Wochen fliegen wir (بعد أسبوعين من الآن). • vor + Dativ (للماضي): «قبل كذا من الآن»: Vor zwei Wochen waren wir dort (قبل أسبوعين). • nach + Dativ: «بعد حدث معين»: Nach dem Essen (بعد الأكل).',
      },
      {
        heading: 'المدة الزمنية: für مقابل lang / über / während',
        body: '• für + Akkusativ: تحدد مدة خطة أو إقامة محددة: Ich fahre für drei Tage nach Bonn (أذهب لبون لمدة ثلاثة أيام). • während + Genitiv: «أثناء / خلال» فترة أو حدث: Während des Unterrichts (أثناء الدرس)، Während der Ferien (خلال العطلة). • innerhalb + Genitiv: «في غضون حد أقصى»: Innerhalb einer Woche bekommen Sie eine Antwort.',
      },
      {
        heading: 'النطاقات الزمنية: zwischen، gegen، و um',
        body: '• um + Akkusativ: ساعة محددة بالضبط (um 8 Uhr). • gegen + Akkusativ: موعد تقريبي (gegen 8 Uhr = حوالي الثامنة). • zwischen + Dativ: بين وقتين (zwischen 14 und 16 Uhr).',
      },
    ],
    tables: [
      {
        titleArabic: 'حروف الجر الزمنية في مستوى A2 ودلالتها',
        headers: ['حرف الجر', 'الحالة', 'المعنى الزمني', 'مثال'],
        rows: [
          [{ text: 'in', highlight: true }, { text: 'Dativ' }, { text: 'بعد (فترة من الآن للمستقبل)' }, { text: 'Der Kurs beginnt in drei Tagen.' }],
          [{ text: 'für', highlight: true }, { text: 'Akkusativ' }, { text: 'لمدة (مخططة)' }, { text: 'Ich bleibe für einen Monat.' }],
          [{ text: 'während', highlight: true }, { text: 'Genitiv' }, { text: 'أثناء / خلال حدث' }, { text: 'Während der Arbeit trinke ich keinen Kaffee.' }],
          [{ text: 'innerhalb', highlight: true }, { text: 'Genitiv' }, { text: 'في غضون (قبل انتهاء المدة)' }, { text: 'Bitte zahlen Sie innerhalb von / einer Woche.' }],
          [{ text: 'gegen', highlight: true }, { text: 'Akkusativ' }, { text: 'حوالي (وقت تقريبي)' }, { text: 'Wir kommen gegen 19 Uhr an.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Während des Sommers fahren wir für zwei Wochen ans Meer.',
        arabic: 'أثناء الصيف نسافر لمدة أسبوعين إلى البحر.',
        highlightToken: 'Während des Sommers / für zwei Wochen',
        grammarNote: 'während يأخذ Genitiv (des Sommers)، و für يحدد المدة المستقبلية (لمدة أسبوعين).',
        articleHint: 'der',
      },
      {
        german: 'In einer Stunde startet der Zug, und ich bin gegen Mittag in München.',
        arabic: 'بعد ساعة ينطلق القطار، وسأكون في ميونخ حوالي الظهيرة.',
        highlightToken: 'In einer Stunde / gegen Mittag',
        grammarNote: 'in + Dativ للموعد القادم من لحظة الكلام، و gegen للوقت التقريبي.',
        articleHint: 'die',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich fliege in zwei Tagen für einem Jahr nach Deutschland.',
        correct: 'Ich fliege in zwei Tagen für ein Jahr nach Deutschland.',
        whyArabic: 'حرف الجر in الزمني يأخذ Dativ (in zwei Tagen)، لكن für يأخذ دائماً Akkusativ (für ein Jahr)!',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['حرف_جر', 'ظرف'],
      helperLabelArabic: 'حروف الجر وظروف الزمان في قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر حرف الجر المناسب لتحديد «لمدة أسبوع» في جملة خطة سفر:',
        sentenceWithBlank: 'Meine Eltern besuchen mich ___ eine Woche.',
        options: ['während', 'für', 'seit', 'vor'],
        correctIndex: 1,
        explanationArabic: 'للتعبير عن مدة مستقبلية أو مخططة في Akkusativ نستخدم für (eine Woche).',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'أكمل الجملة بحرف الجر الصحيح (أثناء الفيلم):',
        sentenceWithBlank: '___ des Films soll man das Handy ausschalten.',
        options: ['Für', 'Gegen', 'Während', 'Seit'],
        correctIndex: 2,
        explanationArabic: 'während + Genitiv (des Films) تعني «أثناء / خلال» الفيلم.',
      },
    ],
  },

  {
    id: 'a2_57_modale_praepositionen_a2',
    order: 57,
    level: 'A2',
    category: 'praepositionen',
    titleArabic: 'حروف جر الطريقة والوسيلة',
    titleGerman: 'Modale Präpositionen',
    summaryArabic: 'تُوضح حروف الجر المودالية «كيف؟» أو «بأي وسيلة أو مادة أو حالة؟» يتم الفعل، ومن أبرزها في A2: mit, ohne, durch, auf, aus, per, gegen.',
    keyFormula: 'mit + Dat (بواسطة/مع)  |  ohne + Akk (بدون)  |  durch + Akk (عن طريق/بوسيلة)  |  auf + Akk (على طريقة/لغة)',
    explanationPoints: [
      {
        heading: 'الوسيلة والأداة والطريقة: mit و per و durch',
        body: '• mit + Dativ: لوسائل النقل والأدوات والمرافقين (mit dem Bus, mit dem Messer, mit viel Geduld). • per + بدون أداة: للوسائل البريدية والإلكترونية (per E-Mail, per Post, per Überweisung). • durch + Akkusativ: لتوضيح كيفية حدوث النتيجة أو الوسيط (Durch viel Übung lernt man schnell = عبر الكثير من التدريب يتعلم المرء سريعاً).',
      },
      {
        heading: 'الحرمان والنفي المودالي: ohne + Akkusativ',
        body: 'يُستخدم ohne بدون أداة غالباً مع المفرد المجرد أو الجمع، أو بأداة مع الاسم المحدد: Ich trinke Kaffee ohne Zucker (بدون سكر)، Er geht ohne seinen Regenschirm los (بدون مظلته).',
      },
      {
        heading: 'اللغة والمادة: auf و aus',
        body: '• auf + اللغة (بدون أداة غالباً): auf Deutsch (بالألمانية)، auf Arabisch (بالعربية). كما نقول auf diese Weise (بهذه الطريقة). • aus + Dativ (لتحديد المادة المصنوع منها الشيء): Der Tisch ist aus Holz (الطاولة من الخشب)، Der Ring ist aus Gold.',
      },
    ],
    tables: [
      {
        titleArabic: 'أهم حروف الجر المودالية (الطريقة والوسيلة والمادة)',
        headers: ['حرف الجر', 'الحالة', 'الدلالة', 'مثال'],
        rows: [
          [{ text: 'mit', highlight: true }, { text: 'Dativ' }, { text: 'بواسطة / بـ (وسيلة، حال)' }, { text: 'Ich bezahle mit der Karte / mit Freude.' }],
          [{ text: 'ohne', highlight: true }, { text: 'Akkusativ' }, { text: 'بدون' }, { text: 'Ohne Brille kann ich nicht lesen.' }],
          [{ text: 'durch', highlight: true }, { text: 'Akkusativ' }, { text: 'بواسطة / من خلال (جهد/وسيلة)' }, { text: 'Durch diesen Kurs spreche ich besser.' }],
          [{ text: 'aus', highlight: true }, { text: 'Dativ' }, { text: 'مصنوع من (مادة)' }, { text: 'Die Jacke ist aus Leder.' }],
          [{ text: 'auf / per', highlight: true }, { text: 'Akk / بدون أداة' }, { text: 'بلغـة / عبر البريد أو الدفع' }, { text: 'Sagen Sie das bitte auf Deutsch! / per E-Mail' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Schicken Sie uns das Formular einfach per E-Mail oder mit der Post!',
        arabic: 'أرسلوا لنا الاستمارة ببساطة عبر البريد الإلكتروني أو بالبريد العادي!',
        highlightToken: 'per E-Mail / mit der Post',
        grammarNote: 'per تأتي عادةً بدون أداة مع البريد أو الدفع، بينما mit تأخذ Dativ (der Post).',
        articleHint: 'die',
      },
      {
        german: 'Diese Tasse ist aus Glas, und der Löffel ist aus Metall.',
        arabic: 'هذا الكوب من الزجاج، والملعقة من المعدن.',
        highlightToken: 'aus Glas / aus Metall',
        grammarNote: 'aus مع أسماء المواد لا يحتاج لأداة ويدل على المادة الخام.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Kannst du das in Deutsch erklären?',
        correct: 'Kannst du das auf Deutsch erklären?',
        whyArabic: 'للتعبير عن «بلغة ما» نستخدم حرف الجر auf في الألمانية: auf Deutsch, auf Englisch, auf Arabisch.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['حرف_جر', 'اسم'],
      helperLabelArabic: 'حروف الجر وأسماء المواد والوسائل من قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر حرف الجر الصحيح للتعبير عن المادة المصنوع منها المعطف (Leder - جلد):',
        sentenceWithBlank: 'Dieser elegante Mantel ist ___ echtem Leder.',
        options: ['von', 'aus', 'mit', 'durch'],
        correctIndex: 1,
        explanationArabic: 'لبيان المادة المصنوع منها الشيء نستخدم دائماً aus + Dativ.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'اختر حرف الجر المناسب أمام اسم اللغة:',
        sentenceWithBlank: 'Wie heißt dieses Wort ___ Deutsch?',
        options: ['in', 'mit', 'auf', 'nach'],
        correctIndex: 2,
        explanationArabic: 'مع اللغات نستخدم حرف الجر auf: auf Deutsch / auf Arabisch.',
      },
    ],
  },

  {
    id: 'a2_58_kausale_praepositionen',
    order: 58,
    level: 'A2',
    category: 'praepositionen',
    titleArabic: 'حروف جر السبب',
    titleGerman: 'Kausale Präpositionen',
    summaryArabic: 'تُعبّر حروف الجر السببية (Warum?) عن سبب وقوع الفعل في جملة بسيطة عبر اسم، ومن أبرزها في A2: wegen و trotz و aus و vor و dank.',
    keyFormula: 'wegen + Genitiv (بسبب)  |  aus + Dat (دافع نفسي/داخلي بدون أداة)  |  vor + Dat (تأثير شعور أو طقس لاإرادي)',
    explanationPoints: [
      {
        heading: '1) wegen + Genitiv (لسبب خارجي أو موضوعي)',
        body: 'يُستخدم wegen بكثرة لتوضيح سبب تأخر أو إلغاء أو قرار: Wegen des schlechten Wetters bleiben wir zu Hause (بسبب الطقس السيء نبقى في البيت)، Wegen einer Erkältung fehlt er heute. (في اللغة الدارجة قد تسمعه مع Dativ، لكن القاعدة السليمة في الكتابة والامتحان هي Genitiv).',
      },
      {
        heading: '2) aus + Dativ (الدافع الداخلي الواعي بدون أداة)',
        body: 'نستخدم aus (بسبب / بدافع من) مع مشاعر أو قرارات نابعة من داخل الشخص: aus Angst (بدافع الخوف)، aus Liebe (بدافع الحب)، aus Höflichkeit (من باب الأدب)، aus Zeitmangel (بسبب ضيق الوقت). انتبه: يأتي الاسم عادةً بدون أداة!',
      },
      {
        heading: '3) vor + Dativ (رد فعل جسدي أو نفسي لاإرادي) و dank (بفضل)',
        body: '• vor + Dativ (بدون أداة غالباً): عندما يسيطر الشعور على الإنسان فلا يستطيع التصرف: vor Müdigkeit einschlafen (ينام من شدة التعب)، vor Freude weinen (يبكي من الفرح)، vor Kälte zittern (يرتجف من البرد). • dank + Dativ/Genitiv: لسبب إيجابي («بفضل»): Dank Ihrer Hilfe habe ich die Prüfung bestanden.',
      },
    ],
    tables: [
      {
        titleArabic: 'التمييز الدقيق بين حروف جر السبب في مستوى A2',
        headers: ['حرف الجر', 'الحالة الإعرابية', 'نوع السبب', 'مثال'],
        rows: [
          [{ text: 'wegen', highlight: true }, { text: 'Genitiv' }, { text: 'سبب عام / خارجي (سلبي أو محايد)' }, { text: 'Wegen des Staus kam ich zu spät.', articleHint: 'der' }],
          [{ text: 'dank', highlight: true }, { text: 'Dativ / Genitiv' }, { text: 'سبب إيجابي (بفضل)' }, { text: 'Dank meiner Lehrerin verstehe ich das gut.', articleHint: 'die' }],
          [{ text: 'aus', highlight: true }, { text: 'Dativ (غالباً بلا أداة)' }, { text: 'دافع نفسي / قرار واعٍ' }, { text: 'Er half mir aus Freundschaft.' }],
          [{ text: 'vor', highlight: true }, { text: 'Dativ (غالباً بلا أداة)' }, { text: 'تأثير حسي / شعور لاإرادي مفاجئ' }, { text: 'Sie konnte vor Aufregung nicht schlafen.' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Wegen der Baustelle fährt die Straßenbahn heute eine andere Route.',
        arabic: 'بسبب أعمال البناء يسير الترام اليوم في مسار مختلف.',
        highlightToken: 'Wegen der Baustelle',
        grammarNote: 'die Baustelle مؤنث ← في Genitiv بعد wegen تصبح der Baustelle.',
        articleHint: 'die',
      },
      {
        german: 'Nach der langen Wanderung waren wir vor Hunger und Müdigkeit ganz still.',
        arabic: 'بعد المشي الطويل كنا صامتين تماماً من شدة الجوع والتعب.',
        highlightToken: 'vor Hunger und Müdigkeit',
        grammarNote: 'حالة جسدية غالبة لاإرادية نستخدم معها vor بدون أداة.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Wegen dem Sturm fällt das Konzert aus.',
        correct: 'Wegen des Sturms fällt das Konzert aus.',
        whyArabic: 'في الألمانية الفصحى والاختبارات يتطلب حرف الجر wegen حالة Genitiv (des Sturms).',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['حرف_جر', 'اسم'],
      helperLabelArabic: 'حروف الجر وأسماء الأسباب والمشاعر في قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر الصيغة الفصحى الصحيحة بعد حرف الجر السببي (wegen):',
        sentenceWithBlank: '___ muss der Flug verschoben werden.',
        options: ['Wegen dem Nebel', 'Wegen des Nebels', 'Wegen den Nebel', 'Wegen der Nebel'],
        correctIndex: 1,
        explanationArabic: 'der Nebel مذكر، وبعد wegen في حالة Genitiv يصبح des Nebels.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'اختر حرف الجر المناسب لتعبير «بفضل مساعدتك السريعة»:',
        sentenceWithBlank: '___ deiner schnellen Hilfe haben wir den Zug noch bekommen.',
        options: ['Wegen', 'Dank', 'Vor', 'Aus'],
        correctIndex: 1,
        explanationArabic: 'للسبب الإيجابي والامتنان نستخدم dank (بفضل).',
      },
    ],
  },

  {
    id: 'a2_59_seit_und_vor',
    order: 59,
    level: 'A2',
    category: 'praepositionen',
    titleArabic: 'منذ وقبل',
    titleGerman: 'Seit und vor',
    summaryArabic: 'يأخذ كل من seit و vor حالة Dativ، لكن الفارق الزمني بينهما جوهري: seit يدل على مدة بدأت في الماضي وما زالت مستمرة في الحاضر (لذا نستخدم المضارع!)، بينما vor يدل على نقطة منتهية في الماضي.',
    keyFormula: 'seit + Dativ + Präsens (مستمر حتى الآن)  |  vor + Dativ + Perfekt / Präteritum (نقطة ماضية انتهت)',
    explanationPoints: [
      {
        heading: '1) seit + Dativ: الماضي المستمر إلى الحاضر',
        body: 'في الألمانية، إذا بدأ الحدث في الماضي وما زال قائماً حتى اللحظة، لا نستخدم الماضي! نستخدم الزمن المضارع (Präsens) مع seit: Ich lerne seit einem Jahr Deutsch (أتعلم الألمانية منذ عام — وما زلت مستمراً الآن). ونسأل عنها بـ Seit wann? أو Wie lange?',
      },
      {
        heading: '2) vor + Dativ: نقطة زمنية في الماضي',
        body: 'يشير vor إلى لحظة وقعت قبل زمن الكلام وانتهت (أو كانت لحظة البداية كحدث ماضٍ)، لذلك يأتي الفعل في الماضي (Perfekt أو Präteritum): Vor einem Jahr bin ich nach Berlin gezogen (قبل عام انتقلت إلى برلين — حدث الانتقال تم وانتهى). ونسأل عنها بـ Wann?',
      },
      {
        heading: 'انتبه لتصريف الاسم الجمع بعد seit و vor: نهاية -n!',
        body: 'كلمات الزمن شائعة جداً في الجمع بعد seit و vor: Monat → Monaten، Jahr → Jahren، Tag → Tagen، Woche → Wochen، Stunde → Stunden. لأن كلا الحرفين يأخذ Dativ: seit drei Jahren، vor zwei Monaten، vor fünf Tagen.',
      },
    ],
    tables: [
      {
        titleArabic: 'المقارنة الحاسمة بين seit و vor في الزمن والإعراب',
        headers: ['المقارنة', 'seit (منذ)', 'vor (قبل)'],
        rows: [
          [{ text: 'السؤال المناسب' }, { text: 'Seit wann? / Wie lange?' }, { text: 'Wann?' }],
          [{ text: 'زمن الفعل المطلوب' }, { text: 'Präsens (المضارع — ما زال مستمراً)', highlight: true }, { text: 'Perfekt / Präteritum (الماضي — تم وانتهى)', highlight: true }],
          [{ text: 'الحالة الإعرابية' }, { text: 'Dativ (seit einem Monat / zwei Jahren)' }, { text: 'Dativ (vor einem Monat / zwei Jahren)' }],
          [{ text: 'مثال متقابل' }, { text: 'Ich wohne seit 2023 in Hamburg.', highlight: true }, { text: 'Ich bin 2023 / vor drei Jahren umgezogen.', highlight: true }],
        ],
      },
    ],
    examples: [
      {
        german: 'Vor sechs Monaten habe ich diese Stelle angefangen; seitdem arbeite ich hier sehr gern.',
        arabic: 'قبل ستة أشهر بدأت هذه الوظيفة؛ ومنذ ذلك الحين أعمل هنا بكل سرور.',
        highlightToken: 'Vor sechs Monaten habe ... / seitdem arbeite',
        grammarNote: 'البداية كانت حدثاً منتهياً (vor + Perfekt)، والاستمرار حتى اليوم يأخذ المضارع (arbeiten).',
        articleHint: 'der',
      },
      {
        german: 'Meine Tante lebt schon seit zwanzig Jahren in der Schweiz.',
        arabic: 'تعيش عمتي في سويسرا منذ عشرين عاماً بالفعل.',
        highlightToken: 'lebt ... seit zwanzig Jahren',
        grammarNote: 'ما زالت تعيش هناك الآن ← مضارع lebt مع Dativ الجمع Jahren.',
        articleHint: 'plural',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ich habe seit zwei Jahren in Köln gewohnt (إذا كنت لا تزال تسكن هناك الآن).',
        correct: 'Ich wohne seit zwei Jahren in Köln.',
        whyArabic: 'إذا كنت لا تزال تسكن في المدينة حتى اللحظة، يجب استخدام المضارع مع seit وليس Perfekt.',
      },
      {
        wrong: 'Vor zwei Tage habe ich mein Handy verloren.',
        correct: 'Vor zwei Tagen habe ich mein Handy verloren.',
        whyArabic: 'vor تأخذ Dativ، وفي الجمع يأخذ الاسم Tag النهاية -en ليصبح Tagen.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['حرف_جر', 'ظرف'],
      keywords: ['seit', 'vor'],
      helperLabelArabic: 'حروف وظروف زمنية في قاموسك',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر حرف الجر المناسب لزمن الفعل في الجملة (مضارع = مستمر حتى الآن):',
        sentenceWithBlank: 'Er spielt ___ seiner Kindheit Klavier.',
        options: ['vor', 'seit', 'für', 'bis'],
        correctIndex: 1,
        explanationArabic: 'بما أن الفعل spielt في المضارع والحالة متواصلة منذ الطفولة إلى اليوم، نستخدم seit.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'اختر الإعراب الصحيح للاسم (die Woche - مؤنث) بعد (vor):',
        sentenceWithBlank: '___ habe ich eine neue Brille gekauft.',
        options: ['Vor eine Woche', 'Vor einer Woche', 'Seit einer Woche', 'Vor einen Woche'],
        correctIndex: 1,
        explanationArabic: 'الفعل في الماضي (habe gekauft)، فالحرف المناسب هو vor، ومع Dativ المؤنث تصبح eine → einer.',
      },
    ],
  },

  {
    id: 'a2_60_ab_und_bis',
    order: 60,
    level: 'A2',
    category: 'praepositionen',
    titleArabic: 'ابتداءً من وحتى',
    titleGerman: 'Ab und bis',
    summaryArabic: 'يُحدد حرف الجر ab نقطة بداية في الحاضر أو المستقبل (ابتداءً من)، بينما يُحدد حرف الجر bis نقطة نهاية (حتى)، ولكل منهما قواعد إعرابية واستخدامية مهمة.',
    keyFormula: 'ab (نقطة البداية للحاضر/المستقبل) + Dat / Akk  |  bis (نقطة النهاية) + بدون أداة أو bis zu + Dativ',
    explanationPoints: [
      {
        heading: '1) ab: البداية من الآن أو من المستقبل',
        body: 'على عكس seit (الذي يبدأ من الماضي)، يُستخدم ab لبدء سريان قاعدة أو حدث من الحاضر أو المستقبل: Ab morgen (ابتداءً من الغد)، Ab Montag (من يوم الاثنين)، Ab sofort (من هذه اللحظة فوراً)، Ab 18 Jahren (ابتداءً من سن 18). إذا جاء بعده اسم بأداة يأخذ غالباً Dativ: ab dem 1. Mai / ab nächstem Monat.',
      },
      {
        heading: '2) bis: النهاية وحدود الوقت أو المكان',
        body: 'يُستخدم bis مع التوقيتات والأيام والشهور والمدن والأرقام بدون أداة مباشرة (تأخذ نظرياً Akkusativ لكن بدون أداة ظاهرة): bis morgen (حتى الغد)، bis Freitag، bis 17 Uhr، bis nächste Woche، bis Berlin.',
      },
      {
        heading: '3) متى يتحول bis إلى bis zu + Dativ؟',
        body: 'إذا تلا bis اسمٌ معرف بأداة تعريف (الاجتماع، نهاية الأسبوع، العطلة، المحطة)، لا يُترك bis وحده بل يُربط بـ zu + Dativ غالباً: bis zum Ende des Monats، bis zur Prüfung، bis zum Bahnhof!',
      },
    ],
    tables: [
      {
        titleArabic: 'استخدامات ab و bis في الزمان والمكان والأعمار',
        headers: ['حرف الجر', 'متى نستخدمه؟', 'أمثلة بدون أداة', 'أمثلة مع أداة تعريف'],
        rows: [
          [{ text: 'ab', highlight: true }, { text: 'نقطة انطلاق من الحاضر أو المستقبل' }, { text: 'ab sofort / ab Montag / ab 18 Jahren' }, { text: 'ab dem ersten April / ab nächster Woche (Dativ)', highlight: true }],
          [{ text: 'bis', highlight: true }, { text: 'نقطة انتهاء زمانية أو مكانية' }, { text: 'bis bald / bis 20 Uhr / bis München' }, { text: 'bis nächste Woche (Akk)' }],
          [{ text: 'bis zu', highlight: true }, { text: 'نقطة انتهاء قبل اسم بأداة تعريف' }, { text: '—' }, { text: 'bis zum Wochenende / bis zur Grenze (Dativ)', highlight: true }],
        ],
      },
    ],
    examples: [
      {
        german: 'Ab nächstem Montag hat das Schwimmbad wieder bis 21 Uhr geöffnet.',
        arabic: 'ابتداءً من الاثنين القادم سيكون المسبح مفتوحاً مجدداً حتى الساعة 21.',
        highlightToken: 'Ab nächstem Montag / bis 21 Uhr',
        grammarNote: 'ab للبدء المستقبلي (مع Dativ على الصفة: nächstem)، و bis للانتهاء.',
        articleHint: 'der',
      },
      {
        german: 'Ich muss diesen Bericht leider bis zum Freitagabend fertig schreiben.',
        arabic: 'يجب عليّ للأسف إنهاء كتابة هذا التقرير حتى مساء الجمعة.',
        highlightToken: 'bis zum Freitagabend',
        grammarNote: 'أضيف zu + dem (= zum) لأن Freitagabend معرّف بالأداة.',
        articleHint: 'der',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Ab 2020 wohne ich schon in Berlin (بمعنى من الماضي إلى الآن).',
        correct: 'Seit 2020 wohne ich schon in Berlin.',
        whyArabic: 'إذا بدأت المدة في الماضي وما زالت مستمرة الآن نستخدم seit، أما ab فلبداية حالية أو مستقبلية فقط.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['حرف_جر', 'ظرف'],
      keywords: ['ab', 'bis'],
      helperLabelArabic: 'كلمات زمنية وأرقام في قاموسك للتدرب مع ab و bis',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر حرف الجر المناسب لموعد مستقبلي يبدأ من الغد:',
        sentenceWithBlank: '___ morgen gilt der neue Fahrplan für alle Busse.',
        options: ['Seit', 'Vor', 'Ab', 'Bis zu'],
        correctIndex: 2,
        explanationArabic: 'لبدء تطبيق نظام من المستقبل (الغد) نستخدم ab.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'اختر الصيغة الصحيحة للتعبير عن «حتى نهاية الشهر»:',
        sentenceWithBlank: 'Sie bleiben noch ___ Ende des Monats in Wien.',
        options: ['bis dem', 'bis zum', 'ab dem', 'bis der'],
        correctIndex: 1,
        explanationArabic: 'das Ende محايد معرف، فنستخدم التركيب bis zu + Dativ = bis zum Ende.',
      },
    ],
  },

  {
    id: 'a2_61_von_bis',
    order: 61,
    level: 'A2',
    category: 'praepositionen',
    titleArabic: 'من وإلى',
    titleGerman: 'Von … bis',
    summaryArabic: 'يُحدد القالب المزدوج (von ... bis) نقطة البداية ونقطة النهاية معاً، ويُستخدم للفترات الزمنية والمسافات المكانية والأرقام والكميات.',
    keyFormula: 'von + (بداية) + bis + (نهاية)  |  مع الأسماء المعرفة بأداة: vom (= von dem) ... bis zum/zur (= bis zu + Dat)',
    explanationPoints: [
      {
        heading: '1) مع الساعات والأيام والشهور والأرقام (بدون أداة)',
        body: 'نستخدم القالب البسيط مباشرة بدون أدوات: Die Bank ist von 9 bis 16 Uhr geöffnet / von Montag bis Freitag / von Mai bis August / für Kinder von 6 bis 12 Jahren.',
      },
      {
        heading: '2) مع المسافات والمدن (بدون أداة)',
        body: 'Der Zug fährt von Berlin bis München (أو nach München). مثل: Wie weit ist es von hier bis dort?',
      },
      {
        heading: '3) عند وجود أداة تعريف في الأسماء: vom ... bis zum / zur',
        body: 'إذا استُخدمت أداة التعريف، يندمج von في Dativ وتظهر bis zu + Dativ: Vom Bahnhof bis zum Hotel sind es zehn Minuten (من المحطة حتى الفندق عشر دقائق)، Vom ersten bis zum zehnten Mai.',
      },
    ],
    tables: [
      {
        titleArabic: 'استخدامات القالب (von … bis) عبر السياقات الثلاثة',
        headers: ['المجال', 'بدون أداة تعريف', 'مع أداة تعريف (vom ... bis zum/zur)'],
        rows: [
          [{ text: 'الزمان (ساعات / أيام / تواريخ)' }, { text: 'von 8:00 bis 16:30 Uhr', highlight: true }, { text: 'vom 1. Juni bis zum 15. Juni', highlight: true }],
          [{ text: 'المكان والمسافات' }, { text: 'von Hamburg bis Frankfurt', highlight: true }, { text: 'von der Schule bis zur U-Bahn', highlight: true }],
          [{ text: 'الأرقام والأعمار والدرجات' }, { text: 'von 10 bis 20 Euro', highlight: true }, { text: 'vom ersten bis zum letzten Kapitel' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Die Arztpraxis hat von Montag bis Donnerstag von 8 bis 18 Uhr geöffnet.',
        arabic: 'عيادة الطبيب مفتوحة من الاثنين إلى الخميس من الساعة 8 إلى 18.',
        highlightToken: 'von Montag bis Donnerstag / von 8 bis 18 Uhr',
        grammarNote: 'الأيام والساعات بدون أدوات تستخدم von ... bis مباشرة.',
      },
      {
        german: 'Vom Flughafen bis zum Stadtzentrum dauert die Fahrt etwa dreißig Minuten.',
        arabic: 'من المطار حتى وسط المدينة تستغرق الرحلة نحو ثلاثين دقيقة.',
        highlightToken: 'Vom Flughafen bis zum Stadtzentrum',
        grammarNote: 'der Flughafen و das Stadtzentrum اسمان معرفان؛ فأخذا Dativ مع vom و bis zum.',
        articleHint: 'der',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Der Bus fährt von dem Park bis den Bahnhof.',
        correct: 'Der Bus fährt vom Park bis zum Bahnhof.',
        whyArabic: 'بعد von نستخدم Dativ (vom)، وعند ذكر أداة بعد bis نستخدم bis zu + Dativ (bis zum).',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['حرف_جر', 'اسم'],
      helperLabelArabic: 'أماكن وأوقات من قاموسك للربط بـ von ... bis',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'أكمل الجملة لتحديد نطاق الساعات:',
        sentenceWithBlank: 'Das Museum kann man ___ Dienstag ___ Sonntag besuchen.',
        options: ['ab / zu', 'von / bis', 'seit / bis', 'vom / zum'],
        correctIndex: 1,
        explanationArabic: 'مع أسماء الأيام المجردة بدون أداة نستخدم von ... bis.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'أكمل المسافة بين اسمين مؤنث ومذكر معرفين (die Universität / der Hauptbahnhof):',
        sentenceWithBlank: '___ Universität ___ Hauptbahnhof geht man 15 Minuten zu Fuß.',
        options: ['Von der / bis zum', 'Von die / bis den', 'Aus der / nach dem', 'Vom / bis zur'],
        correctIndex: 0,
        explanationArabic: 'die Universität مؤنث في Dativ ← Von der، و der Hauptbahnhof مذكر في Dativ ← bis zum.',
      },
    ],
  },

  {
    id: 'a2_62_gegenueber',
    order: 62,
    level: 'A2',
    category: 'praepositionen',
    titleArabic: 'مقابل',
    titleGerman: 'Gegenüber',
    summaryArabic: 'يُعبّر حرف الجر gegenüber عن الموقع المقابل لشيء أو شخص (أمامه في الجهة المقابلة)، ويأخذ دائماً حالة Dativ، ويمتاز بإمكانية وضعه قبل الاسم أو بعده!',
    keyFormula: 'gegenüber + Dativ  أو  Dativ + gegenüber  |  مع الضمائر يتأخر دائماً: mir gegenüber',
    explanationPoints: [
      {
        heading: '1) حالة الإعراب ثابتة: Dativ دائماً (أحياناً مع von)',
        body: 'يأخذ gegenüber حالة Dativ مع جميع الأسماء: مقابل المحطة ← gegenüber dem Bahnhof أو dem Bahnhof gegenüber. وغالباً في الكلام اليومي يُسمع أيضاً مع von: gegenüber vom Bahnhof.',
      },
      {
        heading: '2) موضع gegenüber قبل الاسم أو بعده',
        body: 'مع الأسماء (Nomen) يجوز الوجهان بشكل صحيح تماماً: • قبل الاسم: Die Apotheke liegt gegenüber der Post. • بعد الاسم: Die Apotheke liegt der Post gegenüber.',
      },
      {
        heading: '3) قاعدة إجبارية مع الضمائر الشخصية: الضمير أولاً!',
        body: 'إذا استُبدل الاسم بضمير شخصي (مثل mir, dir, ihm, ihr, uns)، يجب وضع الضمير قبل gegenüber دائماً ولا يجوز قول gegenüber mir!: Er saß mir gegenüber (جلس قبالتي)، Sie wohnt uns gegenüber (تسكن في الجهة المقابلة لنا).',
      },
    ],
    tables: [
      {
        titleArabic: 'طرق استخدام gegenüber مع الأسماء والضمائر في Dativ',
        headers: ['الموضوع', 'الموضع', 'المثال الصحيح'],
        rows: [
          [{ text: 'مع اسم (قبل الاسم)' }, { text: 'gegenüber + Dativ' }, { text: 'Das Café liegt gegenüber dem Kino.', articleHint: 'das', highlight: true }],
          [{ text: 'مع اسم (بعد الاسم)' }, { text: 'Dativ + gegenüber' }, { text: 'Das Café liegt dem Kino gegenüber.', articleHint: 'das', highlight: true }],
          [{ text: 'مع اسم + von (شائع بالكلام)' }, { text: 'gegenüber von + Dativ' }, { text: 'Das Café liegt gegenüber vom Kino.', articleHint: 'das' }],
          [{ text: 'مع ضمير شخصي (إجباري بعده)' }, { text: 'Personalpronomen (Dat) + gegenüber', highlight: true }, { text: 'Im Zug saß eine nette Frau mir gegenüber.', highlight: true }],
        ],
      },
    ],
    examples: [
      {
        german: 'Die Bäckerei befindet sich direkt gegenüber dem kleinen Park.',
        arabic: 'يقع المخبز مباشرةً مقابل المنتزه الصغير.',
        highlightToken: 'gegenüber dem kleinen Park',
        grammarNote: 'der Park مذكر وفي Dativ بعد gegenüber أصبح dem kleinen Park.',
        articleHint: 'der',
      },
      {
        german: 'Bei der Besprechung saß die neue Chefin mir gegenüber.',
        arabic: 'في الاجتماع جلست المديرة الجديدة قبالتي.',
        highlightToken: 'mir gegenüber',
        grammarNote: 'مع الضمير الشخصي mir يتأخر gegenüber وجوباً.',
        articleHint: 'die',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Er wohnt gegenüber der Bahnhof.',
        correct: 'Er wohnt gegenüber dem Bahnhof.',
        whyArabic: 'الاسم der Bahnhof مذكر، ومع gegenüber يأخذ Dativ فيصبح dem Bahnhof.',
      },
      {
        wrong: 'Sie saß gegenüber mir im Bus.',
        correct: 'Sie saß mir gegenüber im Bus.',
        whyArabic: 'مع الضمائر الشخصية (mir, ihm, ihr, uns) يأتي الضمير قبل gegenüber.',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['حرف_جر', 'اسم'],
      helperLabelArabic: 'أسماء مبانٍ وأماكن من قاموسك لوصف موقعها بـ gegenüber',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر الأداة الصحيحة للاسم المؤنث (die Schule) بعد (gegenüber):',
        sentenceWithBlank: 'Die Bushaltestelle liegt genau gegenüber ___ .',
        options: ['die Schule', 'der Schule', 'den Schule', 'das Schule'],
        correctIndex: 1,
        explanationArabic: 'gegenüber يتطلب Dativ، والمؤنث die Schule في Dativ يصبح der Schule.',
      },
      {
        id: 'ex2',
        type: 'reorder',
        promptArabic: 'رتّب الجملة مع الضمير الشخصي:',
        arabicMeaning: 'في المطعم جلس صديقي قبالتي.',
        tokens: ['Im', 'Restaurant', 'saß', 'mein', 'Freund', 'mir', 'gegenüber.'],
        correctSentence: 'Im Restaurant saß mein Freund mir gegenüber.',
        explanationArabic: 'عند استخدام ضمير شخصي في Dativ (mir) يوضع قبل gegenüber مباشرة.',
      },
    ],
  },

  {
    id: 'a2_63_entlang',
    order: 63,
    level: 'A2',
    category: 'praepositionen',
    titleArabic: 'على امتداد',
    titleGerman: 'Entlang',
    summaryArabic: 'يُعبّر حرف الجر entlang عن السير أو الامتداد بمحاذاة طريق أو نهر أو شاطئ، وتعتمد حالته الإعرابية على موقعه: بعد الاسم يأخذ Akkusativ (الأكثر شيوعاً!)، وقبل الاسم يأخذ Genitiv (أو Dativ).',
    keyFormula: 'الاسم (Akkusativ) + entlang  ←  Wir gehen die Straße entlang!  |  أو قبل الاسم: entlang + Genitiv',
    explanationPoints: [
      {
        heading: '1) الصيغة الأكثر شيوعاً في الألمانية: الاسم أولاً ثم entlang (Akkusativ)',
        body: 'في أغلب الجمل اليومية والمحادثات يأتي entlang بعد الاسم مباشرة، وهنا يأخذ الاسم حالة Akkusativ: Gehen Sie diese Straße entlang! (سر على امتداد هذا الشارع)، Wir spazieren den Fluss entlang (نتمشى بمحاذاة النهر)، Sie joggt den Strand entlang.',
      },
      {
        heading: '2) الصيغة الثانية: entlang قبل الاسم (Genitiv / Dativ)',
        body: 'إذا وُضع entlang قبل الاسم (وغالباً مع موقع ثابت أو في اللغة المكتوبة)، فإنه يأخذ حالة Genitiv: Entlang des Flusses stehen viele Bäume (على امتداد النهر تقف أشجار كثيرة)، Entlang der Hauptstraße gibt es Geschäfte. (في الحديث قد يُسمع أيضاً Dativ: entlang dem Fluss).',
      },
      {
        heading: 'انتبه لاختيار الموضع المناسب لفعل الجملة',
        body: 'مع أفعال الحركة والاتجاه (gehen, fahren, laufen, radeln)، الأفضل والأكثر طبيعيةً وضع الاسم في Akkusativ ثم entlang: Wir fahren den Kanal entlang.',
      },
    ],
    tables: [
      {
        titleArabic: 'حالات إعراب entlang حسب موقعه في الجملة',
        headers: ['الموقع', 'الحالة الإعرابية', 'مثال تطبيقي'],
        rows: [
          [{ text: 'بعد الاسم (الأشهر في الحركة)', highlight: true }, { text: 'Akkusativ', highlight: true }, { text: 'Wir gehen den schönen Weg entlang.', articleHint: 'der' }],
          [{ text: 'بعد الاسم (مع مؤنث/محايد/جمع)' }, { text: 'Akkusativ' }, { text: 'Fahren Sie diese Straße entlang bis zur Brücke!', articleHint: 'die' }],
          [{ text: 'قبل الاسم (الأشهر في الوصف الثابت)' }, { text: 'Genitiv (أو Dativ)', highlight: true }, { text: 'Entlang des Ufers wachsen hohe Bäume.', articleHint: 'das' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Am Sonntag sind wir zwei Stunden lang den Rhein entlang gewandert.',
        arabic: 'يوم الأحد تنزهنا مشياً لمدة ساعتين على امتداد نهر الراين.',
        highlightToken: 'den Rhein entlang',
        grammarNote: 'der Rhein مذكر، ولأن entlang جاء بعده أخذ حالة Akkusativ (den Rhein).',
        articleHint: 'der',
      },
      {
        german: 'Entlang der Küste gibt es viele kleine Dörfer und Strände.',
        arabic: 'على امتداد الساحل توجد كثير من القرى الصغيرة والشواطئ.',
        highlightToken: 'Entlang der Küste',
        grammarNote: 'هنا سبق entlang الاسم المؤنث die Küste فأخذ Genitiv (der Küste).',
        articleHint: 'die',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Gehen Sie dem Fluss entlang! (أو: entlang den Fluss)',
        correct: 'Gehen Sie den Fluss entlang! (أو: entlang des Flusses)',
        whyArabic: 'إذا جاء entlang بعد الاسم يطلب Akkusativ (den Fluss entlang)؛ وإذا سبق الاسم يطلب Genitiv (entlang des Flusses).',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['حرف_جر', 'اسم'],
      helperLabelArabic: 'أسماء طرق وأنهار وشواطئ في قاموسك للتدرب مع entlang',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر الأداة الصحيحة عندما يأتي (entlang) بعد الاسم المذكر (der See):',
        sentenceWithBlank: 'Wir laufen jeden Morgen ___ See entlang.',
        options: ['der', 'dem', 'den', 'des'],
        correctIndex: 2,
        explanationArabic: 'بوضع entlang بعد الاسم يأخذ الاسم حالة Akkusativ؛ والمذكر der See يصبح den See.',
      },
      {
        id: 'ex2',
        type: 'choice',
        promptArabic: 'اختر التصريف الصحيح عندما يتقدم (entlang) على الاسم المحايد (das Meer):',
        sentenceWithBlank: 'Entlang ___ Meeres führt ein schöner Radweg.',
        options: ['dem', 'des', 'das', 'den'],
        correctIndex: 1,
        explanationArabic: 'عند تقدم entlang على الاسم يأخذ حالة Genitiv: Entlang des Meeres.',
      },
    ],
  },

  {
    id: 'a2_64_praepositionen_genitiv',
    order: 64,
    level: 'A2',
    category: 'praepositionen',
    titleArabic: 'أساسيات حروف الجر مع الجينيتيف',
    titleGerman: 'Präpositionen mit Genitiv',
    summaryArabic: 'تدخل في مستوى A2 أربعة حروف جر رئيسية تأخذ حالة المضاف إليه (Genitiv) وهي: wegen (بسبب)، trotz (بالرغم من)، während (أثناء)، و (an)statt (بدلاً من)، بالإضافة إلى innerhalb و außerhalb.',
    keyFormula: 'wegen / trotz / während / statt + des (+ s/es للمذكر والمحايد)  |  + der (للمؤنث والجمع)',
    explanationPoints: [
      {
        heading: 'معاني الحروف الأربعة الأساسية في Genitiv',
        body: '• wegen (بسبب — للسبب): Wegen der Hitze bleiben wir drinnen. • trotz (بالرغم من — للتناقض): Trotz des Regens gehen wir spazieren. • während (أثناء — للوقت المتزامن): Während des Urlaubs lesen wir viel. • statt / anstatt (بدلاً من — للاستبدال): Statt eines Kaffees trinke ich heute einen Tee.',
      },
      {
        heading: 'قاعدة الإعراب الصارمة مع des و der',
        body: 'تذكّر: المذكر والمحايد يأخذان des / eines / meines + إضافة -s أو -es لنهاية الاسم (trotz des starken Windes)، بينما المؤنث والجمع يأخذان der / einer / meiner بدون إضافة s للاسم (während meiner Arbeit / trotz der Probleme).',
      },
      {
        heading: 'ملاحظة مهمة حول الضمائر والتعبير الشفهي',
        body: 'في اللغة المحكية اليومية كثيراً ما يستخدم الألمان Dativ مع wegen و trotz (trotz dem Regen)، ولكن في الكتابة وفي امتحانات اللغة يجب استخدام Genitiv! أما إذا جاء بعد wegen/trotz اسم جمع نكرة بدون أداة وتصعب رؤية Genitiv عليه (مثل wegen Geschäften)، فيجوز التحول لـ Dativ.',
      },
    ],
    tables: [
      {
        titleArabic: 'جدول حروف الجر التي تأخذ Genitiv في A2',
        headers: ['حرف الجر', 'المعنى والعلاقة', 'مثال (مذكر/محايد: des ... -s/-es)', 'مثال (مؤنث/جمع: der ...)'],
        rows: [
          [{ text: 'wegen', highlight: true }, { text: 'بسبب (سبب)' }, { text: 'wegen des Wetters', articleHint: 'das' }, { text: 'wegen der Kälte / der Staus', articleHint: 'die' }],
          [{ text: 'trotz', highlight: true }, { text: 'بالرغم من (تناقض)' }, { text: 'trotz des Fehlers', articleHint: 'der' }, { text: 'trotz der Schwierigkeiten', articleHint: 'plural' }],
          [{ text: 'während', highlight: true }, { text: 'أثناء / خلال (زمن)' }, { text: 'während des Unterrichts', articleHint: 'der' }, { text: 'während der Pause / der Ferien', articleHint: 'die' }],
          [{ text: '(an)statt', highlight: true }, { text: 'بدلاً من (بديل)' }, { text: 'statt eines Autos', articleHint: 'das' }, { text: 'statt einer Jacke', articleHint: 'die' }],
        ],
      },
    ],
    examples: [
      {
        german: 'Trotz seiner starken Erkältung ist Herr Weber zur wichtigen Sitzung gekommen.',
        arabic: 'بالرغم من نزلة برده الشديدة، حضر السيد فيبر إلى الاجتماع المهم.',
        highlightToken: 'Trotz seiner starken Erkältung',
        grammarNote: 'die Erkältung مؤنث، وفي Genitiv بعد trotz تصبح seiner starken Erkältung.',
        articleHint: 'die',
      },
      {
        german: 'Statt des teuren Taxis nehmen wir lieber die S-Bahn zum Flughafen.',
        arabic: 'بدلاً من التاكسي الغالي، نفضل أن نأخذ القطار السريع إلى المطار.',
        highlightToken: 'Statt des teuren Taxis',
        grammarNote: 'das Taxi محايد ← في Genitiv يأخذ des ويضاف -s للاسم: Taxis.',
        articleHint: 'das',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Während dem Unterricht darf man nicht telefonieren.',
        correct: 'Während des Unterrichts darf man nicht telefonieren.',
        whyArabic: 'حرف الجر während يتطلب حالة Genitiv في الألمانية الفصحى: während des Unterrichts.',
      },
      {
        wrong: 'Trotz des Regens, gehen wir spazieren.',
        correct: 'Trotz des Regens gehen wir spazieren.',
        whyArabic: 'عبارة trotz des Regens عبارة جار ومجرور (ليست جملة فرعية بفعل)، لذا لا نضع فاصلة بعدها بل يأتي الفعل فوراً في الموقع الثاني!',
      },
    ],
    vocabMatchRule: {
      partsOfSpeech: ['حرف_جر', 'اسم'],
      helperLabelArabic: 'أسماء وحروف جر من قاموسك لبناء جمل Genitiv',
    },
    exercises: [
      {
        id: 'ex1',
        type: 'choice',
        promptArabic: 'اختر الأداة والاسم الصحيحين بعد (trotz) للاسم المذكر (der Lärm - مقطع واحد):',
        sentenceWithBlank: 'Ich konnte trotz ___ gut einschlafen.',
        options: ['dem Lärm', 'des Lärms', 'den Lärm', 'der Lärm'],
        correctIndex: 1,
        explanationArabic: 'trotz يأخذ Genitiv، والمذكر der Lärm يصبح des Lärms (أو des Lärmes).',
      },
      {
        id: 'ex2',
        type: 'reorder',
        promptArabic: 'رتّب الجملة مع حرف الجر (statt) في البداية:',
        arabicMeaning: 'بدلاً من القهوة أشرب اليوم شاياً أخضر.',
        tokens: ['Statt', 'eines', 'Kaffees', 'trinke', 'ich', 'heute', 'grünen', 'Tee.'],
        correctSentence: 'Statt eines Kaffees trinke ich heute grünen Tee.',
        explanationArabic: 'العبارة الجار والمجرور (Statt eines Kaffees) تحتل الموقع الأول كلها بدون فاصلة، ثم الفعل trinke في الموقع الثاني.',
      },
    ],
  },
];
