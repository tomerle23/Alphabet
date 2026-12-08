(function () {
  'use strict';
  var _ctx = null;
  function setCtx(c) { _ctx = c; }
  // Alias ctx for extracted helpers
  var ctx;
  function wrap(fn) {
    return function () { ctx = _ctx; return fn.apply(null, arguments); };
  }
  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function drawCloud(x, y, scale, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.arc(18, -5, 22, 0, Math.PI * 2);
    ctx.arc(38, 0, 16, 0, Math.PI * 2);
    ctx.arc(20, 8, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawTree(x, y, scale, fruitColor) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#7c3f18';
    ctx.beginPath();
    ctx.roundRect(-5, -30, 10, 32, 3);
    ctx.fill();
    ctx.fillStyle = '#16a34a';
    ctx.beginPath();
    ctx.arc(0, -42, 21, 0, Math.PI * 2);
    ctx.arc(-14, -34, 14, 0, Math.PI * 2);
    ctx.arc(14, -34, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.arc(-5, -48, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = fruitColor || '#ef4444';
    ctx.beginPath();
    ctx.arc(-8, -38, 3.8, 0, Math.PI * 2);
    ctx.arc(9, -41, 3.8, 0, Math.PI * 2);
    ctx.arc(2, -30, 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawFish(x, y, dir, color, scale, time) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(dir * scale, scale);
    const tailWag = Math.sin(time * 8) * 3.5;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(-10, 0);
    ctx.lineTo(-20, -8 + tailWag);
    ctx.lineTo(-20, 8 + tailWag);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, 0, 13, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.ellipse(-2, 0, 2.5, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(6.5, -1.8, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(7, -2.3, 0.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawBird(x, y, color, scale, time, phase) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    const flap = Math.sin(time * 9 + phase) * 9;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(0, 0, 10, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-2, -1);
    ctx.quadraticCurveTo(-7, -13 + flap, -14, -5 + flap);
    ctx.stroke();
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.moveTo(9, -2);
    ctx.lineTo(15, 1);
    ctx.lineTo(9, 3);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(5, -1.5, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawLion(x, y, scale, time) {
    ctx.save();
    ctx.translate(x, y + Math.sin(time * 2.5) * 1.5);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.ellipse(8, 0, 16, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-3, 5, 5, 13);
    ctx.fillRect(13, 5, 5, 13);
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(22, -2);
    ctx.quadraticCurveTo(31, -9 + Math.sin(time * 5) * 4, 29, -15);
    ctx.stroke();
    ctx.fillStyle = '#b45309';
    ctx.beginPath();
    ctx.arc(-7, -7, 13.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(-7, -7, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(-10, -9, 1.7, 0, Math.PI * 2);
    ctx.arc(-4, -9, 1.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.arc(-7, -5.5, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawSpeechPill(x, y, text, bg, border, textColor) {
    ctx.save();
    ctx.font = 'bold 14px "Varela Round", "Rubik", Arial, sans-serif';
    const w = Math.max(76, ctx.measureText(text).width + 24);
    const h = 34;
    ctx.fillStyle = bg || '#fffbeb';
    ctx.strokeStyle = border || '#f59e0b';
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, 14); ctx.fill(); ctx.stroke();
    ctx.fillStyle = textColor || '#1e293b';
    ctx.textAlign = 'center';
    ctx.fillText(text, x, y + 5);
    ctx.restore();
  }

  function drawPerson(x, y, shirtColor, hairColor, scale, time, waveDir) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.strokeStyle = '#1e3a8a';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-4, 9); ctx.lineTo(-5, 22);
    ctx.moveTo(4, 9); ctx.lineTo(5, 22);
    ctx.stroke();
    ctx.fillStyle = shirtColor;
    ctx.beginPath();
    ctx.roundRect(-8, -7, 16, 20, 6);
    ctx.fill();
    const wave = Math.sin(time * 5 + waveDir) * 5;
    ctx.strokeStyle = '#fed7aa';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(8 * waveDir, -3);
    ctx.lineTo(16 * waveDir, -11 + wave);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-8 * waveDir, -3);
    ctx.lineTo(-13 * waveDir, 5);
    ctx.stroke();
    ctx.fillStyle = '#fed7aa';
    ctx.beginPath();
    ctx.arc(0, -16, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = hairColor;
    ctx.beginPath();
    ctx.arc(0, -19, 9.5, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(-3, -16, 1.5, 0, Math.PI * 2);
    ctx.arc(3, -16, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#9a3412';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, -13.5, 3, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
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


  window.BibleDraw = {
    setCtx: setCtx,
    lerp: lerp,
    drawCloud: wrap(drawCloud),
    drawTree: wrap(drawTree),
    drawFish: wrap(drawFish),
    drawBird: wrap(drawBird),
    drawLion: wrap(drawLion),
    drawSpeechPill: wrap(drawSpeechPill),
    drawPerson: wrap(drawPerson),
    drawAdamMood: wrap(drawAdamMood)
  };
})();