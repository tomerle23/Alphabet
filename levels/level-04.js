(function () {
  'use strict';
  const D = window.BibleDraw;
  const lerp = D.lerp;
  const drawTree = D.drawTree;
  const drawSpeechPill = D.drawSpeechPill;
  const drawAdamMood = D.drawAdamMood;

  let _ctx = null;
  let _api = null;

  function shuffleArray(arr) { return _api.shuffleArray(arr); }
  function ensureAudio() { return _api.ensureAudio(); }
  function playTone(f, d, type, v, delay) { return _api.playTone(f, d, type, v, delay); }
  function getS3ChoiceCount() { return currentDifficulty === 'easy' ? 3 : (currentDifficulty === 'medium' ? 4 : 5); }
  function setFeedback(t, m) { _api.setFeedback(t, m); }
  function playPickSound() { _api.playPickSound(); }
  function playWrongSound() { _api.playWrongSound(); }
  function playSuccessSound(i) { _api.playSuccessSound(i); }
  function playShabbatFanfare() { _api.playShabbatFanfare(); }
  function playVerseClips(ids, f) { _api.playVerseClips(ids, f); }
  function spawnBurstSparkles(n) { _api.spawnBurstSparkles(n); }
  function renderDaysTracker() { _api.renderTracker(); }
  function renderTray() { renderStage4Tray(); }
  function resetGame() { return _api.resetGame(); }

  let currentDifficulty = 'easy';
  let isTransitioning = false;
  let hintActiveId = null;
  let currentChoices = [];
  let currentChapter = 4;
  let currentVerseClipIds = [];

  let dayBadgeEl, verseTextEl, trayTitleEl, trayPromptEl, iconsGridEl, worldDropZoneEl, victoryHeadingEl, victoryDescEl, victoryOverlay, nextChapterBtn, nextDiffBtn;

  // ==========================================
  const STAGE4_TRACKER_META = [
    { shortName: '1. הַנָּחָשׁ', icon: '🐍' },
    { shortName: '2. הַפְּרִי', icon: '🍎' },
    { shortName: '3. הָאֲכִילָה', icon: '🍃' },
    { shortName: '4. הַבֵּרוּר', icon: '☁️' },
    { shortName: '5. עֹנֶשׁ נָחָשׁ', icon: '🪱' },
    { shortName: '6. עֹנֶשׁ חַוָּה', icon: '👶' },
    { shortName: '7. עֹנֶשׁ אָדָם', icon: '🌾' }
  ];

  const STAGE4_PUNISHMENTS = [
    { id: 'p_snake', target: 'snake', emoji: '🪱', label: 'עַל גְּחֹנְךָ תֵלֵךְ וְעָפָר תֹּאכַל (בְּלִי רַגְלַיִם)' },
    { id: 'p_eve', target: 'eve', emoji: '👶', label: 'בְּעֶצֶב תֵּלְדִי בָנִים' },
    { id: 'p_adam', target: 'adam', emoji: '🌾', label: 'בְּזֵעַת אַפֶּיךָ תֹּאכַל לֶחֶם (קוֹץ וְדַרְדַּר)' },
    { id: 'p_fake1', target: 'none', emoji: '🌊', label: 'לִשְׁחוֹת בַּיָּם כָּל הַחַיִּים' },
    { id: 'p_fake2', target: 'none', emoji: '☁️', label: 'לָעוּף מֵעַל הָעֲנָנִים לְעוֹלָם' },
    { id: 'p_fake3', target: 'none', emoji: '❄️', label: 'לָגוּר רַק בַּשֶּׁלֶג וּבַקֹּר' }
  ];

  let s4Phase = 'offer1';
  let s4PhaseStartMs = 0;
  let s4SnakeLegsGone = false;
  let s4EvePunished = false;
  let s4AdamPunished = false;
  let s4PunishStartMs = 0;
  let s4Timers = [];

  function clearS4Timers() {
    s4Timers.forEach(function (tid) { clearTimeout(tid); });
    s4Timers = [];
  }


  function getS4PunishChoices(targetKey) {
    const count = getS3ChoiceCount();
    const correct = STAGE4_PUNISHMENTS.find(function (p) { return p.target === targetKey; });
    const others = shuffleArray(STAGE4_PUNISHMENTS.filter(function (p) { return p.id !== correct.id; })).slice(0, count - 1);
    return shuffleArray([correct].concat(others));
  }

  function setS4Phase(nextPhase) {
    clearS4Timers();
    s4Phase = nextPhase;
    s4PhaseStartMs = performance.now();
    hintActiveId = null;
    isTransitioning = false;

    if (nextPhase === 'offer1') {
      dayBadgeEl.textContent = '🐍 פְּסְס... פְּסְס...';
      verseTextEl.textContent = '״וְהַנָּחָשׁ הָיָה עָרוּם מִכֹּל חַיַּת הַשָּׂדֶה... אַף כִּי אָמַר אֱלֹהִים לֹא תֹאכְלוּ מִכֹּל עֵץ הַגָּן״';
      currentVerseClipIds = ['s4_offer1'];
      setFeedback('🐍 הנחש (עם רגליים וג׳קט!) לוחש לחווה: "פסס... רוצה לטעום מהפרי הנוצץ הזה?" העיניים של חווה מתרחבות!', '');
      setTimeout(function () {
        if (currentChapter === 4 && s4Phase === 'offer1') playVerseClips(['s4_offer1'], false);
      }, 180);
    } else if (nextPhase === 'offer2') {
      dayBadgeEl.textContent = '🍫 הַנָּחָשׁ מְנַסֶּה שׁוּב!';
      currentVerseClipIds = ['s4_offer2'];
      setFeedback('🐍 הנחש פותח את הג׳קט: "הבנתי! אני אביא לך משהו יותר מתאים — שוקולד וממתקים!" מה תבחרו?', 'hint');
      playVerseClips(['s4_offer2'], false);
    } else if (nextPhase === 'offer3') {
      dayBadgeEl.textContent = '✨ קָהָל קָשֶׁה!';
      currentVerseClipIds = ['s4_offer3'];
      setFeedback('🐍 הנחש: "הבנתי, מדובר בקהל קשה! אם תאכלי מהפרי — תהפכי להיות כמו ה׳ ותבראי עולמות!"', 'hint');
      playVerseClips(['s4_offer3'], false);
    } else if (nextPhase === 'eatAndLeaves') {
      dayBadgeEl.textContent = '🍃 הָאֲכִילָה וַעֲלֵי הַתְּאֵנָה';
      verseTextEl.textContent = '״וַתִּקַּח מִפִּרְיוֹ וַתֹּאכַל וַתִּתֵּן גַּם לְאִישָּׁהּ... וַיִּתְפְּרוּ עֲלֵה תְאֵנָה״';
      currentVerseClipIds = ['s4_eat'];
      setFeedback('🍎 חווה טועמת ומוסרת גם לאדם... פתאום הם מבינים שהם ערומים ותופרים לעצמם עלי תאנה!', 'error');
      playTone(220, 0.3, 'triangle', 0.1, 0);
      playTone(185, 0.35, 'triangle', 0.1, 0.16);
      playVerseClips(['s4_eat'], false);
      _api.scheduleAfterNarration(8000, function () {
        if (currentChapter === 4 && s4Phase === 'eatAndLeaves') setS4Phase('questioning');
      });
    } else if (nextPhase === 'questioning') {
      dayBadgeEl.textContent = '☁️ אַיֶּכָּה? לָמָּה אֲכַלְתֶּם?';
      verseTextEl.textContent = '״וַיֹּאמֶר הָאָדָם: הָאִשָּׁה נָתְנָה לִּי... וַתֹּאמֶר הָאִשָּׁה: הַנָּחָשׁ הִשִּׁיאַנִי וָאֹכֵל״';
      currentVerseClipIds = ['s4_blame'];
      setFeedback('☁️ קול ה׳ שואל למה אכלתם! האדם מצביע על האישה, והאישה מצביעה על הנחש...', 'hint');
      playVerseClips(['s4_blame'], false);
      _api.scheduleAfterNarration(7000, function () {
        if (currentChapter === 4 && s4Phase === 'questioning') setS4Phase('punish_snake');
      });
    } else if (nextPhase === 'punish_snake') {
      dayBadgeEl.textContent = '⚖️ עֹנֶשׁ הַנָּחָשׁ';
      verseTextEl.textContent = '״וַיֹּאמֶר ה׳ אֱלֹהִים אֶל הַנָּחָשׁ: כִּי עָשִׂיתָ זֹּאת...״';
      currentChoices = getS4PunishChoices('snake');
      setFeedback('🐍 בחרו את העונש הנכון שקיבל הנחש!', '');
    } else if (nextPhase === 'punish_eve') {
      dayBadgeEl.textContent = '⚖️ עֹנֶשׁ חַוָּה';
      verseTextEl.textContent = '״אֶל הָאִשָּׁה אָמַר: הַרְבָּה אַרְבֶּה עִצְּבוֹנֵךְ...״';
      currentChoices = getS4PunishChoices('eve');
      setFeedback('👩 בחרו את העונש הנכון שקיבלה חווה!', '');
    } else if (nextPhase === 'punish_adam') {
      dayBadgeEl.textContent = '⚖️ עֹנֶשׁ הָאָדָם';
      verseTextEl.textContent = '״וּלְאָדָם אָמַר: אֲרוּרָה הָאֲדָמָה בַּעֲבוּרֶךָ...״';
      currentChoices = getS4PunishChoices('adam');
      setFeedback('👨 בחרו את העונש הנכון שקיבל האדם!', '');
    } else if (nextPhase === 'done') {
      dayBadgeEl.textContent = '⚔️ סוֹף פֶּרֶק ג׳!';
      verseTextEl.textContent = '״וַיַּעַשׂ ה׳ אֱלֹהִים לְאָדָם וּלְאִשְׁתּוֹ כָּתְנוֹת עוֹר... וְאֵת לַהַט הַחֶרֶב הַמִּתְהַפֶּכֶת״';
      currentVerseClipIds = ['s4_end'];
      setFeedback('🎉 אלופים! סיימתם את כל שלב 4 — הנחש, הפרי האסור וכל העונשים!', 'success');
      playShabbatFanfare();
      spawnBurstSparkles(55);
      setTimeout(function () { playVerseClips(['s4_end'], false); }, 400);
      if (typeof window.confetti === 'function') {
        window.confetti({ particleCount: 95, spread: 80, origin: { y: 0.55 } });
      }
      _api.scheduleAfterNarration(6800, function () {
        victoryHeadingEl.textContent = 'כל הכבוד! השלמתם את בראשית פרק ג׳!';
        victoryDescEl.innerHTML =
          'אלופי התנ״ך! עברתם את כל סיפור <strong>הנחש הסוחר, הפרי האסור, עלי התאנה והעונשים</strong> של הנחש, חווה והאדם!';
        nextChapterBtn.textContent = '🌾 המשיכו לשלב 5: קין והבל';
        nextDiffBtn.style.display = currentDifficulty === 'hard' ? 'none' : 'inline-block';
        _api.markLevelCompleted();
        victoryOverlay.classList.add('show');
      });
    }

    renderDaysTracker();
    renderTray();
  }

  function handleS4PunishAttempt(choiceObj, cardEl) {
    const expectedTarget = s4Phase === 'punish_snake' ? 'snake' : (s4Phase === 'punish_eve' ? 'eve' : 'adam');
    if (choiceObj.target === expectedTarget) {
      isTransitioning = true;
      hintActiveId = null;
      playSuccessSound(expectedTarget === 'snake' ? 2 : (expectedTarget === 'eve' ? 4 : 6));
      spawnBurstSparkles(38);
      s4PunishStartMs = performance.now();
      if (expectedTarget === 'snake') {
        s4SnakeLegsGone = true;
        setFeedback('💥 בום! הרגליים של הנחש נעלמו — מעכשיו הוא זוחל על גחונו!', 'success');
      } else if (expectedTarget === 'eve') {
        s4EvePunished = true;
        setFeedback('😢 נכון מאוד! בעצב וכאב גדול תלדי בנים...', 'success');
      } else {
        s4AdamPunished = true;
        setFeedback('🥀 מדויק! הגידול נובל בין הקוצים והאדם עצוב — בזעת אפיך תאכל לחם!', 'success');
      }
      s4Timers.push(setTimeout(function () {
        if (currentChapter !== 4) return;
        if (s4Phase === 'punish_snake') setS4Phase('punish_eve');
        else if (s4Phase === 'punish_eve') setS4Phase('punish_adam');
        else if (s4Phase === 'punish_adam') setS4Phase('done');
      }, 4800));
    } else {
      playWrongSound();
      setFeedback('אופס! זה לא העונש של הדמות הזו — נסו לבחור שוב!', 'error');
      if (cardEl) {
        cardEl.classList.remove('wrong-shake');
        void cardEl.offsetWidth;
        cardEl.classList.add('wrong-shake');
      }
    }
  }

  function renderStage4Tray() {
    iconsGridEl.innerHTML = '';

    if (s4Phase === 'offer1' || s4Phase === 'offer2' || s4Phase === 'offer3') {
      trayTitleEl.textContent = s4Phase === 'offer1'
        ? 'האם חווה תאכל מהפרי הנוצץ?'
        : (s4Phase === 'offer2' ? 'שוקולד וממתקים! האם לאכול?' : 'חלום להיות כמו ה׳... מה בוחרים?');
      trayPromptEl.textContent = s4Phase === 'offer3'
        ? 'הנחש הצליח לשכנע את חווה — נשארה רק אפשרות אחת!'
        : 'בחרו מה חווה תענה לנחש הסוחר!';

      const yesBtn = document.createElement('button');
      yesBtn.type = 'button';
      yesBtn.className = 'choice-yes-btn';
      yesBtn.textContent = s4Phase === 'offer3' ? '✨ כֵּן! לִטְעֹם מֵהַפְּרִי הַזּוֹהֵר!' : '🍎 כֵּן, לִטְעֹם!';
      yesBtn.addEventListener('click', function () {
        ensureAudio();
        setS4Phase('eatAndLeaves');
      });
      iconsGridEl.appendChild(yesBtn);

      if (s4Phase !== 'offer3') {
        const noBtn = document.createElement('button');
        noBtn.type = 'button';
        noBtn.className = 'choice-no-btn';
        noBtn.textContent = s4Phase === 'offer1' ? '❌ לֹא תּוֹדָה!' : '❌ עֲדַיִן לֹא!';
        noBtn.addEventListener('click', function () {
          ensureAudio();
          setS4Phase(s4Phase === 'offer1' ? 'offer2' : 'offer3');
        });
        iconsGridEl.appendChild(noBtn);
      }
      return;
    }

    if (s4Phase === 'eatAndLeaves' || s4Phase === 'questioning') {
      trayTitleEl.textContent = s4Phase === 'eatAndLeaves' ? '🍃 חווה ואדם תופרים עלי תאנה...' : '☁️ ה׳ מדבר עם אדם וחווה...';
      trayPromptEl.textContent = 'צפו בסיפור המתנגן על המסך!';
      const nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'btn-secondary';
      nextBtn.style.gridColumn = '1 / -1';
      nextBtn.style.padding = '14px';
      nextBtn.textContent = s4Phase === 'eatAndLeaves' ? '☁️ המשך לשיחה עם ה׳ ➡️' : '⚖️ המשך לבחירת העונשים ➡️';
      nextBtn.addEventListener('click', function () {
        ensureAudio();
        setS4Phase(s4Phase === 'eatAndLeaves' ? 'questioning' : 'punish_snake');
      });
      iconsGridEl.appendChild(nextBtn);
      return;
    }

    if (s4Phase === 'done') {
      trayTitleEl.textContent = '🎉 שלב 4 הושלם!';
      trayPromptEl.textContent = 'רוצים לשחק שוב את הרפתקת הנחש והפרי האסור?';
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

    const whoTitle = s4Phase === 'punish_snake' ? 'הַנָּחָשׁ 🐍' : (s4Phase === 'punish_eve' ? 'חַוָּה 👩' : 'הָאָדָם 👨');
    trayTitleEl.textContent = 'מהו העונש של ' + whoTitle + '?';
    trayPromptEl.textContent = 'בחרו או גררו את העונש המתאים לפי פרק ג׳!';

    currentChoices.forEach(function (pObj) {
      const card = document.createElement('div');
      card.className = 'icon-card punish-card' + (hintActiveId === pObj.id ? ' hint-glow' : '');
      card.setAttribute('role', 'button');
      card.setAttribute('tabindex', '0');
      card.innerHTML =
        '<div class="punish-emoji">' + pObj.emoji + '</div>' +
        '<div class="punish-text">' + pObj.label + '</div>';

      card.addEventListener('pointerdown', function (e) {
        if (isTransitioning) return;
        ensureAudio();
        playPickSound();
        e.preventDefault();

        const startX = e.clientX;
        const startY = e.clientY;
        let moved = false;
        const ghost = document.createElement('div');
        ghost.className = 'drag-ghost';
        ghost.innerHTML = '<div style="font-size:1.6rem;">' + pObj.emoji + '</div><div style="font-size:0.78rem;text-align:center;color:#fff;">' + pObj.label + '</div>';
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
            handleS4PunishAttempt(pObj, card);
          }
        }
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
        window.addEventListener('pointercancel', onUp);
      });

      card.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (!isTransitioning) {
            ensureAudio();
            handleS4PunishAttempt(pObj, card);
          }
        }
      });

      iconsGridEl.appendChild(card);
    });
  }

  var ctx;
  function drawGlossyBurgundyFruit(x, y, r, t) {
    ctx.save();
    ctx.translate(x, y);
    const pulse = 1 + 0.08 * Math.sin(t * 5);
    ctx.scale(pulse, pulse);
    const gl = ctx.createRadialGradient(0, 0, r * 0.4, 0, 0, r * 2.2);
    gl.addColorStop(0, 'rgba(244, 63, 94, 0.72)');
    gl.addColorStop(0.5, 'rgba(253, 224, 71, 0.35)');
    gl.addColorStop(1, 'rgba(244, 63, 94, 0)');
    ctx.fillStyle = gl;
    ctx.beginPath(); ctx.arc(0, 0, r * 2.2, 0, Math.PI * 2); ctx.fill();

    const fg = ctx.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.15, 0, 0, r);
    fg.addColorStop(0, '#fb7185');
    fg.addColorStop(0.4, '#9f1239');
    fg.addColorStop(1, '#4c0519');
    ctx.fillStyle = fg;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
    ctx.beginPath(); ctx.ellipse(-r * 0.32, -r * 0.34, r * 0.28, r * 0.14, -0.6, 0, Math.PI * 2); ctx.fill();

    ctx.strokeStyle = '#78350f'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(0, -r); ctx.quadraticCurveTo(3, -r - 7, 6, -r - 8); ctx.stroke();
    ctx.fillStyle = '#22c55e';
    ctx.beginPath(); ctx.ellipse(5, -r - 4, 5, 2.8, -0.4, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#fffbeb';
    for (let k = 0; k < 4; k++) {
      const ang = t * 2 + k * 1.57;
      const sx = Math.cos(ang) * (r * 1.35);
      const sy = Math.sin(ang) * (r * 1.35);
      ctx.beginPath(); ctx.arc(sx, sy, 2.2 + Math.sin(t * 6 + k) * 1.1, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawMerchantSnake(x, y, hasLegs, coatOpen, showCandy, scale, t) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    if (!hasLegs) {
      ctx.strokeStyle = '#16a34a'; ctx.lineWidth = 14; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-42, 22);
      ctx.quadraticCurveTo(-20, 10 + Math.sin(t * 5) * 4, 0, 22);
      ctx.quadraticCurveTo(20, 32 - Math.sin(t * 5) * 4, 34, 18);
      ctx.stroke();
      ctx.fillStyle = '#22c55e';
      ctx.beginPath(); ctx.ellipse(38, 16, 12, 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(41, 13, 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(42, 13, 1.5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      return;
    }

    ctx.strokeStyle = '#15803d'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-7, 18); ctx.lineTo(-9, 34);
    ctx.moveTo(7, 18); ctx.lineTo(9, 34);
    ctx.stroke();
    ctx.fillStyle = '#1e293b';
    ctx.beginPath(); ctx.ellipse(-11, 35, 7, 4, 0, 0, Math.PI * 2); ctx.ellipse(11, 35, 7, 4, 0, 0, Math.PI * 2); ctx.fill();

    ctx.strokeStyle = '#22c55e'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(-12, 16); ctx.quadraticCurveTo(-28, 22, -32, 10 + Math.sin(t * 4) * 3); ctx.stroke();

    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#475569'; ctx.lineWidth = 2;
    ctx.beginPath();
    const spread = coatOpen ? 24 : 15;
    ctx.moveTo(-13, -12); ctx.lineTo(13, -12); ctx.lineTo(spread, 22); ctx.lineTo(-spread, 22); ctx.closePath();
    ctx.fill(); ctx.stroke();

    if (coatOpen) {
      ctx.fillStyle = '#4c1d95';
      ctx.beginPath(); ctx.moveTo(-9, -8); ctx.lineTo(9, -8); ctx.lineTo(16, 20); ctx.lineTo(-16, 20); ctx.closePath(); ctx.fill();
      if (showCandy) {
        ctx.fillStyle = '#78350f'; ctx.fillRect(-13, 0, 11, 14);
        ctx.fillStyle = '#f43f5e'; ctx.beginPath(); ctx.arc(8, 3, 5.5, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(8, 8); ctx.lineTo(8, 17); ctx.stroke();
        ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(0, 11, 4.5, 0, Math.PI * 2); ctx.fill();
      }
    }

    ctx.fillStyle = '#22c55e';
    ctx.beginPath(); ctx.roundRect(-7, -26, 14, 18, 6); ctx.fill();
    ctx.beginPath(); ctx.ellipse(4, -28, 14, 10, 0, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#0f172a';
    ctx.beginPath(); ctx.ellipse(2, -36, 18, 4, -0.08, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.roundRect(-8, -46, 19, 11, 4); ctx.fill();
    ctx.fillStyle = '#e11d48'; ctx.fillRect(-8, -38, 19, 3);

    ctx.fillStyle = '#fde047';
    ctx.beginPath(); ctx.arc(6, -30, 3.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath(); ctx.arc(7, -30, 1.6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(17, -26); ctx.lineTo(24, -25); ctx.lineTo(27, -28); ctx.moveTo(24, -25); ctx.lineTo(27, -23); ctx.stroke();

    ctx.restore();
  }

  function drawEveWideEyes(x, y, wideEyes, hasFigLeaves, scale, t, isSad, brownTunic) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#92400e';
    ctx.beginPath(); ctx.roundRect(-14, -28, 28, 30, 12); ctx.fill();
    ctx.fillStyle = hasFigLeaves ? '#16a34a' : (brownTunic ? '#a16207' : '#ec4899');
    ctx.beginPath();
    ctx.moveTo(-10, -8); ctx.lineTo(10, -8); ctx.lineTo(16, 22); ctx.lineTo(-16, 22); ctx.closePath();
    ctx.fill();
    if (hasFigLeaves) {
      ctx.fillStyle = '#4ade80';
      ctx.beginPath(); ctx.ellipse(-6, 4, 6, 4, -0.4, 0, Math.PI * 2); ctx.ellipse(6, 8, 6, 4, 0.4, 0, Math.PI * 2); ctx.ellipse(0, 16, 7, 4, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = '#fed7aa'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-5, 22); ctx.lineTo(-5, 29); ctx.moveTo(5, 22); ctx.lineTo(5, 29); ctx.stroke();
    if (isSad) {
      ctx.beginPath(); ctx.moveTo(-10, -2); ctx.lineTo(-14, 14); ctx.moveTo(10, -2); ctx.lineTo(14, 14); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.moveTo(-10, -2); ctx.lineTo(-18, 4); ctx.moveTo(10, -2); ctx.lineTo(18, 5); ctx.stroke();
    }
    ctx.fillStyle = '#fed7aa';
    ctx.beginPath(); ctx.arc(0, -21, 11.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#92400e';
    ctx.beginPath(); ctx.arc(0, -24, 11.5, Math.PI, Math.PI * 2); ctx.fill();

    if (wideEyes) {
      const er = 4.6 + Math.sin(t * 6) * 0.5;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(-4.5, -20, er, 0, Math.PI * 2); ctx.arc(4.5, -20, er, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath(); ctx.arc(-4.5, -20, er * 0.58, 0, Math.PI * 2); ctx.arc(4.5, -20, er * 0.58, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath(); ctx.arc(-5.6, -21.5, 1.5, 0, Math.PI * 2); ctx.arc(3.4, -21.5, 1.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#be123c';
      ctx.beginPath(); ctx.arc(0, -14, 2.6, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = '#1e293b';
      ctx.beginPath(); ctx.arc(-4, -21, 1.8, 0, Math.PI * 2); ctx.arc(4, -21, 1.8, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#9a3412'; ctx.lineWidth = 1.8;
      if (isSad) {
        ctx.beginPath(); ctx.arc(0, -13, 3.8, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke();
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath(); ctx.arc(-5.5, -17, 2, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.beginPath(); ctx.arc(0, -16, 3.5, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      }
    }
    ctx.restore();
  }


  window.BibleGame.registerLevel(4, {
    id: 4,
    type: 'custom',
    isRoundWorld: false,
    introVerse: '״וַיֹּאמֶר הַנָּחָשׁ אֶל הָאִשָּׁה...״',
    introClipId: 's4_offer1',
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
      clearS4Timers();

      s4SnakeLegsGone = false;
      s4EvePunished = false;
      s4AdamPunished = false;
      setS4Phase('offer1');
    },
    cleanup: function () {
      clearS4Timers();
    },
    renderTray: function () {
      currentDifficulty = _api.getDifficulty();
      renderStage4Tray();
    },
    getPartCount: function () { return 9; },
    getCurrentPartIndex: function () {
      const order = ['offer1', 'offer2', 'offer3', 'eatAndLeaves', 'questioning', 'punish_snake', 'punish_eve', 'punish_adam', 'done'];
      const idx = order.indexOf(s4Phase);
      return idx >= 0 ? idx : 0;
    },
    goToPart: function (idx) {
      const order = ['offer1', 'offer2', 'offer3', 'eatAndLeaves', 'questioning', 'punish_snake', 'punish_eve', 'punish_adam', 'done'];
      const clamped = Math.max(0, Math.min(idx, order.length - 1));
      _api.hideMonkey();
      s4SnakeLegsGone = clamped > 5;
      s4EvePunished = clamped > 6;
      s4AdamPunished = clamped > 7;
      setS4Phase(order[clamped]);
    },
    renderTracker: function (daysTrackerEl) {
      daysTrackerEl.innerHTML = '';
      const s4Phases = [
        { key: 'offer1', icon: '🐍', label: 'פיתוי' },
        { key: 'eatAndLeaves', icon: '🍃', label: 'הפרי' },
        { key: 'questioning', icon: '❓', label: 'אַיֶּכָּה' },
        { key: 'punish_snake', icon: '🪱', label: 'הנחש' },
        { key: 'punish_eve', icon: '👩', label: 'חווה' },
        { key: 'punish_adam', icon: '🌾', label: 'אדם' }
      ];
      const curIdx = s4Phases.findIndex(function (p) { return p.key === s4Phase; });
      for (let i = 0; i < s4Phases.length; i++) {
        const ph = s4Phases[i];
        const chip = document.createElement('div');
        let cls = 'day-step';
        if (s4Phase === 'done' || (curIdx >= 0 && i < curIdx)) cls += ' done';
        else if (i === curIdx) cls += ' active';
        chip.className = cls;
        chip.innerHTML = '<div class="day-num">' + ph.label + '</div><div class="day-dot">' + (cls.indexOf('done') !== -1 ? '⭐' : ph.icon) + '</div>';
        daysTrackerEl.appendChild(chip);
      }
    },
    onHint: function () {
      if (isTransitioning) return;
      if (s4Phase === 'punish_snake') {
        hintActiveId = 'p_snake';
        setFeedback('💡 רמז: הרגליים של הנחש נעלמות והוא הולך על גחונו ואוכל עפר!', 'hint');
      } else if (s4Phase === 'punish_eve') {
        hintActiveId = 'p_eve';
        setFeedback('💡 רמז: ״בְּעֶצֶב תֵּלְדִי בָנִים״!', 'hint');
      } else if (s4Phase === 'punish_adam') {
        hintActiveId = 'p_adam';
        setFeedback('💡 רמז: ״בְּזֵעַת אַפֶּיךָ תֹּאכַל לֶחֶם״ וקוץ ודרדר!', 'hint');
      } else {
        setFeedback('💡 רמז: בחרו אחת מהאפשרויות בצד כדי להמשיך בסיפור!', 'hint');
      }
      playPickSound();
      renderStage4Tray();
    },
    render: function (c, cw, ch, t, nowMs) {
      _ctx = c;
      ctx = c;
      D.setCtx(c);
      const el4 = (nowMs - s4PhaseStartMs) * 0.001;
      const isDramatic = (s4Phase === 'questioning' || s4Phase === 'done');

      const s4Sky = ctx.createLinearGradient(0, 0, 0, ch * 0.65);
      if (isDramatic) {
        s4Sky.addColorStop(0, '#1e1b4b');
        s4Sky.addColorStop(0.55, '#4c1d95');
        s4Sky.addColorStop(1, '#f59e0b');
      } else {
        s4Sky.addColorStop(0, '#0284c7');
        s4Sky.addColorStop(0.6, '#7dd3fc');
        s4Sky.addColorStop(1, '#fef3c7');
      }
      ctx.fillStyle = s4Sky;
      ctx.fillRect(0, 0, cw, ch);

      ctx.fillStyle = '#15803d';
      ctx.beginPath(); ctx.moveTo(0, ch * 0.56); ctx.quadraticCurveTo(cw * 0.5, ch * 0.48, cw, ch * 0.56); ctx.lineTo(cw, ch); ctx.lineTo(0, ch); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#22c55e';
      ctx.beginPath(); ctx.moveTo(0, ch * 0.68); ctx.quadraticCurveTo(cw * 0.5, ch * 0.60, cw, ch * 0.68); ctx.lineTo(cw, ch); ctx.lineTo(0, ch); ctx.closePath(); ctx.fill();

      ctx.save();
      ctx.translate(cw * 0.22, ch * 0.64);
      ctx.fillStyle = '#78350f'; ctx.beginPath(); ctx.roundRect(-10, -64, 20, 68, 5); ctx.fill();
      ctx.fillStyle = '#14532d'; ctx.beginPath(); ctx.arc(-14, -76, 30, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#6b21a8'; ctx.beginPath(); ctx.arc(14, -76, 30, 0, Math.PI * 2); ctx.fill();
      drawGlossyBurgundyFruit(14, -68, 7, t);
      ctx.restore();

      if (s4Phase === 'offer1' || s4Phase === 'offer2' || s4Phase === 'offer3') {
        drawMerchantSnake(cw * 0.34, ch * 0.72, true, true, s4Phase === 'offer2', 1.12, t);
        drawGlossyBurgundyFruit(cw * 0.50, ch * 0.62 + Math.sin(t * 4) * 4, 14, t);
        drawEveWideEyes(cw * 0.72, ch * 0.71, true, false, 1.18, t);

        if (s4Phase === 'offer1') {
          drawSpeechPill(cw * 0.35, ch * 0.44, 'פְּסְס... פְּסְס... רוֹצָה לִטְעֹם?', '#1e293b', '#fb7185', '#ffe4e6');
          drawSpeechPill(cw * 0.76, ch * 0.48, 'מָה?! 😍', '#fffbeb', '#f472b6', '#be185d');
        } else if (s4Phase === 'offer2') {
          drawSpeechPill(cw * 0.38, ch * 0.44, 'אֲנִי אָבִיא לָךְ שׁוֹקוֹלָד וּמַמְתַּקִּים!', '#1e293b', '#fbbf24', '#fef3c7');
        } else if (s4Phase === 'offer3') {
          drawSpeechPill(cw * 0.36, ch * 0.46, 'קָהָל קָשֶׁה! תַּהַפְכִי לִהְיוֹת כְּמוֹ ה׳!', '#1e293b', '#c084fc', '#f3e8ff');
          ctx.save();
          ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
          ctx.beginPath(); ctx.arc(cw * 0.72, ch * 0.46, 5, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(cw * 0.74, ch * 0.38, 8, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.ellipse(cw * 0.72, ch * 0.22, 68, 42, 0, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#c084fc'; ctx.lineWidth = 3; ctx.stroke();
          ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(cw * 0.72, ch * 0.22, 18, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#22c55e'; ctx.beginPath(); ctx.arc(cw * 0.70, ch * 0.20, 8, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.ellipse(cw * 0.72, ch * 0.22, 32, 9, -0.3 + Math.sin(t * 2) * 0.1, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = '#f59e0b';
          ctx.beginPath(); ctx.arc(cw * 0.62, ch * 0.17, 3.5, 0, Math.PI * 2); ctx.arc(cw * 0.82, ch * 0.25, 3.5, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
      } else if (s4Phase === 'eatAndLeaves') {
        const hasLeaves = el4 > 4.2;
        const passProg = Math.min(1, el4 / 2.8);
        drawEveWideEyes(cw * 0.42, ch * 0.71, false, hasLeaves, 1.15, t, hasLeaves, false);
        drawAdamMood(cw * 0.66, ch * 0.71, hasLeaves ? 'sad' : 'normal', 1.15, t);
        if (!hasLeaves) {
          drawGlossyBurgundyFruit(lerp(cw * 0.46, cw * 0.60, passProg), ch * 0.66 - Math.sin(passProg * Math.PI) * 18, 10, t);
          drawSpeechPill(cw * 0.54, ch * 0.44, 'טְעַם גַּם אַתָּה! 🍎', '#fffbeb', '#fb7185', '#9f1239');
        } else {
          ctx.fillStyle = '#16a34a';
          ctx.beginPath(); ctx.roundRect(cw * 0.66 - 14, ch * 0.71 - 10, 28, 28, 8); ctx.fill();
          ctx.fillStyle = '#4ade80';
          ctx.beginPath(); ctx.ellipse(cw * 0.66 - 5, ch * 0.71 + 2, 6, 4, -0.3, 0, Math.PI * 2); ctx.ellipse(cw * 0.66 + 6, ch * 0.71 + 8, 6, 4, 0.3, 0, Math.PI * 2); ctx.fill();
          drawSpeechPill(cw * 0.54, ch * 0.42, '🍃 תָּפְרוּ לְעַצְמָם עֲלֵי תְאֵנָה!', '#dcfce7', '#22c55e', '#14532d');
        }
      } else if (s4Phase === 'questioning') {
        const beam = ctx.createLinearGradient(cw * 0.5, 0, cw * 0.5, ch * 0.65);
        beam.addColorStop(0, 'rgba(254, 240, 138, 0.85)');
        beam.addColorStop(1, 'rgba(254, 240, 138, 0)');
        ctx.fillStyle = beam;
        ctx.beginPath(); ctx.moveTo(cw * 0.38, 0); ctx.lineTo(cw * 0.62, 0); ctx.lineTo(cw * 0.78, ch * 0.68); ctx.lineTo(cw * 0.22, ch * 0.68); ctx.closePath(); ctx.fill();

        drawMerchantSnake(cw * 0.26, ch * 0.73, true, false, false, 0.98, t);
        drawEveWideEyes(cw * 0.50, ch * 0.72, false, true, 1.08, t, true, false);
        drawAdamMood(cw * 0.74, ch * 0.72, 'sad', 1.08, t);

        drawSpeechPill(cw * 0.50, ch * 0.14, '☁️ לָמָּה אֲכַלְתֶּם מֵהָעֵץ?', '#fef9c3', '#eab308', '#713f12');
        if (el4 > 2.2) drawSpeechPill(cw * 0.74, ch * 0.46, 'הָאִשָּׁה נָתְנָה לִי! 👈', '#dbeafe', '#3b82f6', '#1e3a8a');
        if (el4 > 5.8) drawSpeechPill(cw * 0.48, ch * 0.34, 'הַנָּחָשׁ הִשִּׁיאַנִי! 👈', '#fce7f3', '#ec4899', '#831843');
      } else if (s4Phase === 'punish_snake' || s4Phase === 'punish_eve' || s4Phase === 'punish_adam') {
        const sp = ctx.createRadialGradient(cw * 0.5, ch * 0.64, 15, cw * 0.5, ch * 0.64, 105);
        sp.addColorStop(0, 'rgba(254, 240, 138, 0.45)');
        sp.addColorStop(1, 'rgba(254, 240, 138, 0)');
        ctx.fillStyle = sp;
        ctx.beginPath(); ctx.arc(cw * 0.5, ch * 0.64, 105, 0, Math.PI * 2); ctx.fill();

        if (s4Phase === 'punish_snake') {
          drawMerchantSnake(cw * 0.50, ch * 0.68, !s4SnakeLegsGone, false, false, 1.35, t);
          drawSpeechPill(cw * 0.50, ch * 0.22, s4SnakeLegsGone ? '🪱 עַל גְּחֹנְךָ תֵלֵךְ!' : '⚖️ מָה הָעֹנֶשׁ שֶׁל הַנָּחָשׁ?', '#1e293b', '#fb7185', '#ffe4e6');
        } else if (s4Phase === 'punish_eve') {
          const trembleX = s4EvePunished ? Math.sin(t * 16) * 2.2 : 0;
          drawEveWideEyes(cw * 0.42 + trembleX, ch * 0.68, false, true, 1.32, t, true, false);
          if (s4EvePunished) {
            // Deep pain & sorrow overlay on Eve's face & around her head!
            ctx.save();
            const ex = cw * 0.42 + trembleX;
            const ey = ch * 0.68 - 27;
            // Soft pulsing sorrow/pain halo
            const pg = ctx.createRadialGradient(ex, ey, 8, ex, ey, 46);
            pg.addColorStop(0, 'rgba(244, 63, 94, 0.36)');
            pg.addColorStop(1, 'rgba(244, 63, 94, 0)');
            ctx.fillStyle = pg;
            ctx.beginPath(); ctx.arc(ex, ey, 46, 0, Math.PI * 2); ctx.fill();

            // Intense pained face: furrowed brows, tightly squinted pained eyes, crying mouth
            ctx.fillStyle = '#fed7aa';
            ctx.beginPath(); ctx.arc(ex, ey, 14.5, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#7c2d12'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
            // Furrowed angled pained eyebrows
            ctx.beginPath();
            ctx.moveTo(ex - 9, ey - 5); ctx.lineTo(ex - 2, ey - 8);
            ctx.moveTo(ex + 9, ey - 5); ctx.lineTo(ex + 2, ey - 8);
            ctx.stroke();
            // Tightly squeezed pained eyes (> <)
            ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.moveTo(ex - 8, ey - 3); ctx.lineTo(ex - 4, ey); ctx.lineTo(ex - 8, ey + 2.5);
            ctx.moveTo(ex + 8, ey - 3); ctx.lineTo(ex + 4, ey); ctx.lineTo(ex + 8, ey + 2.5);
            ctx.stroke();
            // Open trembling crying mouth
            ctx.fillStyle = '#9f1239';
            ctx.beginPath(); ctx.ellipse(ex, ey + 7.5, 4.8, 3.6, 0, 0, Math.PI * 2); ctx.fill();

            // Streaming tears from BOTH eyes!
            ctx.fillStyle = '#38bdf8';
            for (let tr = 0; tr < 3; tr++) {
              const dy = (t * 28 + tr * 11) % 30;
              ctx.beginPath(); ctx.arc(ex - 7, ey + 3 + dy, 2.7, 0, Math.PI * 2); ctx.fill();
              ctx.beginPath(); ctx.arc(ex + 7, ey + 3 + ((dy + 14) % 30), 2.7, 0, Math.PI * 2); ctx.fill();
            }

            // Cartoon pain/distress jagged lines around Eve's head
            ctx.strokeStyle = '#fb7185'; ctx.lineWidth = 2.5;
            [[-26, -12], [-22, -24], [24, -18]].forEach(function (pt, idx) {
              const sLen = 6 + Math.sin(t * 10 + idx) * 2.5;
              ctx.beginPath();
              ctx.moveTo(ex + pt[0], ey + pt[1]);
              ctx.lineTo(ex + pt[0] + (pt[0] < 0 ? -sLen : sLen), ey + pt[1] - sLen);
              ctx.stroke();
            });

            // Rocking cradle with swaddled baby beside Eve
            ctx.translate(cw * 0.70, ch * 0.77);
            ctx.rotate(Math.sin(t * 4.5) * 0.14);
            ctx.fillStyle = '#92400e';
            ctx.beginPath(); ctx.arc(0, 0, 25, 0, Math.PI); ctx.closePath(); ctx.fill();
            ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 2; ctx.stroke();
            ctx.fillStyle = '#fbcfe8';
            ctx.beginPath(); ctx.ellipse(0, -4, 16, 9.5, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#fed7aa';
            ctx.beginPath(); ctx.arc(-9, -6, 8, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#1e293b';
            ctx.beginPath(); ctx.arc(-11, -7, 1.3, 0, Math.PI * 2); ctx.arc(-7, -7, 1.3, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
          }
          drawSpeechPill(cw * 0.50, ch * 0.20, s4EvePunished ? '😢 בְּעֶצֶב וּבִכְאֵב גָּדוֹל תֵּלְדִי בָנִים...' : '⚖️ מָה הָעֹנֶשׁ שֶׁל חַוָּה?', '#1e293b', '#f472b6', '#fce7f3');
        } else {
          const pEl = s4AdamPunished ? (nowMs - s4PunishStartMs) * 0.001 : 0;
          // Stage 1 (0..1.4s): Adam works hopefully as crop sprouts; Stage 2 (1.4s+): Crop wilts & Adam turns deeply sad!
          const wiltProg = s4AdamPunished ? Math.max(0, Math.min(1, (pEl - 1.3) / 1.5)) : 0;
          const growProg = s4AdamPunished ? Math.min(1, pEl / 1.1) : 0;
          const adamMoodNow = (!s4AdamPunished) ? 'normal' : (wiltProg > 0.35 ? 'sad' : 'normal');

          drawAdamMood(cw * 0.36, ch * 0.70, adamMoodNow, 1.32, t);

          if (s4AdamPunished) {
            ctx.save();
            // Soil mound in front of Adam
            const cx = cw * 0.66;
            const cy = ch * 0.83;
            ctx.fillStyle = '#78350f';
            ctx.beginPath(); ctx.ellipse(cx, cy, 42, 12, 0, 0, Math.PI * 2); ctx.fill();

            // Animated crop that grows green first, then wilts, droops & turns dry brown!
            const stemH = 54 * growProg;
            const droopX = wiltProg * 28;
            const droopY = wiltProg * 24;
            const rCol = Math.round(lerp(34, 146, wiltProg));
            const gCol = Math.round(lerp(197, 102, wiltProg));
            const bCol = Math.round(lerp(94, 38, wiltProg));
            const plantColor = 'rgb(' + rCol + ',' + gCol + ',' + bCol + ')';

            ctx.strokeStyle = plantColor;
            ctx.lineWidth = 5;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(cx, cy - 4);
            ctx.quadraticCurveTo(cx + droopX * 0.5, cy - stemH, cx + droopX, cy - stemH + droopY);
            ctx.stroke();

            // Leaves & flower/wheat head that droop and wither
            const tipX = cx + droopX;
            const tipY = cy - stemH + droopY;
            ctx.fillStyle = plantColor;
            ctx.beginPath();
            ctx.ellipse(cx - 12 + droopX * 0.3, cy - stemH * 0.55 + droopY * 0.4, 12, 5, -0.4 + wiltProg * 1.1, 0, Math.PI * 2);
            ctx.ellipse(cx + 12 + droopX * 0.4, cy - stemH * 0.55 + droopY * 0.5, 12, 5, 0.4 + wiltProg * 0.8, 0, Math.PI * 2);
            ctx.fill();

            // Flower / wheat head on top (bright yellow -> dry drooping brown)
            ctx.fillStyle = wiltProg > 0.5 ? '#a16207' : '#fde047';
            ctx.beginPath(); ctx.arc(tipX, tipY, 9 * growProg, 0, Math.PI * 2); ctx.fill();

            // Falling dry withered leaves when wilting
            if (wiltProg > 0.25) {
              ctx.fillStyle = '#b45309';
              for (let lf = 0; lf < 3; lf++) {
                const fx = tipX + Math.sin(t * 3 + lf * 2) * 14;
                const fy = tipY + ((t * 24 + lf * 16) % 34);
                ctx.beginPath(); ctx.ellipse(fx, fy, 4.5, 2.5, t + lf, 0, Math.PI * 2); ctx.fill();
              }
            }

            // Spiky thorns & thistles (קוץ ודרדר) popping up as the crop wilts!
            if (wiltProg > 0.15) {
              ctx.globalAlpha = wiltProg;
              ctx.strokeStyle = '#14532d'; ctx.lineWidth = 3;
              [0.54, 0.78].forEach(function (tx) {
                const bx = cw * tx;
                const by = ch * 0.85;
                ctx.beginPath();
                ctx.moveTo(bx, by); ctx.lineTo(bx - 8, by - 16);
                ctx.moveTo(bx, by); ctx.lineTo(bx, by - 20);
                ctx.moveTo(bx, by); ctx.lineTo(bx + 8, by - 16);
                ctx.stroke();
                ctx.fillStyle = '#a855f7';
                ctx.beginPath(); ctx.arc(bx, by - 21, 3.2, 0, Math.PI * 2); ctx.fill();
              });
              ctx.globalAlpha = 1;
            }

            // Sad tears & sweat drops on Adam once the crop wilts!
            if (wiltProg > 0.35) {
              ctx.fillStyle = '#38bdf8';
              ctx.beginPath(); ctx.arc(cw * 0.33, ch * 0.56 + ((t * 24) % 22), 3, 0, Math.PI * 2); ctx.fill();
              ctx.beginPath(); ctx.arc(cw * 0.39, ch * 0.56 + ((t * 24 + 10) % 22), 3, 0, Math.PI * 2); ctx.fill();
              // Sad thought bubble with wilted flower
              ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
              ctx.beginPath(); ctx.arc(cw * 0.25, ch * 0.42, 22, 0, Math.PI * 2); ctx.fill();
              ctx.font = '22px Arial'; ctx.textAlign = 'center';
              ctx.fillText('🥀', cw * 0.25, ch * 0.44);
            }
            ctx.restore();
          }
          drawSpeechPill(cw * 0.50, ch * 0.20, s4AdamPunished ? (wiltProg > 0.4 ? '🥀 הַגִּדּוּל נָבַל... בְּזֵעַת אַפֶּיךָ תֹּאכַל לֶחֶם' : '🌱 הָאָדָם עוֹבֵד אֶת הָאֲדָמָה...') : '⚖️ מָה הָעֹנֶשׁ שֶׁל הָאָדָם?', '#1e293b', '#fbbf24', '#fef3c7');
        }
      } else if (s4Phase === 'done') {
        // Outside ground (right half beyond the locked garden fence): drier earthy soil
        ctx.fillStyle = '#a16207';
        ctx.beginPath();
        ctx.moveTo(cw * 0.50, ch * 0.55);
        ctx.lineTo(cw, ch * 0.55);
        ctx.lineTo(cw, ch);
        ctx.lineTo(cw * 0.50, ch);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#b45309';
        ctx.beginPath();
        ctx.moveTo(cw * 0.50, ch * 0.68);
        ctx.quadraticCurveTo(cw * 0.75, ch * 0.62, cw, ch * 0.68);
        ctx.lineTo(cw, ch);
        ctx.lineTo(cw * 0.50, ch);
        ctx.closePath();
        ctx.fill();

        // Inside Garden of Eden (left side): glowing Tree of Life behind the locked fence
        drawTree(cw * 0.14, ch * 0.66, 0.72, '#fde047');

        // Locked Garden Fence enclosing Eden (left side up to gate at x = 0.50)
        ctx.save();
        // Horizontal fence rails
        ctx.fillStyle = '#78350f';
        ctx.fillRect(0, ch * 0.64, cw * 0.52, 6);
        ctx.fillRect(0, ch * 0.77, cw * 0.52, 6);
        // Vertical fence pickets
        for (let px = 8; px <= cw * 0.50; px += 22) {
          ctx.fillStyle = '#92400e';
          ctx.beginPath();
          ctx.moveTo(px, ch * 0.58);
          ctx.lineTo(px + 6, ch * 0.54);
          ctx.lineTo(px + 12, ch * 0.58);
          ctx.lineTo(px + 12, ch * 0.86);
          ctx.lineTo(px, ch * 0.86);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = '#451a03';
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }

        // Heavy Golden Gate Pillar & Padlock (מנעול!) at the border of Eden
        const lockX = cw * 0.49;
        const lockY = ch * 0.71;
        // Shackle
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(lockX, lockY - 6, 8, Math.PI, Math.PI * 2);
        ctx.stroke();
        // Padlock body
        ctx.fillStyle = '#f59e0b';
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(lockX - 12, lockY - 4, 24, 20, 5);
        ctx.fill();
        ctx.stroke();
        // Keyhole
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.arc(lockX, lockY + 4, 2.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(lockX - 1.4, lockY + 5, 2.8, 6);
        ctx.restore();

        // Revolving Flaming Sword hovering above the locked Eden gate!
        ctx.save();
        ctx.translate(cw * 0.36, ch * 0.44);
        ctx.rotate(Math.sin(t * 2.8) * 0.9 + t * 2.4);
        // Fiery glow aura
        const fl = ctx.createRadialGradient(0, -8, 6, 0, -8, 46);
        fl.addColorStop(0, 'rgba(255, 251, 235, 0.95)');
        fl.addColorStop(0.45, 'rgba(251, 146, 60, 0.72)');
        fl.addColorStop(0.8, 'rgba(220, 38, 38, 0.35)');
        fl.addColorStop(1, 'rgba(220, 38, 38, 0)');
        ctx.fillStyle = fl;
        ctx.beginPath(); ctx.arc(0, -8, 46, 0, Math.PI * 2); ctx.fill();
        // Pointed flame-edged sword blade
        ctx.fillStyle = '#fef08a';
        ctx.strokeStyle = '#f97316';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -40);
        ctx.lineTo(6, -24);
        ctx.lineTo(5, 14);
        ctx.lineTo(-5, 14);
        ctx.lineTo(-6, -24);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Center blade highlight
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-1.5, -30, 3, 40);
        // Golden crossguard & hilt
        ctx.fillStyle = '#eab308';
        ctx.beginPath(); ctx.roundRect(-14, 12, 28, 6, 3); ctx.fill();
        ctx.fillStyle = '#78350f';
        ctx.fillRect(-3, 18, 6, 13);
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath(); ctx.arc(0, 32, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.restore();

        // Adam & Eve OUTSIDE the locked garden fence with SAD faces & tunics (כתנות עור)
        drawEveWideEyes(cw * 0.68, ch * 0.74, false, false, 1.08, t, true, true);
        drawAdamMood(cw * 0.84, ch * 0.74, 'sad', 1.08, t);

        drawSpeechPill(cw * 0.50, ch * 0.14, '🔒 אָדָם וְחַוָּה מִחוּץ לְגַן הָעֵדֶן הַנָּעוּל', '#1e1b4b', '#fbbf24', '#fef08a');
      }
    }
  });
})();