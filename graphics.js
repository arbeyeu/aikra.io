// Decorative diagrams follow the numbered steps on the home page.
const trace = (path) =>
  `<path d="${path}"/><path class="packet" d="${path}" pathLength="100"/>`;
const node = (
  x,
  y,
  name,
) => `<circle cx="${x}" cy="${y}" r="21" fill="#0c1013"/>
<svg x="${x - 10}" y="${y - 10}" width="20" height="20" viewBox="0 0 24 24" stroke-width="1.6"><use href="/icons.svg#${name}"/></svg>`;
const diagram = {
  "01": () =>
    [20, 65, 110]
      .map(
        (y) => `${trace("M25 " + y + " C133 " + y + " 115 65 220 65")}
 <circle cx="25" cy="${y}" r="14" fill="#0b1017"/><circle cx="25" cy="${y - 3}" r="3"/><path d="M19 ${y + 6}q6 -8 12 0"/>`,
      )
      .join("") +
    '<circle class="echo" cx="220" cy="65" r="25"/>' +
    node(220, 65, "phone"),
  "02": () =>
    Array.from({ length: 47 }, (_, j) => {
      const h =
        2 +
        44 *
          Math.pow(Math.sin((j * Math.PI) / 46), 1.4) *
          (0.24 + 0.76 * Math.cos(j * 0.46) ** 2);
      return `<path class="meter" d="M${10 + j * 5} ${65 - h}v${h * 2}" stroke-width="3"/>`;
    }).join(""),
  "03": () =>
    trace("M30 65 H88 Q125 65 125 34 Q125 26 140 26 H218") +
    trace("M88 65 Q125 65 125 96 Q125 104 140 104 H218") +
    node(30, 65, "phone-forwarded") +
    node(218, 26, "calendar-days") +
    node(218, 104, "check-check"),
};
export function illustration(key) {
  return `<svg class="diagram" aria-hidden="true" viewBox="0 0 250 130" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" fill="none">${diagram[key]()}</svg>`;
}
