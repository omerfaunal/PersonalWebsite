// ─── Floating Island Navigation ───

export function initNav() {
  const hamburger = document.getElementById('nav-hamburger');
  const drawer    = document.getElementById('nav-drawer');
  const overlay   = document.getElementById('nav-overlay');
  const island    = document.querySelector('.nav-island');

  // Mobile drawer
  if (hamburger && drawer && overlay) {
    const setOpen = (open) => {
      drawer.classList.toggle('open', open);
      hamburger.classList.toggle('active', open);
      overlay.classList.toggle('active', open);
      hamburger.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
    };

    hamburger.addEventListener('click', () => setOpen(!drawer.classList.contains('open')));
    overlay.addEventListener('click', () => setOpen(false));
    drawer.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setOpen(false)));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') setOpen(false); });
  }

  // Slightly more solid nav once the page has scrolled
  if (island) {
    const onScroll = () => island.classList.toggle('scrolled', window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // Active section highlighting
  const navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');
  const obs = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        navAnchors.forEach(a => a.classList.toggle('active', a.getAttribute('href') === `#${id}`));
      });
    },
    { rootMargin: '-45% 0px -50% 0px' }
  );
  document.querySelectorAll('main section[id]').forEach(s => obs.observe(s));
}
