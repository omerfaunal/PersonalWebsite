// ─── Hero — Typographic Particle System ───
// Samples pixel data from rendered text and drives each pixel as a spring particle.
// Hover scatters; click explodes; particles always return home.
// The real <span> text stays in the DOM (for SEO / screen readers) and is only
// made transparent once the canvas has taken over.

export function initNameParticles() {
  const canvas = document.getElementById('name-canvas');
  const sourceSpan = document.getElementById('hero-name-source');
  if (!canvas || !sourceSpan) return;

  const ctx = canvas.getContext('2d');
  const headline = sourceSpan.parentElement;
  const TEXT = sourceSpan.textContent.trim();
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ── Colors from the design system ──
  const C_PRIMARY   = { r: 27,  g: 67,  b: 50  }; // forest-dk
  const C_SECONDARY = { r: 45,  g: 106, b: 79  }; // forest
  const C_ACCENT    = { r: 82,  g: 183, b: 136 }; // moss

  const PAD = 24; // room for particles to scatter past the glyph edges

  let particles = [];
  let W = 0, H = 0, dpr = 1;
  let SIZE = 1.6;
  let mouse = { x: -9999, y: -9999 };
  let exploding = false;
  let ready = false;
  let visible = true;

  class Particle {
    constructor(homeX, homeY, color) {
      this.hx = homeX;
      this.hy = homeY;
      this.x  = reduceMotion ? homeX : Math.random() * W;
      this.y  = reduceMotion ? homeY : Math.random() * H;
      this.vx = 0;
      this.vy = 0;
      this.color = `rgba(${color.r},${color.g},${color.b},${color.a})`;
    }

    update() {
      const dx = this.x - mouse.x;
      const dy = this.y - mouse.y;
      const distSq = dx * dx + dy * dy;
      const HOVER_R = 80;

      if (distSq < HOVER_R * HOVER_R && distSq > 0.01) {
        const dist = Math.sqrt(distSq);
        const force = (HOVER_R - dist) / HOVER_R;
        const repelStr = exploding ? 18 : 4;
        this.vx += (dx / dist) * force * repelStr;
        this.vy += (dy / dist) * force * repelStr;
      }

      const STIFFNESS = exploding ? 0.012 : 0.06;
      const DAMPING   = exploding ? 0.90  : 0.80;
      this.vx += (this.hx - this.x) * STIFFNESS;
      this.vy += (this.hy - this.y) * STIFFNESS;
      this.vx *= DAMPING;
      this.vy *= DAMPING;
      this.x  += this.vx;
      this.y  += this.vy;
    }

    draw() {
      ctx.fillStyle = this.color;
      ctx.fillRect(this.x - SIZE / 2, this.y - SIZE / 2, SIZE, SIZE);
    }
  }

  function pickColor(x) {
    // Left-to-right sweep: dark forest → forest → moss
    const t = x / W;
    if (t < 0.55) return { ...C_PRIMARY,   a: 0.92 };
    if (t < 0.85) return { ...C_SECONDARY, a: 0.88 };
    return               { ...C_ACCENT,    a: 0.85 };
  }

  function setup() {
    const style = getComputedStyle(sourceSpan);
    const fs = parseFloat(style.fontSize);
    const lineH = parseFloat(style.lineHeight) || fs * 1.1;
    const font = `${style.fontWeight} ${fs}px ${style.fontFamily}`;

    // Measure text with the same font the span uses
    const off = document.createElement('canvas');
    const oc = off.getContext('2d');
    oc.font = font;
    const m = oc.measureText(TEXT);
    const ascent  = m.fontBoundingBoxAscent  ?? fs * 0.9;
    const descent = m.fontBoundingBoxDescent ?? fs * 0.25;

    W = Math.ceil(m.width + PAD * 2);
    H = Math.ceil(lineH + PAD * 2);

    // CSS inline layout: the font's content area is centred inside the line box
    const baseline = PAD + (lineH - (ascent + descent)) / 2 + ascent;

    off.width = W;
    off.height = H;
    oc.font = font;
    oc.fillStyle = '#000';
    oc.textBaseline = 'alphabetic';
    oc.fillText(TEXT, PAD, baseline);

    const data = oc.getImageData(0, 0, W, H).data;
    const STEP = fs < 48 ? 2 : 3;
    SIZE = STEP === 2 ? 1.5 : 2;
    const pts = [];
    for (let y = 0; y < H; y += STEP) {
      for (let x = 0; x < W; x += STEP) {
        if (data[(y * W + x) * 4 + 3] > 80) pts.push({ x, y });
      }
    }

    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width  = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width  = W + 'px';
    canvas.style.height = H + 'px';
    canvas.style.left = sourceSpan.offsetLeft - PAD + 'px';
    canvas.style.top  = sourceSpan.offsetTop  - PAD + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    particles = pts.map(p => new Particle(p.x, p.y, pickColor(p.x)));
    headline.classList.add('has-particles');
    ready = true;
  }

  function animate() {
    requestAnimationFrame(animate);
    if (!ready || !visible) return;
    ctx.clearRect(0, 0, W, H);
    for (const p of particles) {
      p.update();
      p.draw();
    }
  }

  function updateMouse(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    mouse.x = clientX - rect.left;
    mouse.y = clientY - rect.top;
  }

  document.addEventListener('mousemove', e => updateMouse(e.clientX, e.clientY));
  document.addEventListener('touchmove', e => {
    const t = e.touches[0];
    updateMouse(t.clientX, t.clientY);
  }, { passive: true });
  document.addEventListener('touchend', () => { mouse.x = mouse.y = -9999; });

  canvas.addEventListener('click', () => {
    exploding = true;
    setTimeout(() => { exploding = false; }, 900);
  });
  canvas.addEventListener('mouseleave', () => { mouse.x = mouse.y = -9999; });

  // Pause when the hero is off screen
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(canvas);

  let resizeTimer;
  let lastWidth = window.innerWidth;
  window.addEventListener('resize', () => {
    if (window.innerWidth === lastWidth) return; // ignore mobile URL-bar resizes
    lastWidth = window.innerWidth;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { ready = false; setup(); }, 200);
  });

  // Wait for Playfair Display before sampling glyphs
  const start = () => { setup(); animate(); };
  if (document.fonts && document.fonts.load) {
    document.fonts.load("900 48px 'Playfair Display'").then(start, start);
  } else {
    setTimeout(start, 300);
  }
}
