import { icon as i, tools } from "./shared.js";
const $ = (q) => document.querySelector(q);
const toggle = $(".toggle");
function menu(open) {
  toggle.setAttribute("aria-expanded", String(open));
  $("#mainnav").classList.toggle("open", open);
  toggle.innerHTML = i(open ? "x" : "menu");
}
toggle.onclick = () => menu(!$("#mainnav").classList.contains("open"));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
    menu(false);
    toggle.focus();
  }
});
document.addEventListener("click", (event) => {
  if (toggle.getAttribute("aria-expanded") === "true" && event.target instanceof Element && !event.target.closest("header")) menu(false);
});
const dialog = $("dialog"),
  form = $("form");
const localDay = (d) =>
  new Date(d.valueOf() - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
document.querySelectorAll("[data-book]").forEach(
  (b) =>
    b.addEventListener("click", () => {
      menu(false);
      form.elements.date.min = [
        localDay(new Date()),
        new Date().toISOString().slice(0, 10),
      ].sort()[1];
      if (!form.querySelector("button").disabled) {
        form.hidden = false;
        $("#success").hidden = true;
        form.querySelector("[role=alert]").textContent = "";
      }
      dialog.showModal();
    }),
);
$(".close").onclick = () => dialog.close();
dialog.onclick = (e) => {
  if (e.target !== dialog) return;
  const r = dialog.getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
};
form.onsubmit = async (e) => {
  e.preventDefault();
  const button = form.querySelector("button"),
    alert = form.querySelector("[role=alert]");
  if (button.disabled) return;
  button.disabled = true;
  form.setAttribute("aria-busy", "true");
  const label = button.firstChild;
  label.textContent = "Sending… ";
  alert.textContent = "";
  try {
    const res = await fetch("/api/demos", {
      method: "POST",
      signal: AbortSignal.timeout(20000),
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.fromEntries(new FormData(form))),
    });
    const data = await res.json();
    if (!res.ok || data?.accepted !== true) {
      alert.textContent = typeof data?.error === "string" ? data.error : "Could not confirm your request. Please try again.";
      return;
    }
    form.reset();
    form.hidden = true;
    $("#success").hidden = false;
    $("#success").textContent =
      "Request received. This preview has not scheduled a meeting or sent an invitation.";
    if (dialog.open) $("#success").focus();
  } catch {
    alert.textContent = "Could not confirm your request. Please try again.";
  } finally {
    button.disabled = false;
    form.removeAttribute("aria-busy");
    label.textContent = "Request demo ";
  }
};
const panel = $("#panel");
if (panel) setup();
function setup() {
  const leads = [
    ["Maya Ellis", "Evergreen", "/32.jpg"],
    ["Noah Park", "Horizon", "/12.jpg"],
    ["Isla Rose", "Fieldline", "/44.jpg"],
  ];
  const avatar = (src) => `<img class="avatar" src="${src}" alt="" width="36" height="36">`;
  const objections = [
    [
      "Price",
      "That’s more than we budgeted.",
      "What are you spending on calls and follow-up today?",
      "Compare their current costs before discussing a plan.",
    ],
    [
      "Competitor",
      "We already use a different dialer.",
      "What’s one thing you wish your current dialer did better?",
      "Listen for a specific gap and explore that first.",
    ],
    [
      "Timing",
      "This month is really busy for us.",
      "When would be a better time to revisit this?",
      "Get permission for a specific follow-up date.",
    ],
  ];
  const results = ["Call back", "Meeting booked", "Do not call"];
  const next = [
    "Add a reminder for the original rep",
    "Create a meeting handoff",
    "Block future outreach",
  ];
  let tab = "dial",
    mode = 3,
    status = "Ready",
    choice = 0,
    outcome = 0,
    timer,
    history = [],
    opted = false,
    windowOpen = true;
  const btn = (a, t, cls = "") =>
    `<button data-action="${a}" class="${cls}"${/^(mode|pick|result)/.test(a) ? ' aria-pressed="' + (cls === "on") + '"' : ""}>${t}</button>`;
  function options(key, list, index) {
    return (
      '<div class="switch">' +
      list.map((t, j) => btn(key + j, t, j === index ? "on" : "")).join("") +
      "</div>"
    );
  }
  function render() {
    const live = status === "Connected",
      blocked = opted || !windowOpen || history.some((h) => h.outcome === 2);
    const [label, speech, reply, hint] = objections[choice];
    for (const button of document.querySelectorAll("[data-panel]")) {
      button.setAttribute("aria-pressed", String(button.getAttribute("data-panel") === tab));
    }
    const title = tools.find((x) => x[2] === tab)[1];
    const body = {
      dial: `<p>Select a mode and try a simulated call.</p>
 ${options("mode", ["Single", "Speed", "Parallel"], mode - 1)}
 <div class="rows">${leads.map(([name, company, photo], j) => `<div class="row">${avatar(photo)}<div>${name}<span>${company}</span></div><span>${blocked ? "Blocked" : j === 0 ? status : mode === 3 ? (live ? ["", "Released", "Voicemail"][j] : status) : mode === 2 ? "In queue" : "Idle"}</span></div>`).join("")}</div>
 ${blocked ? btn("controls", "Review controls", "btn glass") : live ? btn("ai", "Open Copilot " + i("arrow-right"), "btn light") : btn("start", status === "Dialing…" ? "Cancel" : i("phone") + " Start dialing", "btn light")}`,
      ai: `${live ? "<div class='live'>" + i("audio-lines") + " Maya Ellis · Simulated call</div>" : ""}<p>Try a customer objection. The guidance is visible only to the rep.</p>${options(
        "pick",
        objections.map((a) => a[0]),
        choice,
      )}
 <div class="quote">${avatar(leads[0][2])}“${speech}”</div><div class="suggest"><small>${i("sparkles")} Suggested response</small><h3>“${reply}”</h3><p>${hint}</p></div>
 ${btn("end", live ? "End call & follow up" : "Try a follow-up", "btn light")}`,
      flow: `<p>Choose a result for Maya’s sample call.</p>${options("result", results, outcome)}
 <div class="suggest"><small>${i("workflow")} When · ${results[outcome]}</small><h3>${next[outcome]}</h3><p>${outcome === 2 ? "Maya will be suppressed in this session." : "Context · " + label + " — " + speech}</p></div>
 ${btn("log", "Save sample outcome " + i("check"), "btn light")}`,
      analytics: `<p>Results from this preview session</p><div class="metrics">${["Outcomes", "Callbacks", "Meetings"].map((t, j) => `<div><strong>${j ? history.filter((h) => h.outcome === j - 1).length : history.length}</strong>${t}</div>`).join("")}</div>
 <p>${history.length ? "Latest · Maya Ellis · " + results[history.at(-1).outcome] + " · " + next[history.at(-1).outcome] : "Save a call outcome to populate your report."}</p>
 ${btn("dial", "Back to dialer", "btn light")} ${btn("reset", "Reset demo", "btn glass")}`,
      controls: `<p>Change the sample contact’s settings to test the dialer.</p>
 <label class="row">Contact opted out<input type="checkbox" data-action="opt" ${opted ? "checked" : ""}></label>
 <label class="row">Within calling hours<input type="checkbox" data-action="hours" ${windowOpen ? "checked" : ""}></label>
 <p>${blocked ? "Calling paused. Check permissions, hours and saved do-not-call outcomes." : "This example is within the sample policy. Live use needs separate checks."}</p>
 ${btn("dial", "View queue", "btn light")} ${btn("reset", "Reset demo", "btn glass")}`,
    };
    panel.dataset.state =
      status === "Dialing…" ? "dialing" : live ? "connected" : "idle";
    panel.dataset.lines = mode === 3 ? "three" : "one";
    panel.innerHTML = `<h3>${title}</h3>${body[tab]}`;
  }
  function go(k) {
    tab = k;
    render();
  }
  function route() {
    const k = location.hash.slice(1);
    if (!tools.some((t) => t[2] === k) && k !== "workspace") return;
    if (k === "ai") choice = 0;
    go(k === "workspace" ? "dial" : k);
    $("#workspace").focus({ preventScroll: true });
    $("#workspace").scrollIntoView({ block: "start" });
  }
  for (const button of document.querySelectorAll("[data-panel]")) {
    button.addEventListener("click", () => go(button.getAttribute("data-panel")));
  }
  for (const anchor of document.querySelectorAll('a[href^="#"]')) {
    anchor.addEventListener("click", () => {
      if (location.hash === anchor.getAttribute("href")) route();
    });
  }
  window.addEventListener("hashchange", route);
  panel.onclick = (e) => {
    const el = e.target.closest("[data-action]");
    if (!el) return;
    const a = el.dataset.action,
      n = Number(a.at(-1));
    if (a === "start") {
      if (status === "Dialing…") {
        clearTimeout(timer);
        status = "Ready";
      } else {
        status = "Dialing…";
        timer = setTimeout(() => {
          status = "Connected";
          const focused = panel.contains(document.activeElement);
          if (tab === "dial") go("ai");
          else render();
          if (focused) panel.querySelector("button")?.focus();
        }, 1100);
      }
    } else if (a.startsWith("mode")) {
      mode = n + 1;
      status = "Ready";
      clearTimeout(timer);
    } else if (a.startsWith("pick")) choice = n;
    else if (a.startsWith("result")) outcome = n;
    else if (a === "opt" || a === "hours") {
      if (a === "opt") opted = el.checked;
      else windowOpen = el.checked;
      clearTimeout(timer);
      status = "Ready";
    } else if (a === "end") {
      clearTimeout(timer);
      status = "Ready";
      tab = "flow";
    } else if (a === "log") {
      clearTimeout(timer);
      status = "Ready";
      history.push({ choice, outcome });
      tab = "analytics";
    } else if (a === "reset") {
      clearTimeout(timer);
      history = [];
      opted = false;
      windowOpen = true;
      status = "Ready";
      outcome = 0;
      choice = 0;
      mode = 3;
      tab = "dial";
    } else tab = a;
    render();
    if (e.detail === 0)
      (
        panel.querySelector('[data-action="' + a + '"]') ||
        panel.querySelector("button")
      ).focus({ preventScroll: true });
  };
  render();
  route();
}
