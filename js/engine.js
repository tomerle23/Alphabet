(function () {
  'use strict';

  const STORAGE_KEY = 'bible_game_progress_v1';
  const manifest = window.BIBLE_LEVELS_MANIFEST || [];
  const levelRegistry = {};
  const loadingPromises = {};

  // ==========================================
  // 1. WEB AUDIO SYNTH SOUND EFFECTS
  // ==========================================
  let audioCtx = null;
  let soundEnabled = true;

  function ensureAudio() {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        audioCtx = new AudioContextClass();
      }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(function () {});
    }
    return audioCtx;
  }

  function playTone(freq, duration, type, volume, startDelay) {
    if (!soundEnabled) return;
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime + (startDelay || 0);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume || 0.14, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  function playPickSound() { playTone(520, 0.09, 'triangle', 0.1, 0); }
  function playWrongSound() {
    playTone(230, 0.18, 'sawtooth', 0.08, 0);
    playTone(180, 0.22, 'sawtooth', 0.07, 0.1);
    if (window.BibleMonkey) {
      window.BibleMonkey.show({
        ensureAudio: ensureAudio,
        soundEnabled: soundEnabled,
        narrationEnabled: narrationEnabled,
        stopNarration: stopNarration
      });
    }
  }
  function playSuccessSound(stepIndex) {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    const base = notes[stepIndex % notes.length];
    playTone(base, 0.16, 'sine', 0.13, 0);
    playTone(base * 1.25, 0.26, 'triangle', 0.11, 0.08);
  }
  function playShabbatFanfare() {
    const melody = [
      { f: 523.25, d: 0.18, t: 0.00 },
      { f: 659.25, d: 0.18, t: 0.15 },
      { f: 783.99, d: 0.20, t: 0.30 },
      { f: 1046.5, d: 0.45, t: 0.48 },
      { f: 783.99, d: 0.18, t: 0.72 },
      { f: 1046.5, d: 0.65, t: 0.90 }
    ];
    melody.forEach(function (n) { playTone(n.f, n.d, 'triangle', 0.15, n.t); });
  }

  // ==========================================
  // 2. LAZY MP3 AUDIO MANAGER (LRU CACHE)
  // ==========================================
  let narrationEnabled = true;
  let currentVerseClipIds = [];
  let activeAudioEl = null;
  let playbackToken = 0;
  let transitionToken = 0;
  let isNarrationPlaying = false;
  let narrationFinishHooks = [];
  const audioCache = new Map();
  const MAX_AUDIO_CACHE = 16;

  function getCachedAudio(clipId) {
    if (audioCache.has(clipId)) {
      const a = audioCache.get(clipId);
      audioCache.delete(clipId);
      audioCache.set(clipId, a);
      return a;
    }
    if (audioCache.size >= MAX_AUDIO_CACHE) {
      const oldestKey = audioCache.keys().next().value;
      audioCache.delete(oldestKey);
    }
    const audio = new Audio('audio/' + clipId + '.mp3?v=g38kid');
    audio.preload = 'auto';
    audioCache.set(clipId, audio);
    return audio;
  }

  function preloadClips(clipIds) {
    if (!clipIds || !clipIds.length) return;
    clipIds.forEach(function (id) {
      if (id) getCachedAudio(id);
    });
  }

  function flushNarrationHooks() {
    isNarrationPlaying = false;
    const hooks = narrationFinishHooks.slice();
    narrationFinishHooks = [];
    hooks.forEach(function (fn) { try { fn(); } catch (e) {} });
  }

  function stopNarration() {
    playbackToken++;
    transitionToken++;
    isNarrationPlaying = false;
    narrationFinishHooks = [];
    if (activeAudioEl) {
      try {
        activeAudioEl.pause();
        activeAudioEl.currentTime = 0;
      } catch (e) {}
      activeAudioEl = null;
    }
    if (verseTagEl) verseTagEl.classList.remove('speaking');
  }

  function scheduleAfterNarration(minDelayMs, callback) {
    const myTransToken = transitionToken;
    let done = false;
    function fire() {
      if (done || myTransToken !== transitionToken) return;
      done = true;
      callback();
    }
    const safetyTimer = setTimeout(fire, Math.max(minDelayMs, 22000));
    setTimeout(function () {
      if (done || myTransToken !== transitionToken) { clearTimeout(safetyTimer); return; }
      if (!isNarrationPlaying) {
        clearTimeout(safetyTimer);
        fire();
      } else {
        narrationFinishHooks.push(function () {
          setTimeout(function () {
            clearTimeout(safetyTimer);
            fire();
          }, 550);
        });
      }
    }, minDelayMs);
  }

  function playVerseClips(clipIds, forcePlay) {
    if (!forcePlay && (!narrationEnabled || !soundEnabled)) return;
    if (!clipIds || !clipIds.length) return;
    stopNarration();
    const myToken = playbackToken;
    const queue = clipIds.filter(Boolean);
    if (!queue.length) return;
    isNarrationPlaying = true;
    if (verseTagEl) verseTagEl.classList.add('speaking');

    function playNext(idx) {
      if (myToken !== playbackToken) return;
      if (idx >= queue.length) {
        activeAudioEl = null;
        if (verseTagEl) verseTagEl.classList.remove('speaking');
        flushNarrationHooks();
        return;
      }
      const audio = getCachedAudio(queue[idx]);
      audio.currentTime = 0;
      activeAudioEl = audio;
      audio.onended = function () {
        if (myToken === playbackToken) playNext(idx + 1);
      };
      audio.onerror = function () {
        if (myToken === playbackToken) playNext(idx + 1);
      };
      const p = audio.play();
      if (p && typeof p.catch === 'function') {
        p.catch(function () {
          if (myToken === playbackToken) {
            if (verseTagEl) verseTagEl.classList.remove('speaking');
            flushNarrationHooks();
          }
        });
      }
    }
    playNext(0);
  }

  // ==========================================
  // 3. PROGRESS PERSISTENCE
  // ==========================================
  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : { completed: {} };
    } catch (e) {
      return { completed: {} };
    }
  }

  function saveProgress(prog) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prog));
    } catch (e) {}
  }

  function markLevelCompleted(id) {
    const prog = loadProgress();
    prog.completed[String(id)] = true;
    saveProgress(prog);
    updateLevelNavUI();
  }

  // ==========================================
  // 4. GAME STATE & DOM REFS
  // ==========================================
  let currentLevelId = 1;
  let activeLevel = null;
  let currentDifficulty = 'easy';
  let currentStepIndex = 0;
  let isTransitioning = false;
  let hintActiveId = null;
  let currentChoices = [];
  let unlockedLayers = {};
  let layerProgress = {};
  let sparkles = [];
  let cw = 400;
  let ch = 400;
  let animFrameId = null;
  let mapBookFilter = 'all';

  const daysTrackerEl = document.getElementById('daysTracker');
  const dayBadgeEl = document.getElementById('dayBadge');
  const verseTagEl = document.getElementById('verseTag');
  const verseTextEl = document.getElementById('verseText');
  const voiceBtn = document.getElementById('voiceBtn');
  const voiceIcon = document.getElementById('voiceIcon');
  const storyFeedbackEl = document.getElementById('storyFeedback');
  const trayTitleEl = document.getElementById('trayTitle');
  const trayPromptEl = document.getElementById('trayPrompt');
  const iconsGridEl = document.getElementById('iconsGrid');
  const worldDropZoneEl = document.getElementById('worldDropZone');
  const canvas = document.getElementById('worldCanvas');
  const ctx = canvas.getContext('2d');
  const hintBtn = document.getElementById('hintBtn');
  const soundBtn = document.getElementById('soundBtn');
  const soundIcon = document.getElementById('soundIcon');
  const restartBtn = document.getElementById('restartBtn');
  const victoryOverlay = document.getElementById('victoryOverlay');
  const victoryHeadingEl = document.getElementById('victoryHeading');
  const victoryDescEl = document.getElementById('victoryDesc');
  const playAgainBtn = document.getElementById('playAgainBtn');
  const nextDiffBtn = document.getElementById('nextDiffBtn');
  const nextChapterBtn = document.getElementById('nextChapterBtn');
  const admireWorldBtn = document.getElementById('admireWorldBtn');
  const diffEasyBtn = document.getElementById('diffEasyBtn');
  const diffMediumBtn = document.getElementById('diffMediumBtn');
  const diffHardBtn = document.getElementById('diffHardBtn');
  const diffDescEl = document.getElementById('diffDesc');
  const chapterPillEl = document.getElementById('chapterPill');
  const chapterSubTextEl = document.getElementById('chapterSubText');
  const levelLoadingEl = document.getElementById('levelLoadingPill');

  // Level Nav & Map Modal refs
  const prevLevelBtn = document.getElementById('prevLevelBtn');
  const nextLevelBtn = document.getElementById('nextLevelBtn');
  const openLevelMapBtn = document.getElementById('openLevelMapBtn');
  const levelMapLabelEl = document.getElementById('levelMapLabel');
  const levelProgressPillEl = document.getElementById('levelProgressPill');
  const levelMapOverlay = document.getElementById('levelMapOverlay');
  const closeLevelMapBtn = document.getElementById('closeLevelMapBtn');
  const levelMapFiltersEl = document.getElementById('levelMapFilters');
  const levelMapGridEl = document.getElementById('levelMapGrid');
  const prevPartBtn = document.getElementById('prevPartBtn');
  const nextPartBtn = document.getElementById('nextPartBtn');
  const monkeyToggleBtn = document.getElementById('monkeyToggleBtn');

  // ==========================================
  // 5. HELPERS & UI UPDATES
  // ==========================================
  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  let lastRenderErrorMsg = '';
  function setFeedback(text, mode) {
    storyFeedbackEl.className = 'story-feedback' + (mode ? ' ' + mode : '');
    if (mode === 'error') {
      storyFeedbackEl.innerHTML = '';
      const span = document.createElement('span');
      span.className = 'error-text';
      span.textContent = text;
      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'copy-err-btn';
      copyBtn.textContent = '📋 העתק שגיאה';
      copyBtn.addEventListener('click', function () {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () {
            copyBtn.textContent = '✅ הועתק!';
            setTimeout(function () { copyBtn.textContent = '📋 העתק שגיאה'; }, 1500);
          }).catch(function () {});
        } else {
          const ta = document.createElement('textarea');
          ta.value = text;
          document.body.appendChild(ta);
          ta.select();
          try { document.execCommand('copy'); copyBtn.textContent = '✅ הועתק!'; } catch (e) {}
          ta.remove();
          setTimeout(function () { copyBtn.textContent = '📋 העתק שגיאה'; }, 1500);
        }
      });
      storyFeedbackEl.appendChild(span);
      storyFeedbackEl.appendChild(copyBtn);
    } else {
      storyFeedbackEl.textContent = text;
    }
  }

  function spawnBurstSparkles(count) {
    for (let i = 0; i < count; i++) {
      sparkles.push({
        x: cw * (0.15 + Math.random() * 0.7),
        y: ch * (0.15 + Math.random() * 0.7),
        vx: (Math.random() - 0.5) * 2.4,
        vy: -0.8 - Math.random() * 2.2,
        r: 2 + Math.random() * 3.5,
        life: 1
      });
    }
  }

  function getConfig() {
    if (!activeLevel || !activeLevel.difficulties) return { steps: [], choiceCount: 3, desc: '' };
    return activeLevel.difficulties[currentDifficulty] || activeLevel.difficulties.easy;
  }

  function generateChoicesForStep(stepIdx) {
    const cfg = getConfig();
    const step = cfg.steps[stepIdx];
    if (!step) return [];
    const correctId = step.correctId;
    if (step.distractorPool && step.distractorPool.length) {
      const d = shuffleArray(step.distractorPool).slice(0, (cfg.choiceCount || 3) - 1);
      return shuffleArray([correctId].concat(d));
    }
    const modePool = cfg.steps.map(function (s) { return s.correctId; }).concat(cfg.extraDistractors || []);
    const uniquePool = modePool.filter(function (id, idx, arr) {
      return id !== correctId && arr.indexOf(id) === idx;
    });
    const sameDaySiblings = cfg.steps
      .filter(function (s, idx) { return idx > stepIdx && s.dayNum === step.dayNum && s.correctId !== correctId; })
      .map(function (s) { return s.correctId; });
    const others = shuffleArray(uniquePool.filter(function (id) {
      return sameDaySiblings.indexOf(id) === -1;
    }));
    const neededDistractors = (cfg.choiceCount || 3) - 1;
    const chosenDistractors = sameDaySiblings.concat(others).slice(0, neededDistractors);
    return shuffleArray([correctId].concat(chosenDistractors));
  }

  function updateLevelNavUI() {
    const meta = manifest.find(function (m) { return m.id === currentLevelId; }) || manifest[0];
    const prog = loadProgress();
    const completedCount = Object.keys(prog.completed).length;
    const readyCount = manifest.filter(function (m) { return m.ready; }).length;

    if (meta) {
      chapterPillEl.textContent = meta.pill;
      chapterSubTextEl.textContent = meta.subtitle;
      levelMapLabelEl.textContent = '🗺️ ' + meta.icon + ' שלב ' + meta.id + ': ' + meta.title + ' (מפת השלבים)';
    }
    levelProgressPillEl.textContent = completedCount + '/' + readyCount + ' הושלמו';

    const idx = manifest.findIndex(function (m) { return m.id === currentLevelId; });
    prevLevelBtn.disabled = idx <= 0;
    const nextMeta = idx >= 0 && idx < manifest.length - 1 ? manifest[idx + 1] : null;
    nextLevelBtn.disabled = !nextMeta || !nextMeta.ready;

    if (nextMeta && nextMeta.ready) {
      nextChapterBtn.style.display = '';
      nextChapterBtn.textContent = nextMeta.icon + ' המשיכו לשלב ' + nextMeta.id + ': ' + nextMeta.title;
    } else {
      nextChapterBtn.style.display = 'none';
    }
  }

  function updateDifficultyUI() {
    diffEasyBtn.className = 'diff-btn' + (currentDifficulty === 'easy' ? ' active-easy' : '');
    diffMediumBtn.className = 'diff-btn' + (currentDifficulty === 'medium' ? ' active-medium' : '');
    diffHardBtn.className = 'diff-btn' + (currentDifficulty === 'hard' ? ' active-hard' : '');

    if (activeLevel && activeLevel.type === 'custom') {
      diffEasyBtn.textContent = '🌱 קל';
      diffMediumBtn.textContent = '⭐ בינוני';
      diffHardBtn.textContent = '🔥 קשה';
      diffDescEl.textContent = 'בחרו רמת קושי למשחק!';
      nextDiffBtn.style.display = currentDifficulty === 'hard' ? 'none' : '';
      return;
    }

    if (activeLevel && activeLevel.difficulties) {
      const map = activeLevel.difficulties;
      diffEasyBtn.textContent = '🌱 קל (' + map.easy.steps.length + ' שלבים)';
      diffMediumBtn.textContent = '⭐ בינוני (' + map.medium.steps.length + ' שלבים)';
      diffHardBtn.textContent = '🔥 קשה — לפי הפסוקים (' + map.hard.steps.length + ' שלבים)';
      diffDescEl.textContent = getConfig().desc || '';
    }
    nextDiffBtn.style.display = currentDifficulty === 'hard' ? 'none' : '';
  }

  function updatePartNavUI() {
    if (!activeLevel || !prevPartBtn || !nextPartBtn) return;
    if (activeLevel.type === 'custom' && typeof activeLevel.getPartCount === 'function') {
      const cur = activeLevel.getCurrentPartIndex();
      const total = activeLevel.getPartCount();
      prevPartBtn.disabled = cur <= 0;
      nextPartBtn.disabled = cur >= total - 1;
      return;
    }
    const steps = getConfig().steps;
    prevPartBtn.disabled = currentStepIndex <= 0;
    nextPartBtn.disabled = currentStepIndex >= steps.length;
  }

  function goToStep(targetIdx) {
    if (!activeLevel || activeLevel.type !== 'steps') return;
    const steps = getConfig().steps;
    const clamped = Math.max(0, Math.min(targetIdx, steps.length));
    stopNarration();
    if (window.BibleMonkey) window.BibleMonkey.hide();
    isTransitioning = false;
    hintActiveId = null;
    currentStepIndex = clamped;
    unlockedLayers = {};
    if (activeLevel.layerKeys) {
      activeLevel.layerKeys.forEach(function (k) { layerProgress[k] = 0; });
    }
    for (let i = 0; i < clamped; i++) {
      (steps[i].unlocks || steps[i].unlockLayers || []).forEach(function (layer) {
        unlockedLayers[layer] = true;
        layerProgress[layer] = 1;
      });
    }
    if (clamped >= steps.length) {
      renderDaysTracker();
      renderTray();
      setFeedback('🎉 הגעתם לסיום השלב! אפשר לחזור אחורה או להתחיל מהתחלה.', 'success');
    } else {
      currentChoices = generateChoicesForStep(clamped);
      renderDaysTracker();
      renderTray();
      setFeedback(steps[clamped].introMsg || '', '');
    }
  }

  function renderDaysTracker() {
    if (!activeLevel) return;
    if (activeLevel.type === 'custom' && typeof activeLevel.renderTracker === 'function') {
      activeLevel.renderTracker(daysTrackerEl);
      updatePartNavUI();
      return;
    }
    daysTrackerEl.innerHTML = '';
    const steps = getConfig().steps;
    const activeDayNum = currentStepIndex < steps.length ? steps[currentStepIndex].dayNum : 8;
    const metaList = activeLevel.trackerMeta || [];

    metaList.forEach(function (d) {
      const daySteps = steps.filter(function (s) { return s.dayNum === d.dayNum; });
      const doneCount = steps.filter(function (s, idx) { return s.dayNum === d.dayNum && idx < currentStepIndex; }).length;
      const totalCount = daySteps.length;

      const stepEl = document.createElement('div');
      stepEl.className = 'day-step';
      if (doneCount >= totalCount) {
        stepEl.classList.add('done');
      } else if (d.dayNum === activeDayNum) {
        stepEl.classList.add('active');
      }

      const endIcon = activeLevel.endIcon || '🕯️';
      const iconChar = doneCount >= totalCount ? '⭐' : (d.dayNum === 7 ? endIcon : (d.dayNum === activeDayNum ? '👉' : '⚪'));
      const subHtml = totalCount > 1
        ? '<div class="day-sub">' + doneCount + '/' + totalCount + '</div>'
        : '';

      stepEl.innerHTML =
        '<div class="day-num">' + d.shortName + '</div>' +
        '<div class="day-dot">' + iconChar + '</div>' +
        subHtml;
      stepEl.addEventListener('click', function () {
        const firstIdx = steps.findIndex(function (s) { return s.dayNum === d.dayNum; });
        if (firstIdx >= 0) {
          ensureAudio();
          playPickSound();
          goToStep(firstIdx);
        }
      });
      daysTrackerEl.appendChild(stepEl);
    });
    updatePartNavUI();
  }

  function renderTray() {
    if (!activeLevel) return;
    if (activeLevel.type === 'custom' && typeof activeLevel.renderTray === 'function') {
      activeLevel.renderTray();
      return;
    }

    const cfg = getConfig();
    const steps = cfg.steps;
    iconsGridEl.innerHTML = '';

    if (currentStepIndex >= steps.length) {
      dayBadgeEl.textContent = activeLevel.victoryBadge || '🎉 כל הכבוד!';
      trayTitleEl.textContent = '🎉 כל הכבוד! השלב הושלם!';
      trayPromptEl.textContent = 'אפשר ללחוץ על ״מהתחלה״ או לעבור שלב!';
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

    const step = steps[currentStepIndex];
    const metaList = activeLevel.trackerMeta || [];
    const dayMeta = metaList[step.dayNum - 1] || { title: step.badge || ('שלב ' + (currentStepIndex + 1)) };
    const daySteps = steps.filter(function (s) { return s.dayNum === step.dayNum; });
    const subIdx = daySteps.indexOf(step) + 1;

    dayBadgeEl.textContent = step.badge || (daySteps.length > 1
      ? '✨ ' + dayMeta.title + ' (' + subIdx + '/' + daySteps.length + ')'
      : '✨ ' + dayMeta.title);

    verseTextEl.textContent = currentStepIndex === 0
      ? (activeLevel.introVerse || step.verse)
      : steps[currentStepIndex - 1].verse;

    trayTitleEl.textContent = activeLevel.id === 1
      ? 'מה נברא ב' + dayMeta.title + '?'
      : (activeLevel.trayTitle || 'מה נברא היום?');
    trayPromptEl.textContent = step.prompt || (currentDifficulty === 'hard'
      ? 'בחרו את הפרט המדויק הבא לפי סדר הפסוקים!'
      : 'רק סמל אחד נכון! גררו אותו אל תוך העולם.');

    currentChoices.forEach(function (iconId) {
      const def = window.BibleIcons[iconId];
      if (!def) return;
      const card = document.createElement('div');
      card.className = 'icon-card' + (hintActiveId === iconId ? ' hint-glow' : '');
      card.dataset.iconId = iconId;
      card.setAttribute('role', 'button');
      card.setAttribute('tabindex', '0');
      card.setAttribute('aria-label', def.label);
      card.innerHTML = '<div class="icon-svg-box">' + def.svg + '</div><div class="icon-label">' + def.label + '</div>';
      attachDragHandlers(card, iconId);
      iconsGridEl.appendChild(card);
    });
  }

  // ==========================================
  // 6. DRAG & DROP + CLICK (STEP LEVELS)
  // ==========================================
  function attachDragHandlers(card, iconId) {
    card.addEventListener('pointerdown', function (e) {
      if (isTransitioning || !activeLevel || activeLevel.type !== 'steps') return;
      if (window.BibleMonkey) window.BibleMonkey.hide();
      e.preventDefault();
      ensureAudio();
      playPickSound();

      const startX = e.clientX;
      const startY = e.clientY;
      let hasMoved = false;
      let ghost = null;

      function isOverWorld(x, y) {
        const rect = worldDropZoneEl.getBoundingClientRect();
        if (!activeLevel.isRoundWorld) {
          return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
        }
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const r = rect.width / 2;
        const dx = x - cx;
        const dy = y - cy;
        return (dx * dx + dy * dy) <= (r * r * 1.06);
      }

      function onPointerMove(ev) {
        if (!hasMoved && Math.hypot(ev.clientX - startX, ev.clientY - startY) > 6) {
          hasMoved = true;
          card.classList.add('dragging-origin');
          ghost = card.cloneNode(true);
          ghost.className = 'drag-ghost';
          document.body.appendChild(ghost);
        }
        if (hasMoved && ghost) {
          ghost.style.left = ev.clientX + 'px';
          ghost.style.top = ev.clientY + 'px';
          worldDropZoneEl.classList.toggle('drag-over', isOverWorld(ev.clientX, ev.clientY));
        }
      }

      function onPointerUp(ev) {
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerUp);
        window.removeEventListener('pointercancel', onPointerUp);
        card.classList.remove('dragging-origin');
        worldDropZoneEl.classList.remove('drag-over');
        if (ghost) {
          ghost.remove();
          ghost = null;
        }
        if (!hasMoved || isOverWorld(ev.clientX, ev.clientY)) {
          handleAttempt(iconId, card);
        }
      }

      window.addEventListener('pointermove', onPointerMove);
      window.addEventListener('pointerup', onPointerUp);
      window.addEventListener('pointercancel', onPointerUp);
    });
  }

  function handleAttempt(iconId, cardEl) {
    if (isTransitioning || !activeLevel || activeLevel.type !== 'steps') return;
    const steps = getConfig().steps;
    if (currentStepIndex >= steps.length) return;
    const step = steps[currentStepIndex];

    if (iconId === step.correctId) {
      isTransitioning = true;
      hintActiveId = null;
      const unlocks = step.unlocks || step.unlockLayers || [];
      verseTextEl.textContent = step.verse;
      currentVerseClipIds = step.clipId
        ? [step.clipId]
        : unlocks.map(function (k) { return k.indexOf('e_') === 0 ? k : ('v_' + k); });

      playSuccessSound(currentStepIndex);
      if (currentVerseClipIds.length) {
        setTimeout(function () { playVerseClips(currentVerseClipIds, false); }, 260);
      }

      unlocks.forEach(function (layer) {
        unlockedLayers[layer] = true;
      });
      spawnBurstSparkles(32);
      setFeedback(step.successMsg, 'success');

      currentStepIndex++;
      renderDaysTracker();

      const nextStep = steps[currentStepIndex];
      if (nextStep) {
        const nextClips = nextStep.clipId
          ? [nextStep.clipId]
          : (nextStep.unlocks || []).map(function (k) { return k.indexOf('e_') === 0 ? k : ('v_' + k); });
        if (nextClips.length) preloadClips(nextClips);
      }

      if (currentStepIndex >= steps.length) {
        markLevelCompleted(currentLevelId);
        scheduleAfterNarration(3500, function () {
          dayBadgeEl.textContent = activeLevel.victoryBadge || '🎉 כל הכבוד!';
          playShabbatFanfare();
          if (typeof window.confetti === 'function') {
            window.confetti({ particleCount: 90, spread: 75, origin: { y: 0.55 } });
            setTimeout(function () {
              window.confetti({ particleCount: 70, spread: 100, origin: { y: 0.45 } });
            }, 350);
          }
          renderTray();
          victoryHeadingEl.textContent = activeLevel.victoryHeading || 'כל הכבוד!';
          victoryDescEl.innerHTML = activeLevel.victoryDesc || '';
          victoryOverlay.classList.add('show');
          isTransitioning = false;
        });
      } else {
        scheduleAfterNarration(1100, function () {
          currentChoices = generateChoicesForStep(currentStepIndex);
          renderDaysTracker();
          renderTray();
          setFeedback(steps[currentStepIndex].introMsg || '', '');
          isTransitioning = false;
        });
      }
    } else {
      playWrongSound();
      if (cardEl) {
        cardEl.classList.remove('wrong-shake');
        void cardEl.offsetWidth;
        cardEl.classList.add('wrong-shake');
      }
      setFeedback(step.wrongMsg || 'כמעט! נסו שוב — מה מתאים לפסוק?', 'error');
    }
  }

  // ==========================================
  // 7. LAZY LEVEL LOADER & LIFECYCLE
  // ==========================================
  function registerLevel(id, def) {
    levelRegistry[id] = def;
  }

  function loadLevelScript(id) {
    if (levelRegistry[id]) return Promise.resolve(levelRegistry[id]);
    if (loadingPromises[id]) return loadingPromises[id];

    const meta = manifest.find(function (m) { return m.id === id; });
    if (!meta || !meta.script) {
      return Promise.reject(new Error('Level ' + id + ' not found in manifest'));
    }

    loadingPromises[id] = new Promise(function (resolve, reject) {
      const s = document.createElement('script');
      s.src = meta.script;
      s.async = true;
      s.onload = function () {
        if (levelRegistry[id]) resolve(levelRegistry[id]);
        else reject(new Error('Level ' + id + ' did not register'));
      };
      s.onerror = function () {
        delete loadingPromises[id];
        reject(new Error('Failed to load ' + meta.script));
      };
      document.body.appendChild(s);
    });
    return loadingPromises[id];
  }

  function getEngineApi() {
    return {
      layerProgress: layerProgress,
      sparkles: sparkles,
      isCompleted: Boolean(activeLevel && activeLevel.type === 'steps' && currentStepIndex >= getConfig().steps.length),
      ensureAudio: ensureAudio,
      playTone: playTone,
      resetGame: resetGame,
      scheduleAfterNarration: scheduleAfterNarration,
      hideMonkey: function () { if (window.BibleMonkey) window.BibleMonkey.hide(); },
      shuffleArray: shuffleArray,
      setFeedback: setFeedback,
      playPickSound: playPickSound,
      playWrongSound: playWrongSound,
      playSuccessSound: playSuccessSound,
      playShabbatFanfare: playShabbatFanfare,
      playVerseClips: playVerseClips,
      spawnBurstSparkles: spawnBurstSparkles,
      renderTracker: renderDaysTracker,
      markLevelCompleted: function () { markLevelCompleted(currentLevelId); },
      getDifficulty: function () { return currentDifficulty; },
      setCurrentClipIds: function (ids) { currentVerseClipIds = ids || []; },
      getDomRefs: function () {
        return {
          dayBadgeEl: dayBadgeEl,
          verseTextEl: verseTextEl,
          trayTitleEl: trayTitleEl,
          trayPromptEl: trayPromptEl,
          iconsGridEl: iconsGridEl,
          worldDropZoneEl: worldDropZoneEl,
          victoryHeadingEl: victoryHeadingEl,
          victoryDescEl: victoryDescEl,
          victoryOverlay: victoryOverlay,
          nextChapterBtn: nextChapterBtn,
          nextDiffBtn: nextDiffBtn
        };
      }
    };
  }

  function resetGame() {
    if (!activeLevel) return;
    if (typeof activeLevel.cleanup === 'function') activeLevel.cleanup();

    currentStepIndex = 0;
    isTransitioning = false;
    hintActiveId = null;
    unlockedLayers = {};
    sparkles = [];
    layerProgress = {};
    if (activeLevel.layerKeys) {
      activeLevel.layerKeys.forEach(function (k) { layerProgress[k] = 0; });
    }

    currentVerseClipIds = activeLevel.introClipId ? [activeLevel.introClipId] : [];
    stopNarration();
    victoryOverlay.classList.remove('show');
    worldDropZoneEl.classList.toggle('square-world', !activeLevel.isRoundWorld);
    updateLevelNavUI();
    updateDifficultyUI();

    if (activeLevel.type === 'custom' && typeof activeLevel.init === 'function') {
      activeLevel.init(getEngineApi());
      renderDaysTracker();
      renderTray();
    } else {
      const steps = getConfig().steps;
      currentChoices = generateChoicesForStep(0);
      renderDaysTracker();
      renderTray();
      if (steps[0]) {
        setFeedback(steps[0].introMsg || '', '');
        if (steps[0].clipId) preloadClips([steps[0].clipId]);
      }
    }
    if (activeLevel.introClipId) preloadClips([activeLevel.introClipId]);
    resizeCanvas();
  }

  function switchLevel(id) {
    const meta = manifest.find(function (m) { return m.id === id; });
    if (!meta || !meta.ready) return;

    if (activeLevel && typeof activeLevel.cleanup === 'function') {
      activeLevel.cleanup();
    }
    stopNarration();
    levelLoadingEl.classList.add('show');

    loadLevelScript(id).then(function (lvl) {
      currentLevelId = id;
      activeLevel = lvl;
      levelLoadingEl.classList.remove('show');
      resetGame();
      if (!document.hidden && !animFrameId) {
        animFrameId = requestAnimationFrame(renderWorld);
      }
    }).catch(function (err) {
      levelLoadingEl.classList.remove('show');
      setFeedback('שגיאה בטעינת השלב: ' + err.message, 'error');
    });
  }

  // ==========================================
  // 8. LEVEL MAP MODAL (50+ LEVELS)
  // ==========================================
  function renderLevelMapModal() {
    const prog = loadProgress();
    const books = ['all'];
    manifest.forEach(function (m) {
      if (m.book && books.indexOf(m.book) === -1) books.push(m.book);
    });

    levelMapFiltersEl.innerHTML = '';
    books.forEach(function (b) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'level-filter-btn' + (mapBookFilter === b ? ' active' : '');
      btn.textContent = b === 'all' ? '📚 הכל (' + manifest.length + ')' : b;
      btn.addEventListener('click', function () {
        mapBookFilter = b;
        renderLevelMapModal();
      });
      levelMapFiltersEl.appendChild(btn);
    });

    levelMapGridEl.innerHTML = '';
    manifest.forEach(function (m) {
      if (mapBookFilter !== 'all' && m.book !== mapBookFilter) return;
      const isDone = Boolean(prog.completed[String(m.id)]);
      const isActive = m.id === currentLevelId;
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'level-card' +
        (isActive ? ' active' : '') +
        (isDone ? ' completed' : '') +
        (!m.ready ? ' coming-soon' : '');
      card.innerHTML =
        '<div class="level-card-top"><span>' + m.icon + '</span><span class="level-card-num">שלב ' + m.id + '</span></div>' +
        '<div class="level-card-title">' + m.title + '</div>' +
        '<div class="level-card-sub">' + m.pill + '</div>' +
        (isDone ? '<div class="level-card-badge">✅ הושלם</div>' : (!m.ready ? '<div class="level-card-sub">בקרוב...</div>' : ''));
      if (m.ready) {
        card.addEventListener('click', function () {
          levelMapOverlay.classList.remove('show');
          ensureAudio();
          playPickSound();
          switchLevel(m.id);
        });
      }
      levelMapGridEl.appendChild(card);
    });
  }

  // ==========================================
  // 9. CANVAS RENDER LOOP (VISIBILITY-AWARE)
  // ==========================================
  function resizeCanvas() {
    const rect = worldDropZoneEl.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const side = Math.max(240, Math.floor(rect.width));
    cw = side;
    ch = side;
    canvas.width = Math.floor(cw * dpr);
    canvas.height = Math.floor(ch * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function renderWorld(nowMs) {
    if (document.hidden) {
      animFrameId = null;
      return;
    }
    const t = nowMs * 0.001;
    if (activeLevel) {
      const keys = activeLevel.layerKeys;
      if (keys) {
        for (let i = 0; i < keys.length; i++) {
          const k = keys[i];
          const target = unlockedLayers[k] ? 1 : 0;
          layerProgress[k] = layerProgress[k] + (target - layerProgress[k]) * 0.06;
        }
      }
      ctx.clearRect(0, 0, cw, ch);
      ctx.save();
      if (activeLevel.isRoundWorld) {
        ctx.beginPath();
        ctx.arc(cw * 0.5, ch * 0.5, cw * 0.5, 0, Math.PI * 2);
        ctx.clip();
      }
      try {
        activeLevel.render(ctx, cw, ch, t, nowMs, getEngineApi());
        lastRenderErrorMsg = '';
      } catch (err) {
        console.error('[BibleGame render error]', err);
        const msg = 'שגיאת ציור: ' + (err && err.message ? err.message : String(err));
        if (lastRenderErrorMsg !== msg) {
          lastRenderErrorMsg = msg;
          setFeedback(msg, 'error');
        }
      }
      for (let i = sparkles.length - 1; i >= 0; i--) {
        const sp = sparkles[i];
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.life -= 0.024;
        if (sp.life <= 0) {
          sparkles.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = sp.life;
        ctx.fillStyle = '#ffe699';
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }
    animFrameId = requestAnimationFrame(renderWorld);
  }

  document.addEventListener('visibilitychange', function () {
    if (!document.hidden && !animFrameId) {
      animFrameId = requestAnimationFrame(renderWorld);
    }
  });

  // ==========================================
  // 10. EVENT LISTENERS & BOOT
  // ==========================================
  prevLevelBtn.addEventListener('click', function () {
    const idx = manifest.findIndex(function (m) { return m.id === currentLevelId; });
    if (idx > 0) {
      ensureAudio();
      playPickSound();
      switchLevel(manifest[idx - 1].id);
    }
  });

  nextLevelBtn.addEventListener('click', function () {
    const idx = manifest.findIndex(function (m) { return m.id === currentLevelId; });
    if (idx >= 0 && idx < manifest.length - 1 && manifest[idx + 1].ready) {
      ensureAudio();
      playPickSound();
      switchLevel(manifest[idx + 1].id);
    }
  });

  openLevelMapBtn.addEventListener('click', function () {
    ensureAudio();
    playPickSound();
    renderLevelMapModal();
    levelMapOverlay.classList.add('show');
  });

  closeLevelMapBtn.addEventListener('click', function () {
    levelMapOverlay.classList.remove('show');
  });

  levelMapOverlay.addEventListener('click', function (e) {
    if (e.target === levelMapOverlay) levelMapOverlay.classList.remove('show');
  });

  nextChapterBtn.addEventListener('click', function () {
    ensureAudio();
    playPickSound();
    const idx = manifest.findIndex(function (m) { return m.id === currentLevelId; });
    if (idx >= 0 && idx < manifest.length - 1 && manifest[idx + 1].ready) {
      switchLevel(manifest[idx + 1].id);
    }
  });

  diffEasyBtn.addEventListener('click', function () {
    if (currentDifficulty === 'easy' && currentStepIndex === 0) return;
    ensureAudio(); playPickSound(); currentDifficulty = 'easy'; resetGame();
  });
  diffMediumBtn.addEventListener('click', function () {
    if (currentDifficulty === 'medium' && currentStepIndex === 0) return;
    ensureAudio(); playPickSound(); currentDifficulty = 'medium'; resetGame();
  });
  diffHardBtn.addEventListener('click', function () {
    if (currentDifficulty === 'hard' && currentStepIndex === 0) return;
    ensureAudio(); playPickSound(); currentDifficulty = 'hard'; resetGame();
  });

  hintBtn.addEventListener('click', function () {
    ensureAudio();
    if (!activeLevel || isTransitioning) return;
    if (activeLevel.type === 'custom' && typeof activeLevel.onHint === 'function') {
      activeLevel.onHint();
      return;
    }
    const steps = getConfig().steps;
    if (currentStepIndex >= steps.length) return;
    const step = steps[currentStepIndex];
    hintActiveId = step.correctId;
    setFeedback(step.hintMsg, 'hint');
    playPickSound();
    renderTray();
  });

  voiceBtn.addEventListener('click', function () {
    narrationEnabled = !narrationEnabled;
    voiceBtn.className = 'ctrl-btn' + (narrationEnabled ? ' voice-active' : '');
    voiceIcon.textContent = narrationEnabled ? '🗣️' : '🤫';
    if (narrationEnabled) {
      ensureAudio();
      playVerseClips(currentVerseClipIds, true);
    } else {
      stopNarration();
    }
  });

  verseTagEl.addEventListener('click', function () {
    ensureAudio();
    playVerseClips(currentVerseClipIds, true);
  });

  soundBtn.addEventListener('click', function () {
    soundEnabled = !soundEnabled;
    soundIcon.textContent = soundEnabled ? '🔊' : '🔇';
    if (soundEnabled) {
      ensureAudio();
      playPickSound();
    } else {
      stopNarration();
    }
  });

  restartBtn.addEventListener('click', function () { ensureAudio(); playPickSound(); resetGame(); });
  playAgainBtn.addEventListener('click', function () { ensureAudio(); playPickSound(); resetGame(); });
  nextDiffBtn.addEventListener('click', function () {
    ensureAudio(); playPickSound();
    if (currentDifficulty === 'easy') currentDifficulty = 'medium';
    else if (currentDifficulty === 'medium') currentDifficulty = 'hard';
    resetGame();
  });
  admireWorldBtn.addEventListener('click', function () { victoryOverlay.classList.remove('show'); });
  window.addEventListener('resize', resizeCanvas);

  if (prevPartBtn) {
    prevPartBtn.addEventListener('click', function () {
      if (!activeLevel) return;
      ensureAudio();
      playPickSound();
      if (activeLevel.type === 'custom' && typeof activeLevel.goToPart === 'function') {
        activeLevel.goToPart(activeLevel.getCurrentPartIndex() - 1);
      } else {
        goToStep(currentStepIndex - 1);
      }
    });
  }

  if (nextPartBtn) {
    nextPartBtn.addEventListener('click', function () {
      if (!activeLevel) return;
      ensureAudio();
      playPickSound();
      if (activeLevel.type === 'custom' && typeof activeLevel.goToPart === 'function') {
        activeLevel.goToPart(activeLevel.getCurrentPartIndex() + 1);
      } else {
        goToStep(currentStepIndex + 1);
      }
    });
  }

  function updateMonkeyToggleUI() {
    if (!monkeyToggleBtn || !window.BibleMonkey) return;
    const on = window.BibleMonkey.isEnabled();
    monkeyToggleBtn.className = 'settings-toggle-btn' + (on ? ' active' : '');
    monkeyToggleBtn.textContent = on ? '🐵 קוף מצחיק בטעויות: פעיל' : '🐵 קוף מצחיק בטעויות: כבוי';
  }

  if (monkeyToggleBtn) {
    monkeyToggleBtn.addEventListener('click', function () {
      if (!window.BibleMonkey) return;
      ensureAudio();
      playPickSound();
      window.BibleMonkey.toggle();
      updateMonkeyToggleUI();
    });
  }

  window.BibleGame = {
    registerLevel: registerLevel,
    switchLevel: switchLevel
  };

  document.addEventListener('DOMContentLoaded', function () {
    updateMonkeyToggleUI();
    resizeCanvas();
    switchLevel(1);
    if (animFrameId) cancelAnimationFrame(animFrameId);
    animFrameId = requestAnimationFrame(renderWorld);
  });
})();
