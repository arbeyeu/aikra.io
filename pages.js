import { illustration } from "./graphics.js";
import { icon as i, tools } from "./public/shared.js";
const brand =
  '<a class="brand" href="/" aria-label="Aikra home"><img alt="" width="40" height="36" src="/a.svg">Aikra</a>';
const book = `<button class="btn light" data-book>Book a demo ${i("arrow-up-right")}</button>`;
const nav = [
  ["Product", "product"],
  ["AI Copilot", "ai-copilot"],
  ["Teams", "teams"],
  ["Calling controls", "calling-controls"],
  ["Pricing", "pricing"],
];
const links = (current) => nav
  .map(([name, path]) => `<a href="/${path}"${current === "/" + path ? ' aria-current="page"' : ""}>${name}</a>`)
  .join("");
const details = {
  product: [
    "Product",
    "From a lead list to a booked meeting.",
    "Walk through an outbound campaign with sample contacts, a simulated dialer and a follow-up you can change.",
    [
      [
        "contact-round",
        "Prepare your queue",
        "Group leads by campaign, assign an owner and keep a short opening script beside the contact record. Check consent before adding a number to the queue.",
      ],
      [
        "phone-outgoing",
        "Choose your pace",
        "Use a single line for a researched account, speed dialing for a sequential list or up to three parallel lines when enough agents are available.",
      ],
      [
        "headset",
        "Connect the first answer",
        "The first person to pick up reaches the rep. Plan coverage for simultaneous answers before enabling parallel calls.",
      ],
      [
        "workflow",
        "Close the loop",
        "Record the outcome and preview the next action. A requested callback goes back to the rep with the original conversation attached.",
      ],
    ],
    "dial",
  ],
  "ai-copilot": [
    "AI Copilot",
    "A second pair of ears.",
    "See how a rep can handle objections without losing the thread of a conversation.",
    [
      [
        "audio-lines",
        "Listen for the concern",
        "Pick a sample customer response and see the objection behind it. The preview uses scripted conversations and never accesses your microphone.",
      ],
      [
        "sparkles",
        "Find the next question",
        "Read a short suggestion privately on screen. The salesperson chooses what to say and stays in control of the conversation.",
      ],
      [
        "file-text",
        "Capture the context",
        "Carry the objection into the next interaction. A useful handoff explains what the lead asked for and what the rep promised.",
      ],
    ],
    "ai",
  ],
  teams: [
    "Teams & agencies",
    "One calling day, many moving parts.",
    "Explore how reps, managers and agencies can work from the same campaign plan.",
    [
      [
        "headset",
        "Sales reps",
        "Keep the next person, talking points and callback details in view during a busy session.",
      ],
      [
        "chart-no-axes-column",
        "Team leads",
        "Compare answers with booked meetings. Use the gap to find conversations worth reviewing together.",
      ],
      [
        "layers",
        "Agencies",
        "Plan separate contact lists, scripts and reporting for each client. Ask about workspace isolation and access requirements before onboarding.",
      ],
    ],
    "analytics",
  ],
  "calling-controls": [
    "Calling controls",
    "Set the rules before the first ring.",
    "Test a sample calling policy. Live campaigns require telecom approval and an independent review of the rules in each market.",
    [
      [
        "shield-check",
        "Contact permissions",
        "Verify permission for the channel and purpose. Respect opt-outs and check the applicable do-not-call lists before every attempt.",
      ],
      [
        "clock-3",
        "Local calling hours",
        "Use the recipient’s time zone and local requirements to set call windows, retry delays and frequency limits.",
      ],
      [
        "phone-forwarded",
        "Simultaneous answers",
        "Keep spare reps available for overlapping answers. Reduce the number of lines when coverage changes.",
      ],
      [
        "lock-keyhole",
        "Recording and privacy",
        "Confirm notice and consent requirements before recording or transcribing. Set a retention schedule and limit access to authorized staff.",
      ],
    ],
    "controls",
  ],
  pricing: [
    "Pricing",
    "Plan around your team.",
    "The proposed model combines monthly dialing seats with usage. Request a pilot quote for your market and call volume.",
    [
      [
        "users",
        "Monthly seats",
        "Plan one seat per person placing calls. Include managers who dial and tell us how many people only need reports.",
      ],
      [
        "phone",
        "Telecom usage",
        "Number rental, call minutes and messages depend on the carrier, destination and expected monthly volume.",
      ],
      [
        "sparkles",
        "AI usage",
        "Estimate how many hours of calls need live guidance or summaries. Ask for a breakdown alongside telecom costs.",
      ],
    ],
    "",
  ],
  privacy: [
    "Privacy",
    "Your demo request.",
    "Use sample details to try the demo form. A request does not reserve a meeting.",
    [
      [
        "contact-round",
        "What we save",
        "Submitting the form stores a name, email, team size, preferred date, request ID and creation time in the Aikra booking database hosted on Railway.",
      ],
      [
        "calendar-days",
        "How it is used",
        "The authorized project operator can review requests for demo planning. The preview sends no email or calendar invite. The operator can review or remove a request using the stored record.",
      ],
      [
        "lock-keyhole",
        "Sample workspace",
        "The motion pause preference is stored in this browser. The dialer runs in this browser using fictional scenarios. No calls are placed. Selections reset when the page reloads.",
      ],
    ],
    "",
  ],
};
const faq = [
  [
    "Does Aikra speak to my leads?",
    "A human rep handles the conversation. The Copilot concept shows private prompts that the rep can use or skip.",
  ],
  [
    "Can I make a call here?",
    "This preview uses sample contacts and scripted replies. You can try dialing, guidance and follow-up without connecting a phone or uploading data.",
  ],
  [
    "How does parallel dialing work?",
    "The dialer tries multiple numbers and routes the first live answer to the rep. The sample shows up to three lines. Live use requires coverage for additional answers and appropriate calling controls.",
  ],
  [
    "Which countries are supported?",
    "Live calling is still in development. Destination support depends on carrier coverage, number availability and local regulations.",
  ],
  [
    "How much will it cost?",
    "We plan to price by dialing seats and usage. Rates are still being evaluated. Request a demo to share your team size.",
  ],
];
function home() {
  return `<section class="hero">
 <div class="intro"><h1>The AI dialer for <br>outbound and <br>inbound sales</h1>
 <p>Try parallel dialing, get guidance during a call and plan your follow-up in one interactive preview.</p>
 <div class="actions">${book}<a class="btn glass" href="#workspace">${i("circle-play")} Try the dialer</a></div></div>
 <a class="call-preview" href="#ai">
   <span class="call-label"><span class="sample">Sample call</span> Maya Ellis</span>
   ${illustration("02")}
   <span class="speech">“That’s more than we budgeted.”</span>
   <span class="cue">${i("sparkles")} Try AI Copilot ${i("arrow-up-right")}</span>
 </a>
 </section>
 <div class="hatch"></div>
 <nav class="features" aria-label="Explore features">${tools.map(([ic, t, k]) => `<a href="#${k}">${i(ic)}${t}</a>`).join("")}</nav>
 <div class="hatch"></div>
 <section class="section" id="workspace" tabindex="-1"><div class="heading"><h2>Your calling workspace</h2><span class="sample">Interactive preview</span></div>
 <div class="app"><div class="topbar">${brand}<span>Sales team / Spring outreach</span><span class="sample">Sample data</span></div>
 <div class="shell"><nav aria-label="Workspace panels">${tools.map(([ic, t, k]) => `<button data-panel="${k}">${i(ic)}${t}</button>`).join("")}</nav><div id="panel" aria-live="polite"></div></div></div>
 <noscript>Enable JavaScript to try the demo.</noscript></section>
 <div class="hatch"></div>
 <section class="section"><h2>From first ring to follow-up</h2><div class="steps">${[
   [
     "01",
     "Reach a person",
     "Pick your dialing mode and route a live answer to the next available rep.",
     "product",
   ],
   [
     "02",
     "Guide the call",
     "Get a timely question when a prospect brings up price or a competitor.",
     "ai-copilot",
   ],
   [
     "03",
     "Plan the next step",
     "Turn the outcome into a reminder your team can act on.",
     "#flow",
   ],
 ]
   .map(
     ([number, t, desc, url]) =>
       `<a href="${url.startsWith("#") ? url : "/" + url}"><small>${number}</small>${illustration(number)}<h3>${t} ${i("arrow-up-right")}</h3><p>${desc}</p></a>`,
   )
   .join("")}</div></section>
 <section class="section faq"><h2>Common questions</h2><div>${faq.map(([q, a]) => `<details><summary>${q}${i("plus")}</summary><p>${a}</p></details>`).join("")}</div></section>`;
}
function detail([tag, title, desc, cards, key]) {
  return `<section class="hero sub"><div class="intro"><small>${tag}</small><h1>${title}</h1><p>${desc}</p><div class="actions">${tag === "Privacy" ? "" : book}${key ? `<a href="/#${key}" class="btn glass">${i("circle-play")} Try preview</a>` : ""}</div></div></section><div class="hatch"></div>
 <section class="steps">${cards.map(([ic, t, p]) => `<article>${i(ic)}<h3>${t}</h3><p>${p}</p></article>`).join("")}</section>`;
}
export const pagePaths = ["/", ...Object.keys(details).map(key => "/" + key)];

export function page(path) {
  const current = details[path.slice(1)];
  if (path !== "/" && !Object.hasOwn(details, path.slice(1))) return null;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
 <title>${current ? current[0] + " | Aikra" : "Aikra — AI dialer for outbound and inbound sales"}</title>
 <meta name="description" content="${current?.[2] ?? "Try Aikra’s interactive sales dialer preview. Explore parallel calling, AI coaching and automated follow-ups."}">
 <meta name="theme-color" content="#080808"><link rel="icon" href="/a.svg"><link rel="preload" href="/inter.woff2" as="font" type="font/woff2" crossorigin>
 <link rel="preload" as="image" href="/night.webp"><link rel="stylesheet" href="/style.css?v=6"><link rel="stylesheet" href="/motion.css?v=5"><script type="module" src="/motion.js?v=5"></script><script type="module" src="/app.js?v=6"></script></head>
 <body><a class="skip" href="#content">Skip to content</a><header>${brand}<nav id="mainnav" aria-label="Main">${links(path)}</nav>${book}<button class="toggle" aria-label="Toggle navigation" aria-expanded="false" aria-controls="mainnav">${i("menu")}</button></header><main id="content" tabindex="-1">
 ${current ? detail(current) : home()}
 <section class="section end"><h2>See Aikra in action</h2>${book}</section>
 </main><footer>${brand}<nav aria-label="Footer">${links(path)}<a href="/privacy"${path === "/privacy" ? ' aria-current="page"' : ""}>Privacy</a></nav><span>© 2026 Aikra</span></footer>
 <dialog aria-labelledby="title"><button class="close" aria-label="Close">${i("x")}</button><h2 id="title">Book a demo</h2>
 <form method="post" action="/api/demos"><p>Request a walkthrough. Your preferred date is tentative.</p>
 <label>Full name<input name="name" autofocus minlength="2" required maxlength="80" autocomplete="name" placeholder="Alex Lee"></label>
 <label>Work email<input type="email" name="email" required maxlength="180" autocomplete="email" placeholder="alex@company.com"></label>
 <div class="pair"><label>Calling seats<select name="size">${["1–5", "6–20", "21–50", "51+"].map((t) => "<option>" + t + "</option>").join("")}</select></label><label>Preferred date<input type="date" name="date" required></label></div>
 <p class="note">Use sample details. We save your request for review. No calendar invite is sent. <a href="/privacy">Privacy</a></p>
 <div role="alert"></div><button class="btn light">Request demo ${i("arrow-right")}</button></form><div id="success" role="status" tabindex="-1" hidden></div></dialog>
 </body></html>`;
}
