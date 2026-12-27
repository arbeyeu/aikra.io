import { icon as i } from "./shared.js";
const $ = (q) => /** @type {HTMLElement} */ (document.querySelector(q));
const toggle = $(".toggle");
const header = $("header");
const launch = $(".launch");
if (launch) {
  new IntersectionObserver(([entry]) => {
    header.classList.toggle("over-content", !entry.isIntersecting);
  }, { rootMargin: "-100px 0px 0px" }).observe(launch);
} else {
  header.classList.add("over-content");
}
function menu(open) {
  toggle.setAttribute("aria-expanded", String(open));
  $("#mainnav").classList.toggle("open", open);
  toggle.innerHTML = i(open ? "x" : "menu");
}
toggle.onclick = () => menu(!$("#mainnav").classList.contains("open"));
$("#mainnav").addEventListener("click", () => menu(false));
document.addEventListener("focusin", (e) => {
  if (e.target instanceof Element && !e.target.closest("header")) menu(false);
});
matchMedia("(max-width: 940px)").addEventListener("change", () => menu(false));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
    menu(false);
    toggle.focus();
  }
});
document.addEventListener("click", (event) => {
  if (toggle.getAttribute("aria-expanded") === "true" && event.target instanceof Element && !event.target.closest("header")) menu(false);
});

// Keep all examples readable when scripting is unavailable.
const choices = document.querySelector(".choices");
if (choices) {
  const tabs = Array.from(choices.querySelectorAll("button"));
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute("aria-controls")));
  function select(index) {
    tabs.forEach((tab, j) => {
      tab.tabIndex = j === index ? 0 : -1;
      tab.setAttribute("aria-selected", String(j === index));
      panels[j].hidden = j !== index;
    });
  }
  choices.setAttribute("role", "tablist");
  choices.setAttribute("aria-label", "Solution examples");
  tabs.forEach((tab, j) => {
    tab.setAttribute("role", "tab");
    panels[j].setAttribute("role", "tabpanel");
    panels[j].setAttribute("aria-labelledby", tab.id);
    panels[j].tabIndex = 0;
    tab.onclick = () => select(j);
    tab.onkeydown = event => {
      const keys = {
        ArrowRight: (j + 1) % tabs.length,
        ArrowLeft: (j + tabs.length - 1) % tabs.length,
        Home: 0,
        End: tabs.length - 1,
      };
      if (!Object.hasOwn(keys, event.key)) return;
      event.preventDefault();
      select(keys[event.key]);
      tabs[keys[event.key]].focus();
    };
  });
  select(0);
  choices.hidden = false;
}

const dialog = document.querySelector("dialog");
const form = document.querySelector("form");
const localDay = (d) =>
  new Date(d.valueOf() - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
document.querySelectorAll("[data-book]").forEach(
  (b) =>
    b.addEventListener("click", () => {
      menu(false);
      /** @type {HTMLInputElement} */ (form.querySelector("input[type=date]")).min = [
        localDay(new Date()),
        new Date().toISOString().slice(0, 10),
      ].sort()[1];
      if (!form.querySelector("button").disabled) {
        form.hidden = false;
        $("#success").hidden = true;
        form.querySelector("[role=alert]").textContent = "";
      }
      const note = form.elements.namedItem("handoff");
      if (!form.querySelector("button").disabled && (!note.value || note.value === note.dataset.prefill)) {
        note.value = note.dataset.prefill = b.dataset.book || "";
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
      "Request received for review. Any proposed date is tentative. No meeting has been scheduled or invitation sent.";
    if (dialog.open) $("#success").focus();
  } catch {
    alert.textContent = "Could not confirm your request. Please try again.";
  } finally {
    button.disabled = false;
    form.removeAttribute("aria-busy");
    label.textContent = "Send request ";
  }
};
