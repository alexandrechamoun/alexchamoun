// The one WebGL shader: vinyl grooves radiating from the hero record, a slow sheen
// that follows the pointer, a faint security scan line, and film grain.

const VERT = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
const FRAG = `
precision mediump float;
uniform vec2 r; uniform float t; uniform vec2 c; uniform vec3 bg; uniform vec3 ink; uniform vec2 m; uniform float a;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){
  vec2 p=vec2(gl_FragCoord.x, r.y-gl_FragCoord.y);
  vec2 d=p-c; float rad=length(d); float ang=atan(d.y,d.x);
  float wob=n(vec2(ang*2.5+t*.05, rad*.015))*1.6;
  float g=smoothstep(.6,1.,sin(rad*.85+wob)*.5+.5);
  float fade=smoothstep(max(r.x,r.y)*1.05,40.,rad)*smoothstep(150.,190.,rad);
  float sheenA=ang-t*.12-(m.x/r.x-.5)*1.2;
  float sheen=pow(abs(cos(sheenA)),24.)+pow(abs(cos(sheenA+1.5708)),40.)*.4;
  float sy=mod(t*42.,r.y+240.)-120.;
  float scan=smoothstep(1.5,0.,abs(p.y-sy))*.9+smoothstep(60.,0.,sy-p.y)*step(p.y,sy)*.06;
  float grain=(h(p+fract(t*3.))-.5)*.035;
  float v=(g*.09+g*sheen*.22)*fade*a+scan*.045*a+grain;
  gl_FragColor=vec4(mix(bg,ink,clamp(v,0.,1.)),1.);
}`;

const hex = (s: string) => {
  const v = s.trim().replace('#', '');
  const n = parseInt(v.length === 3 ? v.split('').map((x) => x + x).join('') : v, 16);
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

export function initGroove() {
  const canvas = document.querySelector<HTMLCanvasElement>('[data-groove]');
  const host = canvas?.parentElement;
  const rec = document.querySelector('[data-record]');
  if (!canvas || !host || !rec) return;
  const gl = canvas.getContext('webgl', { antialias: false, premultipliedAlpha: false });
  if (!gl) return; // the page looks fine without it

  const sh = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = (k: string) => gl.getUniformLocation(prog, k);
  const uR = U('r'), uT = U('t'), uC = U('c'), uBg = U('bg'), uInk = U('ink'), uM = U('m'), uA = U('a');

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let dpr = 1, visible = true, mouse = [0, 0], raf = 0;
  const t0 = performance.now();

  const colors = () => {
    const cs = getComputedStyle(document.documentElement);
    gl.uniform3fv(uBg, hex(cs.getPropertyValue('--ice')));
    gl.uniform3fv(uInk, hex(cs.getPropertyValue('--ink')));
    const night = document.documentElement.dataset.theme === 'night';
    gl.uniform1f(uA, night ? 1.0 : 0.75);
  };
  const size = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = host.clientWidth, h = host.clientHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(uR, canvas.width, canvas.height);
    const hb = host.getBoundingClientRect(), rb = rec.getBoundingClientRect();
    gl.uniform2f(uC, (rb.left - hb.left + rb.width / 2) * dpr, (rb.top - hb.top + rb.height / 2) * dpr);
    if (reduce) draw(8);
  };
  const draw = (t: number) => {
    gl.uniform1f(uT, t);
    gl.uniform2f(uM, mouse[0] * dpr, mouse[1] * dpr);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const loop = () => {
    draw((performance.now() - t0) / 1000);
    raf = visible && !reduce ? requestAnimationFrame(loop) : 0;
  };

  colors(); size();
  draw(0);
  canvas.classList.add('is-live');
  new ResizeObserver(size).observe(host);
  document.addEventListener('themechange', () => { colors(); if (!raf) draw((performance.now() - t0) / 1000); });
  host.addEventListener('pointermove', (e) => { const b = host.getBoundingClientRect(); mouse = [e.clientX - b.left, e.clientY - b.top]; });
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !raf && !reduce) raf = requestAnimationFrame(loop);
  }).observe(host);
}
