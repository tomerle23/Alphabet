(function () {
  'use strict';
  const COLORS = ['#ffd166', '#4cc9f0', '#52d681', '#ff6b6b', '#b583ff', '#ffffff'];

  window.confetti = function (opts) {
    opts = opts || {};
    const count = opts.particleCount || 80;
    const spread = (opts.spread || 70) * (Math.PI / 180);
    const origin = opts.origin || { x: 0.5, y: 0.55 };

    const canvas = document.createElement('canvas');
    canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9999;';
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    document.body.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    const ox = (origin.x != null ? origin.x : 0.5) * canvas.width;
    const oy = (origin.y != null ? origin.y : 0.55) * canvas.height;

    const particles = [];
    for (let i = 0; i < count; i++) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * spread * 1.4;
      const speed = 5 + Math.random() * 11;
      particles.push({
        x: ox,
        y: oy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2,
        w: 6 + Math.random() * 6,
        h: 4 + Math.random() * 5,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.25,
        color: COLORS[i % COLORS.length],
        alpha: 1
      });
    }

    let frame = 0;
    function tick() {
      frame++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = 0;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.28;
        p.vx *= 0.99;
        p.rot += p.vrot;
        if (frame > 55) p.alpha -= 0.022;
        if (p.alpha > 0 && p.y < canvas.height + 40) {
          alive++;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.alpha);
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          ctx.restore();
        }
      }
      if (alive > 0 && frame < 150) {
        requestAnimationFrame(tick);
      } else {
        canvas.remove();
      }
    }
    requestAnimationFrame(tick);
  };
})();
