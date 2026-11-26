// "One day": a horizontal walk from 07:30 to midnight; the light changes with it.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const SKY = [
  [0, '#f1eee6'], [0.28, '#f1e9da'], [0.5, '#eed9bd'], [0.62, '#d9a487'], [0.7, '#6a5363'], [0.78, '#262333'], [0.88, '#0c0d11'], [1, '#0c0d11'],
];
function sky(p) {
  for (let i = 0; i < SKY.length - 1; i++) {
    const [a, ca] = SKY[i], [b, cb] = SKY[i + 1];
    if (p <= b) return gsap.utils.interpolate(ca, cb, (p - a) / (b - a || 1));
  }
  return SKY[SKY.length - 1][1];
}
const fmt = (m) => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(Math.floor(m % 60)).padStart(2, '0')}`;

export function initDay({ desktop, reduced, onTheme }) {
  const section = document.querySelector('.day');
  if (!section) return;
  const track = section.querySelector('.day__track');
  const fill = section.querySelector('.day__rail-fill');
  const clock = section.querySelector('[data-day-clock]');
  const sun = section.querySelector('.day__sun');
  const moments = [...section.querySelectorAll('.moment')];

  const play = (m) => {
    if (m._played) return; m._played = true;
    const tasks = m.querySelectorAll('.mini-task:not(.done)');
    tasks.forEach((t, k) => setTimeout(() => t.classList.add('is-ticked'), 900 + k * 500));
    const pen = m.querySelector('.pen-circle path');
    if (pen) gsap.to(pen, { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut', delay: 0.3 });
  };

  if (!desktop) {
    moments.forEach((m) => {
      gsap.from(m, { y: 40, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: m, start: 'top 88%', once: true, onEnter: () => play(m) } });
    });
    return;
  }

  const distance = () => Math.max(0, track.scrollWidth - innerWidth + parseFloat(getComputedStyle(track).paddingLeft));
  const tween = gsap.to(track, {
    x: () => -distance(), ease: 'none',
    scrollTrigger: {
      trigger: section, start: 'top top', end: 'bottom bottom', scrub: reduced ? true : 0.8, invalidateOnRefresh: true,
      onUpdate(self) {
        const p = self.progress;
        const bg = sky(p);
        section.style.setProperty('--day-bg', bg);
        const night = gsap.utils.clamp(0, 1, (p - 0.62) / 0.1);
        section.style.setProperty('--day-fg', gsap.utils.interpolate('#121211', '#ece9e1', night));
        section.style.setProperty('--day-fg-2', gsap.utils.interpolate('#45433e', 'rgba(236,233,225,.62)', night));
        fill.style.transform = `scaleX(${p})`;
        clock.textContent = fmt(7.5 * 60 + p * (16.5 * 60));
        sun.style.background = gsap.utils.interpolate('#d8432e', '#f1eee6', night);
        onTheme && onTheme(night > 0.5 ? 'night' : 'paper');
      },
    },
  });

  moments.forEach((m) => {
    ScrollTrigger.create({ trigger: m, containerAnimation: tween, start: 'left 70%', onEnter: () => play(m) });
    const card = m.querySelector('.card, .day__end');
    if (card && !reduced) {
      gsap.fromTo(card, { y: 50, rotate: 1.5, opacity: 0 }, { y: 0, rotate: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: m, containerAnimation: tween, start: 'left 100%', end: 'left 62%', scrub: true } });
      const time = m.querySelector('.moment__time');
      time && gsap.fromTo(time, { xPercent: 30, opacity: 0 }, { xPercent: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: m, containerAnimation: tween, start: 'left 105%', end: 'left 70%', scrub: true } });
    }
  });
}
