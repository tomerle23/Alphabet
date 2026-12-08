(function () {
  'use strict';
  const D = window.BibleDraw;
  const lerp = D.lerp;
  const drawCloud = D.drawCloud;
  const drawLion = D.drawLion;
  const drawTree = D.drawTree;
  const drawSpeechPill = D.drawSpeechPill;

  let _ctx = null;
  let _api = null;

  // Local bridges to engine API
  function shuffleArray(arr) { return _api.shuffleArray(arr); }
  function ensureAudio() { return _api.ensureAudio(); }
  function playTone(f, d, type, v, delay) { return _api.playTone(f, d, type, v, delay); }
  function getIntroVerse() { return '״וַיָּבֵא אֶל הָאָדָם לִרְאוֹת מַה יִּקְרָא לוֹ, וְכֹל אֲשֶׁר יִקְרָא לוֹ הָאָדָם נֶפֶשׁ חַיָּה הוּא שְׁמוֹ״'; }
  function setFeedback(t, m) { _api.setFeedback(t, m); }
  function playPickSound() { _api.playPickSound(); }
  function playWrongSound() { _api.playWrongSound(); }
  function playSuccessSound(i) { _api.playSuccessSound(i); }
  function playShabbatFanfare() { _api.playShabbatFanfare(); }
  function playVerseClips(ids, f) { _api.playVerseClips(ids, f); }
  function spawnBurstSparkles(n) { _api.spawnBurstSparkles(n); }
  function renderDaysTracker() { _api.renderTracker(); }
  function renderTray() { renderStage3Tray(); }
  function resetGame() { return _api.resetGame(); }

  const currentChapter = 3;
  let currentDifficulty = 'easy';
  let isTransitioning = false;
  let hintActiveId = null;
  let currentChoices = [];
  let currentVerseClipIds = [];

  // DOM refs populated on init
  let dayBadgeEl, verseTextEl, trayTitleEl, trayPromptEl, iconsGridEl, worldDropZoneEl, victoryHeadingEl, victoryDescEl, victoryOverlay, nextChapterBtn, nextDiffBtn;

  // ==========================================
  const STAGE3_ANIMALS = [
    { id: 'lion', name: 'אַרְיֵה', hint: 'מֶלֶךְ הַחַיּוֹת עִם הָרַעְמָה הַגְּדוֹלָה!' },
    { id: 'elephant', name: 'פִּיל', hint: 'חַיָּה אֲפוֹרָה גְּדוֹלָה עִם חֵדֶק אָרֹךְ!' },
    { id: 'giraffe', name: 'גִּ׳ירָפָה', hint: 'חַיָּה גְּבוֹהָה מְאֹד עִם צַוָּאר אָרֹךְ וּכְתָמִים!' },
    { id: 'bunny', name: 'אַרְנָב', hint: 'קָטָן, לָבָן, קוֹפֵץ וְיֵשׁ לוֹ אָזְנַיִם אֲרֻכּוֹת!' },
    { id: 'sheep', name: 'כִּבְשָׂה', hint: 'צְמַרְמֹרֶת לְבָנָה וְרַכָּה שֶׁאוֹמֶרֶת מֵה!' },
    { id: 'dove', name: 'יוֹנָה', hint: 'צִפּוֹר לְבָנָה שֶׁעָפָה בַּשָּׁמַיִם!' },
    { id: 'turtle', name: 'צָב', hint: 'הוֹלֵךְ לְאַט וְסוֹחֵב שִׁרְיוֹן יָרֹק עַל הַגַּב!' },
    { id: 'camel', name: 'גָּמָל', hint: 'יֵשׁ לוֹ דַּבֶּשֶׁת עַל הַגַּב!' },
    { id: 'cow', name: 'פָּרָה', hint: 'לְבָנָה עִם כְּתָמִים שְׁחוֹרִים וְנוֹתֶנֶת חָלָב!' },
    { id: 'fox', name: 'שׁוּעָל', hint: 'כָּתֹם וְחָכָם עִם זָנָב שָׂעִיר וְאָרֹךְ!' },
    { id: 'dog', name: 'כֶּלֶב', hint: 'חָבֵר נֶאֱמָן שֶׁמְּכַשְׁכֵּשׁ בַּזָּנָב וְנוֹבֵחַ הַב-הַב!' },
    { id: 'cat', name: 'חָתוּל', hint: 'חָמוּד עִם שָׂפָם וְאָזְנַיִם מְחֻדָּדוֹת שֶׁמְּיַלֵּל מִיאוּ!' },
    { id: 'bear', name: 'דֹּב', hint: 'חַיָּה גְּדוֹלָה וְחוּמָה שֶׁאוֹהֶבֶת דְּבַשׁ!' },
    { id: 'monkey', name: 'קוֹף', hint: 'מְטַפֵּס עַל עֵצִים וְאוֹהֵב בָּנָנוֹת!' },
    { id: 'zebra', name: 'זֶבְּרָה', hint: 'דּוֹמָה לְסוּס עִם פַּסִּים שְׁחוֹרִים וּלְבָנִים!' },
    { id: 'duck', name: 'בַּרְוָז', hint: 'שָׁט בַּמַּיִם עִם מַקּוֹר כָּתֹם וְעוֹשֶׂה גַּע-גַּע!' },
    { id: 'frog', name: 'צְפַרְדֵּעַ', hint: 'יְרֻקָּה וְקוֹפֶצֶת בַּבְּרֵכָה עִם קְוָואק!' },
    { id: 'owl', name: 'יַנְשׁוּף', hint: 'עוֹף חָכָם עִם עֵינַיִם גְּדוֹלוֹת שֶׁעֵר בַּלַּיְלָה!' },
    { id: 'deer', name: 'צְבִי', hint: 'חַיָּה מְהִירָה וְעֲדִינָה עִם קַרְנַיִם!' },
    { id: 'horse', name: 'סוּס', hint: 'דוֹהֵר מַהֵר בַּשָּׂדֶה עִם רַעְמָה וְזָנָב אָרֹךְ!' }
  ];

  const EVE_NAME_POOL = [
    { id: 'chava', name: 'חַוָּה' },
    { id: 'sara', name: 'שָׂרָה' },
    { id: 'rivka', name: 'רִבְקָה' },
    { id: 'rachel', name: 'רָחֵל' },
    { id: 'miriam', name: 'מִרְיָם' },
    { id: 'dvora', name: 'דְּבוֹרָה' }
  ];

  const STAGE3_TRACKER_META = [
    { dayNum: 1, shortName: 'חַיָּה 1', title: 'שמות החיות' },
    { dayNum: 2, shortName: 'חַיָּה 2', title: 'שמות החיות' },
    { dayNum: 3, shortName: 'חַיָּה 3', title: 'שמות החיות' },
    { dayNum: 4, shortName: 'חַיָּה 4', title: 'שמות החיות' },
    { dayNum: 5, shortName: 'חַיָּה 5', title: 'שמות החיות' },
    { dayNum: 6, shortName: 'חַיָּה 6', title: 'שמות החיות' },
    { dayNum: 7, shortName: 'חַיָּה 7', title: 'שמות החיות' },
    { dayNum: 8, shortName: 'חַיָּה 8', title: 'שמות החיות' },
    { dayNum: 9, shortName: 'חַוָּה ❤️', title: 'יְצִירַת חַוָּה' }
  ];

  let s3Queue = [];
  let s3Index = 0; // 0..7 = animals, 8 = eve
  let s3Phase = 'naming'; // 'naming' | 'sad' | 'sleep' | 'nameEve' | 'happy'
  let s3PhaseStartMs = 0;
  let s3AnimEnter = 0;
  let s3SpeechBubble = '';
  let s3Timers = [];

  function clearS3Timers() {
    s3Timers.forEach(function (tid) { clearTimeout(tid); });
    s3Timers = [];
  }


  function getS3ChoiceCount() {
    if (currentDifficulty === 'hard') return 6;
    if (currentDifficulty === 'medium') return 5;
    return 4;
  }

  function generateS3AnimalChoices(animal) {
    const count = getS3ChoiceCount();
    const distractors = shuffleArray(STAGE3_ANIMALS.filter(function (a) { return a.id !== animal.id; })).slice(0, count - 1);
    return shuffleArray([animal].concat(distractors));
  }

  function generateS3EveChoices() {
    const count = getS3ChoiceCount();
    const correct = EVE_NAME_POOL[0];
    const distractors = shuffleArray(EVE_NAME_POOL.slice(1)).slice(0, count - 1);
    return shuffleArray([correct].concat(distractors));
  }

  function startStage3SadAndSleepSequence() {
    clearS3Timers();
    s3Phase = 'sad';
    s3PhaseStartMs = performance.now();
    s3SpeechBubble = '';
    renderDaysTracker();
    renderTray();
    dayBadgeEl.textContent = '😔 הָאָדָם לְבַדּוֹ...';
    verseTextEl.textContent = '״וַיִּקְרָא הָאָדָם שֵׁמוֹת לְכָל הַבְּהֵמָה... וּלְאָדָם לֹא מָצָא עֵזֶר כְּנֶגְדּוֹ״';
    currentVerseClipIds = ['s3_sad'];
    setFeedback('😔 האדם נתן שמות לכל החיות, אבל הוא עצוב כי אין לו בת זוג...', '');
    playTone(330, 0.35, 'sine', 0.14, 0);
    playTone(293.66, 0.45, 'sine', 0.14, 0.25);
    playVerseClips(['s3_sad'], false);

    // Transition to Deep Sleep & Eve Creation Animation
    const t1 = setTimeout(function () {
      if (currentChapter !== 3 || s3Phase !== 'sad') return;
      startStage3SleepAnimation();
    }, 5600);
    s3Timers.push(t1);
  }

  function startStage3SleepAnimation() {
    clearS3Timers();
    s3Phase = 'sleep';
    s3PhaseStartMs = performance.now();
    renderDaysTracker();
    renderTray();
    dayBadgeEl.textContent = '✨ תַּרְדֵּמָה וִיצִירַת הָאִשָּׁה';
    verseTextEl.textContent = '״וַיַּפֵּל ה׳ אֱלֹהִים תַּרְדֵּמָה עַל הָאָדָם וַיִּישָׁן... וַיִּבֶן אֶת הַצֵּלָע לְאִשָּׁה וַיְבִאֶהָ אֶל הָאָדָם״';
    currentVerseClipIds = ['s3_sleep'];
    setFeedback('🌙 האדם נרדם בתרדמה עמוקה... מתוך צלעו נבראת אישה מופלאה!', 'hint');
    playVerseClips(['s3_sleep'], false);

    // After magical animation, Adam wakes up and child names Eve
    const t2 = setTimeout(function () {
      if (currentChapter !== 3 || s3Phase !== 'sleep') return;
      startStage3NameEve();
    }, 12500);
    s3Timers.push(t2);
  }

  function startStage3NameEve() {
    clearS3Timers();
    s3Phase = 'nameEve';
    s3PhaseStartMs = performance.now();
    hintActiveId = null;
    currentChoices = generateS3EveChoices();
    renderDaysTracker();
    renderTray();
    dayBadgeEl.textContent = '🌅 הָאָדָם הִתְעוֹרֵר!';
    setFeedback('🌅 האדם התעורר וראה את האישה שלצידו! בחרו את השם הנכון שלה!', '');
    playSuccessSound(4);
  }

  function handleStage3Attempt(choiceObj, cardEl) {
    if (s3Phase === 'naming') {
      const target = s3Queue[s3Index];
      if (choiceObj.id === target.id) {
        isTransitioning = true;
        hintActiveId = null;
        s3SpeechBubble = target.name + '!';
        playSuccessSound(s3Index + 1);
        spawnBurstSparkles(34);
        setFeedback('🎉 כל הכבוד! האדם קרא לה: ' + target.name + '!', 'success');
        s3Index++;
        renderDaysTracker();

        const tNext = setTimeout(function () {
          isTransitioning = false;
          s3SpeechBubble = '';
          if (s3Index >= 8) {
            startStage3SadAndSleepSequence();
          } else {
            s3AnimEnter = 0;
            currentChoices = generateS3AnimalChoices(s3Queue[s3Index]);
            renderTray();
            setFeedback('🐾 חיה חדשה נעמדה לפני האדם! איך קוראים לה?', '');
          }
        }, 1150);
        s3Timers.push(tNext);
      } else {
        playWrongSound();
        setFeedback('אופס! זו לא ' + choiceObj.name + '... הסתכלו היטב על החיה שלפני האדם!', 'error');
        if (cardEl) {
          cardEl.classList.remove('wrong-shake');
          void cardEl.offsetWidth;
          cardEl.classList.add('wrong-shake');
        }
      }
    } else if (s3Phase === 'nameEve') {
      if (choiceObj.id === 'chava') {
        isTransitioning = true;
        hintActiveId = null;
        s3Phase = 'happy';
        s3PhaseStartMs = performance.now();
        s3SpeechBubble = 'חַוָּה! ❤️';
        renderDaysTracker();
        renderTray();
        dayBadgeEl.textContent = '❤️ אָדָם וְחַוָּה שְׂמֵחִים!';
        verseTextEl.textContent = '״וַיֹּאמֶר הָאָדָם זֹאת הַפַּעַם עֶצֶם מֵעֲצָמַי וּבָשָׂר מִבְּשָׂרִי לְזֹאת יִקָּרֵא אִשָּׁה״';
        currentVerseClipIds = ['s3_eve'];
        setFeedback('❤️ יש!! בחרתם חַוָּה — האדם מאושר ושמח עם בת זוגו!', 'success');
        playShabbatFanfare();
        spawnBurstSparkles(60);
        setTimeout(function () {
          playVerseClips(['s3_eve'], false);
        }, 500);
        if (typeof window.confetti === 'function') {
          window.confetti({ particleCount: 95, spread: 80, origin: { y: 0.55 } });
          setTimeout(function () {
            window.confetti({ particleCount: 75, spread: 100, origin: { y: 0.45 } });
          }, 450);
        }
        _api.scheduleAfterNarration(4200, function () {
          isTransitioning = false;
          victoryHeadingEl.textContent = 'כל הכבוד! האדם מאושר עם חַוָּה!';
          victoryDescEl.innerHTML =
            'אלופים! קראתם שמות ל-8 חיות מול האדם, צפיתם בבריאת האישה מתוך הצלע, ובחרתם את השם הנכון <strong>חַוָּה</strong>!';
          nextChapterBtn.textContent = '🐍 המשיכו לשלב 4: הנחש והפרי האסור';
          nextDiffBtn.style.display = currentDifficulty === 'hard' ? 'none' : 'inline-block';
          _api.markLevelCompleted();
          victoryOverlay.classList.add('show');
        });
      } else {
        playWrongSound();
        setFeedback('כמעט! לא ' + choiceObj.name + ' — מי הייתה האישה הראשונה בתנ״ך?', 'error');
        if (cardEl) {
          cardEl.classList.remove('wrong-shake');
          void cardEl.offsetWidth;
          cardEl.classList.add('wrong-shake');
        }
      }
    }
  }

  function renderStage3Tray() {
    iconsGridEl.innerHTML = '';
    if (s3Phase === 'happy') {
      trayTitleEl.textContent = '🎉 אדם וחווה שמחים בגן עדן!';
      trayPromptEl.textContent = 'השלמתם את שלב 3 בהצלחה! רוצים לשחק שוב?';
      const replayCard = document.createElement('button');
      replayCard.type = 'button';
      replayCard.className = 'btn-primary';
      replayCard.style.gridColumn = '1 / -1';
      replayCard.style.padding = '16px';
      replayCard.textContent = '🔄 שחקו שוב מהתחלה';
      replayCard.addEventListener('click', resetGame);
      iconsGridEl.appendChild(replayCard);
      return;
    }
    if (s3Phase === 'sad' || s3Phase === 'sleep') {
      trayTitleEl.textContent = s3Phase === 'sad' ? '😔 האדם מחפש בת זוג...' : '✨ רגע של קסם בגן עדן...';
      trayPromptEl.textContent = s3Phase === 'sad'
        ? 'צפו באדם — מיד מתחילה אנימציית יצירת האישה!'
        : 'צפו בתרדמה של האדם ובאישה שנבראת מצלעו!';
      const skipBtn = document.createElement('button');
      skipBtn.type = 'button';
      skipBtn.className = 'btn-secondary';
      skipBtn.style.gridColumn = '1 / -1';
      skipBtn.style.padding = '14px';
      skipBtn.textContent = s3Phase === 'sad' ? '✨ המשך לאנימציית התרדמה ➡️' : '🌅 המשך לבחירת השם ➡️';
      skipBtn.addEventListener('click', function () {
        ensureAudio();
        if (s3Phase === 'sad') startStage3SleepAnimation();
        else if (s3Phase === 'sleep') startStage3NameEve();
      });
      iconsGridEl.appendChild(skipBtn);
      return;
    }

    if (s3Phase === 'naming') {
      dayBadgeEl.textContent = '🐾 חיה ' + (s3Index + 1) + ' מתוך 8';
      verseTextEl.textContent = getIntroVerse();
      trayTitleEl.textContent = '🐾 אֵיזוֹ חַיָּה זוֹ?';
      trayPromptEl.textContent = 'בחרו את השם המתאים לחיה שמופיעה בגן עדן!';
    } else if (s3Phase === 'nameEve') {
      trayTitleEl.textContent = 'מה שמה של האישה הראשונה?';
      trayPromptEl.textContent = 'בחרו או גררו את השם הנכון כדי לשמח את האדם!';
    }

    currentChoices.forEach(function (choiceObj) {
      const card = document.createElement('div');
      card.className = 'icon-card name-card' + (hintActiveId === choiceObj.id ? ' hint-glow' : '');
      card.setAttribute('role', 'button');
      card.setAttribute('tabindex', '0');
      card.setAttribute('aria-label', choiceObj.name);
      card.innerHTML =
        '<div class="name-badge">' + choiceObj.name + '</div>' +
        '<div class="name-sub">' + (s3Phase === 'nameEve' ? 'שם האישה' : 'שם החיה') + '</div>';

      card.addEventListener('pointerdown', function (e) {
        if (isTransitioning || (s3Phase !== 'naming' && s3Phase !== 'nameEve')) return;
        ensureAudio();
        playPickSound();
        e.preventDefault();

        const startX = e.clientX;
        const startY = e.clientY;
        let moved = false;

        const ghost = document.createElement('div');
        ghost.className = 'drag-ghost';
        ghost.innerHTML = '<div style="font-size:1.3rem;font-weight:900;color:#fffbeb;">' + choiceObj.name + '</div>';
        ghost.style.left = startX + 'px';
        ghost.style.top = startY + 'px';
        document.body.appendChild(ghost);
        card.classList.add('dragging-source');

        function isOverSq(x, y) {
          const rect = worldDropZoneEl.getBoundingClientRect();
          return x >= rect.left - 24 && x <= rect.right + 24 && y >= rect.top - 24 && y <= rect.bottom + 24;
        }

        function onMove(ev) {
          if (Math.hypot(ev.clientX - startX, ev.clientY - startY) > 8) moved = true;
          ghost.style.left = ev.clientX + 'px';
          ghost.style.top = ev.clientY + 'px';
          worldDropZoneEl.classList.toggle('drop-hover', isOverSq(ev.clientX, ev.clientY));
        }

        function onUp(ev) {
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
          window.removeEventListener('pointercancel', onUp);
          worldDropZoneEl.classList.remove('drop-hover');
          card.classList.remove('dragging-source');
          if (ghost.parentNode) ghost.parentNode.removeChild(ghost);
          if (!moved || isOverSq(ev.clientX, ev.clientY)) {
            handleStage3Attempt(choiceObj, card);
          }
        }

        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
        window.addEventListener('pointercancel', onUp);
      });

      card.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (!isTransitioning && (s3Phase === 'naming' || s3Phase === 'nameEve')) {
            ensureAudio();
            handleStage3Attempt(choiceObj, card);
          }
        }
      });

      iconsGridEl.appendChild(card);
    });
  }

  // Wrap drawing helpers to bind _ctx
  var ctx;
  function _bindCtx(fn) { return function () { ctx = _ctx; return fn.apply(null, arguments); }; }
  function drawStage3Animal(id, x, y, scale, t) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    const bob = Math.sin(t * 4) * 3;
    if (id === 'lion') {
      drawLion(0, bob, 1.35, t);
    } else if (id === 'elephant') {
      ctx.translate(0, bob);
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath(); ctx.ellipse(0, 6, 30, 22, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(-20, 18, 10, 18); ctx.fillRect(8, 18, 10, 18);
      ctx.beginPath(); ctx.arc(24, -4, 18, 0, Math.PI * 2); ctx.fill();
      // Big ear
      ctx.fillStyle = '#64748b';
      ctx.beginPath(); ctx.ellipse(14, -4, 11, 16, -0.2, 0, Math.PI * 2); ctx.fill();
      // Trunk
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(36, 0); ctx.quadraticCurveTo(48, 8 + Math.sin(t * 3) * 4, 42, 22); ctx.stroke();
      // Eye & tusk
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(34, 8); ctx.lineTo(44, 12); ctx.lineTo(35, 14); ctx.fill();
      ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(31, -8, 2.8, 0, Math.PI * 2); ctx.fill();
    } else if (id === 'giraffe') {
      ctx.translate(0, bob * 0.6);
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath(); ctx.ellipse(-4, 10, 20, 13, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(-16, 16, 6, 22); ctx.fillRect(6, 16, 6, 22);
      // Long neck
      ctx.beginPath(); ctx.roundRect(6, -40, 11, 52, 5); ctx.fill();
      // Head
      ctx.beginPath(); ctx.ellipse(16, -42, 12, 8, 0, 0, Math.PI * 2); ctx.fill();
      // Ossicones
      ctx.strokeStyle = '#92400e'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(11, -48); ctx.lineTo(9, -56); ctx.moveTo(17, -48); ctx.lineTo(19, -56); ctx.stroke();
      // Spots
      ctx.fillStyle = '#b45309';
      [[-10, 8], [-1, 14], [11, -18], [11, -4], [11, -30]].forEach(function (p) {
        ctx.beginPath(); ctx.arc(p[0], p[1], 3.8, 0, Math.PI * 2); ctx.fill();
      });
      ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(21, -44, 2.2, 0, Math.PI * 2); ctx.fill();
    } else if (id === 'bunny') {
      const hop = -Math.abs(Math.sin(t * 4.5)) * 12;
      ctx.translate(0, hop);
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath(); ctx.ellipse(0, 10, 20, 16, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(14, -4, 13, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(10, -24, 4.5, 14, -0.15, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(18, -24, 4.5, 14, 0.15, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f9a8d4';
      ctx.beginPath(); ctx.ellipse(10, -24, 2, 9, -0.15, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(18, -24, 2, 9, 0.15, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-20, 12, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(20, -6, 2.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f472b6'; ctx.beginPath(); ctx.arc(26, -2, 2.5, 0, Math.PI * 2); ctx.fill();
    } else if (id === 'sheep') {
      ctx.translate(0, bob);
      ctx.fillStyle = '#334155';
      ctx.fillRect(-16, 16, 6, 18); ctx.fillRect(10, 16, 6, 18);
      ctx.fillStyle = '#f8fafc';
      [[-14, 4], [0, -2], [14, 4], [-6, 14], [8, 14], [0, 8]].forEach(function (c) {
        ctx.beginPath(); ctx.arc(c[0], c[1], 13, 0, Math.PI * 2); ctx.fill();
      });
      ctx.fillStyle = '#334155';
      ctx.beginPath(); ctx.ellipse(24, 2, 11, 9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(27, -1, 2.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(28, -1, 1.2, 0, Math.PI * 2); ctx.fill();
    } else if (id === 'dove') {
      ctx.translate(0, -18 + Math.sin(t * 5) * 8);
      const flap = Math.sin(t * 9) * 12;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.ellipse(0, 0, 22, 13, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(18, -8, 10, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(-34, -8); ctx.lineTo(-32, 8); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath(); ctx.moveTo(-4, -2); ctx.quadraticCurveTo(-12, -26 + flap, 8, -18 + flap); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath(); ctx.moveTo(27, -9); ctx.lineTo(35, -6); ctx.lineTo(27, -3); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(21, -10, 2.2, 0, Math.PI * 2); ctx.fill();
    } else if (id === 'turtle') {
      ctx.translate(0, 10);
      // Ground shadow
      ctx.fillStyle = 'rgba(15, 23, 42, 0.3)';
      ctx.beginPath(); ctx.ellipse(0, 17, 26, 6, 0, 0, Math.PI * 2); ctx.fill();
      // Legs & bobbing head with crisp outline
      ctx.fillStyle = '#a3e635';
      ctx.strokeStyle = '#14532d';
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.ellipse(-16, 12, 7.5, 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(16, 12, 7.5, 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      const headY = 2 + Math.sin(t * 3) * 2;
      ctx.beginPath(); ctx.arc(28, headY, 9.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // High-contrast warm brown/amber shell
      ctx.fillStyle = '#92400e';
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(0, 10, 24, Math.PI, Math.PI * 2); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#d97706';
      ctx.beginPath(); ctx.arc(0, 10, 16, Math.PI + 0.15, Math.PI * 2 - 0.15); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(-23, 8, 46, 4);
      // Eye & smile
      ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(31, headY - 2, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(31.7, headY - 2.7, 0.8, 0, Math.PI * 2); ctx.fill();
    } else if (id === 'camel') {
      ctx.translate(0, bob * 0.7);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(-18, 14, 6, 22); ctx.fillRect(10, 14, 6, 22);
      ctx.beginPath(); ctx.ellipse(0, 6, 24, 14, 0, 0, Math.PI * 2); ctx.fill();
      // Hump
      ctx.beginPath(); ctx.arc(-2, -10, 14, Math.PI, Math.PI * 2); ctx.fill();
      // Neck & head
      ctx.lineWidth = 9; ctx.strokeStyle = '#d97706'; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(18, 2); ctx.quadraticCurveTo(28, -4, 30, -22); ctx.stroke();
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath(); ctx.ellipse(34, -24, 11, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(37, -26, 2.2, 0, Math.PI * 2); ctx.fill();
    } else if (id === 'cow') {
      ctx.translate(0, bob);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(-18, 16, 6, 18); ctx.fillRect(12, 16, 6, 18);
      ctx.beginPath(); ctx.ellipse(0, 6, 24, 16, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(26, -2, 12, 11, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1e293b';
      ctx.beginPath(); ctx.arc(-8, 2, 7, 0, Math.PI * 2); ctx.arc(8, 10, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f9a8d4';
      ctx.beginPath(); ctx.ellipse(33, 3, 6, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(27, -5, 2.2, 0, Math.PI * 2); ctx.fill();
    } else if (id === 'fox') {
      ctx.translate(0, bob);
      ctx.fillStyle = '#ea580c';
      // Bushy tail
      ctx.beginPath(); ctx.ellipse(-26, 8, 16, 8, -0.3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-38, 4, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ea580c';
      ctx.fillRect(-14, 14, 6, 16); ctx.fillRect(8, 14, 6, 16);
      ctx.beginPath(); ctx.ellipse(0, 8, 20, 12, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(20, -4, 12, 0, Math.PI * 2); ctx.fill();
      // Pointy ears
      ctx.beginPath(); ctx.moveTo(12, -12); ctx.lineTo(14, -26); ctx.lineTo(20, -14); ctx.fill();
      ctx.beginPath(); ctx.moveTo(20, -12); ctx.lineTo(26, -26); ctx.lineTo(29, -12); ctx.fill();
      ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(25, -6, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(32, -2, 2.5, 0, Math.PI * 2); ctx.fill();
    } else if (id === 'dog') {
      ctx.translate(0, bob);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(-15, 14, 6, 16); ctx.fillRect(9, 14, 6, 16);
      ctx.beginPath(); ctx.ellipse(0, 6, 20, 13, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(20, -6, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#92400e';
      ctx.beginPath(); ctx.ellipse(15, -4, 4.5, 9, 0.25, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#d97706'; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-18, 2); ctx.quadraticCurveTo(-28, -8 + Math.sin(t * 10) * 5, -24, -14); ctx.stroke();
      ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(25, -8, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(32, -5, 2.8, 0, Math.PI * 2); ctx.fill();
    } else if (id === 'cat') {
      ctx.translate(0, bob);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(-14, 14, 5, 16); ctx.fillRect(8, 14, 5, 16);
      ctx.beginPath(); ctx.ellipse(0, 7, 18, 12, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(19, -5, 11.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(11, -13); ctx.lineTo(13, -25); ctx.lineTo(19, -15); ctx.fill();
      ctx.beginPath(); ctx.moveTo(20, -15); ctx.lineTo(25, -25); ctx.lineTo(27, -13); ctx.fill();
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-16, 4); ctx.quadraticCurveTo(-28, -4, -24, -16); ctx.stroke();
      ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(23, -7, 2.1, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f472b6'; ctx.beginPath(); ctx.arc(29, -4, 2.2, 0, Math.PI * 2); ctx.fill();
    } else if (id === 'bear') {
      ctx.translate(0, bob);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(-17, 14, 8, 16); ctx.fillRect(9, 14, 8, 16);
      ctx.beginPath(); ctx.ellipse(0, 4, 24, 17, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(21, -7, 13.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(14, -19, 5, 0, Math.PI * 2); ctx.arc(26, -19, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#d97706'; ctx.beginPath(); ctx.ellipse(29, -4, 6, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(25, -9, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(33, -5, 2.4, 0, Math.PI * 2); ctx.fill();
    } else if (id === 'monkey') {
      ctx.translate(0, bob);
      ctx.strokeStyle = '#92400e'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-16, 6); ctx.quadraticCurveTo(-30, -6, -24, -18); ctx.stroke();
      ctx.fillStyle = '#92400e';
      ctx.fillRect(-12, 14, 5, 16); ctx.fillRect(7, 14, 5, 16);
      ctx.beginPath(); ctx.ellipse(0, 6, 17, 12, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(18, -7, 11, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fde68a';
      ctx.beginPath(); ctx.arc(12, -8, 4.5, 0, Math.PI * 2); ctx.arc(21, -5, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(23, -8, 2.1, 0, Math.PI * 2); ctx.fill();
    } else if (id === 'zebra') {
      ctx.translate(0, bob);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(-15, 12, 6, 18); ctx.fillRect(8, 12, 6, 18);
      ctx.beginPath(); ctx.ellipse(0, 4, 21, 13, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(10, -2); ctx.lineTo(20, -18); ctx.lineTo(28, -12); ctx.lineTo(20, 4); ctx.fill();
      ctx.beginPath(); ctx.ellipse(25, -13, 10, 7, 0.2, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-10, -7); ctx.lineTo(-8, 14); ctx.moveTo(0, -8); ctx.lineTo(0, 15); ctx.moveTo(9, -7); ctx.lineTo(8, 14); ctx.stroke();
      ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(27, -15, 2, 0, Math.PI * 2); ctx.fill();
    } else if (id === 'duck') {
      ctx.translate(0, bob);
      ctx.fillStyle = '#fef08a';
      ctx.beginPath(); ctx.ellipse(0, 8, 18, 12, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(15, -6, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f97316';
      ctx.beginPath(); ctx.ellipse(26, -5, 7, 3.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(-4, 18, 3, 10); ctx.fillRect(4, 18, 3, 10);
      ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(18, -8, 2.1, 0, Math.PI * 2); ctx.fill();
    } else if (id === 'frog') {
      // Bright blue water puddle on the ground so frog pops against green grass
      ctx.fillStyle = '#38bdf8';
      ctx.strokeStyle = '#bae6fd';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(0, 22, 28, 8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      ctx.translate(0, Math.abs(Math.sin(t * 4)) * -10);
      ctx.fillStyle = '#84cc16';
      ctx.strokeStyle = '#064e3b';
      ctx.lineWidth = 2.4;
      // Hind legs
      ctx.beginPath(); ctx.ellipse(-16, 12, 8, 5, -0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(16, 12, 8, 5, 0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Body & eyes
      ctx.beginPath(); ctx.ellipse(0, 6, 19, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(-7, -6, 6.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(7, -6, 6.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Cream belly
      ctx.fillStyle = '#fef9c3';
      ctx.beginPath(); ctx.ellipse(0, 10, 12, 7.5, 0, 0, Math.PI * 2); ctx.fill();
      // Rosy cheeks
      ctx.fillStyle = '#fb7185';
      ctx.beginPath(); ctx.arc(-11, 4, 2.8, 0, Math.PI * 2); ctx.arc(11, 4, 2.8, 0, Math.PI * 2); ctx.fill();
      // Eyes & smile
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(-7, -6, 3.8, 0, Math.PI * 2); ctx.arc(7, -6, 3.8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(-7, -6, 1.9, 0, Math.PI * 2); ctx.arc(7, -6, 1.9, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#064e3b'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(0, 4, 8, 0.2, Math.PI - 0.2); ctx.stroke();
    } else if (id === 'owl') {
      ctx.translate(0, bob);
      ctx.fillStyle = '#92400e';
      ctx.beginPath(); ctx.ellipse(0, 4, 16, 20, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fde68a';
      ctx.beginPath(); ctx.arc(-6, -5, 6, 0, Math.PI * 2); ctx.arc(6, -5, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(-6, -5, 2.6, 0, Math.PI * 2); ctx.arc(6, -5, 2.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f59e0b'; ctx.beginPath(); ctx.moveTo(-3, -1); ctx.lineTo(3, -1); ctx.lineTo(0, 5); ctx.fill();
    } else if (id === 'deer') {
      ctx.translate(0, bob);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(-13, 12, 5, 18); ctx.fillRect(8, 12, 5, 18);
      ctx.beginPath(); ctx.ellipse(0, 4, 19, 11, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(10, -2); ctx.lineTo(18, -18); ctx.lineTo(24, -14); ctx.lineTo(18, 4); ctx.fill();
      ctx.beginPath(); ctx.ellipse(23, -15, 9, 6, 0.15, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#78350f'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(18, -20); ctx.lineTo(15, -31); ctx.moveTo(22, -20); ctx.lineTo(25, -31); ctx.stroke();
      ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(25, -16, 2, 0, Math.PI * 2); ctx.fill();
    } else if (id === 'horse') {
      ctx.translate(0, bob);
      ctx.fillStyle = '#92400e';
      ctx.fillRect(-16, 12, 6, 18); ctx.fillRect(9, 12, 6, 18);
      ctx.beginPath(); ctx.ellipse(0, 4, 22, 13, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(10, -2); ctx.lineTo(20, -20); ctx.lineTo(28, -14); ctx.lineTo(20, 4); ctx.fill();
      ctx.beginPath(); ctx.ellipse(26, -15, 10, 6.5, 0.25, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#451a03';
      ctx.beginPath(); ctx.moveTo(-21, 0); ctx.quadraticCurveTo(-30, 8, -26, 18); ctx.lineTo(-20, 12); ctx.fill();
      ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(28, -16, 2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawAdamMood(x, y, mood, scale, t) {
    // mood: 'normal' | 'sad' | 'sleeping' | 'amazed' | 'happy'
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    if (mood === 'sleeping') {
      // Lying peacefully on the grass
      ctx.rotate(-Math.PI / 2);
      ctx.translate(-12, 0);
    } else if (mood === 'happy') {
      ctx.translate(0, -Math.abs(Math.sin(t * 6)) * 10);
    }

    // Legs
    ctx.strokeStyle = '#1e3a8a'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-5, 12); ctx.lineTo(-6, 28);
    ctx.moveTo(5, 12); ctx.lineTo(6, 28);
    ctx.stroke();

    // Body
    ctx.fillStyle = '#2563eb';
    ctx.beginPath(); ctx.roundRect(-11, -10, 22, 25, 8); ctx.fill();

    // Arms
    ctx.strokeStyle = '#fed7aa'; ctx.lineWidth = 4.5;
    if (mood === 'sad') {
      ctx.beginPath();
      ctx.moveTo(-11, -4); ctx.lineTo(-15, 14);
      ctx.moveTo(11, -4); ctx.lineTo(15, 14);
      ctx.stroke();
    } else if (mood === 'happy') {
      const wave = Math.sin(t * 8) * 6;
      ctx.beginPath();
      ctx.moveTo(-11, -4); ctx.lineTo(-22, -18 + wave);
      ctx.moveTo(11, -4); ctx.lineTo(22, -18 - wave);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(-11, -4); ctx.lineTo(-20, 4);
      ctx.moveTo(11, -4); ctx.lineTo(18, 6);
      ctx.stroke();
    }

    // Head
    ctx.fillStyle = '#fed7aa';
    ctx.beginPath(); ctx.arc(0, -21, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#78350f';
    ctx.beginPath(); ctx.arc(0, -24, 12, Math.PI, Math.PI * 2); ctx.fill();

    // Face expression
    ctx.strokeStyle = '#1e293b'; ctx.fillStyle = '#1e293b'; ctx.lineWidth = 2;
    if (mood === 'sleeping') {
      ctx.beginPath();
      ctx.arc(-4, -21, 2.5, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.moveTo(1.5, -21);
      ctx.arc(4, -21, 2.5, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(-4, -22, 2, 0, Math.PI * 2);
      ctx.arc(4, -22, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#9a3412'; ctx.lineWidth = 2;
      if (mood === 'sad') {
        ctx.beginPath(); ctx.arc(0, -14, 4, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke();
        // Little blue tear
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath(); ctx.arc(-6, -17, 2.2, 0, Math.PI * 2); ctx.fill();
      } else if (mood === 'happy') {
        ctx.beginPath(); ctx.arc(0, -17, 5, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.arc(0, -17, 3.8, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawEve(x, y, scale, alpha, t) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    // Flowing hair behind
    ctx.fillStyle = '#92400e';
    ctx.beginPath(); ctx.roundRect(-14, -28, 28, 30, 12); ctx.fill();
    // Dress
    ctx.fillStyle = '#ec4899';
    ctx.beginPath();
    ctx.moveTo(-10, -8); ctx.lineTo(10, -8); ctx.lineTo(16, 22); ctx.lineTo(-16, 22); ctx.closePath();
    ctx.fill();
    // Legs
    ctx.strokeStyle = '#fed7aa'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-5, 22); ctx.lineTo(-5, 29); ctx.moveTo(5, 22); ctx.lineTo(5, 29); ctx.stroke();
    // Arms
    const wave = Math.sin(t * 5) * 5;
    ctx.beginPath();
    ctx.moveTo(-10, -2); ctx.lineTo(-19, -8 + wave);
    ctx.moveTo(10, -2); ctx.lineTo(19, 6);
    ctx.stroke();
    // Head
    ctx.fillStyle = '#fed7aa';
    ctx.beginPath(); ctx.arc(0, -21, 11.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#92400e';
    ctx.beginPath(); ctx.arc(0, -24, 11.5, Math.PI, Math.PI * 2); ctx.fill();
    // Eyes & smile
    ctx.fillStyle = '#1e293b';
    ctx.beginPath(); ctx.arc(-4, -21, 1.8, 0, Math.PI * 2); ctx.arc(4, -21, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#9a3412'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(0, -17, 4, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    ctx.restore();
  }


  window.BibleGame.registerLevel(3, {
    id: 3,
    type: 'custom',
    isRoundWorld: false,
    introVerse: '״וַיָּבֵא אֶל הָאָדָם לִרְאוֹת מַה יִּקְרָא לוֹ, וְכֹל אֲשֶׁר יִקְרָא לוֹ הָאָדָם נֶפֶשׁ חַיָּה הוּא שְׁמוֹ״',
    introClipId: 's3_intro',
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
      isTransitioning = false;
      hintActiveId = null;
      clearS3Timers();

      s3Queue = shuffleArray(STAGE3_ANIMALS).slice(0, 8);
      s3Index = 0;
      s3Phase = 'naming';
      s3PhaseStartMs = performance.now();
      s3AnimEnter = 0;
      s3SpeechBubble = '';
      currentChoices = generateS3AnimalChoices(s3Queue[0]);
      api.setCurrentClipIds(['s3_intro']);
      setFeedback('🐾 חיה נעמדה לפני האדם בגן עדן! בחרו את השם המתאים לה!', '');
    },
    cleanup: function () {
      clearS3Timers();
    },
    renderTray: function () {
      currentDifficulty = _api.getDifficulty();
      renderStage3Tray();
    },
    getPartCount: function () { return 11; },
    getCurrentPartIndex: function () {
      if (s3Phase === 'naming') return s3Index;
      if (s3Phase === 'sad') return 8;
      if (s3Phase === 'sleep') return 9;
      return 10;
    },
    goToPart: function (idx) {
      const clamped = Math.max(0, Math.min(idx, 10));
      clearS3Timers();
      _api.hideMonkey();
      isTransitioning = false;
      hintActiveId = null;
      if (clamped <= 7) {
        s3Index = clamped;
        s3Phase = 'naming';
        s3PhaseStartMs = performance.now();
        s3AnimEnter = 0;
        s3SpeechBubble = '';
        currentChoices = generateS3AnimalChoices(s3Queue[s3Index]);
        renderDaysTracker();
        renderTray();
        setFeedback('🐾 חיה נעמדה לפני האדם בגן עדן! בחרו את השם המתאים לה!', '');
      } else if (clamped === 8) {
        s3Index = 8;
        startStage3SadAndSleepSequence();
      } else if (clamped === 9) {
        s3Index = 8;
        startStage3SleepAnimation();
      } else {
        s3Index = 8;
        startStage3NameEve();
      }
    },
    renderTracker: function (daysTrackerEl) {
      daysTrackerEl.innerHTML = '';
      STAGE3_TRACKER_META.forEach(function (m, idx) {
        const stepEl = document.createElement('div');
        let cls = 'day-step';
        const done = (s3Phase === 'happy') || (idx < s3Index);
        const active = !done && ((s3Phase === 'naming' && idx === s3Index) || ((s3Phase === 'sad' || s3Phase === 'sleep' || s3Phase === 'nameEve') && idx === 8));
        if (done) cls += ' done';
        else if (active) cls += ' active';
        stepEl.className = cls;
        const iconChar = done ? '⭐' : (idx === 8 ? '❤️' : (active ? '👉' : '🐾'));
        stepEl.innerHTML = '<div class="day-num">' + m.shortName + '</div><div class="day-dot">' + iconChar + '</div>';
        stepEl.addEventListener('click', function () {
          ensureAudio();
          playPickSound();
          window.BibleGame && this;
          _api && _api.hideMonkey();
          if (idx <= 7) {
            clearS3Timers();
            isTransitioning = false;
            s3Index = idx;
            s3Phase = 'naming';
            s3PhaseStartMs = performance.now();
            s3AnimEnter = 0;
            s3SpeechBubble = '';
            currentChoices = generateS3AnimalChoices(s3Queue[s3Index]);
            renderDaysTracker();
            renderTray();
          } else {
            s3Index = 8;
            startStage3SadAndSleepSequence();
          }
        });
        daysTrackerEl.appendChild(stepEl);
      });
    },
    onHint: function () {
      if (isTransitioning) return;
      if (s3Phase === 'naming' && s3Queue[s3Index]) {
        const cur = s3Queue[s3Index];
        hintActiveId = cur.id;
        setFeedback('💡 רמז: ' + cur.hint, 'hint');
        playPickSound();
        renderStage3Tray();
      } else if (s3Phase === 'nameEve') {
        hintActiveId = 'chava';
        setFeedback('💡 רמז: אֵם כָּל חָי — שמה הוא חַוָּה!', 'hint');
        playPickSound();
        renderStage3Tray();
      }
    },
    render: function (c, cw, ch, t, nowMs) {
      _ctx = c;
      ctx = c;
      D.setCtx(c);
      const elapsed = (nowMs - s3PhaseStartMs) * 0.001;
      const isNightSleep = (s3Phase === 'sleep');
      const sleepProg = isNightSleep ? Math.min(1, elapsed / 11.5) : 0;

      // Sky: sunny Eden meadow, shifting to magical starry twilight during deep sleep!
      const skyG = ctx.createLinearGradient(0, 0, 0, ch * 0.65);
      if (isNightSleep) {
        skyG.addColorStop(0, '#0f172a');
        skyG.addColorStop(0.55, '#312e81');
        skyG.addColorStop(1, '#4c1d95');
      } else {
        skyG.addColorStop(0, '#0ea5e9');
        skyG.addColorStop(0.6, '#7dd3fc');
        skyG.addColorStop(1, '#fef9c3');
      }
      ctx.fillStyle = skyG;
      ctx.fillRect(0, 0, cw, ch);

      if (isNightSleep) {
        // Twinkling golden stars during deep sleep
        for (let st = 0; st < 16; st++) {
          const sx = cw * ((st * 0.17 + 0.05) % 0.92);
          const sy = ch * (0.08 + (st * 0.13) % 0.42);
          ctx.fillStyle = 'rgba(254, 240, 138, ' + (0.4 + 0.5 * Math.sin(t * 3 + st)).toFixed(2) + ')';
          ctx.beginPath(); ctx.arc(sx, sy, 2 + (st % 2), 0, Math.PI * 2); ctx.fill();
        }
      } else {
        drawCloud(((t * 10) % (cw + 120)) - 60, ch * 0.18, 0.72, 0.88);
        drawCloud(((t * 7 + cw * 0.55) % (cw + 120)) - 60, ch * 0.14, 0.58, 0.78);
      }

      // Lush Eden Meadow Ground
      ctx.fillStyle = isNightSleep ? '#14532d' : '#16a34a';
      ctx.beginPath();
      ctx.moveTo(0, ch * 0.56);
      ctx.quadraticCurveTo(cw * 0.5, ch * 0.48, cw, ch * 0.56);
      ctx.lineTo(cw, ch); ctx.lineTo(0, ch); ctx.closePath();
      ctx.fill();

      ctx.fillStyle = isNightSleep ? '#166534' : '#4ade80';
      ctx.beginPath();
      ctx.moveTo(0, ch * 0.68);
      ctx.quadraticCurveTo(cw * 0.5, ch * 0.60, cw, ch * 0.68);
      ctx.lineTo(cw, ch); ctx.lineTo(0, ch); ctx.closePath();
      ctx.fill();

      drawTree(cw * 0.12, ch * 0.62, 0.75, '#fb923c');
      drawTree(cw * 0.89, ch * 0.62, 0.78, '#ef4444');

      if (s3Phase === 'naming') {
        s3AnimEnter = Math.min(1, s3AnimEnter + 0.055);
        const curAnimal = s3Queue[s3Index];
        if (curAnimal) {
          const ax = lerp(-cw * 0.15, cw * 0.33, s3AnimEnter);
          drawStage3Animal(curAnimal.id, ax, ch * 0.70, 1.05, t);
        }
        drawAdamMood(cw * 0.72, ch * 0.70, 'normal', 1.15, t);

        // Speech bubble above Adam when right answer chosen
        if (s3SpeechBubble) {
          ctx.save();
          ctx.fillStyle = '#fffbeb';
          ctx.strokeStyle = '#f59e0b';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.roundRect(cw * 0.54, ch * 0.34, 130, 44, 18);
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#78350f';
          ctx.font = 'bold 22px "Varela Round", "Rubik", Arial, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(s3SpeechBubble, cw * 0.54 + 65, ch * 0.34 + 29);
          ctx.restore();
        }
      } else if (s3Phase === 'sad') {
        // Happy little animal pairs in background while Adam is sad alone
        drawStage3Animal('bunny', cw * 0.22, ch * 0.62, 0.45, t);
        drawStage3Animal('bunny', cw * 0.30, ch * 0.62, 0.45, t + 1);
        drawStage3Animal('dove', cw * 0.24, ch * 0.35, 0.5, t);
        drawStage3Animal('dove', cw * 0.34, ch * 0.33, 0.5, t + 0.6);

        drawAdamMood(cw * 0.62, ch * 0.73, 'sad', 1.2, t);
        // Thought bubble with broken heart
        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.beginPath(); ctx.arc(cw * 0.53, ch * 0.52, 6, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(cw * 0.47, ch * 0.40, 26, 0, Math.PI * 2); ctx.fill();
        ctx.font = '26px Arial'; ctx.textAlign = 'center';
        ctx.fillText('💔', cw * 0.47, ch * 0.425);
      } else if (s3Phase === 'sleep') {
        // Adam lying peacefully asleep on the grass
        drawAdamMood(cw * 0.66, ch * 0.78, 'sleeping', 1.15, t);

        // Floating Zzz
        ctx.fillStyle = '#bae6fd';
        ctx.font = 'bold 18px Arial';
        ctx.fillText('Z', cw * 0.72, ch * 0.64 - ((t * 14) % 24));
        ctx.font = 'bold 14px Arial';
        ctx.fillText('z', cw * 0.76, ch * 0.58 - ((t * 14 + 10) % 24));

        // Magical golden rib-light arc rising from Adam's side & forming Eve!
        if (sleepProg > 0.22) {
          const pArc = Math.min(1, (sleepProg - 0.22) / 0.45);
          const orbX = lerp(cw * 0.62, cw * 0.34, pArc);
          const orbY = lerp(ch * 0.76, ch * 0.66, pArc) - Math.sin(pArc * Math.PI) * 95;
          const og = ctx.createRadialGradient(orbX, orbY, 4, orbX, orbY, 36);
          og.addColorStop(0, 'rgba(255, 251, 235, 0.98)');
          og.addColorStop(0.5, 'rgba(253, 224, 71, 0.7)');
          og.addColorStop(1, 'rgba(253, 224, 71, 0)');
          ctx.fillStyle = og;
          ctx.beginPath(); ctx.arc(orbX, orbY, 36, 0, Math.PI * 2); ctx.fill();
        }

        if (sleepProg > 0.58) {
          const eveAlpha = Math.min(1, (sleepProg - 0.58) / 0.35);
          const halo = ctx.createRadialGradient(cw * 0.34, ch * 0.68, 10, cw * 0.34, ch * 0.68, 56);
          halo.addColorStop(0, 'rgba(254, 240, 138, ' + (0.65 * eveAlpha).toFixed(2) + ')');
          halo.addColorStop(1, 'rgba(254, 240, 138, 0)');
          ctx.fillStyle = halo;
          ctx.beginPath(); ctx.arc(cw * 0.34, ch * 0.68, 56, 0, Math.PI * 2); ctx.fill();
          drawEve(cw * 0.34, ch * 0.70, 1.15, eveAlpha, t);
        }
      } else if (s3Phase === 'nameEve') {
        drawEve(cw * 0.34, ch * 0.70, 1.18, 1, t);
        drawAdamMood(cw * 0.66, ch * 0.70, 'normal', 1.18, t);
        ctx.fillStyle = '#fffbeb';
        ctx.strokeStyle = '#f472b6';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.roundRect(cw * 0.22, ch * 0.36, 94, 40, 16); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#be185d';
        ctx.font = 'bold 20px "Varela Round", "Rubik", Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('???', cw * 0.22 + 47, ch * 0.36 + 27);
      } else if (s3Phase === 'happy') {
        drawEve(cw * 0.38, ch * 0.70, 1.18, 1, t);
        drawAdamMood(cw * 0.62, ch * 0.70, 'happy', 1.18, t);

        // Floating hearts between Adam & Eve
        ctx.font = '24px Arial'; ctx.textAlign = 'center';
        for (let h = 0; h < 5; h++) {
          const hx = cw * (0.42 + h * 0.04) + Math.sin(t * 3 + h) * 8;
          const hy = ch * 0.56 - ((t * 28 + h * 26) % 110);
          ctx.fillText(h % 2 === 0 ? '❤️' : '💛', hx, hy);
        }

        // Festive banner
        const ribW = 196;
        const ribH = 34;
        const ribX = cw * 0.5 - ribW / 2;
        const ribY = ch * 0.08;
        ctx.fillStyle = 'rgba(46, 16, 66, 0.88)';
        ctx.strokeStyle = '#f472b6';
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.roundRect(ribX, ribY, ribW, ribH, 17); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fbcfe8';
        ctx.font = 'bold 16px "Varela Round", "Rubik", Arial, sans-serif';
        ctx.fillText('❤️ אָדָם וְחַוָּה שְׂמֵחִים! ❤️', cw * 0.5, ribY + 22);
      }
    }
  });
})();