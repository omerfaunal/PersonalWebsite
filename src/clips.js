// Clips play only while they are on screen, and stay paused once somebody has paused them.
// Without this script they simply wait behind their play button.

const clips = [...document.querySelectorAll('video[data-clip]')];
const pausedByScroll = new Set();
const pausedByVisitor = new Set();

for (const clip of clips) {
  clip.addEventListener('pause', () => {
    if (!pausedByScroll.delete(clip)) pausedByVisitor.add(clip);
  });
  clip.addEventListener('play', () => pausedByVisitor.delete(clip));
}

const play = (clip) => clip.play().catch(() => {});

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const onScreen = new IntersectionObserver((entries) => {
    for (const { target: clip, isIntersecting } of entries) {
      if (isIntersecting) {
        if (!pausedByVisitor.has(clip)) play(clip);
      } else if (!clip.paused) {
        pausedByScroll.add(clip);
        clip.pause();
      }
    }
  }, { threshold: 0.3 });
  clips.forEach((clip) => onScreen.observe(clip));
}

// One button for a pair of clips that belong together.
const toggle = document.querySelector('[data-clips-toggle]');
if (toggle) {
  const playing = () => clips.some((clip) => !clip.paused);
  const label = () => { toggle.textContent = playing() ? 'Pause' : 'Play'; };
  for (const clip of clips) {
    clip.controls = false;
    clip.addEventListener('play', label);
    clip.addEventListener('pause', label);
  }
  toggle.hidden = false;
  label();
  toggle.addEventListener('click', () => {
    const pause = playing();
    for (const clip of clips) {
      if (pause) { pausedByVisitor.add(clip); clip.pause(); } else play(clip);
    }
  });
}
