import { initGroove } from './groove';
import { initTurntables } from './turntable';

const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const behavior: ScrollBehavior = reduce ? 'auto' : 'smooth';

// ---------- theme ----------
function initTheme() {
  const btn = document.querySelector<HTMLButtonElement>('[data-theme-toggle]');
  const label = document.querySelector('[data-theme-label]');
  const meta = document.querySelector('meta[name="theme-color"]');
  const apply = (t: string) => {
    root.dataset.theme = t;
    const night = t === 'night';
    btn?.setAttribute('aria-pressed', String(night));
    btn?.setAttribute('aria-label', night ? 'Switch to day mode' : 'Switch to night mode');
    if (label) label.textContent = night ? 'night' : 'day';
    meta?.setAttribute('content', night ? '#0f1214' : '#eef1f3');
    document.dispatchEvent(new Event('themechange'));
  };
  apply(root.dataset.theme || 'night');
  btn?.addEventListener('click', () => {
    const next = root.dataset.theme === 'night' ? 'day' : 'night';
    try { localStorage.setItem('theme', next); } catch {}
    apply(next);
  });
}

// ---------- reveal on scroll ----------
function initReveal() {
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }),
    { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
  );
  document.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el));
}

// ---------- chapters + scrubber ----------
function initScrub() {
  const sections = [...document.querySelectorAll<HTMLElement>('[data-section]')];
  const stops = [...document.querySelectorAll<HTMLElement>('[data-stop]')];
  const fill = document.querySelector<HTMLElement>('[data-fill]');
  let tops: number[] = [];
  let current = 0;

  const measure = () => {
    const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    tops = sections.map((s) => s.getBoundingClientRect().top + scrollY);
    stops.forEach((st, i) => { st.style.left = `${Math.min(100, (tops[i] / max) * 100)}%`; });
    update();
  };
  const update = () => {
    const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    if (fill) fill.style.width = `${Math.min(100, (scrollY / max) * 100)}%`;
    const probe = scrollY + innerHeight * 0.4;
    let idx = 0;
    tops.forEach((t, i) => { if (t <= probe) idx = i; });
    if (scrollY >= max - 2) idx = sections.length - 1;
    current = idx;
    stops.forEach((st, i) => {
      st.classList.toggle('is-current', i === idx);
      st.classList.toggle('passed', i < idx);
      if (i === idx) st.setAttribute('aria-current', 'true'); else st.removeAttribute('aria-current');
    });
    sections.forEach((s, i) => s.classList.toggle('is-current', i === idx));
  };
  const go = (dir: number) => {
    const i = Math.max(0, Math.min(sections.length - 1, current + dir));
    sections[i].scrollIntoView({ behavior, block: 'start' });
  };
  document.querySelector('[data-go="prev"]')?.addEventListener('click', () => go(-1));
  document.querySelector('[data-go="next"]')?.addEventListener('click', () => go(1));
  window.addEventListener('keydown', (e) => {
    const t = e.target as HTMLElement;
    if (e.metaKey || e.ctrlKey || e.altKey || t.closest('input, textarea, select, [contenteditable]')) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
  });
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', measure);
  new ResizeObserver(measure).observe(document.body);
  measure();
}

