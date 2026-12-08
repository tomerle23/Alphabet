(function () {
  'use strict';
  const D = window.BibleDraw;

  // אופציונלי: רישום אייקונים מותאמים אישית לשלב זה בלבד
  // window.BibleIcons.register({
  //   myIcon: { label: 'תיבה', svg: '<svg viewBox="0 0 80 80" width="60" height="60">...</svg>' }
  // });

  window.BibleGame.registerLevel(5, {
    id: 5,
    type: 'steps', // 'steps' למשחק שלבים רגיל, או 'custom' למיני-משחק מיוחד
    isRoundWorld: false,
    trackerMeta: [
      { id: 1, icon: '🌧️', label: 'המבול' }
    ],
    layerKeys: ['step1'],
    introVerse: '״וַיֹּאמֶר אֱלֹהִים לְנֹחַ...״',
    introClipId: '', // אופציונלי: שם קובץ MP3 בתיקיית audio/ ללא סיומת
    trayTitle: 'מה קורה בשלב?',
    endIcon: '🌈',
    victoryBadge: '🌈 כל הכבוד!',
    victoryHeading: 'סיימתם את שלב 5!',
    victoryDesc: 'תיאור הניצחון של השלב.',
    difficulties: {
      easy: {
        label: 'קל',
        desc: 'תיאור רמה קלה',
        choiceCount: 3,
        steps: [
          {
            trackerIdx: 0,
            badge: '🌧️ שלב ראשון',
            verse: '״וַיֹּאמֶר אֱלֹהִים לְנֹחַ...״',
            clipId: '',
            prompt: 'גררו את הסמל הנכון!',
            introMsg: 'הודעת פתיחה לשלב',
            hintMsg: '💡 רמז לשלב',
            successMsg: 'כל הכבוד!',
            correctId: 'light', // מזהה מתוך window.BibleIcons
            distractorPool: ['sky', 'sun', 'moon'],
            unlockLayers: ['step1']
          }
        ]
      },
      medium: { label: 'בינוני', desc: 'תיאור', choiceCount: 4, steps: [] },
      hard: { label: 'קשה', desc: 'תיאור', choiceCount: 5, steps: [] }
    },
    render: function (ctx, cw, ch, t, nowMs, api) {
      D.setCtx(ctx);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, cw, ch);
      // ציירו כאן את הסצנה לפי api.layerProgress
    }
  });
})();
