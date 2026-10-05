// ─── Main Entry Point ───
import './styles/index.css';
import { initNav }           from './components/nav.js';
import { initHero }          from './sections/hero.js';
import { initNameParticles } from './sections/hero-particles.js';

// Fade cards in as they scroll into view. Content is in the HTML, so if this
// never runs everything is simply visible.
function initReveal() {
  const items = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('js-reveal');
  const obs = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); }
    }),
    { rootMargin: '0px 0px -8% 0px' }
  );
  items.forEach(el => obs.observe(el));
}

document.addEventListener('DOMContentLoaded', () => {
  initNav();
  initHero();
  initNameParticles();
  initReveal();
});
