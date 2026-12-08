(function () {
  'use strict';
  const D = window.BibleDraw;
  const lerp = D.lerp;
  const drawCloud = D.drawCloud;
  const drawTree = D.drawTree;
  const drawBird = D.drawBird;
  const drawLion = D.drawLion;
  const drawPerson = D.drawPerson;

  const EDEN_TRACKER_META = [
    { dayNum: 1, shortName: '1. אֵד', title: 'אֵד מִן הָאָרֶץ' },
    { dayNum: 2, shortName: '2. אָדָם', title: 'יְצִירַת הָאָדָם' },
    { dayNum: 3, shortName: '3. הַגָּן', title: 'גַּן עֵדֶן וְהָעֵצִים' },
    { dayNum: 4, shortName: '4. נְהָרוֹת', title: 'אַרְבַּעַת הַנְּהָרוֹת' },
    { dayNum: 5, shortName: '5. לְעָבְדָהּ', title: 'הָאָדָם בְּגַן עֵדֶן' },
    { dayNum: 6, shortName: '6. הַצִּוּוּי', title: 'צִוּוּי עֵץ הַדַּעַת' },
    { dayNum: 7, shortName: '7. חַיּוֹת', title: 'חַיּוֹת וְעוֹף הַשָּׁמַיִם' }
  ];

  const EDEN_DIFFICULTIES = {
    easy: {
      id: 'easy',
      name: 'קל',
      desc: '7 שלבים מרכזיים בסיפור גן עדן — מושלם להתחלה!',
      choiceCount: 4,
      extraDistractors: ['rainCloud', 'boat', 'snowflake'],
      steps: [
        {
          dayNum: 1, correctId: 'mist', unlocks: ['e_mist'],
          verse: '״וְאֵד יַעֲלֶה מִן הָאָרֶץ וְהִשְׁקָה אֶת כָּל פְּנֵי הָאֲדָמָה״',
          introMsg: '🏜️ האדמה יבשה וגשם עוד לא ירד... מה עולה מן הארץ ומשקה את האדמה?',
          hintMsg: '💡 רמז: לא גשם מלמעלה — אלא אֵד רך שעולה מן הארץ!',
          successMsg: '🌫️ נפלא! האד עלה מן הארץ והשקה את פני האדמה!',
          wrongMsg: 'שימו לב לפסוק: עדיין לא ירד גשם — משהו אחר עולה מן הארץ!'
        },
        {
          dayNum: 2, correctId: 'adamDust', unlocks: ['e_adamDust'],
          verse: '״וַיִּיצֶר ה׳ אֱלֹהִים אֶת הָאָדָם עָפָר מִן הָאֲדָמָה וַיִּפַּח בְּאַפָּיו נִשְׁמַת חַיִּים״',
          introMsg: '🌫️ האדמה רטובה ומוכנה! מי נוצר מעפר האדמה ומקבל נשמת חיים?',
          hintMsg: '💡 רמז: האדם הנוצר מעפר האדמה עם נשמת חיים!',
          successMsg: '✨ מדהים! האדם נוצר מעפר והיה לנפש חיה!',
          wrongMsg: 'קודם נוצר האדם מעפר האדמה ומקבל נשמת חיים!'
        },
        {
          dayNum: 3, correctId: 'edenTrees', unlocks: ['e_edenFruitTrees', 'e_treeOfLife', 'e_treeOfKnowledge'],
          verse: '״וַיִּטַּע ה׳ אֱלֹהִים גַּן בְּעֵדֶן... וְעֵץ הַחַיִּים בְּתוֹךְ הַגָּן וְעֵץ הַדַּעַת טוֹב וָרָע״',
          introMsg: '✨ עכשיו נוטעים עבור האדם מקום מופלא מקדם — מה צומח בו?',
          hintMsg: '💡 רמז: גן עדן עם עצי הפרי, עץ החיים ועץ הדעת!',
          successMsg: '🌳✨ וואו! גן עדן פורח עם עץ החיים ועץ הדעת!',
          wrongMsg: 'אחרי יצירת האדם, נטע ה׳ גן בעדן עם עצים מיוחדים!'
        },
        {
          dayNum: 4, correctId: 'fourRivers', unlocks: ['e_edenRiver', 'e_pishonGold', 'e_threeRivers'],
          verse: '״וְנָהָר יֹצֵא מֵעֵדֶן לְהַשְׁקוֹת אֶת הַגָּן וּמִשָּׁם יִפָּרֵד וְהָיָה לְאַרְבָּעָה רָאשִׁים״',
          introMsg: '🌳 הגן ירוק ופורח! מה יוצא מעדן להשקות את הגן ונפרד לארבעה?',
          hintMsg: '💡 רמז: הנהר שנפרד לפישון, גיחון, חידקל ופרת!',
          successMsg: '🌊💎 איזה יופי! ארבעת הנהרות זורמים עם זהב ואבן שוהם!',
          wrongMsg: 'הגן צריך מים זורמים — חפשו את ארבעת הנהרות!'
        },
        {
          dayNum: 5, correctId: 'adamGarden', unlocks: ['e_adamGarden'],
          verse: '״וַיִּקַּח ה׳ אֱלֹהִים אֶת הָאָדָם וַיַּנִּחֵהוּ בְגַן עֵדֶן לְעָבְדָהּ וּלְשָׁמְרָהּ״',
          introMsg: '🌊 הגן והנהרות מוכנים! מה תפקידו של האדם בתוך גן עדן?',
          hintMsg: '💡 רמז: לשמור על הגן ולטפח אותו — לעבדה ולשמרה!',
          successMsg: '🌺 כל הכבוד! האדם מטפח ושומר על גן עדן!',
          wrongMsg: 'חפשו את האדם שנמצא בגן עדן לעבדה ולשמרה!'
        },
        {
          dayNum: 6, correctId: 'treeWarning', unlocks: ['e_treeWarning'],
          verse: '״מִכֹּל עֵץ הַגָּן אָכֹל תֹּאכֵל, וּמֵעֵץ הַדַּעַת טוֹב וָרָע לֹא תֹאכַל מִמֶּנּוּ״',
          introMsg: '🌺 האדם בגן עדן! איזה ציווי חשוב הוא מקבל על אחד העצים?',
          hintMsg: '💡 רמז: הציווי לא לאכול מעץ הדעת טוב ורע!',
          successMsg: '⚠️ מצוין! האדם קיבל את הציווי על עץ הדעת!',
          wrongMsg: 'אחרי שהאדם הונח בגן, מגיע הציווי החשוב על עץ הדעת!'
        },
        {
          dayNum: 7, correctId: 'edenAnimals', unlocks: ['e_fieldAnimals', 'e_skyBirds'],
          verse: '״לֹא טוֹב הֱיוֹת הָאָדָם לְבַדּוֹ... וַיִּצֶר מִן הָאֲדָמָה כָּל חַיַּת הַשָּׂדֶה וְאֵת כָּל עוֹף הַשָּׁמָיִם״',
          introMsg: '💛 ״לא טוב היות האדם לבדו״ — אילו יצורים נוצרים עכשיו מן האדמה?',
          hintMsg: '💡 רמז: חיות השדה החמודות ועוף השמיים!',
          successMsg: '🦁🐦 כל הכבוד! השלמתם את שלב גן עדן!',
          wrongMsg: 'זה השלב האחרון — חיות השדה ועוף השמיים!'
        }
      ]
    },

    medium: {
      id: 'medium',
      name: 'בינוני',
      desc: '10 שלבים בגן עדן: פיצול העצים המיוחדים, הזהב של פישון, וחיות לפני ציפורים!',
      choiceCount: 4,
      extraDistractors: ['rainCloud', 'boat'],
      steps: [
        {
          dayNum: 1, correctId: 'mist', unlocks: ['e_mist'],
          verse: '״וְאֵד יַעֲלֶה מִן הָאָרֶץ וְהִשְׁקָה אֶת כָּל פְּנֵי הָאֲדָמָה״',
          introMsg: '🏜️ האדמה יבשה — מה עולה מן הארץ ומשקה אותה?',
          hintMsg: '💡 רמז: אד רך העולה מן הארץ!',
          successMsg: '🌫️ מצוין! האד השקה את פני האדמה!',
          wrongMsg: 'קודם עולה האד מן הארץ (לפני יצירת האדם)!'
        },
        {
          dayNum: 2, correctId: 'adamDust', unlocks: ['e_adamDust'],
          verse: '״וַיִּיצֶר ה׳ אֱלֹהִים אֶת הָאָדָם עָפָר מִן הָאֲדָמָה וַיִּפַּח בְּאַפָּיו נִשְׁמַת חַיִּים״',
          introMsg: '🌫️ עכשיו נוצר האדם מעפר האדמה עם נשמת חיים!',
          hintMsg: '💡 רמז: האדם ונשמת חיים!',
          successMsg: '✨ יופי! האדם היה לנפש חיה!',
          wrongMsg: 'חפשו את יצירת האדם מעפר ונשמת חיים!'
        },
        {
          dayNum: 3, correctId: 'edenFruitTrees', unlocks: ['e_edenFruitTrees'],
          verse: '״וַיִּטַּע ה׳ אֱלֹהִים גַּן בְּעֵדֶן... כָּל עֵץ נֶחְמָד לְמַרְאֶה וְטוֹב לְמַאֲכָל״',
          introMsg: '🌿 גן עדן (חלק 1): מה צומח קודם בגן — כל עצי הפרי או העצים המיוחדים?',
          hintMsg: '💡 רמז: קודם כל עץ נחמד למראה וטוב למאכל!',
          successMsg: '🌳 נהדר! עצי הפרי של גן עדן צמחו!',
          wrongMsg: 'לפי סדר הפסוק: קודם עצי הפרי הנחמדים למראה!'
        },
        {
          dayNum: 3, correctId: 'specialTrees', unlocks: ['e_treeOfLife', 'e_treeOfKnowledge'],
          verse: '״וְעֵץ הַחַיִּים בְּתוֹךְ הַגָּן וְעֵץ הַדַּעַת טוֹב וָרָע״',
          introMsg: '🌳 גן עדן (חלק 2): אילו שני עצים מיוחדים נמצאים בתוך הגן?',
          hintMsg: '💡 רמז: עץ החיים ועץ הדעת טוב ורע!',
          successMsg: '✨🌳 מדהים! עץ החיים ועץ הדעת בלב הגן!',
          wrongMsg: 'חפשו את שני העצים המיוחדים שבתוך הגן!'
        },
        {
          dayNum: 4, correctId: 'fourRivers', unlocks: ['e_edenRiver', 'e_threeRivers'],
          verse: '״וְנָהָר יֹצֵא מֵעֵדֶן... וְהָיָה לְאַרְבָּעָה רָאשִׁים״',
          introMsg: '🌊 נהרות (חלק 1): מה יוצא מעדן ונפרד לארבעה ראשים?',
          hintMsg: '💡 רמז: ארבעת הנהרות היוצאים מעדן!',
          successMsg: '🌊 יופי! ארבעת הנהרות זורמים מעדן!',
          wrongMsg: 'קודם הנהר היוצא מעדן ונפרד לארבעה!'
        },
        {
          dayNum: 4, correctId: 'pishonGold', unlocks: ['e_pishonGold'],
          verse: '״שֵׁם הָאֶחָד פִּישׁוֹן... אֲשֶׁר שָׁם הַזָּהָב... שָׁם הַבְּדֹלַח וְאֶבֶן הַשֹּׁהַם״',
          introMsg: '🌊 נהרות (חלק 2): אילו אוצרות מיוחדים יש בארץ החוילה של נהר פישון?',
          hintMsg: '💡 רמז: זהב, בדולח ואבן השוהם!',
          successMsg: '💎✨ נפלא! הזהב ואבן השוהם נוצצים על גדת פישון!',
          wrongMsg: 'חפשו את האוצרות של נהר פישון — זהב ושוהם!'
        },
        {
          dayNum: 5, correctId: 'adamGarden', unlocks: ['e_adamGarden'],
          verse: '״וַיַּנִּחֵהוּ בְגַן עֵדֶן לְעָבְדָהּ וּלְשָׁמְרָהּ״',
          introMsg: '💎 עכשיו האדם מונח בגן עדן — מה הוא עושה שם?',
          hintMsg: '💡 רמז: לעבדה ולשמרה!',
          successMsg: '🌺 כל הכבוד! האדם מטפח את הגן!',
          wrongMsg: 'חפשו את האדם השומר ומטפח את הגן!'
        },
        {
          dayNum: 6, correctId: 'treeWarning', unlocks: ['e_treeWarning'],
          verse: '״וּמֵעֵץ הַדַּעַת טוֹב וָרָע לֹא תֹאכַל מִמֶּנּוּ״',
          introMsg: '🌺 איזה ציווי מקבל האדם על עץ הדעת?',
          hintMsg: '💡 רמז: לא תאכל ממנו!',
          successMsg: '⚠️ מצוין! הציווי נשמר!',
          wrongMsg: 'חפשו את סמל הציווי על עץ הדעת!'
        },
        {
          dayNum: 7, correctId: 'animals', unlocks: ['e_fieldAnimals'],
          verse: '״לֹא טוֹב הֱיוֹת הָאָדָם לְבַדּוֹ... וַיִּצֶר מִן הָאֲדָמָה כָּל חַיַּת הַשָּׂדֶה״',
          introMsg: '💛 חלק אחרון (1/2): מי נוצר ראשון מן האדמה בפסוק י״ט?',
          hintMsg: '💡 רמז: קודם חיות השדה (היבשה)!',
          successMsg: '🦁 נהדר! חיות השדה הגיעו אל האדם!',
          wrongMsg: 'קודם נוצרת כל חיית השדה, ורק אז עוף השמיים!'
        },
        {
          dayNum: 7, correctId: 'birds', unlocks: ['e_skyBirds'],
          verse: '״וְאֵת כָּל עוֹף הַשָּׁמָיִם״',
          introMsg: '🦁 חלק אחרון (2/2): ומי מסיים את הפסוק בשמיים?',
          hintMsg: '💡 רמז: הציפורים — עוף השמיים!',
          successMsg: '🐦✨ שיא הכבוד! השלמתם את רמת הבינוני של גן עדן!',
          wrongMsg: 'חפשו את הציפורים — עוף השמיים!'
        }
      ]
    },

    hard: {
      id: 'hard',
      name: 'קשה — לפי הפסוקים',
      desc: 'כל פרט בבראשית ב׳ (ד׳–י״ט) בנפרד לפי סדר הפסוקים המדויק (12 שלבים, 6 סמלים בכל שלב)!',
      choiceCount: 6,
      extraDistractors: ['rainCloud', 'boat'],
      steps: [
        {
          dayNum: 1, correctId: 'mist', unlocks: ['e_mist'],
          verse: 'בראשית ב׳, ו׳: ״וְאֵד יַעֲלֶה מִן הָאָרֶץ וְהִשְׁקָה אֶת כָּל פְּנֵי הָאֲדָמָה״',
          introMsg: '🏜️ פסוק ו׳: לא ירד גשם... מה עולה מן הארץ ומשקה את האדמה?',
          hintMsg: '💡 רמז: אֵד מן הארץ!',
          successMsg: '🌫️ מדויק! האד עלה והשקה את האדמה!',
          wrongMsg: 'שימו לב לפסוק ה׳–ו׳: לא גשם — אלא אד שעולה מן הארץ!'
        },
        {
          dayNum: 2, correctId: 'adamDust', unlocks: ['e_adamDust'],
          verse: 'בראשית ב׳, ז׳: ״וַיִּיצֶר ה׳ אֱלֹהִים אֶת הָאָדָם עָפָר מִן הָאֲדָמָה וַיִּפַּח בְּאַפָּיו נִשְׁמַת חַיִּים״',
          introMsg: '🌫️ פסוק ז׳: מה נוצר עכשיו מן העפר ומקבל נשמת חיים?',
          hintMsg: '💡 רמז: האדם ונשמת חיים!',
          successMsg: '✨ נפלא! האדם היה לנפש חיה!',
          wrongMsg: 'בפסוק ז׳ נוצר האדם מעפר האדמה!'
        },
        {
          dayNum: 3, correctId: 'edenFruitTrees', unlocks: ['e_edenFruitTrees'],
          verse: 'בראשית ב׳, ח׳–ט׳: ״וַיִּטַּע גַּן בְּעֵדֶן... כָּל עֵץ נֶחְמָד לְמַרְאֶה וְטוֹב לְמַאֲכָל״',
          introMsg: '✨ פסוק ח׳–ט׳ (א׳): אילו עצים מוזכרים ראשונים בגן עדן?',
          hintMsg: '💡 רמז: כל עץ פרי נחמד למראה וטוב למאכל!',
          successMsg: '🌳 מצוין! עצי הפרי צמחו בגן!',
          wrongMsg: 'לפי סדר פסוק ט׳: קודם עצי הפרי, אחר כך עץ החיים, ואז עץ הדעת!'
        },
        {
          dayNum: 3, correctId: 'treeOfLife', unlocks: ['e_treeOfLife'],
          verse: 'בראשית ב׳, ט׳: ״וְעֵץ הַחַיִּים בְּתוֹךְ הַגָּן״',
          introMsg: '🌳 פסוק ט׳ (ב׳): איזה עץ מיוחד מוזכר ראשון בתוך הגן?',
          hintMsg: '💡 רמז: עץ החיים — לפני עץ הדעת!',
          successMsg: '🌟 מדהים! עץ החיים זוהר בתוך הגן!',
          wrongMsg: 'בפסוק ט׳ עץ החיים מופיע לפני עץ הדעת!'
        },
        {
          dayNum: 3, correctId: 'treeOfKnowledge', unlocks: ['e_treeOfKnowledge'],
          verse: 'בראשית ב׳, ט׳: ״וְעֵץ הַדַּעַת טוֹב וָרָע״',
          introMsg: '🌟 פסוק ט׳ (ג׳): ומהו העץ השני המיוחד בתוך הגן?',
          hintMsg: '💡 רמז: עץ הדעת טוב ורע!',
          successMsg: '🍎✨ כל הכבוד! עץ הדעת עומד בגן!',
          wrongMsg: 'העץ השני בפסוק ט׳ הוא עץ הדעת טוב ורע!'
        },
        {
          dayNum: 4, correctId: 'edenRiver', unlocks: ['e_edenRiver'],
          verse: 'בראשית ב׳, י׳: ״וְנָהָר יֹצֵא מֵעֵדֶן לְהַשְׁקוֹת אֶת הַגָּן וּמִשָּׁם יִפָּרֵד וְהָיָה לְאַרְבָּעָה רָאשִׁים״',
          introMsg: '🍎 פסוק י׳: מה יוצא מעדן להשקות את הגן לפני שמפרטים את שמות הנהרות?',
          hintMsg: '💡 רמז: הנהר היוצא מעדן!',
          successMsg: '🌊 מעולה! הנהר יוצא מעדן ונפרד לארבעה!',
          wrongMsg: 'קודם הנהר היוצא מעדן (פסוק י׳), ואז פישון והזהב, ואז שאר הנהרות!'
        },
        {
          dayNum: 4, correctId: 'pishonGold', unlocks: ['e_pishonGold'],
          verse: 'בראשית ב׳, י״א–י״ב: ״שֵׁם הָאֶחָד פִּישׁוֹן... אֲשֶׁר שָׁם הַזָּהָב... הַבְּדֹלַח וְאֶבֶן הַשֹּׁהַם״',
          introMsg: '🌊 פסוק י״א–י״ב: מהו הנהר הראשון ואילו אוצרות יש סביבו?',
          hintMsg: '💡 רמז: פישון — זהב, בדולח ואבן השוהם!',
          successMsg: '💎✨ יש! נהר פישון מנצנץ בזהב ושוהם!',
          wrongMsg: 'פסוק י״א–י״ב מספר על פישון, הזהב, הבדולח ואבן השוהם!'
        },
        {
          dayNum: 4, correctId: 'threeRivers', unlocks: ['e_threeRivers'],
          verse: 'בראשית ב׳, י״ג–י״ד: ״וְשֵׁם הַנָּהָר הַשֵּׁנִי גִּיחוֹן... חִדֶּקֶל... וְהַנָּהָר הָרְבִיעִי הוּא פְרָת״',
          introMsg: '💎 פסוק י״ג–י״ד: מהם שלושת הנהרות הנוספים?',
          hintMsg: '💡 רמז: גיחון, חידקל ופרת!',
          successMsg: '🌊 נהדר! כל ארבעת הנהרות זורמים!',
          wrongMsg: 'חפשו את גיחון, חידקל ופרת!'
        },
        {
          dayNum: 5, correctId: 'adamGarden', unlocks: ['e_adamGarden'],
          verse: 'בראשית ב׳, ט״ו: ״וַיִּקַּח ה׳ אֱלֹהִים אֶת הָאָדָם וַיַּנִּחֵהוּ בְגַן עֵדֶן לְעָבְדָהּ וּלְשָׁמְרָהּ״',
          introMsg: '🌊 פסוק ט״ו: היכן מונח האדם ומה תפקידו?',
          hintMsg: '💡 רמז: בגן עדן לעבדה ולשמרה!',
          successMsg: '🌺 מדויק! האדם שומר ומטפח את גן עדן!',
          wrongMsg: 'בפסוק ט״ו האדם מונח בגן עדן לעבדה ולשמרה!'
        },
        {
          dayNum: 6, correctId: 'treeWarning', unlocks: ['e_treeWarning'],
          verse: 'בראשית ב׳, ט״ז–י״ז: ״מִכֹּל עֵץ הַגָּן אָכֹל תֹּאכֵל, וּמֵעֵץ הַדַּעַת טוֹב וָרָע לֹא תֹאכַל מִמֶּנּוּ״',
          introMsg: '🌺 פסוק ט״ז–י״ז: מה הציווי על עץ הדעת?',
          hintMsg: '💡 רמז: ציווי — לא תאכל ממנו!',
          successMsg: '⚠️ כל הכבוד! הציווי הוצב סביב עץ הדעת!',
          wrongMsg: 'בפסוקים ט״ז–י״ז האדם מצטווה שלא לאכול מעץ הדעת!'
        },
        {
          dayNum: 7, correctId: 'animals', unlocks: ['e_fieldAnimals'],
          verse: 'בראשית ב׳, י״ח–י״ט: ״לֹא טוֹב הֱיוֹת הָאָדָם לְבַדּוֹ... וַיִּצֶר מִן הָאֲדָמָה כָּל חַיַּת הַשָּׂדֶה״',
          introMsg: '💛 פסוק י״ח–י״ט (א׳): מי נוצר ראשון מן האדמה?',
          hintMsg: '💡 רמז: חיות השדה לפני עוף השמיים!',
          successMsg: '🦁 מצוין! חיות השדה הגיעו לגן עדן!',
          wrongMsg: 'בפסוק י״ט נוצרת קודם כל חיית השדה!'
        },
        {
          dayNum: 7, correctId: 'birds', unlocks: ['e_skyBirds'],
          verse: 'בראשית ב׳, י״ט: ״וְאֵת כָּל עוֹף הַשָּׁמָיִם״',
          introMsg: '🦁 פסוק י״ט (ב׳): ומי מסיים את הקטע בשמיים?',
          hintMsg: '💡 רמז: הציפורים — עוף השמיים!',
          successMsg: '🐦✨ אלופי התנ״ך! השלמתם את כל 12 שלבי גן עדן לפי הפסוקים!',
          wrongMsg: 'השלב האחרון הוא עוף השמיים (הציפורים)!'
        }
      ]
    }
  };

  window.BibleGame.registerLevel(2, {
    id: 2,
    type: 'steps',
    isRoundWorld: false,
    trackerMeta: EDEN_TRACKER_META,
    difficulties: EDEN_DIFFICULTIES,
    layerKeys: ['e_mist', 'e_adamDust', 'e_edenFruitTrees', 'e_treeOfLife', 'e_treeOfKnowledge', 'e_edenRiver', 'e_pishonGold', 'e_threeRivers', 'e_adamGarden', 'e_treeWarning', 'e_fieldAnimals', 'e_skyBirds'],
    introVerse: '״וְכֹל שִׂיחַ הַשָּׂדֶה טֶרֶם יִהְיֶה בָאָרֶץ... כִּי לֹא הִמְטִיר ה׳ אֱלֹהִים... וְאָדָם אַיִן״',
    introClipId: 'e_intro',
    trayTitle: 'מה קורה עכשיו בגן עדן?',
    endIcon: '🦁',
    victoryBadge: '🌿 גן עדן מושלם!',
    victoryHeading: '🌿 כל הכבוד! בניתם את גן עדן!',
    victoryDesc: 'מדהים! מילאתם את האדמה באד מן הארץ, נפחתם נשמת חיים באדם, נטעתם את גן עדן עם ארבעת הנהרות ועצי הפרי, והבאתם את כל חיות השדה ועוף השמיים!',
    render: function (ctx, cw, ch, t, nowMs, api) {
      D.setCtx(ctx);
      const layerProgress = api.layerProgress;
      const eMist = layerProgress.e_mist;
      const eAdam = layerProgress.e_adamDust;
      const eFruit = layerProgress.e_edenFruitTrees;
      const eLife = layerProgress.e_treeOfLife;
      const eKnow = layerProgress.e_treeOfKnowledge;
      const eRiv = layerProgress.e_edenRiver;
      const eGold = layerProgress.e_pishonGold;
      const eThree = layerProgress.e_threeRivers;
      const eGard = layerProgress.e_adamGarden;
      const eWarn = layerProgress.e_treeWarning;
      const eAnim = layerProgress.e_fieldAnimals;
      const eBird = layerProgress.e_skyBirds;

      // Sky of Genesis 2: warm sunny golden-blue sky
      const eSky = ctx.createLinearGradient(0, 0, 0, ch * 0.65);
      eSky.addColorStop(0, '#0284c7');
      eSky.addColorStop(0.55, '#7dd3fc');
      eSky.addColorStop(1, '#fef3c7');
      ctx.fillStyle = eSky;
      ctx.fillRect(0, 0, cw, ch);

      // Soft sun glow in upper right
      const sg = ctx.createRadialGradient(cw * 0.78, ch * 0.22, 6, cw * 0.78, ch * 0.22, 64);
      sg.addColorStop(0, 'rgba(255, 247, 200, 0.95)');
      sg.addColorStop(0.45, 'rgba(253, 224, 71, 0.45)');
      sg.addColorStop(1, 'rgba(253, 224, 71, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(cw * 0.78, ch * 0.22, 64, 0, Math.PI * 2);
      ctx.fill();

      // Soft clouds
      drawCloud(((t * 10) % (cw + 120)) - 60, ch * 0.22, 0.7, 0.85);
      drawCloud(((t * 7 + cw * 0.55) % (cw + 120)) - 60, ch * 0.16, 0.56, 0.72);

      // Flying birds (עוף השמיים)
      if (eBird > 0.01) {
        ctx.save();
        ctx.globalAlpha = eBird;
        drawBird(((t * 42) % (cw + 80)) - 40, ch * 0.28 + Math.sin(t * 2.5) * 8, '#f43f5e', 0.86, t, 0);
        drawBird(((t * 34 + cw * 0.42) % (cw + 80)) - 40, ch * 0.36 + Math.cos(t * 2.2) * 7, '#fbbf24', 0.8, t, 2);
        drawBird(((t * 48 + cw * 0.75) % (cw + 80)) - 40, ch * 0.20 + Math.sin(t * 3.1) * 6, '#a855f7', 0.75, t, 4);
        ctx.restore();
      }

      // Base Dry Earth Hills (turns moist brown with mist, then lush green with Eden)
      ctx.fillStyle = eMist > 0.5 ? '#92400e' : '#c28135';
      ctx.beginPath();
      ctx.moveTo(0, ch * 0.56);
      ctx.quadraticCurveTo(cw * 0.5, ch * 0.42, cw, ch * 0.56);
      ctx.lineTo(cw, ch);
      ctx.lineTo(0, ch);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = eMist > 0.5 ? '#b45309' : '#d99b4e';
      ctx.beginPath();
      ctx.moveTo(0, ch * 0.66);
      ctx.quadraticCurveTo(cw * 0.35, ch * 0.52, cw, ch * 0.68);
      ctx.lineTo(cw, ch);
      ctx.lineTo(0, ch);
      ctx.closePath();
      ctx.fill();

      // Lush green Eden meadow when fruit trees planted
      if (eFruit > 0.01) {
        ctx.save();
        ctx.globalAlpha = eFruit;
        ctx.fillStyle = '#16a34a';
        ctx.beginPath();
        ctx.moveTo(0, ch * 0.56);
        ctx.quadraticCurveTo(cw * 0.5, ch * 0.42, cw, ch * 0.56);
        ctx.lineTo(cw, ch);
        ctx.lineTo(0, ch);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#4ade80';
        ctx.beginPath();
        ctx.moveTo(0, ch * 0.66);
        ctx.quadraticCurveTo(cw * 0.38, ch * 0.53, cw, ch * 0.68);
        ctx.lineTo(cw, ch);
        ctx.lineTo(0, ch);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Rising Mist from the Earth (אד יעלה מן הארץ)
      if (eMist > 0.01) {
        ctx.save();
        ctx.globalAlpha = eMist * (1 - eFruit * 0.55);
        for (let m = 0; m < 7; m++) {
          const mx = cw * (0.14 + m * 0.12) + Math.sin(t * 1.4 + m) * 14;
          const my = ch * (0.64 - ((t * 0.09 + m * 0.14) % 0.24));
          const mg = ctx.createRadialGradient(mx, my, 4, mx, my, 36);
          mg.addColorStop(0, 'rgba(224, 242, 254, 0.72)');
          mg.addColorStop(1, 'rgba(186, 230, 253, 0)');
          ctx.fillStyle = mg;
          ctx.beginPath();
          ctx.arc(mx, my, 36, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Subtle barren earth label before mist
      if (eMist < 0.95) {
        ctx.save();
        ctx.globalAlpha = 1 - eMist;
        ctx.fillStyle = 'rgba(30, 20, 10, 0.68)';
        ctx.font = 'bold 16px "Varela Round", "Rubik", Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('אֲדָמָה יְבֵשָׁה — טֶרֶם צָמַח שִׂיחַ הַשָּׂדֶה', cw * 0.5, ch * 0.42);
        ctx.restore();
      }

      // Eden River & 4 Heads (פישון, גיחון, חידקל, פרת)
      if (eRiv > 0.01) {
        ctx.save();
        ctx.globalAlpha = eRiv;
        ctx.lineCap = 'round';
        // Main river flowing from Eden center
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 14;
        ctx.beginPath();
        ctx.moveTo(cw * 0.50, ch * 0.58);
        ctx.quadraticCurveTo(cw * 0.52, ch * 0.68, cw * 0.50, ch * 0.76);
        ctx.stroke();

        // Pishon branch (leftmost)
        ctx.strokeStyle = '#0ea5e9';
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.moveTo(cw * 0.50, ch * 0.74);
        ctx.quadraticCurveTo(cw * 0.30, ch * 0.80, cw * 0.16, ch * 0.95);
        ctx.stroke();

        // Other 3 branches (Gihon, Hiddekel, Euphrates)
        const branchAlpha = eThree > 0.01 ? eThree : 0.45;
        ctx.save();
        ctx.globalAlpha = eRiv * branchAlpha;
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(cw * 0.50, ch * 0.74);
        ctx.quadraticCurveTo(cw * 0.41, ch * 0.84, cw * 0.37, ch * 0.98);
        ctx.moveTo(cw * 0.50, ch * 0.74);
        ctx.quadraticCurveTo(cw * 0.59, ch * 0.84, cw * 0.63, ch * 0.98);
        ctx.moveTo(cw * 0.50, ch * 0.74);
        ctx.quadraticCurveTo(cw * 0.70, ch * 0.80, cw * 0.84, ch * 0.95);
        ctx.stroke();
        ctx.restore();

        // Animated water glints
        ctx.strokeStyle = 'rgba(224, 242, 254, 0.75)';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([6, 8]);
        ctx.lineDashOffset = -t * 28;
        ctx.beginPath();
        ctx.moveTo(cw * 0.50, ch * 0.60);
        ctx.lineTo(cw * 0.50, ch * 0.75);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }

      // Pishon Gold, Bdellium & Onyx Gems (זהב, בדולח ואבן השוהם)
      if (eGold > 0.01) {
        ctx.save();
        ctx.globalAlpha = eGold;
        const gems = [
          [0.24, 0.80, '#fbbf24'], [0.31, 0.84, '#fef08a'],
          [0.20, 0.86, '#34d399'], [0.27, 0.89, '#e0f2fe'],
          [0.34, 0.79, '#fbbf24']
        ];
        gems.forEach(function (g, idx) {
          const pulse = 1 + 0.18 * Math.sin(t * 4 + idx);
          ctx.fillStyle = g[2];
          ctx.beginPath();
          ctx.arc(cw * g[0], ch * g[1], 4.6 * pulse * eGold, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.restore();
      }

      // Eden Fruit Trees on sides
      if (eFruit > 0.01) {
        drawTree(cw * 0.20, ch * 0.64, 0.78 * eFruit, '#fb923c');
        drawTree(cw * 0.80, ch * 0.64, 0.78 * eFruit, '#facc15');
      }

      // Tree of Life (עץ החיים) — glowing golden-emerald at center-left
      if (eLife > 0.01) {
        ctx.save();
        ctx.translate(cw * 0.36, ch * 0.61);
        ctx.scale(0.95 * eLife, 0.95 * eLife);
        const lg = ctx.createRadialGradient(0, -42, 6, 0, -42, 42);
        lg.addColorStop(0, 'rgba(254, 240, 138, 0.85)');
        lg.addColorStop(1, 'rgba(254, 240, 138, 0)');
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.arc(0, -42, 42, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#92400e';
        ctx.beginPath();
        ctx.roundRect(-6, -34, 12, 36, 4);
        ctx.fill();
        ctx.fillStyle = '#10b981';
        ctx.beginPath();
        ctx.arc(0, -46, 22, 0, Math.PI * 2);
        ctx.arc(-15, -37, 14, 0, Math.PI * 2);
        ctx.arc(15, -37, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(0, -46, 6 + Math.sin(t * 4) * 1.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Tree of Knowledge (עץ הדעת טוב ורע) — mystical emerald/purple with ruby fruit at center-right
      if (eKnow > 0.01) {
        ctx.save();
        ctx.translate(cw * 0.64, ch * 0.61);
        ctx.scale(0.95 * eKnow, 0.95 * eKnow);
        ctx.fillStyle = '#78350f';
        ctx.beginPath();
        ctx.roundRect(-6, -34, 12, 36, 4);
        ctx.fill();
        ctx.fillStyle = '#15803d';
        ctx.beginPath();
        ctx.arc(-10, -42, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#9333ea';
        ctx.beginPath();
        ctx.arc(10, -42, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f43f5e';
        ctx.beginPath();
        ctx.arc(-6, -40, 4.6, 0, Math.PI * 2);
        ctx.arc(9, -45, 4.6, 0, Math.PI * 2);
        ctx.arc(4, -33, 4.6, 0, Math.PI * 2);
        ctx.fill();

        // Protective commandment ring + bold red prohibition X (לא תאכל ממנו)
        if (eWarn > 0.01) {
          ctx.globalAlpha = eWarn;
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 3;
          ctx.setLineDash([6, 5]);
          ctx.beginPath();
          ctx.arc(0, -42, 30 + Math.sin(t * 4) * 2, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);

          // Bold red prohibition circle & X
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 7;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.arc(0, -42, 21, 0, Math.PI * 2);
          ctx.moveTo(-13, -55);
          ctx.lineTo(13, -29);
          ctx.moveTo(13, -55);
          ctx.lineTo(-13, -29);
          ctx.stroke();

          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = 4.2;
          ctx.beginPath();
          ctx.arc(0, -42, 21, 0, Math.PI * 2);
          ctx.moveTo(-13, -55);
          ctx.lineTo(13, -29);
          ctx.moveTo(13, -55);
          ctx.lineTo(-13, -29);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Adam (formed from dust -> tending the Garden of Eden)
      if (eAdam > 0.01) {
        ctx.save();
        ctx.globalAlpha = eAdam;
        const adamX = lerp(cw * 0.50, cw * 0.49, eGard);
        const adamY = lerp(ch * 0.69, ch * 0.66, eGard);
        if (eGard < 0.5) {
          // Golden breath-of-life halo when newly formed
          const bh = ctx.createRadialGradient(adamX, adamY - 10, 4, adamX, adamY - 10, 32);
          bh.addColorStop(0, 'rgba(254, 240, 138, 0.7)');
          bh.addColorStop(1, 'rgba(254, 240, 138, 0)');
          ctx.fillStyle = bh;
          ctx.beginPath();
          ctx.arc(adamX, adamY - 10, 32, 0, Math.PI * 2);
          ctx.fill();
        }
        drawPerson(adamX, adamY, eGard > 0.5 ? '#2563eb' : '#d97706', '#78350f', 0.86 * eAdam, t, 1);
        ctx.restore();
      }

      // Field Animals (חיות השדה — friendly lion + hopping bunny)
      if (eAnim > 0.01) {
        ctx.save();
        ctx.globalAlpha = eAnim;
        drawLion(cw * 0.27, ch * 0.72, 0.72 * eAnim, t);
        // Hopping bunny on the right meadow
        const bx = cw * 0.72;
        const by = ch * 0.72 - Math.abs(Math.sin(t * 4)) * 7;
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.ellipse(bx, by, 10, 8, 0, 0, Math.PI * 2);
        ctx.ellipse(bx - 3, by - 12, 3, 8, -0.15, 0, Math.PI * 2);
        ctx.ellipse(bx + 3, by - 12, 3, 8, 0.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.arc(bx - 3, by - 2, 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Festive Eden Complete Ribbon
      if (api.isCompleted) {
        const ribW = 176;
        const ribH = 34;
        const ribX = cw * 0.5 - ribW / 2;
        const ribY = ch * 0.08;
        ctx.fillStyle = 'rgba(12, 34, 26, 0.86)';
        ctx.strokeStyle = '#52d681';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.roundRect(ribX, ribY, ribW, ribH, 17);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#bbf7d0';
        ctx.font = 'bold 16px "Varela Round", "Rubik", Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🌿 גַּן עֵדֶן מֻשְׁלָם! 🌿', cw * 0.5, ribY + 22);
      }
    }
  });
})();