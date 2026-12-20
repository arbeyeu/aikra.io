import { icon } from "./shared.js";

const root = document.documentElement;
const hero = document.querySelector(".hero");
const button = document.createElement("button");
button.className = "motion-toggle";
hero.append(button);
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let paused = reduced.matches;
try {
  const saved = localStorage.getItem("aikra-motion-paused");
  if (saved !== null) paused = saved === "true";
} catch {}
function sync() {
  root.classList.toggle("still", paused);
  button.title = paused ? "Play motion" : "Pause motion";
  button.setAttribute("aria-label", button.title);
  button.innerHTML = icon(paused ? "play" : "pause");
}
button.onclick = () => {
  paused = !paused;
  try {
    localStorage.setItem("aikra-motion-paused", String(paused));
  } catch {}
  sync();
  if (!paused) loadGradient();
};
sync();

// Move the waterPlane with the pointer, including on the local fallback.
for (const section of document.querySelectorAll(".hero, .end")) {
  if (!(section instanceof HTMLElement)) continue;
  const center = () => {
    section.style.removeProperty("--water-x");
    section.style.removeProperty("--water-y");
  };
  section.addEventListener("pointermove", (event) => {
    if (root.classList.contains("still")) return;
    const bounds = section.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    section.style.setProperty("--water-x", `${x * 8}%`);
    section.style.setProperty("--water-y", `${y * 8}%`);
  });
  section.addEventListener("pointerleave", center);
  section.addEventListener("pointercancel", center);
  section.addEventListener("pointerup", (event) => {
    if (event.pointerType === "touch") center();
  });
}

// Keep the whole page operable if animation APIs are missing.
const sections = document.querySelectorAll(
  ".call-preview, .heading, .app, .steps > *, .section > h2, .faq details, .end .btn",
);
if ("IntersectionObserver" in window) {
  const reveals = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        target.classList.add("entered");
        reveals.unobserve(target);
      }
    },
    { threshold: 0.025 },
  );
  for (const el of sections) {
    el.classList.add("reveal");
    reveals.observe(el);
  }
}
document.querySelectorAll(".meter").forEach((bar, j) => {
  if (!(bar instanceof SVGElement)) return;
  bar.style.animationDelay = -j * 0.081 + "s";
  bar.style.animationDuration = 0.68 + Math.sin(j * 2) * 0.16 + "s";
});
// Highlight only the tile under a precise pointer.
for (const tile of document.querySelectorAll(".features a,.steps > *, .app")) {
  if (!(tile instanceof HTMLElement)) continue;
  tile.addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch" || root.classList.contains("still")) return;
    const r = tile.getBoundingClientRect();
    tile.style.setProperty("--mx", e.clientX - r.left + "px");
    tile.style.setProperty("--my", e.clientY - r.top + "px");
  });
}

// Avoid animating offscreen diagrams after their first reveal.
if ("IntersectionObserver" in window) {
  const visibility = new IntersectionObserver((entries) => {
    for (const entry of entries)
      entry.target.classList.toggle("offscreen", !entry.isIntersecting);
  });
  document
    .querySelectorAll(".hero,.diagram,.end,.app")
    .forEach((el) => visibility.observe(el));
}

// Skip the Three.js download on browsers with only software rendering.
function supportsShader() {
  const gl = document
    .createElement("canvas")
    .getContext("webgl2", { failIfMajorPerformanceCaveat: true });
  if (!gl) return false;
  const debug = gl.getExtension("WEBGL_debug_renderer_info");
  const renderer = gl.getParameter(
    debug?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER,
  );
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  return !/swiftshader|llvmpipe|softpipe|software rasterizer/i.test(renderer);
}
function loadGradient() {
  if (paused || !("IntersectionObserver" in window) || navigator["connection"]?.saveData) return;
  const bundle = "./gradient.js";
  if (supportsShader())
    import(bundle).catch(() =>
      console.warn("Using the local waterPlane fallback."),
    );
}
reduced.addEventListener?.("change", ({ matches }) => {
  if (matches) { paused = true; sync(); }
});
if ("requestIdleCallback" in window) requestIdleCallback(loadGradient, { timeout: 2500 });
else setTimeout(loadGradient, 500);
