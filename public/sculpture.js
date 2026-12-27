// Each role has a different path for the same stack of polished metal fins.
// Project circles perpendicular to the path into ellipses and paint back to front.
const TAU = Math.PI * 2;
const { cos, sin, hypot } = Math;

// Harmonics, excursion, depth, tube width, initial rotation.
const forms = [
  [2, 3, .47, .84, .46, -.32],
  [1, 3, .23, .72, .43, .6],
  [2, 5, .38, .68, .32, -.28],
  [1, 2, .15, .75, .56, .7],
  [2, 3, .64, .6, .35, 1.1],
  [1, 4, .25, .43, .38, .25],
  [3, 4, .46, .71, .33, -.22],
  [1, 5, .23, .38, .44, .42],
  [2, 1, .52, .57, .37, -.84],
];

function curve(index, t) {
  const [loops, folds, excursion, depth, width, phase] = forms[index];
  const angle = loops * t + phase;
  const radius = 1 + excursion * cos(folds * t);
  return [radius * cos(angle), radius * sin(angle), depth * sin(folds * t),
    width * (1 - .14 * cos(folds * t + .6))];
}

export function createSculpture(canvas) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const count = 204;
  const points = Array.from({ length: count }, (_, i) => ({ i }));
  const order = points.slice();
  const paths = forms.map((_, index) => points.map(({ i }) => curve(index, TAU * i / count)));
  let path = paths[0], from = path, next = path, progress = 1;
  let x = 0, y = 0, targetX = 0, targetY = 0, time = 0, width = 0, last = 0;
  const area = canvas.closest('.exhibit');
  const label = area.querySelector('.exhibit-name');
  const controls = area.querySelectorAll('[data-direction]');
  const names = [...document.querySelectorAll('.employee h3')];
  const roles = [...document.querySelectorAll('.employee .identity b')];
  let current = 0;
  let slowFrames = 0;
  let lightweight = false;

  function render(ctx, path, width) {
    if (!width) return;
    const spin = time * .11;
    const a = .38 + .21 * sin(spin * 1.3) + y * .38;
    const b = -.2 + .31 * sin(spin * .87) + x * .45;
    const c = spin - .14;
    const ca = cos(a), sa = sin(a), cb = cos(b), sb = sin(b), cc = cos(c), sc = sin(c);
    let left = Infinity, right = -Infinity, top = Infinity, bottom = -Infinity;
    for (const p of points) {
      const [u, v, w, r] = path[p.i];
      const h = v * ca - w * sa;
      const d = v * sa + w * ca;
      const k = u * cb - d * sb;
      p.z = u * sb + d * cb;
      const perspective = 8 / (8 - p.z);
      p.x = (k * cc - h * sc) * perspective;
      p.y = (k * sc + h * cc) * perspective;
      p.r = r * perspective;
      left = Math.min(left, p.x - p.r);
      right = Math.max(right, p.x + p.r);
      top = Math.min(top, p.y - p.r);
      bottom = Math.max(bottom, p.y + p.r);
    }
    const scale = width * .945 / Math.max(right - left, bottom - top);
    const ox = (width - (left + right) * scale) / 2;
    const oy = (width - (top + bottom) * scale) / 2;
    ctx.clearRect(0, 0, width, width);
    ctx.save();
    ctx.setTransform(scale, 0, 0, scale, ox, oy);
    order.sort((p, q) => p.z - q.z);
    for (const p of order) {
      const prev = points[(p.i + count - 1) % count];
      const after = points[(p.i + 1) % count];
      const dx = after.x - prev.x, dy = after.y - prev.y, dz = after.z - prev.z;
      const tilt = Math.abs(dz) / (hypot(dx, dy, dz) || 1);
      const angle = Math.atan2(dy, dx) + Math.PI / 2;
      const shade = Math.min(1, Math.max(.12, .67 + p.z * .29 - p.y * .11));
      const extent = p.r * .91;
      const light = ctx.createLinearGradient(p.x - extent, p.y - extent * .42, p.x + extent, p.y + extent * .42);
      light.addColorStop(0, '#6c3814');
      light.addColorStop(.19, '#ffffff');
      light.addColorStop(.34, '#ffb52c');
      light.addColorStop(.52, '#13337d');
      light.addColorStop(.75, '#007bff');
      light.addColorStop(1, '#c9eaff');
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.r, Math.max(.018, p.r * tilt), angle, 0, TAU);
      ctx.fillStyle = '#070d1b';
      ctx.fill();
      ctx.globalAlpha = shade;
      ctx.strokeStyle = light;
      ctx.lineWidth = width <= 144 ? .033 : .011 + .006 * shade;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  // Reuse the sculpture geometry for the smaller role portraits. Draw each form just once.
  function finish() {
    canvas.getAnimations().filter(a => a.id === 'switch-role').forEach(a => a.cancel());
    if (progress === 1) return;
    progress = 1;
    path = next;
    render(ctx, path, width);
  }

  function advance(now) {
    if (!area.classList.contains('in-view') || document.hidden) return;
    const elapsed = Math.min(50, now - last);
    if (elapsed < 14) return;
    last = now;
    // Switch to a composited spin when sustained redraws miss the frame budget.
    if (!lightweight) {
      slowFrames = elapsed > 32 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
      if (slowFrames >= 6) {
        lightweight = true;
        canvas.classList.add('spin');
      }
    }
    if (lightweight) {
      if (progress < 1) finish();

      if (Math.abs(targetX - x) + Math.abs(targetY - y) > .002) {
        x += (targetX - x) * .085;
        y += (targetY - y) * .085;
        canvas.style.translate = (1.7 * x) + '% ' + (1.7 * y) + '%';
      }
      return;
    }
    time += elapsed / 1000;
    x += (targetX - x) * .065;
    y += (targetY - y) * .065;
    if (progress < 1) {
      progress = Math.min(1, progress + elapsed / 1100);
      const t = .5 - .5 * cos(progress * Math.PI);
      path = from.map((point, j) => point.map((v, k) => v + (next[j][k] - v) * t));
    }
    render(ctx, path, width);
  }

  for (const button of controls) button.onclick = () => {
    current = (current + Number(button.dataset.direction) + names.length) % names.length;
    label.querySelector('b').textContent = names[current].textContent;
    label.querySelector('span').textContent = roles[current].textContent;
    area.querySelector('.exhibit-count').textContent = String(current + 1).padStart(2, '0');
    from = path;
    next = paths[current];
    progress = 0;
    if (lightweight && !document.documentElement.classList.contains('still')) {
      finish();
      canvas.animate([{ opacity: .38 }, { opacity: 1 }], { duration: 480, easing: 'ease-out', id: 'switch-role' });
    } else if (document.documentElement.classList.contains('still') || !window.gsap) {
      progress = 1;
      path = next;
      render(ctx, path, width);
    }
  };
  area.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch') return;
    const rect = canvas.getBoundingClientRect();
    targetX = Math.max(-1, Math.min(1, (event.clientX - rect.left) / rect.width * 2 - 1));
    targetY = (event.clientY - rect.top) / rect.height * 2 - 1;
  });
  area.addEventListener('pointerleave', () => { targetX = targetY = 0; });
  const resize = () => {
    const size = Math.min(600, Math.round(canvas.clientWidth * Math.max(1.25, devicePixelRatio)));
    if (width === size) return;
    canvas.width = canvas.height = width = size;
    render(ctx, path, width);
  };
  new ResizeObserver(resize).observe(canvas);
  resize();
  return { advance, finish };
}
