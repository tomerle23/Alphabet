(function () {
  'use strict';

  const STORAGE_KEY = 'bible_game_monkey_enabled';

  const JOKES = [
    { clip: 'monkey_01', face: 'critic', text: 'לא נורא, כולם טועים. חלקנו פשוט עושים מזה אמנות.' },
    { clip: 'monkey_02', face: 'laugh', text: 'היי, לפחות זה נראה ממש מצחיק מהצד שלי!' },
    { clip: 'monkey_03', face: 'tongue', text: 'אני איתך באש ובמים, אבל נראה לי שהרגע קפצת ישר לתוך הלבה.' },
    { clip: 'monkey_04', face: 'peek', text: 'אין בעיה, בוא ננסה שוב. אני אעמיד פנים שלא ראיתי מה קרה פה.' },
    { clip: 'monkey_05', face: 'peek', text: 'זה בסדר, גם אני לא הייתי מצליח אם הייתי משחק עם העיניים עצומות... רגע, הן היו פתוחות?' },
    { clip: 'monkey_06', face: 'laugh', text: 'אל תדאג, יש לנו עוד מלא פסילות לבזבז. תרגיש חופשי.' },
    { clip: 'monkey_07', face: 'critic', text: 'יודע מה? אני מעריך את היצירתיות.' },
    { clip: 'monkey_08', face: 'tongue', text: 'אוי, זה היה קרוב! אהבתי את הביטחון העצמי שלך.' }
  ];

  const FACES = {
    tongue: '<svg viewBox="0 0 120 120" class="monkey-svg" aria-hidden="true">' +
      '<g class="monkey-ears"><circle cx="20" cy="58" r="15" fill="#92400e"/><circle cx="20" cy="58" r="8" fill="#fde68a"/><circle cx="100" cy="58" r="15" fill="#92400e"/><circle cx="100" cy="58" r="8" fill="#fde68a"/></g>' +
      '<circle cx="60" cy="60" r="38" fill="#78350f"/>' +
      '<ellipse cx="60" cy="70" rx="28" ry="24" fill="#fde68a"/>' +
      '<circle cx="46" cy="52" r="11" fill="#ffffff"/><circle cx="74" cy="52" r="11" fill="#ffffff"/>' +
      '<circle cx="49" cy="54" r="5" fill="#0f172a"/><circle cx="71" cy="49" r="5" fill="#0f172a"/>' +
      '<circle cx="50" cy="52" r="1.8" fill="#ffffff"/><circle cx="72" cy="47" r="1.8" fill="#ffffff"/>' +
      '<ellipse cx="53" cy="67" rx="3" ry="2" fill="#451a03"/><ellipse cx="67" cy="67" rx="3" ry="2" fill="#451a03"/>' +
      '<path d="M44 76 Q60 88 76 76" stroke="#451a03" stroke-width="3.5" fill="none" stroke-linecap="round"/>' +
      '<path class="monkey-tongue" d="M54 80 Q60 98 66 80 Z" fill="#fb7185" stroke="#be123c" stroke-width="2"/>' +
      '</svg>',
    laugh: '<svg viewBox="0 0 120 120" class="monkey-svg" aria-hidden="true">' +
      '<g class="monkey-ears"><circle cx="20" cy="58" r="15" fill="#92400e"/><circle cx="20" cy="58" r="8" fill="#fde68a"/><circle cx="100" cy="58" r="15" fill="#92400e"/><circle cx="100" cy="58" r="8" fill="#fde68a"/></g>' +
      '<circle cx="60" cy="60" r="38" fill="#78350f"/>' +
      '<ellipse cx="60" cy="70" rx="28" ry="24" fill="#fde68a"/>' +
      '<path d="M38 52 Q46 42 54 52" stroke="#0f172a" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      '<path d="M66 52 Q74 42 82 52" stroke="#0f172a" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      '<circle cx="34" cy="62" r="5" fill="#38bdf8"/><circle cx="86" cy="62" r="5" fill="#38bdf8"/>' +
      '<path d="M40 73 Q60 95 80 73 Z" fill="#7f1d1d" stroke="#451a03" stroke-width="2.5"/>' +
      '<ellipse cx="60" cy="83" rx="10" ry="5" fill="#fb7185"/>' +
      '</svg>',
    peek: '<svg viewBox="0 0 120 120" class="monkey-svg" aria-hidden="true">' +
      '<g class="monkey-ears"><circle cx="20" cy="58" r="15" fill="#92400e"/><circle cx="20" cy="58" r="8" fill="#fde68a"/><circle cx="100" cy="58" r="15" fill="#92400e"/><circle cx="100" cy="58" r="8" fill="#fde68a"/></g>' +
      '<circle cx="60" cy="60" r="38" fill="#78350f"/>' +
      '<ellipse cx="60" cy="70" rx="28" ry="24" fill="#fde68a"/>' +
      '<circle cx="46" cy="52" r="10" fill="#ffffff"/><circle cx="74" cy="52" r="10" fill="#ffffff"/>' +
      '<circle cx="46" cy="52" r="4.5" fill="#0f172a"/><circle cx="74" cy="52" r="4.5" fill="#0f172a"/>' +
      '<ellipse cx="42" cy="54" rx="14" ry="18" fill="#92400e" stroke="#451a03" stroke-width="2"/>' +
      '<path d="M46 78 Q60 72 74 78" stroke="#451a03" stroke-width="3.5" fill="none" stroke-linecap="round"/>' +
      '</svg>',
    critic: '<svg viewBox="0 0 120 120" class="monkey-svg" aria-hidden="true">' +
      '<g class="monkey-ears"><circle cx="20" cy="58" r="15" fill="#92400e"/><circle cx="20" cy="58" r="8" fill="#fde68a"/><circle cx="100" cy="58" r="15" fill="#92400e"/><circle cx="100" cy="58" r="8" fill="#fde68a"/></g>' +
      '<circle cx="60" cy="60" r="38" fill="#78350f"/>' +
      '<ellipse cx="60" cy="70" rx="28" ry="24" fill="#fde68a"/>' +
      '<circle cx="46" cy="52" r="10" fill="#ffffff"/><circle cx="74" cy="52" r="10" fill="#ffffff"/>' +
      '<circle cx="47" cy="52" r="4.5" fill="#0f172a"/><circle cx="75" cy="52" r="4.5" fill="#0f172a"/>' +
      '<circle cx="74" cy="52" r="13" fill="rgba(186,230,253,0.3)" stroke="#ffd166" stroke-width="3"/>' +
      '<line x1="87" y1="56" x2="94" y2="80" stroke="#ffd166" stroke-width="2.5"/>' +
      '<path d="M44 76 Q60 80 74 72" stroke="#451a03" stroke-width="3.5" fill="none" stroke-linecap="round"/>' +
      '</svg>'
  };

  let enabled = true;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'false') enabled = false;
  } catch (e) {}

  let deck = [];
  let hideTimer = null;
  let audioTimer = null;
  let activeAudio = null;

  function nextJoke() {
    if (!deck.length) {
      deck = JOKES.slice();
      for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = deck[i];
        deck[i] = deck[j];
        deck[j] = tmp;
      }
    }
    return deck.pop();
  }

  function playMonkeyBoing(ensureAudio) {
    try {
      const ctx = ensureAudio();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.exponentialRampToValueAtTime(620, now + 0.11);
      osc.frequency.exponentialRampToValueAtTime(360, now + 0.24);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.16, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.27);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.28);
    } catch (e) {}
  }

  function hide() {
    if (hideTimer) { clearTimeout(hideTimer); hideTimer = null; }
    if (audioTimer) { clearTimeout(audioTimer); audioTimer = null; }
    if (activeAudio) {
      try { activeAudio.pause(); activeAudio.currentTime = 0; } catch (e) {}
      activeAudio = null;
    }
    const el = document.getElementById('monkeyPopup');
    if (el) el.classList.remove('show');
  }

  function show(opts) {
    if (!enabled) return;
    opts = opts || {};
    hide();

    const el = document.getElementById('monkeyPopup');
    if (!el) return;

    const joke = nextJoke();
    el.innerHTML =
      '<div class="monkey-card">' +
        '<div class="monkey-svg-wrap">' + (FACES[joke.face] || FACES.tongue) + '</div>' +
        '<div class="monkey-quote">״' + joke.text + '״</div>' +
        '<div class="monkey-dismiss">לחצו להמשך 👆</div>' +
      '</div>';

    el.onclick = hide;
    void el.offsetWidth;
    el.classList.add('show');

    if (opts.soundEnabled && opts.ensureAudio) {
      playMonkeyBoing(opts.ensureAudio);
    }

    if (opts.soundEnabled && opts.narrationEnabled !== false) {
      if (opts.stopNarration) opts.stopNarration();
      audioTimer = setTimeout(function () {
        const audio = new Audio('audio/' + joke.clip + '.mp3?v=g38kid');
        activeAudio = audio;
        audio.onended = function () {
          hideTimer = setTimeout(hide, 900);
        };
        audio.onerror = function () {
          hideTimer = setTimeout(hide, 3200);
        };
        audio.play().catch(function () {
          hideTimer = setTimeout(hide, 3500);
        });
      }, 240);
    } else {
      hideTimer = setTimeout(hide, 4200);
    }
  }

  function isEnabled() {
    return enabled;
  }

  function toggle() {
    enabled = !enabled;
    try { localStorage.setItem(STORAGE_KEY, String(enabled)); } catch (e) {}
    if (!enabled) hide();
    return enabled;
  }

  window.BibleMonkey = {
    show: show,
    hide: hide,
    isEnabled: isEnabled,
    toggle: toggle
  };
})();
