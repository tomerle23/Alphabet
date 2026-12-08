(function () {
  'use strict';

  /**
   * רשימת כל השלבים במשחק (קובץ קל מאוד — נטען מיידית).
   * כדי להוסיף שלב חדש (עד 50+ שלבים):
   * 1. הוסיפו אובייקט חדש למערך למטה עם ready: true ו-script: 'levels/level-05.js'
   * 2. צרו את הקובץ levels/level-05.js לפי התבנית ב-levels/_template.js
   */
  window.BIBLE_LEVELS_MANIFEST = [
    {
      id: 1,
      book: 'בראשית',
      icon: '🌍',
      pill: '📖 בראשית פרק א׳',
      title: 'בריאת העולם',
      subtitle: 'שלב 1: בוראים עולם עגול עד יום שבת!',
      shortLabel: '🌍 שלב 1: בראשית פרק א׳ — בריאת העולם',
      script: 'levels/level-01.js',
      ready: true
    },
    {
      id: 2,
      book: 'בראשית',
      icon: '🌿',
      pill: '🌿 בראשית פרק ב׳',
      title: 'גן עדן',
      subtitle: 'שלב 2: בונים את גן עדן — מהאדם והאד ועד הנהרות והעצים!',
      shortLabel: '🌿 שלב 2: בראשית פרק ב׳ — גן עדן',
      script: 'levels/level-02.js',
      ready: true
    },
    {
      id: 3,
      book: 'בראשית',
      icon: '🦁',
      pill: '🦁 בראשית פרק ב׳ (י״ט-כ״ג)',
      title: 'שמות החיות ויצירת חווה',
      subtitle: 'שלב 3: האדם קורא שמות לחיות, נרדם בתרדמה ופוגש את חווה!',
      shortLabel: '🦁 שלב 3: שמות החיות ויצירת חווה',
      script: 'levels/level-03.js',
      ready: true
    },
    {
      id: 4,
      book: 'בראשית',
      icon: '🐍',
      pill: '🐍 בראשית פרק ג׳',
      title: 'הנחש והפרי האסור',
      subtitle: 'שלב 4: הנחש מפתה, חווה ואדם טועמים, ולומדים על אחריות!',
      shortLabel: '🐍 שלב 4: הנחש והפרי האסור',
      script: 'levels/level-04.js',
      ready: true
    },
    {
      id: 5,
      book: 'בראשית',
      icon: '🌾',
      pill: '🌾 בראשית פרק ד׳',
      title: 'קין והבל',
      subtitle: 'שלב 5: שמות, תפקידים, מנחות, בחירת עונש ואות קין!',
      shortLabel: '🌾 שלב 5: בראשית פרק ד׳ — קין והבל',
      script: 'levels/level-05.js',
      ready: true
    }
  ];
})();
