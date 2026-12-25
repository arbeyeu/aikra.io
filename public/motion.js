import { icon } from "./shared.js";

const root = document.documentElement;
const button = /** @type {HTMLButtonElement | null} */ (document.querySelector(".motion-toggle"));
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const fine = matchMedia("(hover: hover) and (pointer: fine)");
const key = "aikra-motion-paused";
let paused = false;
try { paused = localStorage.getItem(key) === "true"; } catch {}

// Add one entrance per group. Never leave content hidden while waiting for JS.
const scenes = document.querySelectorAll([
  "#services .heading", ".tile", ".flows li", ".process li", ".block > h2",
  "#solutions .pinned", "#solutions article", ".reasons article",
  "#about > div", ".faq > div:first-child", ".faq details", ".notes article", ".end",
].join(","));
const observer = "IntersectionObserver" in window ? new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    const scene = entry.target;
    observer.unobserve(scene);
    // Avoid replaying transitions on restored scroll positions or keyboard focus.
    if (entry.boundingClientRect.top < innerHeight * .18 || scene.matches(":focus-within")) continue;
    scene.classList.add("arrive");
  }
}) : null;

// A keyboard user should see the focused destination immediately.
document.addEventListener("focusin", event => {
  if (event.target instanceof Element) event.target.closest(".arrive")?.classList.remove("arrive");
});

let glide;
function sync() {
  glide?.abort();
  const still = paused || reduced.matches;
  root.classList.toggle("still", still);
  observer?.disconnect();
  if (still) {
    root.classList.remove("entering");
    for (const scene of scenes) scene.classList.remove("arrive");
  }
  if (!still && observer) {
    for (const scene of scenes) {
      if (!scene.classList.contains("arrive") && scene.getBoundingClientRect().top >= innerHeight) {
        observer.observe(scene);
      }
    }
  }
  if (!button) return;
  button.hidden = reduced.matches;
  button.title = paused ? "Enable motion" : "Pause motion";
  button.setAttribute("aria-label", button.title);
  button.innerHTML = icon(paused ? "play" : "pause");
}
button?.addEventListener("click", () => {
  paused = !paused;
  try { localStorage.setItem(key, String(paused)); } catch {}
  sync();
});
reduced.addEventListener("change", sync);
sync();
if (!paused && !reduced.matches && !location.hash && !scrollY) root.classList.add("entering");

for (const tile of document.querySelectorAll(".tile")) {
  if (!(tile instanceof HTMLElement)) continue;
  tile.addEventListener("pointermove", event => {
    if (paused || reduced.matches || !fine.matches) return;
    const rect = tile.getBoundingClientRect();
    tile.style.setProperty("--mx", event.clientX - rect.left + "px");
    tile.style.setProperty("--my", event.clientY - rect.top + "px");
  });
}

// Some browsers jump directly to fragments even with CSS smooth scrolling.
// Ease only deliberate link clicks. Never cancel wheel, touch or keyboard input.
document.addEventListener("click", event => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
      event.altKey || event.shiftKey || paused || reduced.matches) return;
  const link = event.target instanceof Element && event.target.closest("a");
  if (!link || !link.hash || link.target || link.classList.contains("skip") ||
      link.origin !== location.origin || link.pathname !== location.pathname ||
      link.search !== location.search) return;
  const target = document.getElementById(link.hash.slice(1));
  if (!target) return;

  const start = scrollY;
  const inset = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
  const limit = root.scrollHeight - root.clientHeight;
  const end = Math.max(0, Math.min(limit, start + target.getBoundingClientRect().top - inset));
  const distance = end - start;
  if (Math.abs(distance) < 4) return;
  event.preventDefault();
  glide?.abort();
  if (location.hash !== link.hash) history.pushState(null, "", link.hash);

  const width = innerWidth;
  const controller = new AbortController();
  glide = controller;
  const { signal } = controller;
  const cancel = () => controller.abort();
  for (const name of ["wheel", "touchstart", "pointerdown", "keydown", "popstate", "pagehide"]) {
    window.addEventListener(name, cancel, { passive: true, signal });
  }
  // A collapsing mobile address bar changes height during a normal scroll.
  window.addEventListener("resize", () => {
    if (innerWidth !== width) cancel();
  }, { signal });
  root.classList.add("gliding");
  const duration = Math.min(1150, 380 + Math.sqrt(Math.abs(distance)) * 13);
  const started = performance.now();
  function step(now) {
    const progress = Math.min(1, Math.max(0, (now - started) / duration));
    const eased = 1 - (1 - progress) ** 4 * (1 + 4 * progress);
    window.scrollTo(0, start + distance * eased);
    if (progress < 1) {
      frame = requestAnimationFrame(step);
      return;
    }
    cancel();
    if (!target.hasAttribute("tabindex")) target.tabIndex = -1;
    target.focus({ preventScroll: true });
  }
  let frame = requestAnimationFrame(step);
  signal.addEventListener("abort", () => {
    cancelAnimationFrame(frame);
    root.classList.remove("gliding");
    glide = null;
  }, { once: true });
});
