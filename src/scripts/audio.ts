// Everything here is synthesized in the browser: no audio files are downloaded.
// Browsers only allow sound after a click, tap or key press, so the context is created lazily.

let ctx: AudioContext | null = null;
let master: GainNode;
let fwdBuf: AudioBuffer;
let revBuf: AudioBuffer;
let noiseBuf: AudioBuffer;
let muted = false;

export function isMuted() { return muted; }
export function setMuted(m: boolean) {
  muted = m;
  if (ctx) master.gain.setTargetAtTime(m ? 0 : 0.8, ctx.currentTime, 0.02);
}

export function audio(): AudioContext | null {
  try {
    if (!ctx) {
      const AC = window.AudioContext || (window as any).webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.8;
      const comp = ctx.createDynamicsCompressor();
      master.connect(comp).connect(ctx.destination);
      buildBuffers(ctx);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

// A short vocal-ish "ahh" with a breathy attack: the classic thing to scratch.
function buildBuffers(c: AudioContext) {
  const sr = c.sampleRate;
  const len = Math.floor(sr * 1.8); // one revolution at 33 1/3 rpm
  fwdBuf = c.createBuffer(1, len, sr);
  const d = fwdBuf.getChannelData(0);
  let phase = 0;
  // two simple resonators to give the saw a vowel shape
  const res = (f: number, q: number) => {
    const w = (2 * Math.PI * f) / sr, r = Math.exp(-w / (2 * q));
    return { a1: -2 * r * Math.cos(w), a2: r * r, y1: 0, y2: 0 };
  };
  const f1 = res(750, 6), f2 = res(1150, 8);
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    const syl = t < 0.12 ? 0 : (t % 0.45) / 0.45; // syllables
    const env = t < 0.12 ? 0 : Math.sin(Math.PI * Math.min(1, syl * 1.15)) ** 0.6;
    const freq = 170 - 40 * syl;
    phase += freq / sr;
    const saw = 2 * (phase % 1) - 1;
    const breath = (Math.random() * 2 - 1) * (t < 0.12 ? Math.sin((t / 0.12) * Math.PI) * 0.5 : 0.04);
    const x = saw * env + breath;
    const y1 = x - f1.a1 * f1.y1 - f1.a2 * f1.y2; f1.y2 = f1.y1; f1.y1 = y1;
    const y2 = x - f2.a1 * f2.y1 - f2.a2 * f2.y2; f2.y2 = f2.y1; f2.y1 = y2;
    d[i] = (y1 * 0.012 + y2 * 0.008 + breath * 0.6);
  }
  revBuf = c.createBuffer(1, len, sr);
  const r = revBuf.getChannelData(0);
  for (let i = 0; i < len; i++) r[i] = d[len - 1 - i];
  noiseBuf = c.createBuffer(1, sr, sr);
  const n = noiseBuf.getChannelData(0);
  for (let i = 0; i < sr; i++) n[i] = Math.random() * 2 - 1;
}

// ---------- scratch voice ----------
export class ScratchVoice {
  private f?: AudioBufferSourceNode;
  private b?: AudioBufferSourceNode;
  private gf?: GainNode;
  private gb?: GainNode;
  start() {
    const c = audio();
    if (!c || this.f) return;
    const mk = (buf: AudioBuffer) => {
      const s = c.createBufferSource(); s.buffer = buf; s.loop = true; s.playbackRate.value = 0.01;
      const g = c.createGain(); g.gain.value = 0;
      const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 4200;
      s.connect(lp).connect(g).connect(master); s.start();
      return [s, g] as const;
    };
    [this.f, this.gf] = mk(fwdBuf);
    [this.b, this.gb] = mk(revBuf);
  }
  // rate: revolutions per 1.8 s. 1 = normal speed forward, negative = backward.
  set(rate: number) {
    if (!ctx || !this.f || !this.b || !this.gf || !this.gb) return;
    const t = ctx.currentTime, a = Math.min(Math.abs(rate), 3);
    const pr = Math.max(0.05, a);
    this.f.playbackRate.setTargetAtTime(pr, t, 0.01);
    this.b.playbackRate.setTargetAtTime(pr, t, 0.01);
    const vol = Math.min(1, a * 1.4);
    this.gf.gain.setTargetAtTime(rate > 0.02 ? vol : 0, t, 0.012);
    this.gb.gain.setTargetAtTime(rate < -0.02 ? vol : 0, t, 0.012);
  }
  stop() {
    if (!ctx) return;
    const t = ctx.currentTime;
    this.gf?.gain.setTargetAtTime(0, t, 0.02);
    this.gb?.gain.setTargetAtTime(0, t, 0.02);
    const f = this.f, b = this.b;
    setTimeout(() => { try { f?.stop(); b?.stop(); } catch {} }, 200);
    this.f = this.b = undefined;
  }
}

// ---------- the beat ----------
export class Beat {
  bpm = 122;
  pitch = 0; // -0.08 .. 0.08
  private timer = 0;
  private next = 0;
  private step = 0;
  playing = false;
  start() {
    const c = audio();
    if (!c || this.playing) return;
    this.playing = true;
    this.next = c.currentTime + 0.06;
    this.step = 0;
    this.timer = window.setInterval(() => this.schedule(), 25);
  }
  stop() { this.playing = false; clearInterval(this.timer); }
  private schedule() {
    if (!ctx) return;
    const spb = 60 / (this.bpm * (1 + this.pitch)) / 4; // 16th notes
    while (this.next < ctx.currentTime + 0.12) {
      const s = this.step % 16;
      if (s % 4 === 0) kick(this.next);
      if (s % 4 === 2) hat(this.next, 0.22);
      else if (s % 2 === 1) hat(this.next, 0.07);
      if (s === 4 || s === 12) clap(this.next);
      const bassline = [0, -1, -1, 0, -1, -1, 3, -1, 0, -1, -1, 0, -1, 5, -1, 3];
      if (bassline[s] >= 0) bass(this.next, 55 * 2 ** (bassline[s] / 12), spb * 1.6);
      this.next += spb;
      this.step++;
    }
  }
}

function kick(t: number) {
  const c = ctx!;
  const o = c.createOscillator(), g = c.createGain();
  o.frequency.setValueAtTime(150, t);
  o.frequency.exponentialRampToValueAtTime(42, t + 0.13);
  g.gain.setValueAtTime(0.9, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
  o.connect(g).connect(master); o.start(t); o.stop(t + 0.36);
}
function hat(t: number, v: number) {
  const c = ctx!;
  const s = c.createBufferSource(); s.buffer = noiseBuf;
  const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 7500;
  const g = c.createGain();
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
  s.connect(hp).connect(g).connect(master); s.start(t, Math.random() * 0.5); s.stop(t + 0.06);
}
function clap(t: number) {
  const c = ctx!;
  const s = c.createBufferSource(); s.buffer = noiseBuf;
  const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1500; bp.Q.value = 0.8;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  [0, 0.012, 0.024].forEach((d) => { g.gain.setValueAtTime(0.5, t + d); g.gain.exponentialRampToValueAtTime(0.05, t + d + 0.01); });
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
  s.connect(bp).connect(g).connect(master); s.start(t, Math.random() * 0.5); s.stop(t + 0.22);
}
function bass(t: number, f: number, dur: number) {
  const c = ctx!;
  const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f;
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(600, t); lp.frequency.exponentialRampToValueAtTime(160, t + dur);
  const g = c.createGain(); g.gain.setValueAtTime(0.22, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(lp).connect(g).connect(master); o.start(t); o.stop(t + dur + 0.02);
}
