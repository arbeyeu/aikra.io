import { illustration, sculpture } from "./graphics.js";
import { icon as i } from "./public/shared.js";

import { home } from "./workforce.js";

const site = "https://aikraio.vercel.app";
const brand = '<a class="brand" href="/" aria-label="AIKRA home"><img alt="" width="40" height="36" src="/a.svg">AIKRA</a>';
const book = `<button class="btn glow" data-book>Get Started ${i("arrow-up-right")}</button>`;
const nav = [["AI Employees", "/#employees"], ["Solutions", "/#solutions"], ["How It Works", "/#process"], ["Pricing", "/#pricing"], ["About", "/#about"], ["Contact", "/#contact"]];
const links = nav.map(([label, href]) => `<a href="${href}">${label}</a>`).join("");
const label = text => `<div class="kicker">${text}</div>`;
const services = [
  {
    slug: "receptionist", title: "AI Receptionist", icon: "audio-lines", short: "Reception",
    summary: "When your front desk is busy, Jessica can answer routine questions and give staff a clear list of visit requests to confirm.",
    input: "“Can I see the flat on Saturday morning?”",
    step: "Check visitor hours and ask which property and time.",
    result: "A visit request with the caller’s preferences, ready for staff to confirm.",
    scope: "We work from your approved FAQs, opening hours and appointment rules. Together we decide what Jessica should ask, which enquiries qualify and when a member of staff takes over.",
    review: "If a caller asks about an unlisted fee or an exception, Jessica passes the question and context to your team. Staff decide what to promise.",
    measure: "Review the share of enquiries with complete handoff notes and which questions went unanswered.",
  },
  {
    slug: "lead-generation", title: "AI Lead Research", icon: "search", short: "Lead research",
    summary: "Replace scattered prospect research with a CRM-ready shortlist. Each entry includes the reason it fits and the sources your team can check.",
    input: "“Which builders work in our region?”",
    step: "Check permitted public sources against your criteria and remove duplicates.",
    result: "Qualified companies with source links and a flag for any unverified details.",
    scope: "You define the market, geography, exclusions and acceptable public sources. We design a process to verify published professional contact details and format the results for your CRM.",
    review: "Unclear company matches and conflicting information go to a reviewer. Missing details stay blank. Your team decides which records to import.",
    measure: "Track accepted records, duplicate entries and the reasons prospects fall outside your criteria.",
  },
  {
    slug: "email-automation", title: "AI Email Assistant", icon: "send", short: "Email support",
    summary: "Keep follow-ups from getting buried. Turn a busy inbox into sorted replies and personalized drafts your team can review before sending.",
    input: "“Could you send the oak options?”",
    step: "Classify the reply, check contact preferences and draft from approved material.",
    result: "A tailored response for a person to edit and approve, with a follow-up reminder.",
    scope: "We use your tone of voice, approved product information and past replies. You decide how to group incoming questions and which messages need personal attention.",
    review: "A reviewer checks the recipient, wording and any commitments. Sensitive messages go directly to the designated person.",
    measure: "Compare drafts approved, drafts needing edits and follow-ups awaiting a decision.",
  },
  {
    slug: "operations-management", title: "AI Operations Assistant", icon: "layers", short: "Operations",
    summary: "When updates live in several places, bring them into one weekly report that shows what changed, what’s blocked and who needs to act.",
    input: "“What’s holding up the installation?”",
    step: "Match project notes with task records and flag missing supplier dates.",
    result: "A weekly brief with open items, owners and the next decision for each.",
    scope: "We map your CRM fields, task owners and reporting schedule. Together we define what counts as complete, overdue or blocked and which records to include.",
    review: "If two updates disagree, the report highlights both sources. The owner resolves the conflict before anyone changes the underlying record.",
    measure: "Review overdue follow-ups, unassigned work and how long issues stay open.",
  },
];
const questions = [
  ["What does AIKRA build?", "We design and manage custom AI employees for customer enquiries, lead research, business email and operations. Each engagement starts with a consultation."],
  ["What is an AI employee?", "It’s software configured for a specific business role. Your team sets its boundaries, reviews its work and remains responsible for decisions."],
  ["How do you customize it?", "We map the steps with you, select approved sources, define the tone and agree on examples of good work. We test against those examples before you approve deployment."],
  ["What tasks can it handle?", "A workflow might collect a visit request, check a company against your criteria, prepare a reply or summarize unfinished work. The examples here are fictional illustrations. The dashboard simulates activity without connecting to your accounts."],
  ["How are integrations approved?", "We outline the data and permissions each connection needs. Your team reviews and authorizes access before we connect any client systems."],
  ["What happens when it can’t help?", "We agree on a handoff process. When information is missing or the request exceeds its permissions, the system should stop and pass the question to the assigned person."],
  ["How is the service managed?", "We agree on onboarding, expected volume, usage limits and reporting before work begins. Our team monitors exceptions and updates the role as your processes change."],
  ["What happens after I request a demo?", "Your request goes to AIKRA for review. The preferred date is tentative. The form does not reserve a time or send a calendar invite. In a consultation, we’ll discuss your process and what a useful first workflow would look like."],
];

