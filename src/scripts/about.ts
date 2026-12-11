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

  // Portrait: after the intro, a slow, endless zoom in and back out
  gsap.to('[data-about-img]', { scale: 1.1, duration: 14, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 2.4 });

  // Quote: the gold rule draws down, words rise out of a blur, then a gold glow passes through them
  const words = gsap.utils.toArray<HTMLElement>('[data-qw]');
  gsap.set('[data-quote-rule]', { scaleY: 0 });
  gsap.set(words, { opacity: 0, y: 14, filter: 'blur(8px)' });
  gsap
    .timeline({ scrollTrigger: { trigger: '[data-quote]', start: 'top 80%', once: true } })
    .to('[data-quote-rule]', { scaleY: 1, duration: 1.2, ease: 'expo.inOut' })
    .to(words, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.9, stagger: 0.07, ease: 'expo.out' }, 0.2)
    .to(words, { color: '#be9240', textShadow: '0 0 18px rgba(190,146,64,0.55)', duration: 0.35, stagger: 0.06, ease: 'power2.out', yoyo: true, repeat: 1 }, '+=0.2');
}
