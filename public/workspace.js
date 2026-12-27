// The workspace is a local simulation. No customer data is fetched.
const series = [
  [[4, 5, 5, 7, 8, 8, 9], [118, 154, 139, 215, 186, 207, 265], [8, 9, 13, 11, 16, 12, 17], [11, 15, 14, 18, 20, 21, 24]],
  [[5, 7, 8, 9], [701, 1038, 975, 1284], [47, 71, 66, 86], [9, 16, 21, 24]],
];
const metrics = [...document.querySelectorAll('.metric')];
const period = document.querySelector('#period');
const plot = document.querySelector('#plot');
const reading = document.querySelector('#reading');
let active = 1;

function renderGraph() {
  const month = period.selectedIndex === 1;
  const values = series[period.selectedIndex];
  const samples = values[active];
  const label = metrics[active].querySelector('span').textContent;
  const unit = active === 2 ? 'h' : '';
  metrics.forEach((button, j) => {
    const data = values[j];
    const value = j === 0 || j === 3 ? data.at(-1) : data.reduce((sum, n) => sum + n);
    button.querySelector('strong').textContent = value.toLocaleString('en-US') + (j === 2 ? 'h' : '');
    button.setAttribute('aria-pressed', String(j === active));
  });
  const max = Math.max(...samples);
  const low = Math.min(...samples);
  document.getElementById('insight').textContent = label + ' ranged from ' + low + unit + ' to ' + max + unit + ' across the ' + (month ? 'last four weeks.' : 'last seven days.');
  const coords = samples.map((n, j) => [500 * j / (samples.length - 1), 145 - 130 * n / max]);
  let path = 'M' + coords[0];
  for (let j = 1; j < coords.length; j++) {
    const [x, y] = coords[j];
    const [prev, oldY] = coords[j - 1];
    const mid = (x + prev) / 2;
    path += ' C' + mid + ' ' + oldY + ' ' + mid + ' ' + y + ' ' + x + ' ' + y;
  }
  plot.innerHTML = '<svg aria-hidden="true" viewBox="0 0 500 145" preserveAspectRatio="none">' +
  '<defs><linearGradient id="area" x2="0" y2="1"><stop stop-color="#cccccc" stop-opacity=".5"/><stop offset="1" stop-color="#cccccc" stop-opacity="0"/></linearGradient></defs>' +
  '<path d="' + path + ' V145 H0 Z" fill="url(#area)"/><path d="' + path + '" pathLength="1" fill="none" stroke="#ededed" stroke-width="2.5"/></svg>';
  const markers = coords.map(([x, y], j) => {
    const button = document.createElement('button');
    const day = month ? 'W' + (j + 1) : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][j];
    button.textContent = day;
    button.style.left = x / 5 + '%';
    button.style.setProperty('--y', y + 'px');
    const description = label + ' · ' + day + ' · ' + samples[j] + unit;
    button.setAttribute('aria-label', description);
    button.onclick = button.onpointerenter = button.onfocus = () => {
      reading.textContent = description;
      markers.forEach(marker => marker.setAttribute('aria-pressed', String(marker === button)));
    };
    plot.append(button);
    return button;
  });
  markers.at(-1).click();
}
metrics.forEach((button, j) => button.onclick = () => {
  active = j;
  renderGraph();
});
period.onchange = renderGraph;
renderGraph();

const apps = document.querySelectorAll('[data-info]');
apps.forEach(button => button.onclick = () => {
  apps.forEach(other => other.setAttribute('aria-pressed', String(button === other)));
  document.getElementById('connection').textContent = button.dataset.info;
});

