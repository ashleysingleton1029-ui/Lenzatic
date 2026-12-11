import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const animate = document.documentElement.classList.contains('js');

// Header timecode
const pad = (n: number) => String(n).padStart(2, '0');
const tcSlots = Array.from(document.querySelectorAll<HTMLElement>('[data-timecode] > span'));
const t0 = performance.now();
gsap.ticker.add(() => {
  const f = Math.floor(((performance.now() - t0) / 1000) * 24);
  const tc = `${pad(Math.floor(f / 86400))}:${pad(Math.floor(f / 1440) % 60)}:${pad(Math.floor(f / 24) % 60)}:${pad(f % 24)}`;
  tcSlots.forEach((el, k) => {
    if (el.textContent !== tc[k]) el.textContent = tc[k];
  });
});

if (!animate) {
  gsap.set('[data-intro-up], [data-reveal-up]', { opacity: 1 });
} else {
  // Portrait eases in; name and title slide up
  gsap.fromTo('[data-about-img]', { scale: 1.12, opacity: 0 }, { scale: 1, opacity: 1, duration: 2.4, ease: 'power3.out' });
  gsap.fromTo('[data-intro-up]', { yPercent: 120, opacity: 1 }, { yPercent: 0, duration: 1.1, stagger: 0.1, ease: 'expo.out', delay: 0.3 });

  // Each paragraph rises in as it scrolls into view
  gsap.utils.toArray<HTMLElement>('[data-reveal-up]').forEach((el) => {
    gsap.fromTo(
      el,
      { opacity: 0, y: 28 },
      { opacity: 1, y: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } },
    );
  });

  // A slow push-in on the portrait as you read
  gsap.to('[data-about-img]', {
    scale: 1.08,
    ease: 'none',
    scrollTrigger: { trigger: 'article', start: 'top top', end: 'bottom bottom', scrub: true },
  });
}
