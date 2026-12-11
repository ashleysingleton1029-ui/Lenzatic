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

  // Quote: a camera "focus pull". Brackets lock onto line one while line two is soft,
  // then glide to line two as focus racks over, then open out to frame both.
  const quote = document.querySelector<HTMLElement>('[data-quote]')!;
  const frame = document.querySelector<HTMLElement>('[data-qframe]')!;
  const label = document.querySelector<HTMLElement>('[data-qlabel]')!;
  const [l1, l2] = gsap.utils.toArray<HTMLElement>('[data-qline]');
  const PAD = 10;
  const boxOf = (...els: HTMLElement[]) => {
    const q = quote.getBoundingClientRect();
    const rs = els.map((e) => e.getBoundingClientRect());
    const top = Math.min(...rs.map((r) => r.top)) - q.top - PAD;
    const bottom = Math.max(...rs.map((r) => r.bottom)) - q.top + PAD;
    const left = Math.min(...rs.map((r) => r.left)) - q.left - PAD;
    const right = Math.max(...rs.map((r) => r.right)) - q.left + PAD;
    return { x: left, y: top, width: right - left, height: bottom - top };
  };
  const soft = { filter: 'blur(6px)', opacity: 0.25 };
  const sharp = { filter: 'blur(0px)', opacity: 1 };
  gsap.set([l1, l2], soft);
  gsap.set(frame, { ...boxOf(l1, l2), left: 0, top: 0, opacity: 0, scale: 1.15 });
  let done = false;
  gsap
    .timeline({ scrollTrigger: { trigger: quote, start: 'top 80%', once: true }, defaults: { ease: 'expo.inOut' } })
    .set(frame, { ...boxOf(l1) })
    .to(frame, { opacity: 1, scale: 1, duration: 0.6, ease: 'expo.out' })
    .to(l1, { ...sharp, duration: 0.7, ease: 'power2.out' }, '<0.1')
    .to(l2, { filter: 'blur(4px)', opacity: 0.4, duration: 0.7 }, '<')
    .to({}, { duration: 0.9 })
    // rack focus to line two
    .call(() => { label.innerHTML = 'AF &middot; 02'; })
    .to(frame, { ...boxOf(l2), duration: 0.9 })
    .to(l1, { filter: 'blur(3px)', opacity: 0.45, duration: 0.8, ease: 'power2.inOut' }, '<')
    .to(l2, { ...sharp, duration: 0.8, ease: 'power2.inOut' }, '<0.1')
    .to({}, { duration: 1.1 })
    // open out: everything in focus
    .call(() => { label.innerHTML = 'AF &middot; ALL'; })
    .to(frame, { ...boxOf(l1, l2), duration: 1 })
    .to(l1, { ...sharp, duration: 0.8, ease: 'power2.out' }, '<0.2')
    .call(() => { done = true; });
  // keep the final frame fitted if the window is resized
  window.addEventListener('resize', () => { if (done) gsap.set(frame, boxOf(l1, l2)); });
}
