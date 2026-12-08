(function () {
  'use strict';
  const D = window.BibleDraw;
  const lerp = D.lerp;
  const drawCloud = D.drawCloud;
  const drawTree = D.drawTree;
  const drawFish = D.drawFish;
  const drawBird = D.drawBird;
  const drawLion = D.drawLion;
  const drawPerson = D.drawPerson;

  const DAY_META = [
    { dayNum: 1, shortName: 'יום א׳', title: 'יום ראשון' },
    { dayNum: 2, shortName: 'יום ב׳', title: 'יום שני' },
    { dayNum: 3, shortName: 'יום ג׳', title: 'יום שלישי' },
    { dayNum: 4, shortName: 'יום ד׳', title: 'יום רביעי' },
    { dayNum: 5, shortName: 'יום ה׳', title: 'יום חמישי' },
    { dayNum: 6, shortName: 'יום ו׳', title: 'יום שישי' },
    { dayNum: 7, shortName: 'שבת', title: 'יום השבת' }
  ];

  const DIFFICULTIES = {
    easy: {
      id: 'easy',
      name: 'קל',
      desc: 'סמל אחד לכל יום בשבוע (7 שלבים) — מושלם להתחלה!',
      choiceCount: 4,
      extraDistractors: ['rainbow', 'boat', 'snowflake'],
      steps: [
        {
          dayNum: 1, correctId: 'light', unlocks: ['light'],
          verse: '״וַיֹּאמֶר אֱלֹהִים יְהִי אוֹר וַיְהִי אוֹר״',
          introMsg: '🌊 העולם חשוך ומעורבב בתוהו ובוהו... מה הדבר הראשון שנברא?',
          hintMsg: '💡 רמז: כל כך חשוך כאן! צריך משהו שיאיר את העולם.',
          successMsg: '✨ וַיְהִי אוֹר! האור גירש את החושך העבה!',
          wrongMsg: 'אופס! העולם עדיין חשוך לגמרי... נסו לגרור משהו אחר קודם!'
        },
        {
          dayNum: 2, correctId: 'sky', unlocks: ['sky'],
          verse: '״וַיַּעַשׂ אֱלֹהִים אֶת הָרָקִיעַ... וַיִּקְרָא אֱלֹהִים לָרָקִיעַ שָׁמָיִם״',
          introMsg: '✨ יש כבר אור! מה צריך לפרוש למעלה מעל המים?',
          hintMsg: '💡 רמז: מסתכלים למעלה ורואים כחול יפה עם עננים רכים!',
          successMsg: '☁️ נהדר! השמיים והעננים נפרשו מעל המים!',
          wrongMsg: 'כמעט! לפני האדמה או החיות, צריך ליצור משהו גבוה למעלה מעל המים.'
        },
        {
          dayNum: 3, correctId: 'land', unlocks: ['dryLand', 'grass', 'trees'],
          verse: '״וְתֵרָאֶה הַיַּבָּשָׁה... וְעֵץ פְּרִי״',
          introMsg: '☁️ יש שמיים וים! מה עולה מתוך המים ביום השלישי?',
          hintMsg: '💡 רמז: אדמה ירוקה עם פרחים ועצי פרי טעימים!',
          successMsg: '🌳 איזה יופי! היבשה עלתה מהים והעצים והפרחים פרחו!',
          wrongMsg: 'עוד לא! עדיין אין אדמה ירוקה ללכת עליה.'
        },
        {
          dayNum: 4, correctId: 'luminaries', unlocks: ['sun', 'moon', 'stars'],
          verse: '״וַיַּעַשׂ אֱלֹהִים אֶת שְׁנֵי הַמְּאֹרֹת הַגְּדֹלִים וְאֵת הַכּוֹכָבִים״',
          introMsg: '🌳 היבשה ירוקה ויפה! מה נקשט בשמיים ליום וללילה?',
          hintMsg: '💡 רמז: ביום היא מחממת, ובלילה הוא מאיר עם הכוכבים!',
          successMsg: '☀️🌙 מדהים! השמש, הירח והכוכבים מאירים בשמיים!',
          wrongMsg: 'לא הפעם! הביטו בשמיים הריקים — חסרים שם המאורות.'
        },
        {
          dayNum: 5, correctId: 'fishBirds', unlocks: ['fish', 'birds'],
          verse: '״יִשְׁרְצוּ הַמַּיִם שֶׁרֶץ נֶפֶשׁ חַיָּה וְעוֹף יְעוֹפֵף עַל הָאָרֶץ״',
          introMsg: '☀️ הים והשמיים מוארים! מי ימלא את המים ואת השמיים?',
          hintMsg: '💡 רמז: חלקם שוחים בים וחלקם עפים בין העננים!',
          successMsg: '🐟🐦 יש! דגים שוחים בים וציפורים עפות בשמיים!',
          wrongMsg: 'קרוב! ביום החמישי נבראו היצורים בים ובשמיים!'
        },
        {
          dayNum: 6, correctId: 'animalsHuman', unlocks: ['animals', 'human'],
          verse: '״תּוֹצֵא הָאָרֶץ נֶפֶשׁ חַיָּה... וַיִּבְרָא אֱלֹהִים אֶת הָאָדָם״',
          introMsg: '🐦 השמיים והים מלאים חיים! ומי יגור על היבשה הירוקה?',
          hintMsg: '💡 רמז: חיות היבשה החמודות ובני האדם!',
          successMsg: '🦁👧 כל הכבוד! חיות היבשה והאדם הגיעו אל העולם!',
          wrongMsg: 'עוד רגע! היבשה עדיין מחכה לדיירים שלה — החיות והאדם!'
        },
        {
          dayNum: 7, correctId: 'shabbat', unlocks: ['shabbat'],
          verse: '״וַיְבָרֶךְ אֱלֹהִים אֶת יוֹם הַשְּׁבִיעִי וַיְקַדֵּשׁ אֹתוֹ״',
          introMsg: '🌍 העולם מלא ומושלם! מה מגיע ביום השביעי והמיוחד?',
          hintMsg: '💡 רמז: יום חגיגי של מנוחה, שלווה ונרות זוהרים!',
          successMsg: '🕯️✨ שבת שלום! סיימתם את כל בריאת העולם!',
          wrongMsg: 'כמעט בסוף! היום השביעי הוא יום המנוחה המיוחד!'
        }
      ]
    },

    medium: {
      id: 'medium',
      name: 'בינוני',
      desc: 'פיצול הימים העמוסים (10 שלבים): יבשה לפני צמחים, דגים לפני ציפורים, חיות לפני אדם!',
      choiceCount: 4,
      extraDistractors: ['rainbow', 'boat'],
      steps: [
        {
          dayNum: 1, correctId: 'light', unlocks: ['light'],
          verse: '״וַיֹּאמֶר אֱלֹהִים יְהִי אוֹר וַיְהִי אוֹר״',
          introMsg: '🌊 העולם חשוך ומעורבב בתוהו ובוהו... מה הדבר הראשון שנברא?',
          hintMsg: '💡 רמז: משהו בהיר שיאיר את החושך!',
          successMsg: '✨ וַיְהִי אוֹר! האור נדלק בעולם!',
          wrongMsg: 'אופס! לפני הכל צריך לגרש את החושך.'
        },
        {
          dayNum: 2, correctId: 'sky', unlocks: ['sky'],
          verse: '״וַיִּקְרָא אֱלֹהִים לָרָקִיעַ שָׁמָיִם״',
          introMsg: '✨ יש אור! עכשיו מפרידים את המים ופורשים משהו למעלה...',
          hintMsg: '💡 רמז: רקיע כחול עם עננים רכים!',
          successMsg: '☁️ מעולה! השמיים והעננים נפרשו מעל המים!',
          wrongMsg: 'עוד לא! ביום השני נברא הרקיע שמעל המים.'
        },
        {
          dayNum: 3, correctId: 'dryLand', unlocks: ['dryLand'],
          verse: '״יִקָּווּ הַמַּיִם... וְתֵרָאֶה הַיַּבָּשָׁה״',
          introMsg: '☁️ יום שלישי (חלק 1): לפני שהצמחים גדלים, מה צריך לעלות מהמים?',
          hintMsg: '💡 רמז: קודם עולה היבשה והאדמה מתוך הים!',
          successMsg: '🏜️ יופי! היבשה עלתה מתוך המים!',
          wrongMsg: 'שימו לב לסדר הפסוקים! קודם עולה היבשה, ורק אחר כך הצמחים.'
        },
        {
          dayNum: 3, correctId: 'plants', unlocks: ['grass', 'trees'],
          verse: '״תַּדְשֵׁא הָאָרֶץ דֶּשֶׁא... וְעֵץ פְּרִי״',
          introMsg: '🏜️ יום שלישי (חלק 2): יש יבשה! מה יצמח עליה עכשיו?',
          hintMsg: '💡 רמז: דשא ירוק, פרחים ועצי פרי!',
          successMsg: '🌳 נהדר! היבשה התכסתה בצמחים ועצים!',
          wrongMsg: 'היבשה עדיין ריקה מצמחים! מה צומח על האדמה ביום השלישי?'
        },
        {
          dayNum: 4, correctId: 'luminaries', unlocks: ['sun', 'moon', 'stars'],
          verse: '״אֶת שְׁנֵי הַמְּאֹרֹת הַגְּדֹלִים... וְאֵת הַכּוֹכָבִים״',
          introMsg: '🌳 יום רביעי: מה מאיר בשמיים ביום ובלילה?',
          hintMsg: '💡 רמז: השמש, הירח והכוכבים!',
          successMsg: '☀️🌙 מדהים! המאורות והכוכבים מאירים בשמיים!',
          wrongMsg: 'ביום הרביעי מקשטים את השמיים במאורות!'
        },
        {
          dayNum: 5, correctId: 'fish', unlocks: ['fish'],
          verse: '״יִשְׁרְצוּ הַמַּיִם שֶׁרֶץ נֶפֶשׁ חַיָּה״',
          introMsg: '☀️ יום חמישי (חלק 1): לפי הפסוק, מי נברא קודם — בים או בשמיים?',
          hintMsg: '💡 רמז: קודם הדגים ויצורי הים במים!',
          successMsg: '🐟 יש! דגים צבעוניים שוחים עכשיו בים!',
          wrongMsg: 'בדקו את הסדר! קודם ״יִשְׁרְצוּ הַמַּיִם״ — היצורים שבים.'
        },
        {
          dayNum: 5, correctId: 'birds', unlocks: ['birds'],
          verse: '״וְעוֹף יְעוֹפֵף עַל הָאָרֶץ עַל פְּנֵי רְקִיעַ הַשָּׁמָיִם״',
          introMsg: '🐟 יום חמישי (חלק 2): יש דגים בים! ועכשיו מי יעוף בשמיים?',
          hintMsg: '💡 רמז: ציפורים צבעוניות שעפות בין העננים!',
          successMsg: '🐦 נפלא! הציפורים ממלאות את השמיים!',
          wrongMsg: 'עדיין ביום החמישי — מי עף גבוה בשמיים?'
        },
        {
          dayNum: 6, correctId: 'animals', unlocks: ['animals'],
          verse: '״תּוֹצֵא הָאָרֶץ נֶפֶשׁ חַיָּה... וְחַיְתוֹ אֶרֶץ״',
          introMsg: '🐦 יום שישי (חלק 1): מי מגיע קודם אל היבשה — החיות או האדם?',
          hintMsg: '💡 רמז: קודם נבראו חיות היבשה!',
          successMsg: '🦁 נהדר! חיות היבשה הגיעו אל האדמה!',
          wrongMsg: 'לפי הסדר ביום השישי, חיות היבשה נבראות לפני האדם!'
        },
        {
          dayNum: 6, correctId: 'human', unlocks: ['human'],
          verse: '״וַיִּבְרָא אֱלֹהִים אֶת הָאָדָם בְּצַלְמוֹ״',
          introMsg: '🦁 יום שישי (חלק 2): כל החיות כבר כאן! מי נברא אחרון ביום השישי?',
          hintMsg: '💡 רמז: האדם — נזר הבריאה!',
          successMsg: '👧👦 כל הכבוד! האדם נברא והגיע אל העולם!',
          wrongMsg: 'זה השלב האחרון ביום השישי — חפשו את האדם!'
        },
        {
          dayNum: 7, correctId: 'shabbat', unlocks: ['shabbat'],
          verse: '״וַיְבָרֶךְ אֱלֹהִים אֶת יוֹם הַשְּׁבִיעִי וַיְקַדֵּשׁ אֹתוֹ״',
          introMsg: '🌍 הכל מוכן! מה מגיע ביום השביעי?',
          hintMsg: '💡 רמז: שבת שלום ומנוחה עם נרות זוהרים!',
          successMsg: '🕯️✨ שבת שלום! סיימתם את רמת הבינוני!',
          wrongMsg: 'כמעט סיימתם! היום השביעי הוא יום השבת.'
        }
      ]
    },

    hard: {
      id: 'hard',
      name: 'קשה — לפי הפסוקים',
      desc: 'כל פרט בבראשית א׳ בנפרד לפי סדר הפסוקים המדויק (13 שלבים, 6 סמלים בכל שלב)!',
      choiceCount: 6,
      extraDistractors: ['rainbow', 'boat'],
      steps: [
        {
          dayNum: 1, correctId: 'light', unlocks: ['light'],
          verse: 'בראשית א׳, ג׳: ״וַיֹּאמֶר אֱלֹהִים יְהִי אוֹר וַיְהִי אוֹר״',
          introMsg: '🌊 יום ראשון (פסוק ג׳): תוהו ובוהו וחושך עבה... מה הדבר הראשון שנברא?',
          hintMsg: '💡 רמז: עדיין לא השמש! רק האור הראשוני.',
          successMsg: '✨ וַיְהִי אוֹר! האור מפזר את החושך!',
          wrongMsg: 'שימו לב! ביום הראשון נברא האור עצמו (השמש תגיע רק ביום הרביעי!).'
        },
        {
          dayNum: 2, correctId: 'sky', unlocks: ['sky'],
          verse: 'בראשית א׳, ו׳-ח׳: ״וַיִּקְרָא אֱלֹהִים לָרָקִיעַ שָׁמָיִם״',
          introMsg: '✨ יום שני (פסוק ו׳): מה מבדיל בין מים למים ונפרש למעלה?',
          hintMsg: '💡 רמז: הרקיע — השמיים והעננים!',
          successMsg: '☁️ מדויק! השמיים נפרשו מעל המים!',
          wrongMsg: 'ביום השני נברא הרקיע (השמיים) המבדיל בין המים.'
        },
        {
          dayNum: 3, correctId: 'dryLand', unlocks: ['dryLand'],
          verse: 'בראשית א׳, ט׳-י׳: ״יִקָּווּ הַמַּיִם... וְתֵרָאֶה הַיַּבָּשָׁה״',
          introMsg: '☁️ יום שלישי — פסוק ט׳: מה מופיע ראשון מתוך המים?',
          hintMsg: '💡 רמז: קודם יבשה ואדמה — עוד לפני הדשא והעצים!',
          successMsg: '🏜️ מצוין! היבשה נראתה מתוך המים!',
          wrongMsg: 'לפי סדר הפסוקים: קודם היבשה, אחר כך דשא ופרחים, ורק אז עצי פרי!'
        },
        {
          dayNum: 3, correctId: 'grass', unlocks: ['grass'],
          verse: 'בראשית א׳, י״א: ״תַּדְשֵׁא הָאָרֶץ דֶּשֶׁא עֵשֶׂב מַזְרִיעַ זֶרַע״',
          introMsg: '🏜️ יום שלישי — פסוק י״א (א׳): יש יבשה! מה צומח ראשון על האדמה?',
          hintMsg: '💡 רמז: קודם דשא, עשב ופרחים לפני העצים הגדולים!',
          successMsg: '🌼 מעולה! האדמה התכסתה בדשא ירוק ופרחים!',
          wrongMsg: 'בדקו את הפסוק: ״תַּדְשֵׁא הָאָרֶץ דֶּשֶׁא עֵשֶׂב״ — דשא ופרחים לפני עצי הפרי!'
        },
        {
          dayNum: 3, correctId: 'trees', unlocks: ['trees'],
          verse: 'בראשית א׳, י״א-י״ב: ״עֵץ פְּרִי עֹשֶׂה פְּרִי לְמִינוֹ״',
          introMsg: '🌼 יום שלישי — פסוק י״א (ב׳): יש יבשה ודשא! מה צומח עכשיו?',
          hintMsg: '💡 רמז: עצי פרי טעימים!',
          successMsg: '🌳 כל הכבוד! עצי הפרי צמחו על הגבעות!',
          wrongMsg: 'אנחנו עדיין ביום השלישי! אחרי הדשא מגיעים עצי הפרי.'
        },
        {
          dayNum: 4, correctId: 'sun', unlocks: ['sun'],
          verse: 'בראשית א׳, ט״ז: ״אֶת הַמָּאוֹר הַגָּדֹל לְמֶמְשֶׁלֶת הַיּוֹם״',
          introMsg: '🌳 יום רביעי — פסוק ט״ז (א׳): איזה מאור מופיע ראשון בפסוק?',
          hintMsg: '💡 רמז: המאור הגדול לממשלת היום — השמש!',
          successMsg: '☀️ יופי! השמש מאירה ביום!',
          wrongMsg: 'לפי סדר הפסוק: קודם המאור הגדול (השמש), אחר כך הירח, ואז הכוכבים!'
        },
        {
          dayNum: 4, correctId: 'moon', unlocks: ['moon'],
          verse: 'בראשית א׳, ט״ז: ״וְאֶת הַמָּאוֹר הַקָּטֹן לְמֶמְשֶׁלֶת הַלַּיְלָה״',
          introMsg: '☀️ יום רביעי — פסוק ט״ז (ב׳): אחרי השמש, מה המאור הקטן ללילה?',
          hintMsg: '💡 רמז: הירח המאיר בלילה!',
          successMsg: '🌙 נהדר! הירח עלה בצד הלילה!',
          wrongMsg: 'אחרי המאור הגדול (השמש) מגיע המאור הקטן — הירח!'
        },
        {
          dayNum: 4, correctId: 'stars', unlocks: ['stars'],
          verse: 'בראשית א׳, ט״ז: ״וְאֵת הַכּוֹכָבִים״',
          introMsg: '🌙 יום רביעי — פסוק ט״ז (ג׳): יש שמש וירח! מה מסיים את הפסוק?',
          hintMsg: '💡 רמז: מנצנצים בשמיים בלילה ליד הירח!',
          successMsg: '⭐ מדהים! הכוכבים מנצנצים בשמיים!',
          wrongMsg: 'בסוף פסוק ט״ז נאמר ״וְאֵת הַכּוֹכָבִים״!'
        },
        {
          dayNum: 5, correctId: 'fish', unlocks: ['fish'],
          verse: 'בראשית א׳, כ׳: ״יִשְׁרְצוּ הַמַּיִם שֶׁרֶץ נֶפֶשׁ חַיָּה״',
          introMsg: '⭐ יום חמישי — פסוק כ׳ (א׳): מה נברא ראשון ביום החמישי?',
          hintMsg: '💡 רמז: הדגים ויצורי הים במים!',
          successMsg: '🐟 יש! הדגים שוחים בגלי הים!',
          wrongMsg: 'קודם ״יִשְׁרְצוּ הַמַּיִם״ — הדגים שבים, ורק אחריהם הציפורים!'
        },
        {
          dayNum: 5, correctId: 'birds', unlocks: ['birds'],
          verse: 'בראשית א׳, כ׳: ״וְעוֹף יְעוֹפֵף עַל הָאָרֶץ עַל פְּנֵי רְקִיעַ הַשָּׁמָיִם״',
          introMsg: '🐟 יום חמישי — פסוק כ׳ (ב׳): אחרי הדגים בים, מה עף בשמיים?',
          hintMsg: '💡 רמז: הציפורים והעופות!',
          successMsg: '🐦 מצוין! הציפורים עפות ברקיע!',
          wrongMsg: 'המשך פסוק כ׳: ״וְעוֹף יְעוֹפֵף״ — חפשו את הציפורים!'
        },
        {
          dayNum: 6, correctId: 'animals', unlocks: ['animals'],
          verse: 'בראשית א׳, כ״ד-כ״ה: ״תּוֹצֵא הָאָרֶץ נֶפֶשׁ חַיָּה... וְחַיְתוֹ אֶרֶץ״',
          introMsg: '🐦 יום שישי — פסוק כ״ד: מי נברא ראשון על היבשה ביום השישי?',
          hintMsg: '💡 רמז: חיות היבשה לפני האדם!',
          successMsg: '🦁 נהדר! חיות היבשה הגיעו אל הגבעות!',
          wrongMsg: 'ביום השישי נבראות קודם חיות היבשה (פסוק כ״ד) ורק אחר כך האדם!'
        },
        {
          dayNum: 6, correctId: 'human', unlocks: ['human'],
          verse: 'בראשית א׳, כ״ו-כ״ז: ״וַיִּבְרָא אֱלֹהִים אֶת הָאָדָם בְּצַלְמוֹ״',
          introMsg: '🦁 יום שישי — פסוק כ״ז: החיות כבר כאן! מי נברא בסוף היום השישי?',
          hintMsg: '💡 רמז: האדם!',
          successMsg: '👧👦 אלופים! האדם נברא והשלים את ששת הימים!',
          wrongMsg: 'פסוק כ״ז: ״וַיִּבְרָא אֱלֹהִים אֶת הָאָדָם״!'
        },
        {
          dayNum: 7, correctId: 'shabbat', unlocks: ['shabbat'],
          verse: 'בראשית ב׳, ב׳-ג׳: ״וַיְבָרֶךְ אֱלֹהִים אֶת יוֹם הַשְּׁבִיעִי וַיְקַדֵּשׁ אֹתוֹ״',
          introMsg: '🌍 יום השבת: כל מעשה הבריאה הושלם! מה הסמל האחרון?',
          hintMsg: '💡 רמז: שבת מנוחה עם נרות זוהרים!',
          successMsg: '🕯️✨ שבת שלום! אלופי התנ״ך — השלמתם את כל 13 השלבים לפי הפסוקים!',
          wrongMsg: 'זה השלב האחרון — יום השבת!'
        }
      ]
    }
  };

  window.BibleGame.registerLevel(1, {
    id: 1,
    type: 'steps',
    isRoundWorld: true,
    trackerMeta: DAY_META,
    difficulties: DIFFICULTIES,
    layerKeys: ['light', 'sky', 'dryLand', 'grass', 'trees', 'sun', 'moon', 'stars', 'fish', 'birds', 'animals', 'human', 'shabbat'],
    introVerse: '״וְהָאָרֶץ הָיְתָה תֹהוּ וָבֹהוּ וְחֹשֶׁךְ עַל פְּנֵי תְהוֹם״',
    introClipId: 'v_intro',
    trayTitle: 'מה נברא היום?',
    endIcon: '🕯️',
    victoryBadge: '🕯️ שבת שלום!',
    victoryHeading: 'שבת שלום! בראתם את העולם!',
    victoryDesc: 'כל הכבוד! עברתם את כל ששת ימי הבריאה — מהחושך והתוהו ובוהו ועד עולם מלא אור, שמיים, צמחים, מאורות, דגים, ציפורים, חיות ואדם — והגעתם אל <strong>יום השבת</strong>!',
    render: function (ctx, cw, ch, t, nowMs, api) {
      D.setCtx(ctx);
      const layerProgress = api.layerProgress;
      const sparkles = api.sparkles;
      const pLight = layerProgress.light;
      const pSky = layerProgress.sky;
      const pDry = layerProgress.dryLand;
      const pGrass = layerProgress.grass;
      const pTrees = layerProgress.trees;
      const pSun = layerProgress.sun;
      const pMoon = layerProgress.moon;
      const pStars = layerProgress.stars;
      const pFish = layerProgress.fish;
      const pBirds = layerProgress.birds;
      const pAnimals = layerProgress.animals;
      const pHuman = layerProgress.human;
      const pShab = layerProgress.shabbat;

      // LAYER 0: BASE SKY / DARK CHAOTIC ABYSS
      // ------------------------------------------
      const skyGrad = ctx.createLinearGradient(0, 0, 0, ch);
      if (pSky > 0.02) {
        skyGrad.addColorStop(0, pSky > 0.6 ? '#0ea5e9' : '#0f172a');
        skyGrad.addColorStop(0.55, pSky > 0.6 ? '#7dd3fc' : '#1e293b');
        skyGrad.addColorStop(1, '#0c4a6e');
      } else {
        skyGrad.addColorStop(0, '#020308');
        skyGrad.addColorStop(0.6, '#050814');
        skyGrad.addColorStop(1, '#03050c');
      }
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, cw, ch);

      if (pSky > 0.01) {
        ctx.save();
        ctx.globalAlpha = pSky;
        const brightSky = ctx.createLinearGradient(0, 0, cw, ch * 0.68);
        brightSky.addColorStop(0, '#1e3a8a');
        brightSky.addColorStop(0.45, '#38bdf8');
        brightSky.addColorStop(1, '#bae6fd');
        ctx.fillStyle = brightSky;
        ctx.fillRect(0, 0, cw, ch * 0.72);
        ctx.restore();
      }

      // ------------------------------------------
      // LAYER 1: LIGHT RAYS (ויהי אור)
      // ------------------------------------------
      if (pLight > 0.01) {
        ctx.save();
        ctx.globalAlpha = pLight * (1 - pSky * 0.45);
        const rad = ctx.createRadialGradient(cw * 0.5, ch * 0.34, 8, cw * 0.5, ch * 0.34, cw * 0.65);
        rad.addColorStop(0, 'rgba(255, 250, 210, 0.95)');
        rad.addColorStop(0.35, 'rgba(255, 209, 102, 0.55)');
        rad.addColorStop(0.75, 'rgba(76, 201, 240, 0.18)');
        rad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = rad;
        ctx.fillRect(0, 0, cw, ch);

        ctx.translate(cw * 0.5, ch * 0.32);
        ctx.rotate(t * 0.12);
        for (let i = 0; i < 12; i++) {
          ctx.rotate((Math.PI * 2) / 12);
          ctx.fillStyle = 'rgba(255, 243, 176, 0.14)';
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(-14, -cw * 0.55);
          ctx.lineTo(14, -cw * 0.55);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      // ------------------------------------------
      // LAYER 4C: STARS (כוכבים)
      // ------------------------------------------
      if (pStars > 0.01) {
        ctx.save();
        ctx.globalAlpha = pStars;
        const starCoords = [
          [0.22, 0.18], [0.33, 0.13], [0.16, 0.30], [0.39, 0.24], [0.29, 0.34], [0.46, 0.15]
        ];
        starCoords.forEach(function (sc, idx) {
          const tw = 0.5 + 0.5 * Math.sin(t * 3.8 + idx * 1.4);
          ctx.fillStyle = 'rgba(255, 251, 235, ' + tw.toFixed(2) + ')';
          ctx.beginPath();
          ctx.arc(cw * sc[0], ch * sc[1], 2.4 + (idx % 2) * 1.3, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.restore();
      }

      // ------------------------------------------
      // LAYER 4B: MOON (ירח)
      // ------------------------------------------
      if (pMoon > 0.01) {
        ctx.save();
        ctx.globalAlpha = pMoon;
        const moonX = cw * 0.26;
        const moonY = ch * lerp(0.02, 0.25, pMoon);
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(moonX, moonY, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#254b9e';
        ctx.beginPath();
        ctx.arc(moonX + 7.5, moonY - 3, 16.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // ------------------------------------------
      // LAYER 4A: SUN (שמש)
      // ------------------------------------------
      if (pSun > 0.01) {
        ctx.save();
        ctx.globalAlpha = pSun;
        const sunX = cw * 0.74;
        const sunY = ch * lerp(0.02, 0.25, pSun);
        ctx.translate(sunX, sunY);
        const sunGlow = ctx.createRadialGradient(0, 0, 14, 0, 0, 48);
        sunGlow.addColorStop(0, 'rgba(255, 224, 102, 0.75)');
        sunGlow.addColorStop(1, 'rgba(255, 224, 102, 0)');
        ctx.fillStyle = sunGlow;
        ctx.beginPath();
        ctx.arc(0, 0, 48, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        ctx.rotate(t * 0.35);
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 3.5;
        ctx.lineCap = 'round';
        for (let r = 0; r < 10; r++) {
          ctx.rotate((Math.PI * 2) / 10);
          ctx.beginPath();
          ctx.moveTo(0, -26);
          ctx.lineTo(0, -35);
          ctx.stroke();
        }
        ctx.restore();

        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.arc(0, 0, 21, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#78350f';
        ctx.beginPath();
        ctx.arc(-6.5, -3.5, 2.3, 0, Math.PI * 2);
        ctx.arc(6.5, -3.5, 2.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 1.5, 6.5, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
        ctx.restore();
      }

      // ------------------------------------------
      // LAYER 2: CLOUDS IN SKY
      // ------------------------------------------
      if (pSky > 0.01) {
        const c1x = ((t * 12) % (cw + 120)) - 60;
        const c2x = ((t * 8 + cw * 0.5) % (cw + 120)) - 60;
        drawCloud(c1x, ch * 0.33, 0.78, pSky * 0.9);
        drawCloud(c2x, ch * 0.21, 0.62, pSky * 0.82);
      }

      // ------------------------------------------
      // LAYER 5B: FLYING BIRDS (ציפורים)
      // ------------------------------------------
      if (pBirds > 0.01) {
        ctx.save();
        ctx.globalAlpha = pBirds;
        const b1x = ((t * 40) % (cw + 80)) - 40;
        const b2x = ((t * 32 + cw * 0.45) % (cw + 80)) - 40;
        const b3x = ((t * 46 + cw * 0.75) % (cw + 80)) - 40;
        drawBird(b1x, ch * 0.36 + Math.sin(t * 2.5) * 8, '#f43f5e', 0.85, t, 0);
        drawBird(b2x, ch * 0.43 + Math.cos(t * 2.1) * 7, '#fbbf24', 0.78, t, 2);
        drawBird(b3x, ch * 0.28 + Math.sin(t * 3) * 6, '#a855f7', 0.74, t, 4);
        ctx.restore();
      }

      // ------------------------------------------
      // LAYER 0B: DARK CHAOTIC WATERS -> BLUE OCEAN
      // ------------------------------------------
      const waterTop = lerp(ch * 0.44, ch * 0.62, pSky);

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, ch);
      for (let x = 0; x <= cw; x += 10) {
        const waveAmp = lerp(14, 6, pSky);
        const y = waterTop + Math.sin(x * 0.025 + t * 2.2) * waveAmp + Math.cos(x * 0.05 - t * 1.7) * (waveAmp * 0.4);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(cw, ch);
      ctx.closePath();

      const waterGrad = ctx.createLinearGradient(0, waterTop, 0, ch);
      if (pSky > 0.5) {
        waterGrad.addColorStop(0, '#0284c7');
        waterGrad.addColorStop(1, '#0369a1');
      } else if (pLight > 0.4) {
        waterGrad.addColorStop(0, '#164e63');
        waterGrad.addColorStop(1, '#082f49');
      } else {
        waterGrad.addColorStop(0, '#0f1b38');
        waterGrad.addColorStop(0.45, '#070e24');
        waterGrad.addColorStop(1, '#02040c');
      }
      ctx.fillStyle = waterGrad;
      ctx.fill();
      ctx.restore();

      // ------------------------------------------
      // LAYER 3A/3B/3C: DRY LAND -> GRASS & FLOWERS -> FRUIT TREES
      // ------------------------------------------
      if (pDry > 0.01) {
        ctx.save();
        const landOffsetY = lerp(ch * 0.34, 0, pDry);
        ctx.translate(0, landOffsetY);

        // Base earthy/sandy dry land hills (visible first before grass!)
        ctx.fillStyle = '#b45309';
        ctx.beginPath();
        ctx.moveTo(cw * 0.14, ch * 0.77);
        ctx.quadraticCurveTo(cw * 0.50, ch * 0.45, cw * 0.88, ch * 0.77);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#d97706';
        ctx.beginPath();
        ctx.moveTo(cw * 0.06, ch * 0.79);
        ctx.quadraticCurveTo(cw * 0.35, ch * 0.54, cw * 0.70, ch * 0.79);
        ctx.closePath();
        ctx.fill();

        // Grass overlay (fades in smoothly when grass/plants unlocked!)
        if (pGrass > 0.01) {
          ctx.save();
          ctx.globalAlpha = pGrass;
          ctx.fillStyle = '#22c55e';
          ctx.beginPath();
          ctx.moveTo(cw * 0.14, ch * 0.77);
          ctx.quadraticCurveTo(cw * 0.50, ch * 0.45, cw * 0.88, ch * 0.77);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = '#4ade80';
          ctx.beginPath();
          ctx.moveTo(cw * 0.06, ch * 0.79);
          ctx.quadraticCurveTo(cw * 0.35, ch * 0.54, cw * 0.70, ch * 0.79);
          ctx.closePath();
          ctx.fill();

          const flowers = [
            [0.22, 0.72, '#f472b6'],
            [0.36, 0.69, '#fde047'],
            [0.48, 0.73, '#f43f5e'],
            [0.64, 0.72, '#c084fc'],
            [0.75, 0.72, '#fde047']
          ];
          flowers.forEach(function (fl) {
            ctx.fillStyle = fl[2];
            ctx.beginPath();
            ctx.arc(cw * fl[0], ch * fl[1], 3.8 * pGrass, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#fff';
            ctx.beginPath();
            ctx.arc(cw * fl[0], ch * fl[1], 1.5 * pGrass, 0, Math.PI * 2);
            ctx.fill();
          });
          ctx.restore();
        }

        // Fruit trees (pop in when trees unlocked!)
        if (pTrees > 0.01) {
          drawTree(cw * 0.27, ch * 0.69, 0.82 * pTrees, '#ef4444');
          drawTree(cw * 0.72, ch * 0.68, 0.86 * pTrees, '#fb923c');
          drawTree(cw * 0.51, ch * 0.62, 0.68 * pTrees, '#facc15');
        }

        // LAYER 6A: LAND ANIMALS (חיות היבשה)
        if (pAnimals > 0.01) {
          ctx.save();
          ctx.globalAlpha = pAnimals;
          drawLion(cw * 0.38, ch * 0.68, 0.74 * pAnimals, t);
          ctx.restore();
        }

        // LAYER 6B: HUMANS (האדם)
        if (pHuman > 0.01) {
          ctx.save();
          ctx.globalAlpha = pHuman;
          drawPerson(cw * 0.55, ch * 0.68, '#3b82f6', '#78350f', 0.78 * pHuman, t, 1);
          drawPerson(cw * 0.64, ch * 0.69, '#ec4899', '#92400e', 0.76 * pHuman, t, -1);
          ctx.restore();
        }

        ctx.restore();
      }

      // Foreground Ocean Wave Strip
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, ch);
      const frontWaveY = ch * 0.77;
      for (let x = 0; x <= cw; x += 10) {
        const y = frontWaveY + Math.sin(x * 0.032 - t * 2.8) * lerp(12, 5, pSky);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(cw, ch);
      ctx.closePath();
      ctx.fillStyle = pSky > 0.5 ? '#0ea5e9' : (pLight > 0.4 ? '#0c4a6e' : '#050814');
      ctx.fill();

      ctx.strokeStyle = pSky > 0.5 ? 'rgba(224, 242, 254, 0.62)' : 'rgba(120, 148, 196, 0.42)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let x = 0; x <= cw; x += 10) {
        const y = frontWaveY + Math.sin(x * 0.032 - t * 2.8) * lerp(12, 5, pSky);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();

      // ------------------------------------------
      // LAYER 5A: SWIMMING FISH (דגים)
      // ------------------------------------------
      if (pFish > 0.01) {
        ctx.save();
        ctx.globalAlpha = pFish;
        const f1x = ((t * 38) % (cw + 60)) - 30;
        const f2x = cw - (((t * 30 + cw * 0.4) % (cw + 60)) - 30);
        drawFish(f1x, ch * 0.84 + Math.sin(t * 3) * 4, 1, '#fb923c', 0.86, t);
        drawFish(f2x, ch * 0.90 + Math.cos(t * 2.6) * 4, -1, '#f472b6', 0.78, t + 1);
        ctx.restore();
      }

      // ------------------------------------------
      // TOHU VAVOHU THICK DARKNESS (Before Light)
      // ------------------------------------------
      const darknessFactor = 1 - pLight;
      if (darknessFactor > 0.02) {
        ctx.save();
        ctx.globalAlpha = darknessFactor;

        for (let i = 0; i < 6; i++) {
          const cx = cw * (0.18 + i * 0.13) + Math.sin(t * 0.9 + i) * 24;
          const cy = ch * (0.28 + (i % 3) * 0.18) + Math.cos(t * 0.8 + i * 1.4) * 18;
          const r = 44 + (i % 3) * 22;
          const fog = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
          fog.addColorStop(0, 'rgba(20, 26, 52, 0.82)');
          fog.addColorStop(0.6, 'rgba(8, 10, 22, 0.72)');
          fog.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = fog;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.strokeStyle = 'rgba(100, 128, 185, 0.48)';
        ctx.lineWidth = 3;
        for (let s = 0; s < 4; s++) {
          ctx.beginPath();
          const sx = cw * (0.24 + s * 0.18);
          const sy = ch * (0.36 + (s % 2) * 0.24);
          for (let a = 0; a < 13; a++) {
            const ang = a * 0.55 + t * (s % 2 === 0 ? 1.2 : -1.1);
            const rad = a * 2.8;
            const px = sx + Math.cos(ang) * rad;
            const py = sy + Math.sin(ang) * rad * 0.65;
            if (a === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();
        }

        const vignette = ctx.createRadialGradient(cw * 0.5, ch * 0.45, cw * 0.08, cw * 0.5, ch * 0.5, cw * 0.55);
        vignette.addColorStop(0, 'rgba(2, 4, 12, 0.22)');
        vignette.addColorStop(0.65, 'rgba(2, 4, 14, 0.68)');
        vignette.addColorStop(1, 'rgba(0, 0, 4, 0.92)');
        ctx.fillStyle = vignette;
        ctx.fillRect(0, 0, cw, ch);

        ctx.fillStyle = 'rgba(180, 198, 224, 0.72)';
        ctx.font = 'bold 17px "Varela Round", "Rubik", Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('תֹהוּ וָבֹהוּ — חוֹשֶׁךְ עַל פְּנֵי תְהוֹם', cw * 0.5, ch * 0.36);

        ctx.restore();
      }

      // ------------------------------------------
      // LAYER 7: SHABBAT GOLDEN GLOW
      // ------------------------------------------
      if (pShab > 0.01) {
        ctx.save();
        ctx.globalAlpha = pShab;
        const shabAura = ctx.createRadialGradient(cw * 0.5, ch * 0.45, 20, cw * 0.5, ch * 0.5, cw * 0.55);
        shabAura.addColorStop(0, 'rgba(255, 230, 128, 0.22)');
        shabAura.addColorStop(1, 'rgba(255, 209, 102, 0.08)');
        ctx.fillStyle = shabAura;
        ctx.fillRect(0, 0, cw, ch);

        for (let k = 0; k < 12; k++) {
          const gx = cw * (0.18 + ((k * 0.13 + Math.sin(t * 0.7 + k) * 0.04) % 0.64));
          const gy = ch * (0.18 + ((k * 0.17 + t * 0.05) % 0.62));
          const r = 2.2 + Math.sin(t * 4 + k) * 1.3;
          ctx.fillStyle = '#fef08a';
          ctx.beginPath();
          ctx.arc(gx, gy, Math.max(1, r), 0, Math.PI * 2);
          ctx.fill();
        }

        const ribW = 166;
        const ribH = 34;
        const ribX = cw * 0.5 - ribW / 2;
        const ribY = ch * 0.08;
        ctx.fillStyle = 'rgba(22, 18, 42, 0.85)';
        ctx.strokeStyle = '#ffd166';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.roundRect(ribX, ribY, ribW, ribH, 17);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffe699';
        ctx.font = 'bold 16px "Varela Round", "Rubik", Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🕯️ שַׁבָּת שָׁלוֹם! 🕯️', cw * 0.5, ribY + 22);
        ctx.restore();
      }

      // 3D Spherical Globe Rim Shading & Specular Highlight (Chapter 1 round globe only)
      const globeShade = ctx.createRadialGradient(cw * 0.36, ch * 0.32, cw * 0.12, cw * 0.5, ch * 0.5, cw * 0.52);
      globeShade.addColorStop(0, 'rgba(255, 255, 255, 0.09)');
      globeShade.addColorStop(0.68, 'rgba(0, 0, 0, 0)');
      globeShade.addColorStop(1, 'rgba(0, 0, 12, 0.42)');
      ctx.fillStyle = globeShade;
      ctx.fillRect(0, 0, cw, ch);
    }
  });
})();