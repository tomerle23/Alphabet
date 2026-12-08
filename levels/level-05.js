(function () {
  'use strict';
  const D = window.BibleDraw;
  const lerp = D.lerp;
  const drawCloud = D.drawCloud;
  const drawSpeechPill = D.drawSpeechPill;

  let _ctx = null;
  let _api = null;

  function shuffleArray(arr) { return _api.shuffleArray(arr); }
  function ensureAudio() { return _api.ensureAudio(); }
  function playTone(f, d, type, v, delay) { return _api.playTone(f, d, type, v, delay); }
  function setFeedback(t, m) { _api.setFeedback(t, m); }
  function playPickSound() { _api.playPickSound(); }
  function playWrongSound() { _api.playWrongSound(); }
  function playSuccessSound(i) { _api.playSuccessSound(i); }
  function playShabbatFanfare() { _api.playShabbatFanfare(); }
  function playVerseClips(ids, f) { _api.playVerseClips(ids, f); }
  function spawnBurstSparkles(n) { _api.spawnBurstSparkles(n); }
  function renderDaysTracker() { _api.renderTracker(); }
  function renderTray() { renderStage5Tray(); }
  function resetGame() { return _api.resetGame(); }

  let currentDifficulty = 'easy';
  let isTransitioning = false;
  let hintActiveId = null;
  let currentChoices = [];

  let dayBadgeEl, verseTextEl, trayTitleEl, trayPromptEl, iconsGridEl, worldDropZoneEl;
  let victoryHeadingEl, victoryDescEl, victoryOverlay, nextChapterBtn, nextDiffBtn;

  const S5_TRACKER_META = [
    { key: 'name_cain', icon: '👶', label: 'שֵׁם א׳' },
    { key: 'name_abel', icon: '👶', label: 'שֵׁם ב׳' },
    { key: 'role_cain', icon: '🌾', label: 'תַּפְקִיד א׳' },
    { key: 'role_abel', icon: '🐑', label: 'תַּפְקִיד ב׳' },
    { key: 'offerings', icon: '🔥', label: 'מִנְחוֹת' },
    { key: 'warning', icon: '☁️', label: 'אַזְהָרָה' },
    { key: 'punish_cain', icon: '⚖️', label: 'עֹנֶשׁ' },
    { key: 'done', icon: '✨', label: 'אוֹת קַיִן' }
  ];

  // Crisp colorful SVG icons for every choice card (no missing Windows emojis)
  const S5_SVGS = {
    cain: '<svg viewBox="0 0 80 80" width="60" height="60"><circle cx="40" cy="36" r="22" fill="#fde68a" stroke="#92400e" stroke-width="2.5"/><path d="M18 32 Q40 10 62 32" fill="#78350f"/><circle cx="33" cy="36" r="2.8" fill="#0f172a"/><circle cx="47" cy="36" r="2.8" fill="#0f172a"/><path d="M33 45 Q40 51 47 45" stroke="#92400e" stroke-width="2.5" fill="none" stroke-linecap="round"/><rect x="26" y="56" width="28" height="16" rx="6" fill="#d97706"/></svg>',
    abel: '<svg viewBox="0 0 80 80" width="60" height="60"><circle cx="40" cy="36" r="22" fill="#fef3c7" stroke="#1e40af" stroke-width="2.5"/><path d="M18 32 Q40 12 62 32" fill="#92400e"/><circle cx="33" cy="36" r="2.8" fill="#0f172a"/><circle cx="47" cy="36" r="2.8" fill="#0f172a"/><path d="M33 45 Q40 51 47 45" stroke="#1e40af" stroke-width="2.5" fill="none" stroke-linecap="round"/><rect x="26" y="56" width="28" height="16" rx="6" fill="#3b82f6"/></svg>',
    shet: '<svg viewBox="0 0 80 80" width="60" height="60"><circle cx="40" cy="36" r="21" fill="#fed7aa" stroke="#475569" stroke-width="2.5"/><path d="M20 30 Q40 12 60 30" fill="#334155"/><circle cx="33" cy="36" r="2.6" fill="#0f172a"/><circle cx="47" cy="36" r="2.6" fill="#0f172a"/><path d="M34 45 Q40 49 46 45" stroke="#475569" stroke-width="2.5" fill="none"/><rect x="27" y="56" width="26" height="15" rx="6" fill="#10b981"/></svg>',
    noah: '<svg viewBox="0 0 80 80" width="60" height="60"><path d="M12 48 Q40 64 68 48 L62 34 L18 34 Z" fill="#b45309" stroke="#451a03" stroke-width="2"/><rect x="24" y="20" width="32" height="14" rx="3" fill="#fde68a"/><path d="M20 20 L40 8 L60 20 Z" fill="#ef4444"/><path d="M8 62 Q24 56 40 62 T72 62" stroke="#38bdf8" stroke-width="4" fill="none" stroke-linecap="round"/></svg>',
    chanoch: '<svg viewBox="0 0 80 80" width="60" height="60"><rect x="18" y="14" width="44" height="52" rx="6" fill="#fef3c7" stroke="#92400e" stroke-width="2.5"/><line x1="28" y1="28" x2="52" y2="28" stroke="#92400e" stroke-width="3" stroke-linecap="round"/><line x1="28" y1="40" x2="52" y2="40" stroke="#92400e" stroke-width="3" stroke-linecap="round"/><line x1="28" y1="52" x2="44" y2="52" stroke="#92400e" stroke-width="3" stroke-linecap="round"/></svg>',
    shem: '<svg viewBox="0 0 80 80" width="60" height="60"><polygon points="40,10 48,30 70,30 52,43 58,64 40,51 22,64 28,43 10,30 32,30" fill="#fde047" stroke="#ca8a04" stroke-width="2.5"/></svg>',

    farmer: '<svg viewBox="0 0 80 80" width="60" height="60"><path d="M10 66 Q40 54 70 66 L70 74 L10 74 Z" fill="#92400e"/><path d="M26 60 L26 26 M40 60 L40 20 M54 60 L54 26" stroke="#facc15" stroke-width="4" stroke-linecap="round"/><ellipse cx="26" cy="24" rx="4" ry="8" fill="#fde047"/><ellipse cx="40" cy="18" rx="4.5" ry="9" fill="#fde047"/><ellipse cx="54" cy="24" rx="4" ry="8" fill="#fde047"/></svg>',
    shepherd: '<svg viewBox="0 0 80 80" width="60" height="60"><circle cx="38" cy="46" r="14" fill="#ffffff" stroke="#94a3b8" stroke-width="2"/><circle cx="28" cy="44" r="9" fill="#ffffff"/><circle cx="48" cy="44" r="9" fill="#ffffff"/><circle cx="54" cy="40" r="7" fill="#1e293b"/><circle cx="56" cy="39" r="1.5" fill="#ffffff"/><path d="M18 66 L18 22 A7 7 0 0 1 32 22" stroke="#92400e" stroke-width="4" fill="none" stroke-linecap="round"/></svg>',
    fisher: '<svg viewBox="0 0 80 80" width="60" height="60"><path d="M14 60 Q32 22 54 16" stroke="#78350f" stroke-width="3.5" fill="none"/><line x1="54" y1="16" x2="54" y2="44" stroke="#cbd5e1" stroke-width="2"/><ellipse cx="54" cy="54" rx="12" ry="7" fill="#38bdf8" stroke="#0284c7" stroke-width="2"/><polygon points="42,54 34,48 34,60" fill="#38bdf8"/></svg>',
    tent: '<svg viewBox="0 0 80 80" width="60" height="60"><polygon points="40,14 10,64 70,64" fill="#fbbf24" stroke="#92400e" stroke-width="2.5"/><polygon points="40,36 30,64 50,64" fill="#78350f"/></svg>',
    sailor: '<svg viewBox="0 0 80 80" width="60" height="60"><path d="M14 52 L66 52 L58 66 L22 66 Z" fill="#b45309"/><line x1="40" y1="52" x2="40" y2="14" stroke="#78350f" stroke-width="3"/><polygon points="40,16 62,44 40,44" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/></svg>',
    musician: '<svg viewBox="0 0 80 80" width="60" height="60"><path d="M22 64 C16 40 24 16 40 16 C56 16 64 40 58 64 Z" fill="none" stroke="#eab308" stroke-width="4.5"/><line x1="30" y1="22" x2="30" y2="62" stroke="#fde047" stroke-width="2"/><line x1="40" y1="18" x2="40" y2="62" stroke="#fde047" stroke-width="2"/><line x1="50" y1="22" x2="50" y2="62" stroke="#fde047" stroke-width="2"/><rect x="18" y="60" width="44" height="8" rx="4" fill="#92400e"/></svg>',

    best_lamb: '<svg viewBox="0 0 80 80" width="60" height="60"><circle cx="40" cy="44" r="16" fill="#ffffff" stroke="#eab308" stroke-width="2.5"/><circle cx="28" cy="42" r="10" fill="#ffffff"/><circle cx="50" cy="42" r="10" fill="#ffffff"/><circle cx="56" cy="36" r="8" fill="#fef3c7" stroke="#92400e" stroke-width="1.5"/><circle cx="59" cy="35" r="1.8" fill="#0f172a"/><polygon points="40,10 43,18 51,18 45,23 47,30 40,26 33,30 35,23 29,18 37,18" fill="#fde047"/></svg>',
    ordinary_fruit: '<svg viewBox="0 0 80 80" width="60" height="60"><circle cx="30" cy="48" r="13" fill="#ef4444" stroke="#991b1b" stroke-width="2"/><circle cx="50" cy="50" r="12" fill="#f97316" stroke="#9a3412" stroke-width="2"/><path d="M30 35 L32 27" stroke="#78350f" stroke-width="3" stroke-linecap="round"/><ellipse cx="37" cy="29" rx="6" ry="3" fill="#22c55e"/></svg>',
    sticks: '<svg viewBox="0 0 80 80" width="60" height="60"><line x1="16" y1="58" x2="62" y2="26" stroke="#92400e" stroke-width="7" stroke-linecap="round"/><line x1="20" y1="28" x2="64" y2="56" stroke="#78350f" stroke-width="6" stroke-linecap="round"/><line x1="42" y1="40" x2="52" y2="20" stroke="#92400e" stroke-width="4" stroke-linecap="round"/></svg>',
    pebbles: '<svg viewBox="0 0 80 80" width="60" height="60"><ellipse cx="30" cy="52" rx="16" ry="11" fill="#94a3b8" stroke="#475569" stroke-width="2.5"/><ellipse cx="52" cy="54" rx="13" ry="9" fill="#64748b" stroke="#334155" stroke-width="2.5"/><ellipse cx="42" cy="38" rx="12" ry="8" fill="#cbd5e1" stroke="#475569" stroke-width="2"/></svg>',
    leaves: '<svg viewBox="0 0 80 80" width="60" height="60"><path d="M18 58 Q22 22 58 18 Q54 54 18 58 Z" fill="#d97706" stroke="#92400e" stroke-width="2"/><line x1="18" y1="58" x2="54" y2="22" stroke="#fde68a" stroke-width="2"/></svg>',
    sand: '<svg viewBox="0 0 80 80" width="60" height="60"><path d="M10 62 Q40 24 70 62 Z" fill="#fcd34d" stroke="#d97706" stroke-width="2"/><circle cx="34" cy="48" r="2" fill="#b45309"/><circle cx="46" cy="52" r="2" fill="#b45309"/><circle cx="40" cy="40" r="2" fill="#b45309"/></svg>',

    wander: '<svg viewBox="0 0 80 80" width="60" height="60"><path d="M14 68 Q40 46 66 28" stroke="#d6d3d1" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M14 68 Q40 46 66 28" stroke="#78350f" stroke-width="2" stroke-dasharray="5 5" fill="none"/><line x1="52" y1="16" x2="46" y2="56" stroke="#92400e" stroke-width="4" stroke-linecap="round"/></svg>',
    stone: '<svg viewBox="0 0 80 80" width="60" height="60"><polygon points="20,60 14,36 32,20 56,24 66,46 54,62" fill="#94a3b8" stroke="#334155" stroke-width="2.5"/></svg>',
    fly: '<svg viewBox="0 0 80 80" width="60" height="60"><circle cx="30" cy="44" r="14" fill="#f8fafc"/><circle cx="46" cy="40" r="16" fill="#f8fafc"/><circle cx="56" cy="46" r="11" fill="#f8fafc"/></svg>',
    mute: '<svg viewBox="0 0 80 80" width="60" height="60"><circle cx="40" cy="40" r="24" fill="#fecaca" stroke="#ef4444" stroke-width="3"/><line x1="24" y1="24" x2="56" y2="56" stroke="#ef4444" stroke-width="5" stroke-linecap="round"/></svg>',
    cave: '<svg viewBox="0 0 80 80" width="60" height="60"><polygon points="10,66 40,14 70,66" fill="#78716c" stroke="#44403c" stroke-width="2.5"/><path d="M28 66 A12 18 0 0 1 52 66 Z" fill="#0f172a"/></svg>',
    snow: '<svg viewBox="0 0 80 80" width="60" height="60"><g stroke="#bae6fd" stroke-width="4" stroke-linecap="round"><line x1="40" y1="14" x2="40" y2="66"/><line x1="16" y1="28" x2="64" y2="52"/><line x1="16" y1="52" x2="64" y2="28"/></g></svg>'
  };

  const NAME_POOL = [
    { id: 'cain', label: 'קַיִן' },
    { id: 'abel', label: 'הֶבֶל' },
    { id: 'shet', label: 'שֵׁת' },
    { id: 'noah', label: 'נֹחַ' },
    { id: 'chanoch', label: 'חֲנוֹךְ' },
    { id: 'shem', label: 'שֵׁם' }
  ];

  const ROLE_POOL = [
    { id: 'farmer', label: 'עֹבֵד אֲדָמָה' },
    { id: 'shepherd', label: 'רֹעֵה צֹאן' },
    { id: 'fisher', label: 'דַּיָּג' },
    { id: 'tent', label: 'תּוֹפֵר אֹהָלִים' },
    { id: 'sailor', label: 'בּוֹנֶה סִירוֹת' },
    { id: 'musician', label: 'מְנַגֵּן בְּכִנּוֹר' }
  ];

  const OFFER_POOL = [
    { id: 'best_lamb', label: 'מִבְּכֹרוֹת צֹאנוֹ (הַמֻּבְחָרוֹת)' },
    { id: 'ordinary_fruit', label: 'פֵּרוֹת רְגִילִים (לֹא הַמֻּבְחָרִים)' },
    { id: 'sticks', label: 'עֲנָפִים יְבֵשִׁים' },
    { id: 'pebbles', label: 'אֲבָנִים קְטַנּוֹת' },
    { id: 'leaves', label: 'עָלִים פְּשׁוּטִים' },
    { id: 'sand', label: 'חוֹל מֵהַשְּׁבִיל' }
  ];

  const PUNISH_POOL = [
    { id: 'wander', label: 'נָע וָנָד בָּאָרֶץ — מְגֹרָשׁ לִנְדֹּד וְהָאֲדָמָה לֹא תִתֵּן כֹּחָהּ' },
    { id: 'stone', label: 'לַהֲפֹךְ לְאֶבֶן בַּשָּׂדֶה' },
    { id: 'fly', label: 'לָעוּף לָעֲנָנִים' },
    { id: 'mute', label: 'לְאַבֵּד אֶת הַקּוֹל' },
    { id: 'cave', label: 'לָגוּר רַק בִּמְעָרָה' },
    { id: 'snow', label: 'לִחְיוֹת בַּשֶּׁלֶג' }
  ];

  let s5Phase = 'name_cain';
  let s5PhaseStartMs = 0;
  let s5Timers = [];
  let s5HasCainName = false;
  let s5HasAbelName = false;
  let s5HasCainRole = false;
  let s5HasAbelRole = false;
  let s5HasAbelOffer = false;
  let s5HasCainOffer = false;

  function clearS5Timers() {
    s5Timers.forEach(function (tid) { clearTimeout(tid); });
    s5Timers = [];
  }

  function getChoiceCount() {
    if (currentDifficulty === 'hard') return 6;
    if (currentDifficulty === 'medium') return 5;
    return 4;
  }

  function pickChoices(pool, correctId) {
    const count = getChoiceCount();
    const correct = pool.find(function (p) { return p.id === correctId; });
    const others = shuffleArray(pool.filter(function (p) { return p.id !== correctId; })).slice(0, count - 1);
    return shuffleArray([correct].concat(others));
  }

  function setAudioClip(clipId, autoPlay) {
    _api.setCurrentClipIds([clipId]);
    if (autoPlay) playVerseClips([clipId], false);
  }

  function setS5Phase(nextPhase) {
    clearS5Timers();
    s5Phase = nextPhase;
    s5PhaseStartMs = performance.now();
    hintActiveId = null;
    isTransitioning = false;

    if (nextPhase === 'name_cain') {
      dayBadgeEl.textContent = '👶 בְּנֵי אָדָם וְחַוָּה';
      verseTextEl.textContent = '״וַתַּהַר וַתֵּלֶד אֶת קַיִן וַתֹּאמֶר: קָנִיתִי אִישׁ אֶת ה׳״';
      currentChoices = pickChoices(NAME_POOL, 'cain');
      setAudioClip('s5_name_cain', false);
      s5Timers.push(setTimeout(function () {
        if (s5Phase === 'name_cain') playVerseClips(['s5_name_cain'], false);
      }, 180));
      setFeedback('👶 נולד האח הבכור! גררו או בחרו את השם הנכון שלו!', '');
    } else if (nextPhase === 'name_abel') {
      dayBadgeEl.textContent = '👶 הָאָח הַצָּעִיר';
      verseTextEl.textContent = '״וַתֹּסֶף לָלֶדֶת אֶת אָחִיו אֶת הָבֶל״';
      currentChoices = pickChoices(NAME_POOL, 'abel');
      setAudioClip('s5_name_abel', true);
      setFeedback('👶 עכשיו נולד האח השני! מה שמו?', '');
    } else if (nextPhase === 'role_cain') {
      dayBadgeEl.textContent = '🌾 תַּפְקִידוֹ שֶׁל קַיִן';
      verseTextEl.textContent = '״וַיְהִי הֶבֶל רֹעֵה צֹאן, וְקַיִן הָיָה עֹבֵד אֲדָמָה״';
      currentChoices = pickChoices(ROLE_POOL, 'farmer');
      setAudioClip('s5_role_cain', true);
      setFeedback('🌾 מה היה התפקיד של קַיִן? גררו את התפקיד הנכון!', '');
    } else if (nextPhase === 'role_abel') {
      dayBadgeEl.textContent = '🐑 תַּפְקִידוֹ שֶׁל הֶבֶל';
      verseTextEl.textContent = '״וַיְהִי הֶבֶל רֹעֵה צֹאן, וְקַיִן הָיָה עֹבֵד אֲדָמָה״';
      currentChoices = pickChoices(ROLE_POOL, 'shepherd');
      setAudioClip('s5_role_abel', true);
      setFeedback('🐑 ומה היה התפקיד של הֶבֶל? גררו את התפקיד הנכון!', '');
    } else if (nextPhase === 'offer_abel') {
      dayBadgeEl.textContent = '🔥 מִנְחַת הֶבֶל';
      verseTextEl.textContent = '״וְהֶבֶל הֵבִיא גַם הוּא מִבְּכֹרוֹת צֹאנוֹ וּמֵחֶלְבֵהֶן״';
      currentChoices = pickChoices(OFFER_POOL, 'best_lamb');
      setAudioClip('s5_offer_abel', true);
      setFeedback('🐑 הֶבֶל מביא מנחה לה׳ — הוא בוחר את הכבשים המובחרות והטובות ביותר!', '');
    } else if (nextPhase === 'offer_cain') {
      dayBadgeEl.textContent = '🔥 מִנְחַת קַיִן';
      verseTextEl.textContent = '״וַיָּבֵא קַיִן מִפְּרִי הָאֲדָמָה מִנְחָה לַה׳״';
      currentChoices = pickChoices(OFFER_POOL, 'ordinary_fruit');
      setAudioClip('s5_offer_cain', true);
      setFeedback('🍎 קַיִן מביא מנחה מהאדמה — אבל רק פירות רגילים, לא את המובחרים ביותר...', '');
    } else if (nextPhase === 'god_choice') {
      dayBadgeEl.textContent = '✨ בְּחִירַת ה׳';
      verseTextEl.textContent = '״וַיִּשַׁע ה׳ אֶל הֶבֶל וְאֶל מִנְחָתוֹ, וְאֶל קַיִן וְאֶל מִנְחָתוֹ לֹא שָׁעָה״';
      setAudioClip('s5_god_choice', true);
      setFeedback('🔥 אור ואש יורדים אל מנחת הֶבֶל! קַיִן כועס ומקנא ופניו נופלות...', 'hint');
      playSuccessSound(4);
      _api.scheduleAfterNarration(4500, function () {
        if (s5Phase === 'god_choice') setS5Phase('warning');
      });
    } else if (nextPhase === 'warning') {
      dayBadgeEl.textContent = '☁️ אַזְהָרַת ה׳';
      verseTextEl.textContent = '״לָמָּה חָרָה לָךְ?... הֲלוֹא אִם תֵּיטִיב שְׂאֵת... לַפֶּתַח חַטָּאת רֹבֵץ וְאַתָּה תִּמְשָׁל בּוֹ״';
      setAudioClip('s5_warning', true);
      setFeedback('☁️ ה׳ מרגיע ומזהיר את קַיִן באהבה: אל תיתן לכעס ולקנאה לשלוט בך!', 'hint');
      _api.scheduleAfterNarration(5000, function () {
        if (s5Phase === 'warning') setS5Phase('field_gentle');
      });
    } else if (nextPhase === 'field_gentle') {
      dayBadgeEl.textContent = '🌅 בַּשָּׂדֶה';
      verseTextEl.textContent = '״וַיְהִי בִּהְיוֹתָם בַּשָּׂדֶה... וַיֹּאמֶר ה׳ אֶל קַיִן: אֵי הֶבֶל אָחִיךָ?״';
      setAudioClip('s5_field', true);
      setFeedback('🌅 קַיִן לא התגבר על הכעס... ה׳ שואל: "אֵי הֶבֶל אָחִיךָ?"', 'error');
      playTone(220, 0.35, 'sine', 0.1, 0);
      playTone(174.6, 0.45, 'sine', 0.1, 0.2);
      _api.scheduleAfterNarration(5500, function () {
        if (s5Phase === 'field_gentle') setS5Phase('punish_cain');
      });
    } else if (nextPhase === 'punish_cain') {
      dayBadgeEl.textContent = '⚖️ הָעֹנֶשׁ שֶׁל קַיִן';
      verseTextEl.textContent = '״כִּי תַעֲבֹד אֶת הָאֲדָמָה לֹא תֹסֵף תֵּת כֹּחָהּ לָךְ, נָע וָנָד תִּהְיֶה בָאָרֶץ״';
      currentChoices = pickChoices(PUNISH_POOL, 'wander');
      setAudioClip('s5_punish', true);
      setFeedback('⚖️ קַיִן נשאר לבד בשדה היבש... בחרו את העונש שה׳ הטיל על קַיִן!', '');
    } else if (nextPhase === 'done') {
      dayBadgeEl.textContent = '🙏 רַחֲמֵי ה׳ — אוֹת קַיִן';
      verseTextEl.textContent = '״גָּדוֹל עֲוֺנִי מִנְּשֹׂא... וַיָּשֶׂם ה׳ לְקַיִן אוֹת לְבִלְתִּי הַכּוֹת אֹתוֹ כָּל מֹצְאוֹ״';
      setAudioClip('s5_mercy', true);
      setFeedback('🙏 קַיִן מתחנן לרחמים! ה׳ מרחם עליו ושם לו אות הגנה (קרן זוהרת על המצח)!', 'success');
      playShabbatFanfare();
      spawnBurstSparkles(55);
      if (typeof window.confetti === 'function') {
        window.confetti({ particleCount: 95, spread: 80, origin: { y: 0.55 } });
      }
      _api.scheduleAfterNarration(9500, function () {
        victoryHeadingEl.textContent = 'כל הכבוד! השלמתם את בראשית פרק ד׳!';
        victoryDescEl.innerHTML =
          'אלופים! עברתם את סיפור <strong>קַיִן וְהֶבֶל</strong> — מהשמות והתפקידים, דרך המנחות ואזהרת ה׳, ועד העונש ו<strong>רַחֲמֵי ה׳ (אוֹת קַיִן)</strong>!';
        if (nextChapterBtn) nextChapterBtn.style.display = 'none';
        nextDiffBtn.style.display = currentDifficulty === 'hard' ? 'none' : 'inline-block';
        _api.markLevelCompleted();
        victoryOverlay.classList.add('show');
      });
    }

    renderDaysTracker();
    renderTray();
  }

  function handleS5Attempt(choiceObj, cardEl) {
    if (isTransitioning) return;
    const expectedMap = {
      name_cain: 'cain',
      name_abel: 'abel',
      role_cain: 'farmer',
      role_abel: 'shepherd',
      offer_abel: 'best_lamb',
      offer_cain: 'ordinary_fruit',
      punish_cain: 'wander'
    };
    const expectedId = expectedMap[s5Phase];
    if (!expectedId) return;

    if (choiceObj.id === expectedId) {
      isTransitioning = true;
      hintActiveId = null;
      playSuccessSound(1);
      spawnBurstSparkles(26);

      if (s5Phase === 'name_cain') {
        s5HasCainName = true;
        setFeedback('✅ כל הכבוד! האח הבכור הוא קַיִן!', 'success');
        _api.scheduleAfterNarration(1100, function () { setS5Phase('name_abel'); });
      } else if (s5Phase === 'name_abel') {
        s5HasAbelName = true;
        setFeedback('✅ מצוין! האח הצעיר הוא הֶבֶל!', 'success');
        _api.scheduleAfterNarration(1100, function () { setS5Phase('role_cain'); });
      } else if (s5Phase === 'role_cain') {
        s5HasCainRole = true;
        setFeedback('🌾 נכון מאוד! קַיִן היה עוֹבֵד אֲדָמָה!', 'success');
        _api.scheduleAfterNarration(1100, function () { setS5Phase('role_abel'); });
      } else if (s5Phase === 'role_abel') {
        s5HasAbelRole = true;
        setFeedback('🐑 יופי! הֶבֶל היה רֹעֵה צֹאן!', 'success');
        _api.scheduleAfterNarration(1100, function () { setS5Phase('offer_abel'); });
      } else if (s5Phase === 'offer_abel') {
        s5HasAbelOffer = true;
        setFeedback('🐑 הֶבֶל הביא את המובחרות שבצאנו!', 'success');
        _api.scheduleAfterNarration(1100, function () { setS5Phase('offer_cain'); });
      } else if (s5Phase === 'offer_cain') {
        s5HasCainOffer = true;
        setFeedback('🍎 קַיִן הביא פירות רגילים...', 'success');
        _api.scheduleAfterNarration(1100, function () { setS5Phase('god_choice'); });
      } else if (s5Phase === 'punish_cain') {
        setFeedback('⚖️ נכון! קַיִן נענש להיות נָע וָנָד ומגורש מעל האדמה!', 'success');
        _api.scheduleAfterNarration(1200, function () { setS5Phase('done'); });
      }
    } else {
      playWrongSound();
      setFeedback('כמעט! נסו שוב — מה מתאים לפסוק?', 'error');
      if (cardEl) {
        cardEl.classList.remove('wrong-shake');
        void cardEl.offsetWidth;
        cardEl.classList.add('wrong-shake');
      }
    }
  }

  function renderStage5Tray() {
    iconsGridEl.innerHTML = '';

    if (s5Phase === 'god_choice' || s5Phase === 'warning' || s5Phase === 'field_gentle') {
      trayTitleEl.textContent = s5Phase === 'god_choice'
        ? '🔥 ה׳ בוחר במנחת הֶבֶל'
        : (s5Phase === 'warning' ? '☁️ אזהרת ה׳ לקַיִן' : '🌅 בשדה...');
      trayPromptEl.textContent = 'צפו באנימציה והקשיבו לפסוק, או לחצו להמשך!';
      const nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'btn-primary';
      nextBtn.style.gridColumn = '1 / -1';
      nextBtn.style.padding = '14px';
      nextBtn.textContent = s5Phase === 'god_choice'
        ? '➡️ המשך לאזהרת ה׳'
        : (s5Phase === 'warning' ? '➡️ המשך לשדה' : '⚖️ המשך לבחירת העונש');
      nextBtn.addEventListener('click', function () {
        ensureAudio();
        playPickSound();
        if (s5Phase === 'god_choice') setS5Phase('warning');
        else if (s5Phase === 'warning') setS5Phase('field_gentle');
        else setS5Phase('punish_cain');
      });
      iconsGridEl.appendChild(nextBtn);
      return;
    }

    if (s5Phase === 'done') {
      trayTitleEl.textContent = '✨ שלב 5 הושלם!';
      trayPromptEl.textContent = 'קַיִן התחנן לרחמים וקיבל אות הגנה מה׳. רוצים לשחק שוב?';
      const replayBtn = document.createElement('button');
      replayBtn.type = 'button';
      replayBtn.className = 'btn-primary';
      replayBtn.style.gridColumn = '1 / -1';
      replayBtn.style.padding = '16px';
      replayBtn.textContent = '🔄 שחקו שוב מהתחלה';
      replayBtn.addEventListener('click', resetGame);
      iconsGridEl.appendChild(replayBtn);
      return;
    }

    const titles = {
      name_cain: 'מה שמו של האח הבכור?',
      name_abel: 'מה שמו של האח הצעיר?',
      role_cain: 'מה תפקידו של קַיִן?',
      role_abel: 'מה תפקידו של הֶבֶל?',
      offer_abel: 'מה מביא הֶבֶל למנחה?',
      offer_cain: 'מה מביא קַיִן למנחה?',
      punish_cain: 'מהו העונש של קַיִן?'
    };
    trayTitleEl.textContent = titles[s5Phase] || 'בחרו את התשובה הנכונה';
    trayPromptEl.textContent = 'גררו את הכרטיס אל המסך או לחצו עליו!';

    currentChoices.forEach(function (choiceObj) {
      const card = document.createElement('div');
      card.className = 'icon-card' + (hintActiveId === choiceObj.id ? ' hint-glow' : '');
      card.setAttribute('role', 'button');
      card.setAttribute('tabindex', '0');
      const svgMarkup = S5_SVGS[choiceObj.id] || '';
      card.innerHTML =
        '<div class="icon-svg-box">' + svgMarkup + '</div>' +
        '<div class="icon-label" style="font-size:0.9rem;line-height:1.25;">' + choiceObj.label + '</div>';

      card.addEventListener('pointerdown', function (e) {
        if (isTransitioning) return;
        e.preventDefault();
        ensureAudio();
        playPickSound();
        const startX = e.clientX;
        const startY = e.clientY;
        let moved = false;
        const ghost = document.createElement('div');
        ghost.className = 'drag-ghost';
        ghost.innerHTML = '<div style="font-size:1rem;font-weight:900;color:#fffbeb;text-align:center;">' + choiceObj.label + '</div>';
        ghost.style.left = startX + 'px';
        ghost.style.top = startY + 'px';
        document.body.appendChild(ghost);
        card.classList.add('dragging-origin');

        function isOverSq(x, y) {
          const rect = worldDropZoneEl.getBoundingClientRect();
          return x >= rect.left - 24 && x <= rect.right + 24 && y >= rect.top - 24 && y <= rect.bottom + 24;
        }
        function onMove(ev) {
          if (Math.hypot(ev.clientX - startX, ev.clientY - startY) > 8) moved = true;
          ghost.style.left = ev.clientX + 'px';
          ghost.style.top = ev.clientY + 'px';
          worldDropZoneEl.classList.toggle('drag-over', isOverSq(ev.clientX, ev.clientY));
        }
        function onUp(ev) {
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
          window.removeEventListener('pointercancel', onUp);
          worldDropZoneEl.classList.remove('drag-over');
          card.classList.remove('dragging-origin');
          if (ghost.parentNode) ghost.parentNode.removeChild(ghost);
          if (!moved || isOverSq(ev.clientX, ev.clientY)) {
            handleS5Attempt(choiceObj, card);
          }
        }
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
        window.addEventListener('pointercancel', onUp);
      });

      iconsGridEl.appendChild(card);
    });
  }

  function drawAnimatedFruitTree(x, y, scale, fruitColor, t) {
    const c = _ctx;
    c.save();
    c.translate(x, y);
    c.scale(scale, scale);
    // Trunk
    c.fillStyle = '#78350f';
    c.fillRect(-7, -38, 14, 40);
    // Gentle breeze sway for canopy & fruits
    const sway = Math.sin(t * 1.8 + x * 0.02) * 3;
    c.translate(sway, 0);
    c.fillStyle = '#15803d';
    c.beginPath(); c.arc(0, -52, 26, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#22c55e';
    c.beginPath(); c.arc(-15, -44, 18, 0, Math.PI * 2); c.arc(15, -44, 18, 0, Math.PI * 2); c.fill();
    // Bobbing fruits
    const fruits = [[-12, -52], [11, -56], [0, -38], [-16, -38], [14, -39]];
    fruits.forEach(function (f, idx) {
      const fy = f[1] + Math.sin(t * 2.5 + idx) * 1.6;
      c.fillStyle = fruitColor;
      c.beginPath(); c.arc(f[0], fy, 4.6, 0, Math.PI * 2); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.6)';
      c.beginPath(); c.arc(f[0] - 1.3, fy - 1.3, 1.4, 0, Math.PI * 2); c.fill();
    });
    c.restore();
  }

  function drawFlockSheep(x, y, scale, t, idx) {
    const c = _ctx;
    c.save();
    const bob = Math.abs(Math.sin(t * 2.6 + idx * 1.3)) * 2.5;
    c.translate(x + Math.sin(t * 0.8 + idx) * 5, y - bob);
    c.scale(scale, scale);
    // Legs
    c.fillStyle = '#1e293b';
    c.fillRect(-9, 8, 3.5, 9); c.fillRect(5, 8, 3.5, 9);
    // Fluffy wool
    c.fillStyle = '#ffffff';
    c.beginPath();
    c.arc(0, 2, 11, 0, Math.PI * 2);
    c.arc(-8, 3, 7, 0, Math.PI * 2);
    c.arc(8, 3, 7, 0, Math.PI * 2);
    c.fill();
    // Head
    c.fillStyle = '#1e293b';
    c.beginPath(); c.arc(12, 0, 5.5, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#ffffff';
    c.beginPath(); c.arc(14, -1, 1.3, 0, Math.PI * 2); c.fill();
    c.restore();
  }

  function drawBrother(x, y, opts, t) {
    const c = _ctx;
    c.save();
    c.translate(x, y);
    const scale = opts.scale || 1.1;
    c.scale(scale, scale);

    c.fillStyle = 'rgba(15, 23, 42, 0.28)';
    c.beginPath(); c.ellipse(0, 28, 16, 5, 0, 0, Math.PI * 2); c.fill();

    c.fillStyle = opts.tunic || '#92400e';
    c.beginPath();
    c.moveTo(-13, -4); c.lineTo(13, -4); c.lineTo(16, 26); c.lineTo(-16, 26);
    c.closePath(); c.fill();

    // Head (flushed red when angry)
    c.fillStyle = opts.mood === 'angry' ? '#fca5a5' : '#fde68a';
    c.beginPath(); c.arc(0, -18, 13, 0, Math.PI * 2); c.fill();

    c.fillStyle = opts.hair || '#451a03';
    c.beginPath(); c.arc(0, -22, 13, Math.PI, Math.PI * 2); c.fill();

    c.fillStyle = '#0f172a';
    c.beginPath(); c.arc(-4.5, -18, 1.8, 0, Math.PI * 2); c.arc(4.5, -18, 1.8, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#78350f'; c.lineWidth = 2;
    if (opts.mood === 'angry') {
      c.beginPath(); c.moveTo(-8, -23); c.lineTo(-2, -20); c.moveTo(8, -23); c.lineTo(2, -20); c.stroke();
      c.beginPath(); c.arc(0, -10, 5, Math.PI + 0.3, Math.PI * 2 - 0.3); c.stroke();
      // Anger steam puffs
      c.fillStyle = 'rgba(239, 68, 68, 0.75)';
      c.beginPath(); c.arc(-14, -30 - ((t * 16) % 14), 3.5, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(14, -32 - ((t * 16 + 7) % 14), 3, 0, Math.PI * 2); c.fill();
    } else if (opts.mood === 'sad') {
      c.beginPath(); c.arc(0, -10, 4.5, Math.PI + 0.4, Math.PI * 2 - 0.4); c.stroke();
    } else {
      c.beginPath(); c.arc(0, -14, 4.5, 0.2, Math.PI - 0.2); c.stroke();
    }

    if (opts.role === 'farmer') {
      c.fillStyle = '#facc15';
      c.beginPath(); c.ellipse(0, -30, 18, 4, 0, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(0, -31, 9, Math.PI, Math.PI * 2); c.fill();
      c.strokeStyle = '#78350f'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(18, 26); c.lineTo(18, -16); c.stroke();
      c.strokeStyle = '#94a3b8'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(14, -16); c.lineTo(24, -16); c.stroke();
    } else if (opts.role === 'shepherd') {
      c.strokeStyle = '#78350f'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(-18, 26); c.lineTo(-18, -14); c.arc(-14, -14, 4, Math.PI, 0, false); c.stroke();
    }

    if (opts.hasHorn) {
      const pulse = 1 + Math.sin(t * 5) * 0.15;
      const hg = c.createRadialGradient(0, -29, 2, 0, -29, 18 * pulse);
      hg.addColorStop(0, 'rgba(253, 224, 71, 0.95)');
      hg.addColorStop(1, 'rgba(253, 224, 71, 0)');
      c.fillStyle = hg;
      c.beginPath(); c.arc(0, -29, 18 * pulse, 0, Math.PI * 2); c.fill();

      c.fillStyle = '#fde047';
      c.strokeStyle = '#b45309';
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(-4.5, -24);
      c.lineTo(0, -42);
      c.lineTo(4.5, -24);
      c.closePath();
      c.fill();
      c.stroke();
    }
    c.restore();
  }

  function drawKneelingPleadingCain(x, y, hasHorn, t) {
    const c = _ctx;
    c.save();
    c.translate(x, y);
    c.scale(1.15, 1.15);
    c.fillStyle = 'rgba(15, 23, 42, 0.3)';
    c.beginPath(); c.ellipse(0, 26, 20, 6, 0, 0, Math.PI * 2); c.fill();

    // Kneeling tunic
    c.fillStyle = '#92400e';
    c.beginPath();
    c.moveTo(-14, 2); c.lineTo(14, 2); c.lineTo(18, 24); c.lineTo(-18, 24);
    c.closePath(); c.fill();

    // Raised pleading arms toward heaven
    const pleadWave = Math.sin(t * 4) * 2;
    c.strokeStyle = '#fde68a';
    c.lineWidth = 5;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(-11, 4); c.lineTo(-16, -18 + pleadWave);
    c.moveTo(11, 4); c.lineTo(16, -18 + pleadWave);
    c.stroke();

    // Head looking slightly up
    c.fillStyle = '#fde68a';
    c.beginPath(); c.arc(0, -14, 12.5, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#451a03';
    c.beginPath(); c.arc(0, -18, 12.5, Math.PI, Math.PI * 2); c.fill();

    // Teardrops & worried mouth
    c.fillStyle = '#38bdf8';
    c.beginPath(); c.arc(-6, -10, 2, 0, Math.PI * 2); c.arc(6, -10, 2, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#0f172a';
    c.beginPath(); c.arc(-4.5, -14, 1.7, 0, Math.PI * 2); c.arc(4.5, -14, 1.7, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#78350f'; c.lineWidth = 2;
    c.beginPath(); c.arc(0, -7, 4, Math.PI + 0.3, Math.PI * 2 - 0.3); c.stroke();

    if (hasHorn) {
      const pulse = 1 + Math.sin(t * 5) * 0.16;
      const hg = c.createRadialGradient(0, -25, 2, 0, -25, 18 * pulse);
      hg.addColorStop(0, 'rgba(253, 224, 71, 0.95)');
      hg.addColorStop(1, 'rgba(253, 224, 71, 0)');
      c.fillStyle = hg;
      c.beginPath(); c.arc(0, -25, 18 * pulse, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#fde047';
      c.strokeStyle = '#b45309';
      c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(-4.5, -20); c.lineTo(0, -38); c.lineTo(4.5, -20); c.closePath(); c.fill(); c.stroke();
    }
    c.restore();
  }

  function drawAltar(x, y, kind, accepted, t) {
    const c = _ctx;
    c.save();
    c.translate(x, y);
    c.fillStyle = '#94a3b8';
    c.strokeStyle = '#475569';
    c.lineWidth = 2;
    c.fillRect(-22, 0, 44, 22);
    c.strokeRect(-22, 0, 44, 22);

    if (kind === 'abel') {
      c.fillStyle = '#ffffff';
      c.beginPath(); c.arc(0, -8, 10, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(9, -11, 5, 0, Math.PI * 2); c.fill();
      if (accepted) {
        // Heavenly golden beam
        const beam = c.createLinearGradient(0, -155, 0, -10);
        beam.addColorStop(0, 'rgba(253, 224, 71, 0)');
        beam.addColorStop(1, 'rgba(253, 224, 71, 0.58)');
        c.fillStyle = beam;
        c.beginPath(); c.moveTo(-28, -155); c.lineTo(28, -155); c.lineTo(15, -10); c.lineTo(-15, -10); c.closePath(); c.fill();

        // Multi-layered flickering fire flames
        const flicker = Math.sin(t * 14) * 3;
        c.fillStyle = '#ef4444';
        c.beginPath(); c.moveTo(-14, -8); c.quadraticCurveTo(-8, -34 + flicker, 0, -40 - flicker); c.quadraticCurveTo(8, -34, 14, -8); c.closePath(); c.fill();
        c.fillStyle = '#f97316';
        c.beginPath(); c.moveTo(-10, -8); c.quadraticCurveTo(-4, -28 - flicker, 0, -32 + flicker); c.quadraticCurveTo(5, -28, 10, -8); c.closePath(); c.fill();
        c.fillStyle = '#fde047';
        c.beginPath(); c.moveTo(-6, -8); c.quadraticCurveTo(0, -22 + flicker, 6, -8); c.closePath(); c.fill();
      }
    } else {
      c.fillStyle = '#ef4444';
      c.beginPath(); c.arc(-6, -6, 6, 0, Math.PI * 2); c.arc(6, -5, 5.5, 0, Math.PI * 2); c.fill();
      if (accepted === false) {
        c.fillStyle = 'rgba(71, 85, 105, 0.65)';
        c.beginPath(); c.arc(Math.sin(t * 2) * 5, -22, 8, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.arc(-6 + Math.cos(t * 2) * 4, -32, 6, 0, Math.PI * 2); c.fill();
      }
    }
    c.restore();
  }

  window.BibleGame.registerLevel(5, {
    id: 5,
    type: 'custom',
    isRoundWorld: false,
    introVerse: '״וַתַּהַר וַתֵּלֶד אֶת קַיִן... וַתֹּסֶף לָלֶדֶת אֶת אָחִיו אֶת הָבֶל״',
    introClipId: 's5_name_cain',
    init: function (api) {
      _api = api;
      const refs = api.getDomRefs();
      dayBadgeEl = refs.dayBadgeEl;
      verseTextEl = refs.verseTextEl;
      trayTitleEl = refs.trayTitleEl;
      trayPromptEl = refs.trayPromptEl;
      iconsGridEl = refs.iconsGridEl;
      worldDropZoneEl = refs.worldDropZoneEl;
      victoryHeadingEl = refs.victoryHeadingEl;
      victoryDescEl = refs.victoryDescEl;
      victoryOverlay = refs.victoryOverlay;
      nextChapterBtn = refs.nextChapterBtn;
      nextDiffBtn = refs.nextDiffBtn;

      currentDifficulty = api.getDifficulty();
      s5HasCainName = false;
      s5HasAbelName = false;
      s5HasCainRole = false;
      s5HasAbelRole = false;
      s5HasAbelOffer = false;
      s5HasCainOffer = false;
      setS5Phase('name_cain');
    },
    cleanup: function () {
      clearS5Timers();
    },
    renderTray: function () {
      currentDifficulty = _api.getDifficulty();
      renderStage5Tray();
    },
    getPartCount: function () { return 11; },
    getCurrentPartIndex: function () {
      const order = ['name_cain', 'name_abel', 'role_cain', 'role_abel', 'offer_abel', 'offer_cain', 'god_choice', 'warning', 'field_gentle', 'punish_cain', 'done'];
      const idx = order.indexOf(s5Phase);
      return idx >= 0 ? idx : 0;
    },
    goToPart: function (idx) {
      const order = ['name_cain', 'name_abel', 'role_cain', 'role_abel', 'offer_abel', 'offer_cain', 'god_choice', 'warning', 'field_gentle', 'punish_cain', 'done'];
      const clamped = Math.max(0, Math.min(idx, order.length - 1));
      _api.hideMonkey();
      s5HasCainName = clamped > 0;
      s5HasAbelName = clamped > 1;
      s5HasCainRole = clamped > 2;
      s5HasAbelRole = clamped > 3;
      s5HasAbelOffer = clamped > 4;
      s5HasCainOffer = clamped > 5;
      setS5Phase(order[clamped]);
    },
    renderTracker: function (daysTrackerEl) {
      daysTrackerEl.innerHTML = '';
      const phaseOrder = ['name_cain', 'name_abel', 'role_cain', 'role_abel', 'offer_abel', 'warning', 'punish_cain', 'done'];
      let curIdx = phaseOrder.indexOf(s5Phase);
      if (s5Phase === 'offer_cain' || s5Phase === 'god_choice') curIdx = 4;
      if (s5Phase === 'field_gentle') curIdx = 5;

      S5_TRACKER_META.forEach(function (m, idx) {
        const stepEl = document.createElement('div');
        let cls = 'day-step';
        if (s5Phase === 'done' || idx < curIdx) cls += ' done';
        else if (idx === curIdx) cls += ' active';
        stepEl.className = cls;
        stepEl.innerHTML = '<div class="day-num">' + m.label + '</div><div class="day-dot">' + (cls.indexOf('done') !== -1 ? '⭐' : m.icon) + '</div>';
        daysTrackerEl.appendChild(stepEl);
      });
    },
    onHint: function () {
      if (isTransitioning) return;
      const hints = {
        name_cain: { id: 'cain', msg: '💡 רמז: ״קָנִיתִי אִישׁ אֶת ה׳״ — שמו קַיִן!' },
        name_abel: { id: 'abel', msg: '💡 רמז: האח הצעיר הוא הֶבֶל!' },
        role_cain: { id: 'farmer', msg: '💡 רמז: קַיִן היה עוֹבֵד אֲדָמָה!' },
        role_abel: { id: 'shepherd', msg: '💡 רמז: הֶבֶל היה רֹעֵה צֹאן!' },
        offer_abel: { id: 'best_lamb', msg: '💡 רמז: הֶבֶל הביא מִבְּכֹרוֹת צֹאנוֹ (המובחרות)!' },
        offer_cain: { id: 'ordinary_fruit', msg: '💡 רמז: קַיִן הביא פירות רגילים, לא את המובחרים!' },
        punish_cain: { id: 'wander', msg: '💡 רמז: ״נָע וָנָד תִּהְיֶה בָאָרֶץ״!' }
      };
      const h = hints[s5Phase];
      if (h) {
        hintActiveId = h.id;
        setFeedback(h.msg, 'hint');
        playPickSound();
        renderStage5Tray();
      }
    },
    render: function (c, cw, ch, t, nowMs) {
      _ctx = c;
      D.setCtx(c);
      const el = (nowMs - s5PhaseStartMs) * 0.001;

      const sky = c.createLinearGradient(0, 0, 0, ch * 0.68);
      if (s5Phase === 'field_gentle' || s5Phase === 'punish_cain') {
        sky.addColorStop(0, '#312e81');
        sky.addColorStop(0.6, '#7c2d12');
        sky.addColorStop(1, '#fb923c');
      } else if (s5Phase === 'done') {
        sky.addColorStop(0, '#1e3a8a');
        sky.addColorStop(0.55, '#60a5fa');
        sky.addColorStop(1, '#fef08a');
      } else {
        sky.addColorStop(0, '#0284c7');
        sky.addColorStop(0.6, '#7dd3fc');
        sky.addColorStop(1, '#fef9c3');
      }
      c.fillStyle = sky;
      c.fillRect(0, 0, cw, ch);

      drawCloud(((t * 9) % (cw + 120)) - 60, ch * 0.16, 0.7, 0.85);

      c.fillStyle = (s5Phase === 'done' || s5Phase === 'punish_cain') ? '#a16207' : '#22c55e';
      c.fillRect(0, ch * 0.65, cw, ch * 0.35);

      // Animated swaying fruit trees
      drawAnimatedFruitTree(cw * 0.12, ch * 0.65, 0.78, '#ef4444', t);
      drawAnimatedFruitTree(cw * 0.88, ch * 0.65, 0.78, '#facc15', t);

      if (s5Phase === 'done') {
        c.fillStyle = '#d6d3d1';
        c.beginPath();
        c.moveTo(0, ch * 0.82);
        c.quadraticCurveTo(cw * 0.5, ch * 0.74, cw, ch * 0.85);
        c.lineTo(cw, ch * 0.94);
        c.quadraticCurveTo(cw * 0.5, ch * 0.84, 0, ch * 0.92);
        c.closePath();
        c.fill();

        if (el < 5.0) {
          // Cain kneeling & begging for mercy, then golden beam places horn
          if (el >= 2.6) {
            const beam = c.createLinearGradient(cw * 0.5, 0, cw * 0.5, ch * 0.65);
            beam.addColorStop(0, 'rgba(253, 224, 71, 0.05)');
            beam.addColorStop(1, 'rgba(253, 224, 71, 0.45)');
            c.fillStyle = beam;
            c.beginPath(); c.moveTo(cw * 0.42, 0); c.lineTo(cw * 0.58, 0); c.lineTo(cw * 0.62, ch * 0.72); c.lineTo(cw * 0.38, ch * 0.72); c.closePath(); c.fill();
          }
          drawKneelingPleadingCain(cw * 0.5, ch * 0.72, el >= 2.8, t);
          if (el < 2.8) {
            drawSpeechPill(cw * 0.5, ch * 0.22, '🙏 גָּדוֹל עֲוֺנִי מִנְּשֹׂא! רַחֵם עָלַי!', '#fef3c7', '#d97706', '#78350f');
          } else {
            drawSpeechPill(cw * 0.5, ch * 0.20, '💛 רַחֲמֵי ה׳: אוֹת קַיִן יִשְׁמֹר עָלֶיךָ!', '#fef9c3', '#eab308', '#713f12');
          }
        } else {
          const walkX = cw * 0.25 + (((el - 5.0) * 26) % (cw * 0.5));
          drawBrother(walkX, ch * 0.75, { tunic: '#92400e', mood: 'sad', role: 'shepherd', hasHorn: true, scale: 1.15 }, t);
          drawSpeechPill(cw * 0.5, ch * 0.20, '✨ אוֹת קַיִן — קֶרֶן הַגָּנָה מֵה׳!', '#fef9c3', '#eab308', '#713f12');
        }
        return;
      }

      if (s5Phase === 'punish_cain') {
        // Only Cain alone in dry field (Abel is gone!)
        drawBrother(cw * 0.46, ch * 0.70, { tunic: '#92400e', mood: 'sad', role: 'farmer', scale: 1.15 }, t);
        drawSpeechPill(cw * 0.5, ch * 0.18, '⚖️ הָאֲדָמָה לֹא תִתֵּן כֹּחָהּ לָךְ...', '#fef3c7', '#d97706', '#78350f');
        return;
      }

      if (s5Phase === 'field_gentle') {
        drawBrother(cw * 0.38, ch * 0.70, { tunic: '#92400e', mood: 'sad', role: 'farmer', scale: 1.15 }, t);
        c.strokeStyle = '#78350f'; c.lineWidth = 4;
        c.beginPath(); c.moveTo(cw * 0.64, ch * 0.78); c.lineTo(cw * 0.74, ch * 0.76); c.stroke();
        const doveY = ch * 0.62 - Math.min(el * 18, ch * 0.35);
        c.fillStyle = '#ffffff';
        c.beginPath(); c.arc(cw * 0.68, doveY, 9, 0, Math.PI * 2); c.fill();
        drawSpeechPill(cw * 0.5, ch * 0.16, '☁️ אֵי הֶבֶל אָחִיךָ?', '#fef9c3', '#eab308', '#713f12');
        if (el > 2.2) {
          drawSpeechPill(cw * 0.38, ch * 0.44, 'הֲשֹׁמֵר אָחִי אָנֹכִי?', '#e2e8f0', '#64748b', '#0f172a');
        }
        return;
      }

      // Crops on Cain's side when role unlocked
      if (s5HasCainRole) {
        c.strokeStyle = '#facc15'; c.lineWidth = 2.5;
        for (let w = 0; w < 4; w++) {
          const wx = cw * (0.19 + w * 0.03);
          const swayW = Math.sin(t * 2.5 + w) * 3;
          c.beginPath(); c.moveTo(wx, ch * 0.78); c.lineTo(wx + swayW, ch * 0.71); c.stroke();
        }
      }

      // Grazing flock of sheep on Abel's side when role unlocked
      if (s5HasAbelRole) {
        drawFlockSheep(cw * 0.78, ch * 0.74, 0.72, t, 0);
        drawFlockSheep(cw * 0.85, ch * 0.77, 0.64, t, 1);
      }

      const cainAngry = (s5Phase === 'god_choice' || s5Phase === 'warning');
      drawBrother(cw * 0.32, ch * 0.68, {
        tunic: '#92400e',
        mood: cainAngry ? 'angry' : 'happy',
        role: s5HasCainRole ? 'farmer' : null,
        scale: 1.12
      }, t);
      if (s5HasCainName) {
        drawSpeechPill(cw * 0.32, ch * 0.44, 'קַיִן', '#fef3c7', '#d97706', '#78350f');
      }

      drawBrother(cw * 0.68, ch * 0.68, {
        tunic: '#2563eb',
        mood: 'happy',
        role: s5HasAbelRole ? 'shepherd' : null,
        scale: 1.12
      }, t);
      if (s5HasAbelName) {
        drawSpeechPill(cw * 0.68, ch * 0.44, 'הֶבֶל', '#dbeafe', '#2563eb', '#1e3a8a');
      }

      if (s5HasAbelOffer) {
        drawAltar(cw * 0.57, ch * 0.69, 'abel', s5Phase === 'god_choice' || s5Phase === 'warning', t);
      }
      if (s5HasCainOffer) {
        drawAltar(cw * 0.43, ch * 0.69, 'cain', (s5Phase === 'god_choice' || s5Phase === 'warning') ? false : null, t);
      }

      if (s5Phase === 'god_choice') {
        drawSpeechPill(cw * 0.28, ch * 0.26, '😠 לָמָּה שֶׁלּוֹ כֵּן וְשֶׁלִּי לֹא?!', '#fee2e2', '#ef4444', '#991b1b');
      } else if (s5Phase === 'warning') {
        // Soothing golden divine waves toward Cain
        c.strokeStyle = 'rgba(253, 224, 71, 0.6)';
        c.lineWidth = 3;
        for (let r = 0; r < 3; r++) {
          c.beginPath();
          c.arc(cw * 0.48, ch * 0.22, 24 + ((t * 25 + r * 18) % 54), 0.3, Math.PI - 0.3);
          c.stroke();
        }
        drawSpeechPill(cw * 0.5, ch * 0.18, '☁️ קַיִן, אַל תִּכְעַס! אַתָּה תִּמְשָׁל בּוֹ!', '#fef9c3', '#eab308', '#713f12');
      }
    }
  });
})();
