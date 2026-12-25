import { icon } from "./shared.js";

const root = document.documentElement;
const button = /** @type {HTMLButtonElement} */ (document.querySelector(".motion-toggle"));
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const fine = matchMedia("(hover: hover) and (pointer: fine)");
const key = "aikra-motion-paused";
let paused = false;
try { paused = localStorage.getItem(key) === "true"; } catch {}

function sync() {
  root.classList.toggle("still", paused || reduced.matches);
  button.hidden = reduced.matches;
  button.title = paused ? "Enable motion" : "Pause motion";
  button.setAttribute("aria-label", button.title);
  button.innerHTML = icon(paused ? "play" : "pause");
}
button.onclick = () => {
  paused = !paused;
  try { localStorage.setItem(key, String(paused)); } catch {}
  sync();
};
reduced.addEventListener("change", sync);
sync();

for (const tile of document.querySelectorAll(".tile")) {
  if (!(tile instanceof HTMLElement)) continue;
  tile.addEventListener("pointermove", event => {
    if (paused || reduced.matches || !fine.matches) return;
    const rect = tile.getBoundingClientRect();
    tile.style.setProperty("--mx", event.clientX - rect.left + "px");
    tile.style.setProperty("--my", event.clientY - rect.top + "px");
  });
}
