import { createSculpture } from './sculpture.js?v=20';
import { icon } from './shared.js';

const root = document.documentElement;
const toggle = document.querySelector('.motion-toggle');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const fine = matchMedia('(pointer:fine)');
const key = 'aikra-motion-paused';
let paused = false;
try { paused = localStorage.getItem(key) === 'true'; } catch {}

const observer = new IntersectionObserver(entries => {
  for (const entry of entries) entry.target.classList.toggle('in-view', entry.isIntersecting);
}, { rootMargin: '90px' });
document.querySelectorAll('.dashboard,.launch,.band,.final,.art,.exhibit,.stage').forEach(el => observer.observe(el));

function sky(canvas) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const stars = Array.from({ length: 260 }, () => [Math.random(), Math.random(), Math.random()]);
  let width, height, last = 0;
  function draw(time) {
    if (time && (time - last < 150 || !canvas.closest('.in-view'))) return;
    last = time;
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = '#fff';
    for (const [x, y, z] of stars) {
      if (width < 620 && z < .5) continue;
      const brightness = .15 + z * .44 + .14 * Math.sin(time * .001 + x * 40);
      ctx.globalAlpha = brightness * (Math.abs(x - .5) < .25 && y > .22 ? .45 : 1);
      ctx.beginPath();
      ctx.arc(x * width, y * height, .36 + z ** 4 * .93, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  new ResizeObserver(() => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const ratio = Math.min(devicePixelRatio, 1.25);
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    draw(0);
  }).observe(canvas);
  return draw;
}
const draw = sky(document.getElementById('cosmic'));
const dashboard = document.querySelector('.dashboard');
if (dashboard) {
  const waterObserver = new IntersectionObserver(([entry]) => {
    dashboard.classList.toggle('water-active', entry.intersectionRatio >= .25);
  }, { threshold: .25 });
  waterObserver.observe(dashboard);
}

const sculpture = createSculpture(document.getElementById('kinetic'));
const { gsap, ScrollTrigger } = window;
if (gsap && ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

let cleanup;
let first = true;
let override = false;
let dashboardEntered = Boolean(location.hash) || scrollY > 0;

// Start on the first downward scroll once enough of the panel is visible.
// Finish centered even when scrolling stops halfway through the entrance.
function dashboardEntrance(signal) {
  if (!dashboard || dashboardEntered) return;
  ScrollTrigger.create({
    trigger: dashboard,
    start: () => Math.max(2, dashboard.getBoundingClientRect().top + scrollY - innerHeight + 110),
    once: true,
    onEnter() {
      dashboardEntered = true;
      const top = dashboard.getBoundingClientRect().top;
      if (top <= 0 || top >= innerHeight || location.hash) return;

      const gutter = (document.documentElement.clientWidth - dashboard.offsetWidth) / 2;
      const travel = Math.min(64, Math.max(0, gutter - 6));
      const frames = [0, -travel, travel * .72, 0].map((x, index) => ({
        transform: 'translate3d(' + x + 'px,0,0)',
        offset: [0, .28, .69, 1][index],
        easing: 'ease-in-out',
      }));
      const entrance = dashboard.animate(frames, { duration: 1350 });
      signal.addEventListener('abort', () => entrance.cancel(), { once: true });
    },
  });
}

const links = [...document.querySelectorAll('#mainnav a')];
const sections = links.map(link => document.getElementById(link.hash.slice(1)));
const highlight = new IntersectionObserver(entries => {
  for (const entry of entries) {
    const link = links[sections.indexOf(entry.target)];
    if (entry.isIntersecting) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}, { rootMargin: '-20% 0px -60% 0px' });
sections.forEach(section => { if (section) highlight.observe(section); });
function sync() {
  cleanup?.();
  const still = (reduced.matches && !override) || paused;
  root.classList.toggle('motion-enabled', !still);
  root.classList.toggle('still', still);
  toggle.hidden = false;
  if (still) {
    dashboardEntered = true;
    sculpture?.finish();
  }
  toggle.setAttribute('aria-label', still ? 'Resume motion' : 'Pause motion');
  toggle.innerHTML = icon(still ? 'play' : 'pause');
  if (still || !gsap || !ScrollTrigger) return;

  const controller = new AbortController();
  const options = { signal: controller.signal };
  // Use native wheel and touch scrolling. Only anchor navigation is smoothed.
  const tick = time => {
    draw?.(time * 1000);
    sculpture?.advance(time * 1000);
  };
  gsap.ticker.add(tick);

  const context = gsap.context(() => {
    const launch = document.querySelector('.launch');
    if (launch) {
      dashboardEntrance(controller.signal);
      if (first && scrollY < 10 && !location.hash) {
        const intro = gsap.timeline({ defaults: { ease: 'power3.out', clearProps: 'transform,opacity' } });
        intro.from('.mission > *', { y: 25, opacity: 0, stagger: .1, duration: .92 })
          .from('.dawn,.planet', { y: 50, opacity: .3, duration: 1.65 }, 0);
      }
      gsap.to('.atmosphere', { yPercent: 6, ease: 'none',
        scrollTrigger: { trigger: launch, start: 'top top', end: 'bottom top', scrub: .55 } });
      if (fine.matches) {
        const rays = gsap.quickTo('.rays', 'x', { duration: 1.1 });
        launch.addEventListener('pointermove', e => rays((e.clientX / innerWidth - .5) * 48), options);
        launch.addEventListener('pointerleave', () => rays(0), options);
        const lagoon = document.querySelector('.lagoon');
        let queued = 0;
        lagoon.addEventListener('pointermove', e => {
          if (queued || innerWidth < 941) return;
          queued = requestAnimationFrame(() => {
            queued = 0;
            dashboard.style.setProperty('--glint', ((e.clientX / innerWidth - .5) * 400) + '%');
          });
        }, options);
        function resetGlint() {
          cancelAnimationFrame(queued);
          queued = 0;
          dashboard.style.removeProperty('--glint');
        }
        lagoon.addEventListener('pointerleave', resetGlint, options);
        controller.signal.addEventListener('abort', resetGlint);
      }
    }
    document.querySelectorAll('.lead-in,.role,.notes article,.platform-card,.stage-copy,.art,.layers,.network,.final h2,.catalog .heading').forEach(el => {
      if (el.getBoundingClientRect().top < innerHeight * .88) return;
      gsap.from(el, { y: 32, opacity: .18, duration: .85, ease: 'power3.out', clearProps: 'transform,opacity',
        scrollTrigger: { trigger: el, start: 'top 94%', once: true } });
    });
    for (const grid of document.querySelectorAll('.adv-grid,.row')) {
      if (grid.getBoundingClientRect().top < 0) continue;
      gsap.from(grid.children, { opacity: .25, y: 32, stagger: .085, duration: .7, ease: 'power2.out', clearProps: 'transform,opacity',
        scrollTrigger: { trigger: grid, start: 'top 94%', once: true } });
    }
    const statement = document.querySelector('.about h2 span');
    if (statement) gsap.to(statement, { color: '#fff', ease: 'none',
      scrollTrigger: { trigger: statement, start: 'top 86%', end: 'bottom 52%', scrub: .4 } });
    gsap.from('.signature', { yPercent: 24, opacity: .35, ease: 'power2.out',
      scrollTrigger: { trigger: '.signature', start: 'top bottom', end: 'bottom bottom', scrub: .55 } });
    if (fine.matches) for (const panel of document.querySelectorAll('.benefit')) {
      const art = panel.querySelector('.drawing');
      const tilt = gsap.quickTo(art, 'rotationY', { duration: .65 });
      const lift = gsap.quickTo(art, 'rotationX', { duration: .65 });
      gsap.set(art, { transformPerspective: 720 });
      panel.addEventListener('pointermove', event => {
        const rect = panel.getBoundingClientRect();
        tilt(((event.clientX - rect.left) / rect.width - .5) * 18);
        lift((.5 - (event.clientY - rect.top) / rect.height) * 16);
      }, options);
      panel.addEventListener('pointerleave', () => { tilt(0); lift(0); }, options);
    }
    const dots = document.querySelectorAll('.progress-dots i');
    document.querySelectorAll('.stage').forEach((target, index) => {
      function activate() {
        dots.forEach((dot, j) => dot.classList.toggle('active', j <= index));
      }
      ScrollTrigger.create({ trigger: target, start: 'top 58%', end: 'bottom 58%', onEnter: activate, onEnterBack: activate });
      gsap.from(target.querySelectorAll('.stage-row'), { x: 14, opacity: .25, stagger: .14, duration: .6,
        scrollTrigger: { trigger: target, start: 'top 78%', toggleActions: 'play none none reset' } });
    });
    document.querySelectorAll('details').forEach(el => el.addEventListener('toggle', () => ScrollTrigger.refresh(), options));
    if (fine.matches) document.querySelectorAll('.btn').forEach(button => {
      const x = gsap.quickTo(button, 'x', { duration: .38 });
      const y = gsap.quickTo(button, 'y', { duration: .38 });
      button.addEventListener('pointermove', event => {
        const rect = button.getBoundingClientRect();
        x((event.clientX - rect.left - rect.width / 2) * .065);
        y((event.clientY - rect.top - rect.height / 2) * .14);
      }, options);
      button.addEventListener('pointerleave', () => {x(0);y(0);}, options);
    });
  });
  first = false;
  cleanup = () => {
    controller.abort();
    gsap.ticker.remove(tick);
    context.revert();

    cleanup = null;
  };
}
toggle.addEventListener('click', () => {
  paused = !root.classList.contains('still');
  override = !paused && reduced.matches;
  try { localStorage.setItem(key, String(paused)); } catch {}
  sync();
});
reduced.addEventListener('change', () => {
  override = false;
  sync();
});
sync();