// ---------- the trace: a line that drops off the hero record and runs down the gutter ----------
function initTrace() {
  const svg = document.querySelector<SVGSVGElement>('[data-trace]');
  const ink = svg?.querySelector<SVGPathElement>('[data-trace-ink]');
  const ghost = svg?.querySelector<SVGPathElement>('[data-trace-ghost]');
  const tip = svg?.querySelector<SVGCircleElement>('[data-trace-tip]');
  const start = document.querySelector<HTMLElement>('[data-trace-start]');
  const end = document.querySelector<HTMLElement>('[data-trace-end]');
  const main = document.getElementById('main');
  if (!svg || !ink || !ghost || !tip || !start || !main) return;
  const cps = [...document.querySelectorAll<HTMLElement>('[data-checkpoint]')];
  let samples: { l: number; y: number; x: number }[] = [];
  let total = 0;

  const build = () => {
    const mb = main.getBoundingClientRect();
    const H = main.scrollHeight;
    svg.setAttribute('width', String(mb.width));
    svg.setAttribute('height', String(H));
    svg.setAttribute('viewBox', `0 0 ${mb.width} ${H}`);
    const pos = (el: Element) => { const b = el.getBoundingClientRect(); return { x: b.left - mb.left + b.width / 2, y: b.top - mb.top + b.height / 2 }; };
    let s = pos(start);
    // On phones the text sits under the record, so leave from the record's left edge instead of its bottom.
    const rec = document.querySelector('[data-record]');
    if (rec && innerWidth <= 720) { const rb = rec.getBoundingClientRect(); s = { x: rb.left - mb.left, y: rb.top - mb.top + rb.height / 2 }; }
    const pts = cps.map(pos);
    if (!pts.length) return;
    const gx = pts[0].x;
    let d = `M${s.x} ${s.y}`;
    // fall from the record and curve into the gutter before the photo (if any), so the line never crosses it
    const via = document.querySelector('[data-trace-via]');
    const vy = via ? via.getBoundingClientRect().top - mb.top - 24 : pts[0].y - 120;
    const drop = Math.max(60, (vy - s.y) * 0.45);
    d += ` C ${s.x} ${s.y + drop}, ${gx} ${vy - drop}, ${gx} ${vy}`;
    pts.forEach((p, i) => {
      // a short waveform burst just above each checkpoint, like a needle hitting a track
      const y0 = p.y - 110, amp = 9;
      d += ` L ${gx} ${y0}`;
      for (let k = 1; k <= 12; k++) {
        const y = y0 + k * 6;
        const x = gx + Math.sin(k * 1.4) * amp * Math.sin((k / 12) * Math.PI) * (i % 2 ? -1 : 1);
        d += ` L ${x.toFixed(1)} ${y}`;
      }
      d += ` L ${gx} ${p.y}`;
    });
    const endY = end ? pos(end).y : H - 40;
    d += ` L ${gx} ${endY}`;
    ink.setAttribute('d', d);
    ghost.setAttribute('d', d);
    total = ink.getTotalLength();
    ink.style.strokeDasharray = `${total}`;
    samples = [];
    for (let l = 0; l <= total; l += 6) { const q = ink.getPointAtLength(l); samples.push({ l, x: q.x, y: q.y }); }
    draw();
  };
  const draw = () => {
    if (!samples.length) return;
    const mTop = main.getBoundingClientRect().top + scrollY;
    const target = scrollY - mTop + innerHeight * 0.62;
    let lo = 0, hi = samples.length - 1;
    // first sample whose y passes the target (path y is non-decreasing after the hero curve)
    while (lo < hi) { const mid = (lo + hi) >> 1; if (samples[mid].y < target) lo = mid + 1; else hi = mid; }
    const s = samples[Math.max(0, lo)];
    const len = scrollY < 4 ? Math.min(s.l, 60) : s.l;
    const q = len === s.l ? s : ink.getPointAtLength(len);
    ink.style.strokeDashoffset = `${total - len}`;
    tip.setAttribute('cx', String(q.x));
    tip.setAttribute('cy', String(q.y));
    cps.forEach((c) => c.classList.toggle('is-hit', c.getBoundingClientRect().top + scrollY - mTop < q.y + 1));
  };
  addEventListener('scroll', draw, { passive: true });
  new ResizeObserver(() => requestAnimationFrame(build)).observe(main);
  document.fonts?.ready.then(build);
  build();
}

// ---------- magnetic name: letters lift toward the pointer ----------
function initMagnetic() {
  const h = document.querySelector<HTMLElement>('[data-magnetic]');
  if (!h || reduce || matchMedia('(hover: none)').matches) return;
  const letters = [...h.querySelectorAll<HTMLElement>('.l')];
  h.addEventListener('pointermove', (e) => {
    letters.forEach((l) => {
      const b = l.getBoundingClientRect();
      const dx = e.clientX - (b.left + b.width / 2), dy = e.clientY - (b.top + b.height / 2);
      const f = Math.max(0, 1 - Math.hypot(dx, dy) / 160);
      l.style.transform = `translate(${dx * f * 0.06}px, ${-f * 10 + dy * f * 0.04}px)`;
    });
  });
  h.addEventListener('pointerleave', () => letters.forEach((l) => (l.style.transform = '')));
}

initTheme();
initReveal();
initScrub();
initTrace();
initMagnetic();
initGroove();
initTurntables();