function workflow(service, link = true) {
  return `<li>${link ? `<a href="/${service.slug}">${i(service.icon)} ${service.short}</a>` : ""}
    <q>${service.input.slice(1, -1)}</q>${i("arrow-right")}<span>${service.step}</span>${i("arrow-right")}<strong>${service.result}</strong></li>`;
}

function overview() {
  return `<section class="wrap block catalog">
    <div class="heading">${label("Services")}<h1>Which role fits<br>your team?</h1>
      <p>Explore what each AI employee handles, what you receive and where your team makes the final decision.</p></div>
    <nav class="index" aria-label="Jump to a role">${services.map(s => `<a href="#${s.slug}">${i(s.icon)}${s.short}</a>`).join("")}</nav>
    ${services.map(s => `<article class="split role" id="${s.slug}">
      <div><h2>${s.title}</h2><p>${s.summary}</p>
        <h3>What you receive</h3><p>${s.result}</p>
        <h3>Human review</h3><p>${s.review}</p>
        <a class="textlink" href="/${s.slug}">Explore ${s.short.toLowerCase()} ${i("arrow-up-right")}</a>
      </div>${sculpture(s.slug)}</article>`).join("")}
  </section>`;
}

function detail(service) {
  const rows = [["What we configure", service.scope], ["Where people step in", service.review], ["What you can measure", service.measure]];
  return `<section class="wrap block detail">
    <a class="textlink" href="/services">${i("arrow-left")} All services</a>
    <div class="split"><div>${label(service.slug === "receptionist" ? "Meet Jessica" : "Custom implementation")}
      <h1>${service.title}</h1><p>${service.summary}</p>${book}</div>${illustration(service.slug)}</div>
    <h2>Example workflow</h2><ul class="flows">${workflow(service, false)}</ul>
    <div class="notes">${rows.map(([title, body]) => `<article><h2>${title}</h2><p>${body}</p></article>`).join("")}</div>
  </section>`;
}

const privacy = `<section class="wrap block detail privacy">
  ${label("Privacy")}<h1>Your demo request.</h1>
  <div class="notes">
    <article><h2>What we save</h2><p>The form collects your name, work email, team size and any preferred date or task description you provide. The booking service stores these with a request ID and creation time in AIKRA’s database on Railway. Please leave out confidential information.</p></article>
    <article><h2>How we use it</h2><p>The authorized project operator can review requests to plan consultations and remove a request using the stored record. Only the first request for the same email and date is saved. Submitting does not book a meeting or send an invitation.</p></article>
    <article><h2>Privacy requests</h2><p>To request review or removal, contact the AIKRA operator through your consultation correspondence. For security concerns, see our <a href="https://aikraio.vercel.app/.well-known/security.txt">security contact</a>.</p></article>
    <article><h2>Browser preferences</h2><p>The motion preference is saved locally in this browser when available. We also respect your device’s reduced-motion setting. All service examples are illustrative. They use no microphone, account connections or uploads.</p></article>
  </div>
</section>`;

const dialog = `<dialog aria-labelledby="title" aria-describedby="explain">
  <button class="close" aria-label="Close">${i("x")}</button>
  <h2 id="title">Talk to AIKRA</h2>
  <form method="post" action="/api/demos">
    <p id="explain">Tell us what you’d like to automate. Our team will review your request.</p>
    <label>Full name<input name="name" autofocus minlength="2" required maxlength="80" autocomplete="name" placeholder="Alex Lee"></label>
    <label>Work email<input type="email" name="email" required maxlength="180" autocomplete="email" placeholder="alex@company.com"></label>
    <div class="pair"><label>Team size<select name="size">${["1–5", "6–20", "21–50", "51+"].map(t => `<option>${t}</option>`).join("")}</select></label>
    <label>Date (optional)<input type="date" name="date"></label></div>
    <label>Task to hand off (optional)<textarea name="handoff" rows="2" maxlength="500" placeholder="Describe a task without sharing sensitive data"></textarea></label>
    <p class="note">We save your request for review. No meeting is scheduled or invitation sent. <a href="/privacy">Privacy</a></p>
    <div role="alert"></div><button class="btn glow">Send request ${i("arrow-right")}</button>
  </form><div id="success" role="status" tabindex="-1" hidden></div>
</dialog>`;

