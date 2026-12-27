import { readFileSync } from 'node:fs';
import { icon as i } from './public/shared.js';

const roleData = [
  ['NEXUS', 'Executive AI Assistant', 'Prepare meeting briefs and pull action items from your notes.'],
  ['ATLAS', 'Sales Intelligence', 'Build a shortlist of leads with sources and reasons to follow up.'],
  ['NOVA', 'Customer Experience', 'Draft answers from approved FAQs and flag exceptions for a person.'],
  ['ORION', 'Operations Intelligence', 'Turn status updates into a brief with deadlines and owners.'],
  ['AURA', 'Marketing Intelligence', 'Outline campaigns and draft copy for editorial approval.'],
  ['VEGA', 'Recruitment Intelligence', 'Organize interview schedules and prepare candidate communications.'],
  ['AXIOM', 'Business Analytics', 'Compare weekly results and highlight unusual changes for review.'],
  ['SENTINEL', 'Security Intelligence', 'Group alerts by source and prepare incident summaries for analysts.'],
  ['PULSE', 'Workflow Automation', 'Route incoming requests and track handoffs between teams.'],
];

// Inline the four local illustrations to animate their parts with the same motion controls.
const drawings = Object.fromEntries(['intelligence', 'velocity', 'control', 'flexibility'].map(name => {
  const source = readFileSync(new URL('./public/' + name + '.svg', import.meta.url), 'utf8');
  return [name, source.replaceAll('id="g"', 'id="' + name + '-g"').replaceAll('url(#g)', 'url(#' + name + '-g)')];
}));

const features = [
  ['Autonomous Intelligence', 'Define what a role can handle alone and when it should ask for help.', 'intelligence'],
  ['Lightning-Fast Execution', 'Move repetitive checks out of the queue so your team can focus on exceptions.', 'velocity'],
  ['Enterprise Control', 'Choose who reviews a draft before it reaches a customer.', 'control'],
  ['Adaptive Automation', 'Change the routing rules as your teams and tools evolve.', 'flexibility'],
  ['Continuous Productivity', 'Plan for after-hours enquiries with clear rules for the morning handoff.', 'clock'],
  ['Intelligent Decision Support', 'Trace each recommendation back to the records behind it.', 'signal'],
];

