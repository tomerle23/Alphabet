(function () {
  'use strict';
  
const ICONS = {
    light: {
      id: 'light',
      label: 'אור',
      svg: '<svg viewBox="0 0 80 80" width="60" height="60"><defs><radialGradient id="gLight" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#fffef0"/><stop offset="45%" stop-color="#ffe066"/><stop offset="100%" stop-color="#f59e0b" stop-opacity="0"/></radialGradient></defs><circle cx="40" cy="40" r="36" fill="url(#gLight)"/><g stroke="#fff3b0" stroke-width="4" stroke-linecap="round"><line x1="40" y1="6" x2="40" y2="18"/><line x1="40" y1="62" x2="40" y2="74"/><line x1="6" y1="40" x2="18" y2="40"/><line x1="62" y1="40" x2="74" y2="40"/><line x1="16" y1="16" x2="25" y2="25"/><line x1="55" y1="55" x2="64" y2="64"/><line x1="64" y1="16" x2="55" y2="25"/><line x1="25" y1="55" x2="16" y2="64"/></g><circle cx="40" cy="40" r="15" fill="#fffbeb" stroke="#ffd166" stroke-width="3"/></svg>'
    },
    sky: {
      id: 'sky',
      label: 'שמיים ועננים',
      svg: '<svg viewBox="0 0 80 80" width="60" height="60"><rect x="6" y="10" width="68" height="58" rx="16" fill="#38bdf8"/><path d="M22 50h36a11 11 0 0 0 1-22 15 15 0 0 0-29-4 12 12 0 0 0-8 26z" fill="#ffffff"/><path d="M14 60h24a7 7 0 0 0 0-14 9 9 0 0 0-17-2 7 7 0 0 0-7 16z" fill="#e0f2fe"/></svg>'
    },
    // Combined Day 3 (Easy)
    land: {
      id: 'land',
      label: 'יבשה ועצים',
      svg: '<svg viewBox="0 0 80 80" width="60" height="60"><path d="M6 62 Q40 36 74 62 L74 72 L6 72 Z" fill="#4ade80"/><path d="M18 66 Q45 48 74 66 L74 72 L18 72 Z" fill="#22c55e"/><rect x="35" y="34" width="10" height="24" rx="3" fill="#92400e"/><circle cx="40" cy="27" r="16" fill="#16a34a"/><circle cx="29" cy="31" r="11" fill="#22c55e"/><circle cx="51" cy="31" r="11" fill="#22c55e"/><circle cx="34" cy="24" r="3.2" fill="#ef4444"/><circle cx="47" cy="29" r="3.2" fill="#ef4444"/><circle cx="41" cy="18" r="3" fill="#facc15"/><circle cx="20" cy="56" r="3.5" fill="#f472b6"/><circle cx="60" cy="55" r="3.5" fill="#fde047"/></svg>'
    },
    // Split Day 3 icons (Medium / Hard)
    dryLand: {
      id: 'dryLand',
      label: 'יבשה ואדמה',
      svg: '<svg viewBox="0 0 80 80" width="60" height="60"><rect x="6" y="48" width="68" height="24" rx="8" fill="#0284c7"/><path d="M10 56 Q34 22 68 56 Z" fill="#d97706"/><path d="M22 58 Q48 34 72 58 Z" fill="#b45309"/><path d="M16 54 Q34 32 54 54 Z" fill="#f59e0b"/><path d="M6 62 Q22 57 38 62 T74 62" stroke="#7dd3fc" stroke-width="3.5" fill="none" stroke-linecap="round"/></svg>'
    },
    plants: {
      id: 'plants',
      label: 'צמחים ועצים',
      svg: '<svg viewBox="0 0 80 80" width="60" height="60"><path d="M8 66 Q40 54 72 66 L72 72 L8 72 Z" fill="#22c55e"/><rect x="35" y="34" width="10" height="28" rx="3" fill="#92400e"/><circle cx="40" cy="26" r="17" fill="#16a34a"/><circle cx="28" cy="31" r="11" fill="#4ade80"/><circle cx="52" cy="31" r="11" fill="#4ade80"/><circle cx="34" cy="23" r="3.5" fill="#ef4444"/><circle cx="47" cy="28" r="3.5" fill="#facc15"/><circle cx="18" cy="58" r="4" fill="#f472b6"/><circle cx="62" cy="58" r="4" fill="#fde047"/></svg>'
    },
    grass: {
      id: 'grass',
      label: 'דשא ופרחים',
      svg: '<svg viewBox="0 0 80 80" width="60" height="60"><path d="M10 64 Q40 48 70 64 L70 72 L10 72 Z" fill="#22c55e"/><path d="M22 60 Q18 42 26 36 M32 58 Q32 38 36 32 M48 58 Q52 38 46 32 M58 60 Q64 42 56 36" stroke="#4ade80" stroke-width="4.5" fill="none" stroke-linecap="round"/><circle cx="26" cy="35" r="7" fill="#f472b6"/><circle cx="26" cy="35" r="3" fill="#fef08a"/><circle cx="52" cy="34" r="7" fill="#fde047"/><circle cx="52" cy="34" r="3" fill="#f97316"/><circle cx="40" cy="46" r="6" fill="#c084fc"/><circle cx="40" cy="46" r="2.5" fill="#fff"/></svg>'
    },
    trees: {
      id: 'trees',
      label: 'עצי פרי',
      svg: '<svg viewBox="0 0 80 80" width="60" height="60"><rect x="34" y="38" width="12" height="32" rx="4" fill="#92400e"/><circle cx="40" cy="26" r="19" fill="#15803d"/><circle cx="26" cy="32" r="13" fill="#16a34a"/><circle cx="54" cy="32" r="13" fill="#22c55e"/><circle cx="31" cy="24" r="4.5" fill="#ef4444"/><circle cx="49" cy="27" r="4.5" fill="#ef4444"/><circle cx="40" cy="15" r="4.2" fill="#fb923c"/><circle cx="40" cy="35" r="4.2" fill="#facc15"/></svg>'
    },
    // Combined Day 4 (Easy / Medium)
    luminaries: {
      id: 'luminaries',
      label: 'שמש, ירח וכוכבים',
      svg: '<svg viewBox="0 0 80 80" width="60" height="60"><circle cx="28" cy="30" r="14" fill="#fbbf24" stroke="#fef08a" stroke-width="3"/><g stroke="#fde047" stroke-width="3" stroke-linecap="round"><line x1="28" y1="8" x2="28" y2="12"/><line x1="28" y1="48" x2="28" y2="52"/><line x1="6" y1="30" x2="10" y2="30"/><line x1="46" y1="30" x2="50" y2="30"/><line x1="13" y1="15" x2="16" y2="18"/><line x1="40" y1="42" x2="43" y2="45"/></g><path d="M58 34 A15 15 0 1 0 70 58 A11 11 0 1 1 58 34 Z" fill="#fef08a"/><polygon points="64,14 66,20 72,20 67,24 69,30 64,26 59,30 61,24 56,20 62,20" fill="#fffbeb"/><circle cx="48" cy="64" r="3" fill="#bae6fd"/></svg>'
    },
    // Split Day 4 icons (Hard)
    sun: {
      id: 'sun',
      label: 'שמש',
      svg: '<svg viewBox="0 0 80 80" width="60" height="60"><g stroke="#fde047" stroke-width="4.5" stroke-linecap="round"><line x1="40" y1="6" x2="40" y2="16"/><line x1="40" y1="64" x2="40" y2="74"/><line x1="6" y1="40" x2="16" y2="40"/><line x1="64" y1="40" x2="74" y2="40"/><line x1="16" y1="16" x2="23" y2="23"/><line x1="57" y1="57" x2="64" y2="64"/><line x1="64" y1="16" x2="57" y2="23"/><line x1="23" y1="57" x2="16" y2="64"/></g><circle cx="40" cy="40" r="19" fill="#fbbf24" stroke="#fef08a" stroke-width="3"/><circle cx="34" cy="37" r="2.3" fill="#78350f"/><circle cx="46" cy="37" r="2.3" fill="#78350f"/><path d="M34 44 Q40 49 46 44" stroke="#78350f" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>'
    },
    moon: {
      id: 'moon',
      label: 'ירח',
      svg: '<svg viewBox="0 0 80 80" width="60" height="60"><circle cx="40" cy="40" r="30" fill="#1e293b"/><path d="M46 16 A24 24 0 1 0 64 54 A19 19 0 1 1 46 16 Z" fill="#fef08a"/><circle cx="33" cy="36" r="3" fill="#fde047" opacity="0.7"/><circle cx="41" cy="52" r="4" fill="#fde047" opacity="0.6"/></svg>'
    },
    stars: {
      id: 'stars',
      label: 'כוכבים',
      svg: '<svg viewBox="0 0 80 80" width="60" height="60"><polygon points="40,10 45,25 60,25 48,34 52,49 40,40 28,49 32,34 20,25 35,25" fill="#fde047"/><polygon points="20,48 23,55 30,55 24,59 26,66 20,62 14,66 16,59 10,55 17,55" fill="#bae6fd"/><polygon points="60,46 63,53 70,53 64,57 66,64 60,60 54,64 56,57 50,53 57,53" fill="#fffbeb"/></svg>'
    },
    // Combined Day 5 (Easy)
    fishBirds: {
      id: 'fishBirds',
      label: 'דגים וציפורים',
      svg: '<svg viewBox="0 0 80 80" width="60" height="60"><g transform="translate(0,-2)"><path d="M26 26 Q38 14 52 24 Q60 18 68 22 Q58 30 50 30 Q38 36 26 26Z" fill="#38bdf8"/><path d="M40 23 Q46 10 56 15 Q50 22 46 24Z" fill="#7dd3fc"/><circle cx="34" cy="24" r="2.2" fill="#0f172a"/><polygon points="26,26 20,23 24,29" fill="#fb923c"/></g><g transform="translate(0,4)"><ellipse cx="42" cy="54" rx="18" ry="11" fill="#fb923c"/><polygon points="58,54 71,44 71,64" fill="#f97316"/><path d="M36 45 Q42 36 48 45Z" fill="#fdba74"/><circle cx="32" cy="51" r="2.6" fill="#0f172a"/><circle cx="31" cy="50" r="1" fill="#fff"/><path d="M44 46 Q48 54 44 62" stroke="#fed7aa" stroke-width="2.5" fill="none"/></g></svg>'
    },
    // Split Day 5 icons (Medium / Hard)
    fish: {
      id: 'fish',
      label: 'דגים ויצורי ים',
      svg: '<svg viewBox="0 0 80 80" width="60" height="60"><ellipse cx="36" cy="42" rx="22" ry="14" fill="#fb923c"/><polygon points="55,42 72,28 72,56" fill="#f97316"/><path d="M28 30 Q36 18 44 30Z" fill="#fdba74"/><circle cx="24" cy="39" r="3.2" fill="#0f172a"/><circle cx="23" cy="38" r="1.2" fill="#fff"/><path d="M38 31 Q43 42 38 53" stroke="#fed7aa" stroke-width="3" fill="none"/><circle cx="12" cy="28" r="3" fill="#7dd3fc"/><circle cx="18" cy="20" r="2.2" fill="#bae6fd"/></svg>'
    },
    birds: {
      id: 'birds',
      label: 'ציפורים',
      svg: '<svg viewBox="0 0 80 80" width="60" height="60"><path d="M18 44 Q34 26 52 40 Q62 32 72 37 Q60 48 50 48 Q34 56 18 44Z" fill="#38bdf8"/><path d="M36 39 Q44 18 58 24 Q50 35 44 40Z" fill="#7dd3fc"/><circle cx="28" cy="41" r="2.8" fill="#0f172a"/><polygon points="18,44 9,40 15,48" fill="#fbbf24"/></svg>'
    },
    // Combined Day 6 (Easy)
    animalsHuman: {
      id: 'animalsHuman',
      label: 'חיות ואדם',
      svg: '<svg viewBox="0 0 80 80" width="60" height="60"><circle cx="27" cy="46" r="16" fill="#d97706"/><circle cx="27" cy="46" r="11" fill="#fbbf24"/><circle cx="23" cy="44" r="2" fill="#1e293b"/><circle cx="31" cy="44" r="2" fill="#1e293b"/><polygon points="27,47 24,50 30,50" fill="#92400e"/><circle cx="56" cy="28" r="10" fill="#fed7aa"/><path d="M47 25 Q56 14 65 25" fill="#78350f"/><circle cx="53" cy="27" r="1.7" fill="#1e293b"/><circle cx="59" cy="27" r="1.7" fill="#1e293b"/><path d="M53 32 Q56 35 59 32" stroke="#9a3412" stroke-width="1.8" fill="none" stroke-linecap="round"/><rect x="47" y="40" width="18" height="24" rx="8" fill="#60a5fa"/><line x1="47" y1="47" x2="39" y2="54" stroke="#fed7aa" stroke-width="4" stroke-linecap="round"/><line x1="65" y1="47" x2="73" y2="41" stroke="#fed7aa" stroke-width="4" stroke-linecap="round"/></svg>'
    },
    // Split Day 6 icons (Medium / Hard)
    animals: {
      id: 'animals',
      label: 'חיות היבשה',
      svg: '<svg viewBox="0 0 80 80" width="60" height="60"><circle cx="40" cy="42" r="24" fill="#d97706"/><circle cx="23" cy="24" r="7" fill="#b45309"/><circle cx="57" cy="24" r="7" fill="#b45309"/><circle cx="40" cy="42" r="17" fill="#fbbf24"/><circle cx="34" cy="39" r="2.8" fill="#1e293b"/><circle cx="46" cy="39" r="2.8" fill="#1e293b"/><polygon points="40,44 36,49 44,49" fill="#92400e"/><path d="M35 52 Q40 56 45 52" stroke="#78350f" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>'
    },
    human: {
      id: 'human',
      label: 'האדם',
      svg: '<svg viewBox="0 0 80 80" width="60" height="60"><circle cx="40" cy="25" r="13" fill="#fed7aa"/><path d="M27 23 Q40 8 53 23" fill="#78350f"/><circle cx="35" cy="24" r="2.2" fill="#1e293b"/><circle cx="45" cy="24" r="2.2" fill="#1e293b"/><path d="M35 30 Q40 34 45 30" stroke="#9a3412" stroke-width="2.2" fill="none" stroke-linecap="round"/><rect x="27" y="40" width="26" height="28" rx="10" fill="#60a5fa"/><line x1="27" y1="48" x2="15" y2="57" stroke="#fed7aa" stroke-width="5.5" stroke-linecap="round"/><line x1="53" y1="48" x2="65" y2="39" stroke="#fed7aa" stroke-width="5.5" stroke-linecap="round"/></svg>'
    },
    shabbat: {
      id: 'shabbat',
      label: 'שבת מנוחה',
      svg: '<svg viewBox="0 0 80 80" width="60" height="60"><circle cx="40" cy="40" r="34" fill="rgba(255,209,102,0.16)"/><rect x="22" y="34" width="12" height="30" rx="4" fill="#fffbeb" stroke="#e2e8f0" stroke-width="2"/><rect x="46" y="34" width="12" height="30" rx="4" fill="#fffbeb" stroke="#e2e8f0" stroke-width="2"/><rect x="17" y="62" width="22" height="6" rx="3" fill="#eab308"/><rect x="41" y="62" width="22" height="6" rx="3" fill="#eab308"/><path d="M28 14 C33 22 33 29 28 32 C23 29 23 22 28 14 Z" fill="#fb923c"/><path d="M28 20 C30 24 30 28 28 30 C26 28 26 24 28 20 Z" fill="#fef08a"/><path d="M52 14 C57 22 57 29 52 32 C47 29 47 22 52 14 Z" fill="#fb923c"/><path d="M52 20 C54 24 54 28 52 30 C50 28 50 24 52 20 Z" fill="#fef08a"/><polygon points="40,6 42,11 47,11 43,14 44,19 40,16 36,19 37,14 33,11 38,11" fill="#fde047"/></svg>'
    },
    // Fun extra distractors
    rainbow: {
      id: 'rainbow',
      label: 'קשת בענן',
      svg: '<svg viewBox="0 0 80 80" width="60" height="60"><path d="M12 56 A28 28 0 0 1 68 56" fill="none" stroke="#ef4444" stroke-width="6"/><path d="M18 56 A22 22 0 0 1 62 56" fill="none" stroke="#facc15" stroke-width="6"/><path d="M24 56 A16 16 0 0 1 56 56" fill="none" stroke="#22c55e" stroke-width="6"/><path d="M30 56 A10 10 0 0 1 50 56" fill="none" stroke="#38bdf8" stroke-width="6"/><circle cx="16" cy="58" r="8" fill="#fff"/><circle cx="64" cy="58" r="8" fill="#fff"/></svg>'
    },
    boat: {
      id: 'boat',
      label: 'סירה',
      svg: '<svg viewBox="0 0 80 80" width="60" height="60"><path d="M14 54 L66 54 L58 66 L22 66 Z" fill="#b45309"/><rect x="38" y="20" width="4" height="34" fill="#fde68a"/><polygon points="42,22 62,48 42,48" fill="#f43f5e"/><polygon points="38,26 22,48 38,48" fill="#fbbf24"/><path d="M8 68 Q22 62 36 68 T68 68" stroke="#38bdf8" stroke-width="4" fill="none" stroke-linecap="round"/></svg>'
    },
    snowflake: {
      id: 'snowflake',
      label: 'שלג',
      svg: '<svg viewBox="0 0 80 80" width="60" height="60"><g stroke="#bae6fd" stroke-width="4.5" stroke-linecap="round"><line x1="40" y1="12" x2="40" y2="68"/><line x1="12" y1="40" x2="68" y2="40"/><line x1="20" y1="20" x2="60" y2="60"/><line x1="60" y1="20" x2="20" y2="60"/></g><circle cx="40" cy="40" r="8" fill="#38bdf8" stroke="#e0f2fe" stroke-width="3"/></svg>'
    },
    // Chapter 2 (Genesis 2 — Garden of Eden) Icons
    mist: {
      id: 'mist',
      label: 'אֵד מִן הָאָרֶץ',
      svg: '<svg viewBox="0 0 80 80" width="60" height="60"><path d="M8 62 Q40 48 72 62 L72 72 L8 72 Z" fill="#b45309"/><path d="M22 54 Q16 40 26 30 Q34 22 28 12" stroke="#bae6fd" stroke-width="4.5" fill="none" stroke-linecap="round"/><path d="M40 52 Q34 36 44 26 Q52 18 46 8" stroke="#7dd3fc" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M58 54 Q52 40 62 30 Q68 24 64 14" stroke="#e0f2fe" stroke-width="4.5" fill="none" stroke-linecap="round"/></svg>'
    },
    adamDust: {
      id: 'adamDust',
      label: 'הָאָדָם וְנִשְׁמַת חַיִּים',
      svg: '<svg viewBox="0 0 80 80" width="60" height="60"><path d="M10 66 Q40 52 70 66 L70 74 L10 74 Z" fill="#b45309"/><circle cx="40" cy="28" r="12" fill="#fed7aa"/><path d="M28 26 Q40 12 52 26" fill="#78350f"/><circle cx="36" cy="27" r="2" fill="#1e293b"/><circle cx="44" cy="27" r="2" fill="#1e293b"/><path d="M36 33 Q40 36 44 33" stroke="#9a3412" stroke-width="2" fill="none"/><rect x="29" y="42" width="22" height="22" rx="8" fill="#d97706"/><path d="M56 16 Q64 12 68 20" stroke="#fde047" stroke-width="3" fill="none" stroke-linecap="round"/><polygon points="62,24 64,29 69,29 65,32 66,37 62,34 58,37 59,32 55,29 60,29" fill="#fef08a"/></svg>'
    },
    edenTrees: {
      id: 'edenTrees',
      label: 'גַּן עֵדֶן וְהָעֵצִים',
      svg: '<svg viewBox="0 0 80 80" width="60" height="60"><path d="M6 66 Q40 52 74 66 L74 74 L6 74 Z" fill="#22c55e"/><rect x="21" y="38" width="8" height="24" rx="3" fill="#92400e"/><circle cx="25" cy="30" r="15" fill="#16a34a" stroke="#fde047" stroke-width="2.5"/><circle cx="25" cy="26" r="4" fill="#fef08a"/><rect x="51" y="38" width="8" height="24" rx="3" fill="#78350f"/><circle cx="55" cy="30" r="15" fill="#7e22ce" stroke="#f472b6" stroke-width="2"/><circle cx="51" cy="28" r="4" fill="#ef4444"/><circle cx="59" cy="32" r="4" fill="#f43f5e"/></svg>'
    },
    edenFruitTrees: {
      id: 'edenFruitTrees',
      label: 'עֲצֵי פְּרִי בַּגָּן',
      svg: '<svg viewBox="0 0 80 80" width="60" height="60"><path d="M8 66 Q40 54 72 66 L72 74 L8 74 Z" fill="#22c55e"/><rect x="22" y="40" width="8" height="22" rx="3" fill="#92400e"/><circle cx="26" cy="32" r="14" fill="#16a34a"/><circle cx="22" cy="30" r="3.5" fill="#fb923c"/><circle cx="30" cy="34" r="3.5" fill="#facc15"/><rect x="50" y="38" width="9" height="24" rx="3" fill="#92400e"/><circle cx="54" cy="28" r="16" fill="#22c55e"/><circle cx="50" cy="25" r="3.8" fill="#ef4444"/><circle cx="59" cy="30" r="3.8" fill="#ef4444"/></svg>'
    },
    specialTrees: {
      id: 'specialTrees',
      label: 'עֵץ הַחַיִּים וְעֵץ הַדַּעַת',
      svg: '<svg viewBox="0 0 80 80" width="60" height="60"><rect x="20" y="40" width="8" height="26" rx="3" fill="#b45309"/><circle cx="24" cy="28" r="16" fill="#10b981" stroke="#fde047" stroke-width="3"/><polygon points="24,18 26,24 32,24 27,28 29,34 24,30 19,34 21,28 16,24 22,24" fill="#fef08a"/><rect x="52" y="40" width="8" height="26" rx="3" fill="#78350f"/><circle cx="56" cy="28" r="16" fill="#9333ea" stroke="#fb7185" stroke-width="2.5"/><circle cx="52" cy="26" r="4.5" fill="#f43f5e"/><circle cx="60" cy="31" r="4.5" fill="#fbbf24"/></svg>'
    },
    treeOfLife: {
      id: 'treeOfLife',
      label: 'עֵץ הַחַיִּים',
      svg: '<svg viewBox="0 0 80 80" width="60" height="60"><circle cx="40" cy="34" r="28" fill="rgba(253,224,71,0.18)"/><rect x="34" y="40" width="12" height="30" rx="4" fill="#b45309"/><circle cx="40" cy="28" r="20" fill="#10b981" stroke="#fde047" stroke-width="3.5"/><polygon points="40,14 43,23 52,23 45,29 47,38 40,32 33,38 35,29 28,23 37,23" fill="#fef08a"/></svg>'
    },
    treeOfKnowledge: {
      id: 'treeOfKnowledge',
      label: 'עֵץ הַדַּעַת טוֹב וָרָע',
      svg: '<svg viewBox="0 0 80 80" width="60" height="60"><rect x="34" y="40" width="12" height="30" rx="4" fill="#78350f"/><path d="M40 8 A20 20 0 0 0 40 48 Z" fill="#16a34a"/><path d="M40 8 A20 20 0 0 1 40 48 Z" fill="#9333ea"/><circle cx="31" cy="26" r="4.5" fill="#fde047"/><circle cx="49" cy="29" r="5" fill="#f43f5e"/><circle cx="47" cy="27" r="1.5" fill="#fff"/></svg>'
    },
    fourRivers: {
      id: 'fourRivers',
      label: 'אַרְבַּעַת הַנְּהָרוֹת',
      svg: '<svg viewBox="0 0 80 80" width="60" height="60"><path d="M40 8 L40 34" stroke="#38bdf8" stroke-width="10" stroke-linecap="round"/><path d="M40 32 Q20 42 12 70" stroke="#0ea5e9" stroke-width="6.5" fill="none" stroke-linecap="round"/><path d="M40 32 Q32 48 30 72" stroke="#38bdf8" stroke-width="6.5" fill="none" stroke-linecap="round"/><path d="M40 32 Q48 48 50 72" stroke="#38bdf8" stroke-width="6.5" fill="none" stroke-linecap="round"/><path d="M40 32 Q60 42 68 70" stroke="#0ea5e9" stroke-width="6.5" fill="none" stroke-linecap="round"/><circle cx="16" cy="60" r="4" fill="#fbbf24"/></svg>'
    },
    edenRiver: {
      id: 'edenRiver',
      label: 'נָהָר יוֹצֵא מֵעֵדֶן',
      svg: '<svg viewBox="0 0 80 80" width="60" height="60"><path d="M34 10 Q44 24 38 38 Q32 52 44 70" stroke="#38bdf8" stroke-width="14" fill="none" stroke-linecap="round"/><path d="M34 10 Q44 24 38 38 Q32 52 44 70" stroke="#bae6fd" stroke-width="4" fill="none" stroke-dasharray="6 6" stroke-linecap="round"/></svg>'
    },
    pishonGold: {
      id: 'pishonGold',
      label: 'פִּישׁוֹן — זָהָב וְשֹׁהַם',
      svg: '<svg viewBox="0 0 80 80" width="60" height="60"><path d="M8 62 Q40 48 72 62" stroke="#38bdf8" stroke-width="8" fill="none" stroke-linecap="round"/><polygon points="22,48 34,28 46,48" fill="#fbbf24" stroke="#fef08a" stroke-width="2"/><polygon points="48,46 58,24 68,46 58,54" fill="#34d399" stroke="#a7f3d0" stroke-width="2"/><circle cx="24" cy="26" r="7" fill="#e0f2fe" stroke="#fff" stroke-width="2"/></svg>'
    },
    threeRivers: {
      id: 'threeRivers',
      label: 'גִּיחוֹן, חִדֶּקֶל וּפְרָת',
      svg: '<svg viewBox="0 0 80 80" width="60" height="60"><path d="M18 14 Q26 40 16 68" stroke="#38bdf8" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M40 14 Q32 40 42 68" stroke="#0ea5e9" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M62 14 Q54 40 64 68" stroke="#7dd3fc" stroke-width="7" fill="none" stroke-linecap="round"/></svg>'
    },
    adamGarden: {
      id: 'adamGarden',
      label: 'לְעָבְדָהּ וּלְשָׁמְרָהּ',
      svg: '<svg viewBox="0 0 80 80" width="60" height="60"><path d="M8 66 Q40 54 72 66 L72 74 L8 74 Z" fill="#22c55e"/><circle cx="32" cy="26" r="10" fill="#fed7aa"/><path d="M22 24 Q32 12 42 24" fill="#78350f"/><rect x="23" y="38" width="18" height="22" rx="7" fill="#3b82f6"/><circle cx="58" cy="46" r="8" fill="#f472b6"/><circle cx="58" cy="46" r="3.5" fill="#fef08a"/><line x1="58" y1="54" x2="58" y2="66" stroke="#16a34a" stroke-width="4"/><path d="M41 44 L52 44" stroke="#fed7aa" stroke-width="4" stroke-linecap="round"/></svg>'
    },
    treeWarning: {
      id: 'treeWarning',
      label: 'צִוּוּי: לֹא תֹאכַל מִמֶּנּוּ',
      svg: '<svg viewBox="0 0 80 80" width="60" height="60"><circle cx="40" cy="42" r="24" fill="#ef4444"/><path d="M40 18 Q44 10 50 12" stroke="#78350f" stroke-width="3.5" fill="none" stroke-linecap="round"/><ellipse cx="48" cy="18" rx="6" ry="3.5" fill="#22c55e" transform="rotate(-25 48 18)"/><circle cx="40" cy="42" r="30" fill="none" stroke="#fde047" stroke-width="5"/><line x1="19" y1="21" x2="61" y2="63" stroke="#fde047" stroke-width="6" stroke-linecap="round"/></svg>'
    },
    edenAnimals: {
      id: 'edenAnimals',
      label: 'חַיּוֹת הַשָּׂדֶה וְעוֹף הַשָּׁמַיִם',
      svg: '<svg viewBox="0 0 80 80" width="60" height="60"><path d="M20 24 Q34 12 48 22 Q56 16 64 20 Q54 28 46 28 Q34 34 20 24Z" fill="#38bdf8"/><circle cx="28" cy="54" r="14" fill="#d97706"/><circle cx="28" cy="54" r="9.5" fill="#fbbf24"/><circle cx="25" cy="52" r="1.8" fill="#1e293b"/><circle cx="31" cy="52" r="1.8" fill="#1e293b"/><ellipse cx="56" cy="56" rx="11" ry="9" fill="#e2e8f0"/><ellipse cx="52" cy="41" rx="3.2" ry="9" fill="#e2e8f0"/><ellipse cx="60" cy="41" rx="3.2" ry="9" fill="#e2e8f0"/><circle cx="53" cy="54" r="1.8" fill="#1e293b"/></svg>'
    },
    rainCloud: {
      id: 'rainCloud',
      label: 'גֶּשֶׁם',
      svg: '<svg viewBox="0 0 80 80" width="60" height="60"><path d="M18 44h44a11 11 0 0 0 1-22 15 15 0 0 0-30-4 12 12 0 0 0-15 26z" fill="#94a3b8"/><g stroke="#38bdf8" stroke-width="4" stroke-linecap="round"><line x1="26" y1="52" x2="22" y2="64"/><line x1="40" y1="52" x2="36" y2="64"/><line x1="54" y1="52" x2="50" y2="64"/></g></svg>'
    }
  };
  window.BibleIcons = Object.assign({}, ICONS, {
    register: function (extra) {
      if (extra) Object.assign(window.BibleIcons, extra);
    }
  });
})();