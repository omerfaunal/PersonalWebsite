// ─── Hero — Background particle network ───

export function initHero() {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let W = 0, H = 0, dpr = 1;
  let visible = true;
  const mouse = { x: -1000, y: -1000, active: false };

  const CONNECT_DIST = 150;
  const MOUSE_RADIUS = 200;
  const FORCE_FACTOR = 0.6;

  // Mostly greens, a little terracotta for warmth
  const COLORS = [
    { r: 45,  g: 106, b: 79  }, // forest
    { r: 45,  g: 106, b: 79  },
    { r: 82,  g: 183, b: 136 }, // moss
    { r: 82,  g: 183, b: 136 },
    { r: 27,  g: 67,  b: 50  }, // dark green
    { r: 192, g: 108, b: 62  }, // terracotta
  ];

  class Particle {
    constructor() {
      this.x = Math.random() * W;
      this.y = Math.random() * H;
      this.vx = (Math.random() - 0.5) * 0.5;
      this.vy = (Math.random() - 0.5) * 0.5;
      this.r = Math.random() * 1.8 + 0.8;
      const c = COLORS[Math.floor(Math.random() * COLORS.length)];
      this.fill = `rgba(${c.r},${c.g},${c.b},${(Math.random() * 0.45 + 0.25).toFixed(2)})`;
      this.angle = Math.random() * Math.PI * 2;
      this.spin = (Math.random() - 0.5) * 0.02;
    }

    update() {
      this.angle += this.spin;
      this.vx += Math.cos(this.angle) * 0.005;
      this.vy += Math.sin(this.angle) * 0.005;

      if (mouse.active) {
        const dx = this.x - mouse.x;
        const dy = this.y - mouse.y;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d < MOUSE_RADIUS && d > 0.01) {
          const force = (MOUSE_RADIUS - d) / MOUSE_RADIUS;
          this.vx += (dx / d) * force * FORCE_FACTOR;
          this.vy += (dy / d) * force * FORCE_FACTOR;
        }
      }

      this.vx *= 0.96;
      this.vy *= 0.96;
      this.x += this.vx;
      this.y += this.vy;

      if (this.x < -20) this.x = W + 20;
      if (this.x > W + 20) this.x = -20;
      if (this.y < -20) this.y = H + 20;
      if (this.y > H + 20) this.y = -20;
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = this.fill;
      ctx.fill();
    }
  }

  let particles = [];

  function resize() {
    W = canvas.offsetWidth;
    H = canvas.offsetHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Density scales with area: ~130 on desktop, ~45 on a phone
    const target = Math.round(Math.min(140, Math.max(40, (W * H) / 8000)));
    while (particles.length < target) particles.push(new Particle());
    particles.length = target;
  }

  function drawConnections() {
    ctx.lineWidth = 0.6;
    for (let i = 0; i < particles.length; i++) {
      const p1 = particles[i];
      for (let j = i + 1; j < particles.length; j++) {
        const p2 = particles[j];
        const dx = p1.x - p2.x;
        const dy = p1.y - p2.y;
        const distSq = dx * dx + dy * dy;
        if (distSq < CONNECT_DIST * CONNECT_DIST) {
          const alpha = (1 - Math.sqrt(distSq) / CONNECT_DIST) * 0.16;
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.strokeStyle = `rgba(45,106,79,${alpha})`;
          ctx.stroke();
        }
      }
    }
  }

  function frame() {
    ctx.clearRect(0, 0, W, H);
    drawConnections();
    for (const p of particles) {
      if (!reduceMotion) p.update();
      p.draw();
    }
  }

  function animate() {
    requestAnimationFrame(animate);
    if (visible) frame();
  }

  window.addEventListener('resize', resize);
  document.addEventListener('mousemove', e => {
    const rect = canvas.getBoundingClientRect();
    mouse.active = e.clientY >= rect.top && e.clientY <= rect.bottom;
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  });
  document.addEventListener('mouseleave', () => { mouse.active = false; });

  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(canvas);

  resize();
  if (reduceMotion) frame();
  else animate();
}