const tasks = [...document.querySelectorAll('.task')];
let index = 0;
function advance() {
  tasks.forEach((task, j) => {
    const phase = (index + tasks.length - j) % tasks.length;
    task.classList.toggle('running', phase === 0);
    task.lastElementChild.textContent = ['Running', 'Complete', 'Queued'][phase];
  });
  index++;
}
advance();
let timer;
const dashboard = document.getElementById('dashboard');
function syncActivity() {
  clearInterval(timer);
  if (!document.hidden && !document.documentElement.classList.contains('still') && dashboard.classList.contains('in-view')) {
    timer = setInterval(advance, 3500);
  }
}
document.addEventListener('visibilitychange', syncActivity);
new MutationObserver(syncActivity).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
new MutationObserver(syncActivity).observe(dashboard, { attributes: true, attributeFilter: ['class'] });

syncActivity();

// The platform controls switch local examples. The form is the only submit action.
const byId = id => document.getElementById(id);
function choose(attribute, onChange) {
  const buttons = document.querySelectorAll('[data-' + attribute + ']');
  buttons.forEach(button => button.addEventListener('click', () => {
    buttons.forEach(other => other.setAttribute('aria-pressed', String(button === other)));
    onChange(button.dataset);
  }));
}

choose('agent', ({ agent, query, result }) => {
  byId('agent').textContent = agent;
  byId('query').textContent = query;
  byId('result').textContent = result;
  document.querySelectorAll('.sample-tile .meter').forEach(el => el.getAnimations().forEach(a => {
    a.currentTime = 0;
    a.play();
  }));
});

const sections = document.querySelectorAll('.platform-card');
const links = document.querySelectorAll('.platform-grid nav a');
const activeSection = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    links.forEach(link => {
      if (link.hash === '#' + entry.target.id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
}, { rootMargin: '-24% 0px -48% 0px' });
sections.forEach(card => activeSection.observe(card));

document.querySelectorAll('.product-ui').forEach(panel => {
  const rows = panel.querySelectorAll('.records-ui>div');
  const trail = panel.querySelectorAll('.ui-rail span');
  let step = -1;
  panel.querySelector('.advance').onclick = () => {
    step = (step + 1) % rows.length;
    rows.forEach((row, j) => row.classList.toggle('selected', j === step));
    trail.forEach((item, j) => item.classList.toggle('selected', j === Math.round(2 * step / (rows.length - 1))));
    panel.querySelector('output').textContent = (step + 1) + ' / ' + rows.length;
  };
});

const prompts = {
  ATLAS: ['Check new sales leads', 'Shortlist ready for review'],
  NOVA: ['Draft a reply to the latest enquiry', 'Reply awaiting approval'],
  ORION: ['Review open orders', 'Order report ready'],
};
let selected = 'ATLAS';
let automatic = false;
let running;
function configure() {
  clearTimeout(running);
  byId('activate').disabled = false;
  byId('simulation').textContent = '';
  byId('configured').textContent = selected;
  byId('picked').textContent = selected + ' selected';
  byId('instruction').textContent = prompts[selected][0] + (automatic ? ' every morning.' : ' on request.');
  document.querySelector('#step-2 [data-book]').dataset.book = selected + ' deployment · ' + byId('instruction').textContent;
}
choose('pick', ({ pick }) => {
  selected = pick;
  configure();
});
choose('mode', ({ mode }) => {
  automatic = mode === 'Automatic';
  configure();
});
configure();
byId('activate').onclick = () => {
  byId('activate').disabled = true;
  byId('simulation').textContent = 'Running sample task…';
  running = setTimeout(() => {
    byId('simulation').textContent = prompts[selected][1] + ' · Demo';
    byId('activate').disabled = false;
  }, document.documentElement.classList.contains('still') ? 0 : 1150);
};

let current = 0;
const samples = document.querySelectorAll('.sample');
document.querySelectorAll('.sample-controls button').forEach((button, j) => {
  button.onclick = () => {
    current = (current + (j ? 1 : -1) + samples.length) % samples.length;
    samples.forEach((sample, index) => { sample.hidden = current !== index; });
    byId('sample-page').textContent = (current + 1) + ' / ' + samples.length;
  };
});