const solutions = [
  ['Business Automation', 8, 'Move requests to the right desk.', 'Give each new request an owner and a due date. Track the handoff without chasing updates.', 'workflow', 'Request #208', ['Intake received', 'Category matched', 'Assigned to operations']],
  ['Sales and Lead Generation', 1, 'Spend less time checking leads.', 'See why a company fits your criteria and which details need verification before outreach.', 'search', 'Prospect review', ['Cedar Works|Verified', 'North Mill|Review', 'Lake Studio|Verified']],
  ['Customer Support', 2, 'Give your team a head start on replies.', 'Answer routine questions from approved material and pass exceptions to a specialist with context.', 'messages-square', 'Support inbox', ['Can I change my delivery?', 'Draft · Please share your order ID.', 'Waiting for review']],
  ['Marketing', 4, 'Keep campaigns on schedule.', 'Turn a single brief into a content calendar with drafts ready for your team to edit.', 'send', 'Launch calendar', ['MON|Product teaser', 'WED|Launch email', 'FRI|Follow-up']],
  ['HR and Recruitment', 5, 'Keep interviews organized.', 'Coordinate times and prepare reminders while your hiring team makes every selection decision.', 'calendar-clock', 'Interview schedule', ['09:00|Welcome call', '10:30|Panel interview', '14:00|Team debrief']],
  ['Data Analytics', 6, 'Spot changes before the weekly meeting.', 'Bring activity into one view and see which days deserve a closer look.', 'chart-no-axes-column', 'Completed tasks', ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']],
  ['Executive Assistance', 0, 'Start the day with a clear agenda.', 'Collect open decisions, meeting notes and follow-ups in a short morning brief.', 'list-checks', 'Morning brief', ['Review the budget draft', 'Confirm supplier dates', 'Prepare board notes']],
];

const steps = [
  ['Create your AIKRA account.', 'Start with a consultation. We’ll agree on access and help set up your workspace as part of onboarding.', 'contact-round', 'Account setup', ['Company profile', 'Workspace access']],
  ['Choose your AI employee.', 'Pick a role and show us a good example of the result you expect. Together we define its tools and limits.', 'users', 'Role selection', ['ATLAS · Sales', 'NOVA · Support', 'ORION · Operations']],
  ['Assign tasks and activate autonomous workflows.', 'Test on sample requests and approve the handoff rules before your managed workflow goes live.', 'workflow', 'Workflow test', ['Receive enquiry', 'Draft reply', 'Send for approval']],
];

const integrations = [
  ['Request form', 'send', 'Available', 'The consultation form sends your request to AIKRA for review.'],
  ['Admin inbox', 'lock-keyhole', 'Available', 'Authorized AIKRA staff can review requests in a protected dashboard.'],
  ['Email', 'messages-square', 'Potential', 'Discuss a connection for drafting replies. Mailbox access requires separate approval.'],
  ['Calendar', 'calendar-days', 'Potential', 'Explore availability checks with your team. This form cannot book appointments.'],
  ['CRM', 'users', 'Potential', 'Define how a reviewed prospect could be added to a customer record.'],
  ['Team chat', 'message-square', 'Potential', 'Plan which exceptions should reach a shared team channel.'],
];

const plans = [
  ['Pilot', 'Test one task', 'A single workflow, sample inputs and a review of the results.'],
  ['Team', 'Connect a department', 'Multiple handoffs, shared instructions and ongoing adjustments.'],
  ['Enterprise', 'Coordinate across teams', 'Custom access requirements, integration planning and a staged rollout.'],
];

const orb = (index = 0) => `<span aria-hidden="true" class="orb tone-${index}"><img loading="lazy" src="/intelligence.webp" alt="" width="800" height="800"></span>`;
const heading = (label, title, body = '') => `<div class="lead-in"><div class="eyebrow">${label}</div><h2>${title}</h2>${body ? `<p>${body}</p>` : ''}</div>`;
const request = (label, topic = '') => `<button class="btn glow" data-book="${topic}"${topic ? ` aria-label="${label} · ${topic}"` : ''}>${label} ${i('arrow-up-right')}</button>`;
const line = (icon, text) => `<div class="line">${i(icon)}${text}</div>`;

function hero() {
  return `<section class="launch">
    <div class="atmosphere" aria-hidden="true"><div class="rays"></div><div class="dawn"></div><div class="planet"></div></div>
    <canvas id="cosmic" aria-hidden="true"></canvas>
    <div class="mission">
      <a href="#employees" class="pill">Explore AI Employees ${i('chevron-right')}</a>
      <h1>The Future of Work.<br>Powered by <span>AI Employees.</span></h1>
      <p>Intelligent digital employees that think, execute, automate, and scale your business around the clock.</p>
      <div class="launch-actions">${request('Get Started')}</div>
    </div>
  </section>`;
}

function dashboard() {
  const metrics = [['users', 'Active employees'], ['circle-check', 'Tasks completed'], ['clock-3', 'Hours saved'], ['workflow', 'Workflows']];
  return `<div class="lagoon">
    <div class="water" aria-hidden="true">
      <svg viewBox="0 0 1600 760" preserveAspectRatio="none" fill="none">
        <defs><linearGradient id="tide"><stop stop-color="#828282"/><stop offset=".26" stop-color="#f6f6f6"/><stop offset=".53" stop-color="#c5c5c5"/><stop offset="1" stop-color="#939393"/></linearGradient></defs>
        <g stroke="url(#tide)">${Array.from({length: 18}, (_, j) => `<path d="M-30 ${144 + j * 15} C405 ${-180 + j * 7},640 ${870 - j * 18},1030 ${468 + j * 6} S1430 ${182 - j * 10},1640 ${48 + j * 12}" stroke-width="${j === 7 ? 14 : 2}"/>`).join('')}</g>
      </svg>
    </div>
    <section id="dashboard" class="dashboard wrap" aria-label="AI workforce demonstration">
    <aside class="rail"><b>AIKRA</b>
      ${[['layout-dashboard', 'Overview', 'dashboard'], ['users', 'Employees', 'employees'], ['workflow', 'Workflows', 'solutions'], ['layers', 'Sources', 'sources'], ['settings', 'Setup', 'process']].map(([icon, title, id]) => `<a href="#${id}">${i(icon)}${title}</a>`).join('')}
      <div>Demo sources${line('send', 'Inbox')}${line('users', 'CRM')}${line('calendar-days', 'Calendar')}</div>
    </aside><div class="workbench"><div class="dash-row dash-head"><h2>${i('layout-dashboard')} Workforce overview</h2>
      <div class="dash-row"><span class="demo workspace-badge">Demo workspace</span><button class="motion-toggle" hidden aria-label="Pause motion">${i('pause')}</button></div>
    </div>
    <div class="metrics">${metrics.map(([icon, label], j) => `<button class="metric" aria-pressed="${j === 1}" data-series="${j}">
      <span>${i(icon)}${label}</span><strong>${['9', '1,284', '86h', '24'][j]}</strong>
      <svg viewBox="0 0 90 36" aria-hidden="true"><path d="${['M1 33H15V26H42V18H60V11H73V4H89', 'M1 32L12 23L20 29L32 16L41 20L52 9L69 17L80 5L89 8', 'M1 32Q14 28 20 21T38 22T56 14T73 11L89 2', 'M1 33L18 21L29 26L45 12L64 21L75 6L89 3'][j]}"/></svg>
    </button>`).join('')}</div>
    <div class="dashgrid">
      <div class="pane"><div class="dash-row"><h3>Performance</h3><select aria-label="Graph period" id="period"><option>Last 7 days</option><option>Last 4 weeks</option></select></div>
        <output id="reading" aria-live="polite">Tasks completed</output>
        <div id="plot"></div>
      </div>
      <div class="pane activity"><div class="dash-row"><h3>Employee activity</h3><span class="demo">Simulation</span></div>
        ${[[1, 'Checking sales leads'], [2, 'Drafting a reply'], [3, 'Preparing a report']].map(([n, title]) => `<div class="task">${orb(n)}<div><b>${roleData[n][0]}</b><p>${title}</p></div><span>Queued</span></div>`).join('')}
      </div>
    </div>
    <div class="dash-more"><div class="pane insight"><h3>${i('sparkles')} Insight</h3><p id="insight"></p></div>
      <div class="pane"><h3>By team</h3><div class="team-chart">${['Sales', 'Support', 'Ops', 'Inbox', 'Other'].map(name => `<span data-team="${name}">${name}</span>`).join('')}</div></div>
      <div class="pane"><h3>Task mix</h3>${['Research', 'Responses', 'Briefs'].map((name, j) => `<div class="mix">${name} · ${[54, 32, 14][j]}%<div class="meter"></div></div>`).join('')}</div>
    </div><div class="connections">${i('layers')} Connected applications · Demo <span>Inbox</span><span>CRM</span><span>Calendar</span></div></div>
  </section></div>`;
}

function advantages() {
  return `<section id="advantage" class="band">${heading('The AIKRA advantage', 'What sets AIKRA apart', 'Built around the work your team does every day.')}
    <div class="adv-grid">${features.map(([name, desc, art]) => `<article class="benefit surface">
      <div class="drawing ${art}" aria-hidden="true">${art === 'clock' ? i('clock-3') : art === 'signal' ? '<div class="bars3d">' + '<b></b>'.repeat(12) + '</div>' : drawings[art]}</div>
      <div class="caption"><h3>${name}</h3><p>${desc}</p></div>
    </article>`).join('')}
    <article class="invite surface"><h3>Ready to<br>get started?</h3><p>Bring us the task you want to hand off.</p>${request('Get Started')}<a href="#contact" class="btn secondary">Get in touch</a></article></div>
  </section>`;
}

function marketplace() {
  return `<section class="band" id="employees">${heading('AI Employees', 'Meet your workforce.', 'Explore nine role concepts. Request a deployment consultation to check feasibility, permissions and pricing for your team.')}
    <div class="exhibit">
        <canvas id="kinetic" aria-hidden="true"></canvas>
        <div class="exhibit-bar">
          <div class="exhibit-name" aria-live="polite" aria-atomic="true"><b>${roleData[0][0]}</b><span>${roleData[0][1]}</span></div>
          <div class="exhibit-tools">
            <button data-direction="-1" aria-label="Previous AI employee">${i('arrow-left')}</button>
            <span class="exhibit-count">01</span><span class="total"> / 09</span>
            <button data-direction="1" aria-label="Next AI employee">${i('arrow-right')}</button>
          </div>
        </div>
      </div>
    <div class="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-3">${roleData.map(([name, role, desc], n) => `<div class="col"><article class="employee surface">
      <div class="identity">${orb(n)}<div><h3>${name}</h3><b>${role}</b></div></div>
      <p>${desc}</p>${request('Request deployment', `${name} · ${role}`)}
    </article></div>`).join('')}</div>
    <a class="textlink" href="/services">Explore our managed services ${i('arrow-right')}</a>
  </section>`;
}

function products() {
  return `<section class="band" id="solutions">${heading('Solutions', 'See a workflow in action', 'Explore seven examples of how an AI employee could support your team.')}
    <div class="choices" hidden>${solutions.map(([name], idx) => `<button id="tab-${idx}" aria-controls="solution-${idx}">${name}</button>`).join('')}</div>
    ${solutions.map(([name, n, title, body, icon, tab, rows], j) => `<article id="solution-${j}" class="surface product layout-${j}">
      <div><div class="identity">${orb(n)}${roleData[n][0]} / ${name}</div><h3>${title}</h3><p>${body}</p>${request('Discuss this workflow', name)}</div>
      <div class="product-ui"><div class="ui-rail"><b>AIKRA</b>${(j === 4 ? ['Welcome', 'Interview', 'Debrief'] : ['Intake', 'Review', 'Output']).map(step => `<span>${step}</span>`).join('')}</div>
      <div class="mock"><div class="dash-row"><b>${i(icon)} ${tab}</b><span class="demo">Demo</span></div>
        <div class="records-ui">${previewRows(rows, j)}</div>
        <button class="advance">${i('play')} Step through</button><output aria-live="polite"></output></div></div>
    </article>`).join('')}
    ${industries()}
  </section>`;
}

function previewRows(rows, j) {
  if (j === 1) return [
    ['search', 'Find a lead', 'Cedar Works'],
    ['file-text', 'Check fit', 'Market matched'],
    ['users', 'Assign review', 'Sales desk'],
  ].map(([icon, title, body]) => `<div>${i(icon)}<b>${title}</b><span>${body}</span></div>`).join('');
  if (j === 4) return rows.map((row, k) => {
    const [time, event] = row.split('|');
    return `<div>${k === 1 ? orb(5) : i(k ? 'messages-square' : 'calendar-clock')}<b>${event}</b><span>${time} · ${['Remote', 'Design team', 'Hiring team'][k]}</span></div>`;
  }).join('');
  return rows.map((item, k) => {
    const [key, value] = item.split('|');
    return `<div>${j === 5 ? `<b>${[12, 25, 16, 20, 32][k]}</b>` : j === 6 ? i('circle-check') : ''}${key}${value ? `<span>${value}</span>` : ''}</div>`;
  }).join('');
}

const lens = (symbol = 'AIKRA') => `<div class="lens" aria-hidden="true"><strong>${symbol}</strong></div>`;

function platform() {
  const uses = [
    ['Sales', 'ATLAS', 'Check a company against my criteria', 'Lead shortlist prepared'],
    ['Support', 'NOVA', 'Summarize this conversation', 'Handoff prepared'],
    ['Operations', 'ORION', 'Find the overdue orders', 'Exceptions flagged'],
    ['Email', 'NEXUS', 'Outline my morning priorities', 'Daily brief prepared'],
  ];
  return `<section class="band" id="platform">
    ${heading('Capabilities', 'How AI employees work', 'Explore the tasks, instructions and data behind a role.')}
    <div class="platform-grid">
      <nav aria-label="Employee capabilities">${[['usage', 'Usage', 'panel-left'], ['technology', 'Technology', 'zap'], ['sources', 'Data', 'layers']].map(([id, name, icon]) => `<a href="#${id}">${i(icon)} ${name}</a>`).join('')}</nav>
      <div class="stack">
        <article id="usage" class="platform-card surface">
          <div><h3>A role for each task</h3><p>Choose a team to preview a request and its result.</p>
            <div class="chips">${uses.map(([name, agent, prompt, result], n) => `<button aria-pressed="${n === 0}" data-agent="${agent}" data-query="${prompt}" data-result="${result}">${name}</button>`).join('')}</div>
            <a class="textlink" href="#employees">Explore roles ${i('arrow-right')}</a>
          </div>
          <div class="usage-demo">
            <div class="sample-tile">${i('workflow')} Routing</div><div class="sample-tile">${i('search')} Research</div>
            <div class="sample-tile" role="status"><b id="agent">ATLAS</b> · Demo<div class="meter"></div><span id="result">${uses[0][3]}</span></div>
            <div class="query">${orb()}<span id="query">${uses[0][2]}</span></div>
          </div>
        </article>
        <article id="technology" class="platform-card surface">
          <div><h3>Intelligence with boundaries</h3><p>We define the instructions, approved tools and decisions that need a human reviewer before testing an AI employee.</p>
            <div class="chips"><span>Context</span><span>Task rules</span><span>Human review</span></div>
            <a class="textlink" href="#process">Explore setup ${i('arrow-right')}</a>
          </div>${lens()}
        </article>
        <article id="sources" class="platform-card surface">
          <div><h3>Connected data sources</h3><p>Bring approved records together. Each potential connection needs separate setup and authorization.</p>
            <div class="chips"><span>Documents</span><span>CRM</span><span>Inbox</span></div>
            <a class="textlink" href="#integrations">Check availability ${i('arrow-right')}</a>
          </div>
          <div class="source-tree" aria-hidden="true"><div>${['file-text', 'users', 'calendar-days', 'send', 'messages-square', 'globe'].map(i).join('')}</div>
            <svg viewBox="0 0 300 100">${[15, 69, 123, 177, 231, 285].map(x => `<path d="M${x} 0 C${x} 65 150 24 150 95"/>`).join('')}</svg>
            ${lens('')}
          </div>
        </article>
      </div>
    </div>
  </section>`;
}

function industries() {
  return `<div class="industries">${[
    ['headset', 'Healthcare', 'Organize routine front-desk enquiries for staff review.'],
    ['send', 'Marketing', 'Prepare campaign briefs and a calendar of drafts.'],
    ['globe', 'Ecommerce', 'Route delivery questions to the right support team.'],
    ['workflow', 'Development', 'Summarize project updates and flag blockers.'],
  ].map(([icon, title, body]) => `<article>${i(icon)}<h3>${title}</h3><p>${body}</p></article>`).join('')}</div>`;
}

function stageArt(n) {
  if (!n) return `<div class="sign-in stage-art">${lens()}<div class="stage-row"><span>alex@example.com</span>${i('check')}</div>
    <div class="stage-row">${i('lock-keyhole')} Sign-in preview</div></div>`;
  if (n === 1) return `<div class="select-demo stage-art">${lens('')}
    ${[1, 2, 3].map(j => `<button class="stage-row" aria-pressed="${j === 1}" data-pick="${roleData[j][0]}">${orb(j)} ${roleData[j][0]}</button>`).join('')}
    <output class="stage-row" id="picked">ATLAS selected</output></div>`;
  return `<div class="config-demo stage-art"><div class="config">
    <div class="dash-row"><b id="configured">ATLAS</b><span class="demo">Demo</span></div>
    <div class="chips"><button aria-pressed="true" data-mode="Prompt">Prompt</button><button aria-pressed="false" data-mode="Automatic">Automatic</button></div>
    <p id="instruction">Check the latest lead list on request.</p>
    <button class="stage-row" id="activate">${i('play')} Run simulation</button>
    <output id="simulation" aria-live="polite"></output>
  </div></div>`;
}

function processSection() {
  return `<section id="process" class="band">
    ${heading('How it works', 'Three steps to launch', 'A guided setup with the AIKRA team. Try the onboarding simulation below.')}
    <nav class="progress-dots" aria-label="Onboarding steps">${steps.map(([title], j) => `<a href="#step-${j}" aria-label="${title}">0${j + 1}.<i></i></a>`).join('')}</nav>
    <div class="steps">${steps.map(([title, body], n) => `<article id="step-${n}" class="stage">
      <div class="stage-copy"><span class="demo">Step 0${n + 1} · Preview</span><h3>${title}</h3><p>${body}</p>
        ${n === 0 ? line('check', 'Guided account setup') + line('check', 'Agree on access and responsibilities') : n === 1 ? line('check', 'Select a role in the demo') + line('check', 'Define its handoff rules') : line('check', 'Choose a trigger and preview the task') + request('Discuss deployment', 'ATLAS deployment')}
      </div>
      ${stageArt(n)}
    </article>`).join('')}</div>
  </section>`;
}

// Publish customer quotes only after verifying their source and permission to use them.
const testimonials = [];
const samples = [
  ['NOVA', 'Support', 'A customer asked to move a delivery to Friday. The order is already in transit. Please check with dispatch before promising a new date.', 2],
  ['ORION', 'Operations', 'Two installations are waiting on supplier dates. The project lead can confirm the crew schedule once purchasing updates both records.', 3],
  ['NEXUS', 'Executive assistance', 'Your supplier review starts at ten. The new proposal changes delivery dates. Bring the current schedule so you can compare the two.', 0],
];
function stories() {
  const verified = testimonials.length > 0;
  const items = verified ? testimonials : samples;
  return `<section id="stories" class="band">
    ${verified ? heading('Testimonials', 'From our customers') : heading('Sample work', 'What lands on your desk', 'Fictional handoff notes from three example roles.')}
    <div class="samples">${items.map(([name, role, quote, index], j) => `<figure class="sample surface" ${j ? 'hidden' : ''}>${orb(index)}
      <div><blockquote>${quote}</blockquote><figcaption>${name} · ${role}</figcaption></div>
    </figure>`).join('')}</div>
    <div class="sample-controls"><button aria-label="Previous example">${i('arrow-left')}</button><output id="sample-page">1 / ${items.length}</output><button aria-label="Next example">${i('arrow-right')}</button></div>
  </section>`;
}


function securitySection() {
  return `<section id="security" class="band duet">
    <div class="layers" aria-hidden="true"><i></i><i></i><i></i><i>${i('shield-check')}</i></div>
    <div>${heading('Security', 'Multilayer security', 'AIKRA limits who can access consultation details. We agree on security requirements for each client workflow separately.')}
      ${line('lock-keyhole', 'Encrypted request storage in production')}${line('shield-check', 'Two-factor sign-in for administrators')}${line('timer', 'Request limits on public submissions')}
      <a class="textlink" href="/privacy">Read the privacy notice ${i('arrow-right')}</a>
    </div>
  </section>`;
}

function ecosystem() {
  return `<section id="integrations" class="band duet">
    <div>${heading('Integrations', 'Where your tools fit.', 'Select a connection to see what works here and what needs a custom setup.')}
      <p id="connection" aria-live="polite">${integrations[0][2]} · ${integrations[0][3]}</p>${request("Ask about integrations", "Integration setup")}
    </div>
    <div class="network">
      <svg aria-hidden="true" viewBox="0 0 400 360" preserveAspectRatio="none"><path d="M-50 180H335V90H65V270H335V180M200 90V270"/></svg>

      ${integrations.map(([name, icon, state, text], n) => `<button aria-pressed="${n === 0}" data-info="${state} · ${text}">${i(icon)}${name}<span>${state}</span></button>`).join('')}
    </div>
  </section>`;
}

function pricing() {
  return `<section class="band" id="pricing">${heading('Pricing', 'Choose a starting point.', 'Your quote depends on task volume, integrations and the level of support you need. These are example scopes for a custom plan.')}
    <div class="row row-cols-1 row-cols-md-3 g-3">${plans.map(([name, title, desc]) => `<div class="col">
      <article class="plan surface"><div class="eyebrow">${name}</div><h3>${title}</h3><p>${desc}</p><b>Custom quote</b>${request('Request pricing', `${name} pricing`)}</article>
    </div>`).join('')}</div>
  </section>`;
}

export function home(questions) {
  return `${hero()}${dashboard()}<div class="wrap">
    <section class="band duet about" id="about">
      <div><h2>We build AI employees for the work behind every customer conversation, follow-up and weekly report. <span>Your team sets the rules and makes the decisions.</span></h2>
        <a class="textlink" href="/services">About AIKRA ${i('arrow-right')}</a></div>
      ${lens(i('zap') + 'Intelligence')}
    </section>
    ${advantages()}${platform()}${marketplace()}${products()}${processSection()}${securitySection()}${pricing()}${stories()}
    <section id="faq" class="band">${heading('FAQ', 'Questions about AIKRA')}
      <div>${questions.map(([q, a]) => `<details><summary>${q}${i('plus')}</summary><p>${a}</p></details>`).join('')}</div>
    </section>${ecosystem()}
  </div>`;
}