export const pagePaths = ["/", "/services", ...services.map(s => "/" + s.slug), "/privacy"];
export const redirects = new Map([
  ["/product", "/services"], ["/ai-copilot", "/services"], ["/teams", "/#solutions"],
  ["/calling-controls", "/#process"],
]);
export const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pagePaths.map(path => `<url><loc>${site}${path}</loc></url>`).join("")}</urlset>`;
export const robots = `User-agent: *
Allow: /
Disallow: /api/
Disallow: /admin
Sitemap: ${site}/sitemap.xml
`;

export function page(path) {
  if (!pagePaths.includes(path)) return null;
  const service = services.find(s => path === "/" + s.slug);
  const title = path === "/" ? "AIKRA — Managed AI employees for your business" : (service?.title ?? (path === "/services" ? "Services" : "Privacy")) + " | AIKRA";
  const description = service?.summary ?? (path !== "/privacy" ?
    "AIKRA designs, builds and manages specialized AI employees for reception, lead research, email and operations." :
    "Learn how AIKRA handles consultation requests and motion preferences.");
  const url = site + path;
  const schema = { "@context": "https://schema.org", "@type": "Organization", name: "AIKRA", url: site, logo: site + "/a.svg" };
  return `<!doctype html>
<html lang="en"><head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${title}</title><meta name="description" content="${description}">
  <link rel="canonical" href="${url}"><meta property="og:url" content="${url}">
  <meta property="og:type" content="website"><meta property="og:site_name" content="AIKRA">
  <meta property="og:title" content="${title}"><meta property="og:description" content="${description}">
  <meta property="og:image" content="${site}/share.jpg"><meta property="og:image:alt" content="AIKRA — Managed AI employees">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="theme-color" content="#000000"><link rel="icon" href="/a.svg">
  <link rel="preload" href="/inter.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/bootstrap-grid.min.css"><link rel="stylesheet" href="/style.css?v=20">
  <link rel="stylesheet" href="/workforce.css?v=20"><link rel="stylesheet" href="/motion.css?v=20">
  <script type="application/ld+json">${JSON.stringify(schema)}</script>
  <script defer src="/gsap.min.js"></script><script defer src="/ScrollTrigger.min.js"></script>
  <script type="module" src="/app.js?v=20"></script><script type="module" src="/motion.js?v=20"></script>
  ${path === "/" ? '<script type="module" src="/workspace.js?v=20"></script>' : ''}
</head><body><a class="skip" href="#content">Skip to content</a>
  <header>${brand}<button class="toggle" aria-label="Toggle navigation" aria-expanded="false" aria-controls="mainnav">${i("menu")}</button>
    <nav id="mainnav" aria-label="Main">${links}</nav>${book}</header>
  <main id="content" tabindex="-1">
    ${service ? detail(service) : path === "/privacy" ? privacy : path === "/services" ? overview() : home(questions)}
    <section class="final" id="contact">${label("Contact")}<h2>Step into AIKRA.<br>Meet your AI workforce.</h2>
    <p>Bring one recurring task. Let’s design your first AI employee.</p>${book}
    <div class="signature" aria-hidden="true">AIKRA</div></section>
  </main>
  <footer class="wrap">${brand}<nav aria-label="Footer">${links}<a href="/#faq">FAQ</a><a href="/privacy">Privacy</a><a href="/services">Services</a></nav>
    <div>© 2026 AIKRA
      <nav class="socials" aria-label="Social profiles">
        <a href="https://x.com/aikraao" target="_blank" rel="noopener noreferrer" aria-label="AIKRA on X (Twitter), @aikraao, opens in a new tab">X @aikraao ${i("arrow-up-right")}</a>
        <a href="https://www.linkedin.com/in/aikra-io-807863457/" target="_blank" rel="noopener noreferrer" aria-label="AIKRA on LinkedIn, opens in a new tab">LinkedIn ${i("arrow-up-right")}</a>
      </nav>
      ${path !== "/" ? '<button class="motion-toggle" hidden aria-label="Pause motion"></button>' : ''}<a href="#content">Back to top ↑</a>
    </div></footer>
  ${dialog}
</body></html>`;
}
