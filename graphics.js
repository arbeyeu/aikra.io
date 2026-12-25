import { icon } from "./public/shared.js";

// Small editorial illustrations. Every example is static, including the waveform.
const wave = Array.from({ length: 92 }, (_, index) => {
  const x = index / 92;
  const pulse = Math.sin(16 * x) ** 2 * (0.48 + 0.52 * Math.cos(79 * x) ** 2);
  const h = 3 + (11 + 86 * pulse) * Math.sin(Math.PI * x);
  return `<rect x="${index * 5}" y="${(50 - h / 2).toFixed(1)}" width="2.6" height="${h.toFixed(1)}" rx="1.3"/>`;
}).join("");

const examples = {
  receptionist: `<svg class="wave" viewBox="0 0 458 100" fill="currentColor" aria-hidden="true">${wave}</svg>
    <div class="paper"><b>${icon("calendar-days")} Site visit requested</b><span>Mira Chen · Saturday, 11 am</span>
    <small>Needs staff confirmation</small></div>`,
  "lead-generation": `<div class="paper records"><b>${icon("search")} Regional builders</b>
    <div><strong>Alder Works</strong>Matches region · Review contact</div>
    <div><strong>North Arch</strong>Outside region · Exclude</div>
    <small>Source · builders.example/directory</small></div>`,
  "email-automation": `<div class="paper letter"><b>${icon("send")} Draft for review</b>
    <strong>Showroom plans</strong>
    Hi Kai, you asked about the oak finish. Would a sample help before your design review on Friday?
    <small>Awaiting approval · Unsent</small></div>`,
  "operations-management": `<div class="paper report"><b>${icon("file-text")} Friday summary</b>
    <span>${icon("check")} Site notes collected</span><span>${icon("check")} Estimates reconciled</span>
    <span>${icon("clock-3")} Waiting for supplier dates</span><small>Next · Purchasing to follow up</small></div>`,
};

export function illustration(slug) {
  return `<figure class="art ${slug}"><figcaption>Illustrative example</figcaption>${examples[slug]}</figure>`;
}

// The same line motif changes shape through the four stages.
export function contour(index) {
  return `<svg class="contour" viewBox="0 0 152 100" fill="none" stroke="currentColor" aria-hidden="true">
    ${Array.from({ length: 17 }, (_, n) => {
      const angle = [0, n * 4, n * 8, n * 11.25][index];
      const x = index === 3 ? 76 : 43 + 4 * n;
      return `<ellipse cx="${x}" cy="50" rx="${index === 0 ? 9 : 19}" ry="${index === 0 ? 16 + n * 1.7 : 42}" transform="rotate(${angle} ${x} 50)"/>`;
    }).join("")}</svg>`;
}
