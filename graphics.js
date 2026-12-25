import { icon } from "./public/shared.js";

// Two offset sheaves of lines follow the valley in the hero artwork.
export const ribbons = `<svg class="ribbons" aria-hidden="true" viewBox="0 0 1200 300" preserveAspectRatio="none" fill="none">
  <defs>
    <linearGradient id="silk">
      <stop stop-color="#8582ff" stop-opacity="0"/>
      <stop offset=".27" stop-color="#aba7ff"/>
      <stop offset=".5" stop-color="#fcfaff"/>
      <stop offset=".73" stop-color="#b298ff"/>
      <stop offset="1" stop-color="#666fff" stop-opacity="0"/>
    </linearGradient>
    <g id="strands" stroke="url(#silk)" stroke-width=".8">
      ${Array.from({ length: 21 }, (_, n) =>
        `<path d="M0 ${20 + 5*n} C280 ${30 + 10*n} 325 ${295 - 6*n} 600 ${199 + 2*n} S945 ${206 - 9*n} 1200 ${10 + 6*n}"/>`
      ).join("")}
    </g>
  </defs>
  <use href="#strands"/><use href="#strands" transform="translate(1200 0) scale(-1 1)"/>
</svg>`;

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

// Layered contours echo the fluted Aikra mark. No live data or timers.
const shapes = {
  receptionist: (t) => {
    const a = Math.round(t * 95);
    return `M0 154 C95 154 128 ${120-a} 182 143 S260 ${295-a} 317 150 S390 ${5+a} 444 143 S510 ${145+a} 600 150`;
  },
  "lead-generation": (t) =>
    `M300 42a${Math.round(20+93*t)} 108 0 1 1 0 216a${Math.round(20+93*t)} 108 0 1 1 0 -216`,
  "email-automation": (t) => {
    const x = Math.round(t * 96);
    return `M${125+x} ${73+x}L464 50 314 252 269 ${163 + Math.round(x / 3)} 464 50 269 ${163 + Math.round(x / 3)}Z`;
  },
  "operations-management": (t) => {
    const y = 90 + Math.round(120*t);
    return `M300 ${y-62}l158 62 -158 62 -158 -62Z`;
  },
};

export function sculpture(slug) {
  const lines = Array.from({ length: 38 }, (_, j) => {
    const t = j / 37;
    const angle = slug === "lead-generation" ? 160*t : 0;
    const transform = angle ? ` transform="rotate(${angle.toFixed(1)} 300 150)"` : "";
    return `<path d="${shapes[slug](t)}"${transform}/>`;
  });
  return `<div class="sculpture ${slug}" aria-hidden="true">
    <svg viewBox="0 0 600 300" fill="none" stroke="url(#hue-${slug})" stroke-linejoin="round">
      <defs><linearGradient id="hue-${slug}" x1="0" y1="0" x2="1" y2=".6">
        <stop stop-color="#4643da"/><stop offset=".32" stop-color="#a5abff"/>
        <stop offset=".54" stop-color="#f5edff"/><stop offset=".77" stop-color="#ab89ff"/>
        <stop offset="1" stop-color="#616afb"/>
      </linearGradient></defs>
      <g stroke-opacity=".72">
        ${[0, 13, 25].map((start, j, cuts) =>
          `<g class="strand">${lines.slice(start, cuts[j + 1]).join("")}</g>`
        ).join("")}
      </g>
    </svg>
  </div>`;
}
