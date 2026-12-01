import { ScratchVoice, Beat, setMuted, isMuted, audio } from './audio';

const TAU = Math.PI * 2;
const REV = 1.8; // seconds per revolution at 33 1/3 rpm
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

type Opts = { svg: SVGSVGElement; platter: SVGGElement; cx: number; cy: number; r: number; motor: boolean; onTick?: (rate: number) => void };

// A record you can grab. The platter angle follows the pointer while held;
// when released, the motor (if on) pulls it back up to speed.
export class Platter {
  angle = 0;
  rate = 0; // revolutions per REV seconds (1 = normal)
  motor: boolean;
  pitch = 0;
  held = false;
  private last = 0;
  private lastPointer = 0;
  private voice = new ScratchVoice();
  private o: Opts;
  constructor(o: Opts) {
    this.o = o;
    this.motor = o.motor;
    this.rate = o.motor && !reduce ? 1 : 0;
    o.platter.addEventListener('pointerdown', (e) => this.down(e));
    window.addEventListener('pointermove', (e) => this.move(e));
    window.addEventListener('pointerup', () => this.up());
    window.addEventListener('pointercancel', () => this.up());
    requestAnimationFrame((t) => this.frame(t));
  }
  private pAngle(e: PointerEvent) {
    const pt = this.o.svg.createSVGPoint();
    pt.x = e.clientX; pt.y = e.clientY;
    const m = this.o.svg.getScreenCTM();
    if (!m) return 0;
    const p = pt.matrixTransform(m.inverse());
    return Math.atan2(p.y - this.o.cy, p.x - this.o.cx);
  }
  private down(e: PointerEvent) {
    e.preventDefault();
    this.held = true;
    this.lastPointer = this.pAngle(e);
    this.o.svg.classList.add('is-grab');
    this.voice.start();
  }
  private move(e: PointerEvent) {
    if (!this.held) return;
    const a = this.pAngle(e);
    let d = a - this.lastPointer;
    if (d > Math.PI) d -= TAU;
    if (d < -Math.PI) d += TAU;
    this.lastPointer = a;
    this.angle += d;
    this.pending += d;
  }
  private pending = 0;
  private up() {
    if (!this.held) return;
    this.held = false;
    this.o.svg.classList.remove('is-grab');
    this.voice.stop();
  }
  private frame(t: number) {
    const dt = Math.min(0.05, (t - (this.last || t)) / 1000);
    this.last = t;
    if (this.held) {
      // rate from how far the hand moved the record this frame
      const inst = dt > 0 ? this.pending / TAU / (dt / REV) : 0;
      this.rate += (inst - this.rate) * 0.5;
      this.pending = 0;
      this.voice.set(this.rate);
    } else {
      const target = this.motor && !reduce ? 1 + this.pitch : 0;
      this.rate += (target - this.rate) * Math.min(1, dt * (this.motor ? 4 : 1.6));
      this.angle += (this.rate * TAU * dt) / REV;
    }
    this.o.platter.setAttribute('transform', `rotate(${((this.angle * 180) / Math.PI) % 360} ${this.o.cx} ${this.o.cy})`);
    this.o.onTick?.(this.rate);
    requestAnimationFrame((t2) => this.frame(t2));
  }
}

export function initTurntables() {
  // Hero record: always spinning (unless reduced motion), scratchable, silent until grabbed.
  const rec = document.querySelector<SVGSVGElement>('[data-record]');
  const rp = rec?.querySelector<SVGGElement>('[data-platter]');
  if (rec && rp) new Platter({ svg: rec, platter: rp, cx: 150, cy: 150, r: 142, motor: true });

  const svg = document.querySelector<SVGSVGElement>('[data-turntable]');
  const pg = svg?.querySelector<SVGGElement>('[data-tt-platter]');
  if (!svg || !pg) return;

  const rpmOut = document.querySelector('[data-tt-rpm]');
  const pitchOut = document.querySelector('[data-tt-pitch]');
  const arm = svg.querySelector<SVGGElement>('[data-tt-arm]');
  const led = svg.querySelector('[data-tt-led]');
  const toggle = document.querySelector<HTMLButtonElement>('[data-tt-toggle]');
  const muteBtn = document.querySelector<HTMLButtonElement>('[data-tt-mute]');
  const fader = svg.querySelector<SVGRectElement>('[data-tt-fader]');
  const beat = new Beat();
  let lastLabel = '';
  const deck = new Platter({
    svg, platter: pg, cx: 200, cy: 200, r: 168, motor: false,
    onTick: (rate) => {
      const label = deck?.held ? 'scratching' : deck?.motor ? 'playing' : Math.abs(rate) > 0.02 ? 'slowing' : 'stopped';
      if (label !== lastLabel && rpmOut) { rpmOut.textContent = `33⅓ RPM · ${label}`; lastLabel = label; }
    },
  });

  const setPlaying = (on: boolean) => {
    deck.motor = on;
    if (on) { audio(); beat.start(); } else beat.stop();
    toggle?.setAttribute('aria-pressed', String(on));
    if (toggle) toggle.textContent = on ? 'Stop' : 'Start';
    if (arm) arm.style.transform = on ? 'rotate(0deg)' : 'rotate(-18deg)';
    led?.setAttribute('fill', on ? 'var(--goal)' : 'var(--ink-2)');
  };
  toggle?.addEventListener('click', () => setPlaying(!deck.motor));
  svg.querySelector('[data-tt-start]')?.addEventListener('click', () => setPlaying(!deck.motor));
  muteBtn?.addEventListener('click', () => {
    setMuted(!isMuted());
    muteBtn.setAttribute('aria-pressed', String(isMuted()));
    muteBtn.textContent = isMuted() ? 'Sound off' : 'Sound on';
  });

  // Pitch fader: drag up/down, ±8 %.
  if (fader) {
    let dragging = false;
    const setFromY = (clientY: number) => {
      const m = svg.getScreenCTM(); if (!m) return;
      const pt = svg.createSVGPoint(); pt.x = 0; pt.y = clientY;
      const y = Math.max(196, Math.min(336, pt.matrixTransform(m.inverse()).y));
      fader.setAttribute('y', String(y - 8));
      const p = -((y - 266) / 70) * 0.08;
      deck.pitch = p; beat.pitch = p;
      if (pitchOut) pitchOut.textContent = `pitch ${p >= 0 ? '+' : ''}${(p * 100).toFixed(1)}%`;
    };
    fader.addEventListener('pointerdown', (e) => { dragging = true; e.preventDefault(); });
    window.addEventListener('pointermove', (e) => dragging && setFromY(e.clientY));
    window.addEventListener('pointerup', () => (dragging = false));
  }

  // Type "drop" anywhere to start the beat.
  let buf = '';
  window.addEventListener('keydown', (e) => {
    const t = e.target as HTMLElement;
    if (t.closest('input, textarea, [contenteditable]') || e.metaKey || e.ctrlKey || e.altKey) return;
    buf = (buf + e.key.toLowerCase()).slice(-4);
    if (buf === 'drop') { setPlaying(true); buf = ''; }
  });
}
