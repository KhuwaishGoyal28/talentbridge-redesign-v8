/* Talentbridge — shared particle engine for every sub page.
   One swarm per page hero; it can morph between any of the brand shapes. */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const SMALL = innerWidth < 760, PN = SMALL ? 6500 : 13000;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const SH = {};

/* ---------- shape helpers ---------- */
function fromList(list, size = 4.4) {
  const M = list.length / 3, out = new Float32Array(PN * 3);
  let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
  for (let j = 0; j < M; j++) { const x = list[j * 3], y = list[j * 3 + 1]; a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, y); d = Math.max(d, y); }
  const cx = (a + b) / 2, cy = (c + d) / 2, s = size / (Math.max(b - a, d - c) || 1);
  for (let i = 0; i < PN; i++) {
    const j = (Math.random() * M) | 0;
    out[i * 3] = (list[j * 3] - cx) * s + (Math.random() - .5) * .02;
    out[i * 3 + 1] = (list[j * 3 + 1] - cy) * s + (Math.random() - .5) * .02;
    out[i * 3 + 2] = list[j * 3 + 2] * s + (Math.random() - .5) * .02;
  }
  return out;
}
function sampleCanvas(cv, worldW, depth, test) {
  const ctx = cv.getContext('2d'), W = cv.width, H = cv.height, dt = ctx.getImageData(0, 0, W, H).data, L = [];
  const st = Math.max(2, Math.round(Math.sqrt(W * H / 60000)));
  for (let y = 0; y < H; y += st) for (let x = 0; x < W; x += st) { const k = (y * W + x) * 4; if (test(dt[k], dt[k + 1], dt[k + 2], dt[k + 3])) L.push((x - W / 2) / W * worldW, -(y - H / 2) / W * worldW, (Math.random() - .5) * depth); }
  return L;
}
const fib = (n, r, out = [], cx = 0, cy = 0, cz = 0) => { const ga = Math.PI * (3 - Math.sqrt(5)); for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + .5) / n, rr = Math.sqrt(1 - y * y), t = ga * i; out.push(cx + Math.cos(t) * rr * r, cy + y * r, cz + Math.sin(t) * rr * r); } return out; };
const seg = (out, a, b, n, j = .02) => { for (let i = 0; i < n; i++) { const t = Math.random(); out.push(a[0] + (b[0] - a[0]) * t + (Math.random() - .5) * j, a[1] + (b[1] - a[1]) * t + (Math.random() - .5) * j, a[2] + (b[2] - a[2]) * t + (Math.random() - .5) * j); } };

const BUILD = {
  hg() { const cv = document.createElement('canvas'); cv.width = 1040; cv.height = 980; const ctx = cv.getContext('2d'); ctx.setTransform(.2, 0, 0, -.2, 0, 980); ctx.fillStyle = '#fff'; document.querySelectorAll('#hgMark path').forEach(p => ctx.fill(new Path2D(p.getAttribute('d')))); return fromList(sampleCanvas(cv, 5, .5, (r, g, b, a) => a > 128), 3.6); },
  sphere: () => fromList(fib(PN, 2.3)),
  core() { const L = fib(Math.round(PN * .3), .85), v = new THREE.Vector3(); [[.3, 0, 1.7], [1.1, .4, 2.1], [-.7, 1.2, 2.4], [.2, 2.1, 2.7], [1.5, -.8, 3]].forEach(([rx, rz, R]) => { const e = new THREE.Euler(rx, 0, rz); for (let i = 0; i < PN * .14; i++) { const a = Math.random() * 6.283; v.set(Math.cos(a) * R, (Math.random() - .5) * .04, Math.sin(a) * R).applyEuler(e); L.push(v.x, v.y, v.z); } const a0 = Math.random() * 6.28; v.set(Math.cos(a0) * R, 0, Math.sin(a0) * R).applyEuler(e); fib(260, .13, L, v.x, v.y, v.z); }); return fromList(L, 5); },
  bars() { const L = []; for (let i = 0; i < 10; i++) { const x = (i - 4.5) * .46, h = .35 * Math.pow(1.27, i), base = -1.7, n = Math.round(PN * .075 * (.4 + h / 3.2)); for (let k = 0; k < n; k++) { const f = Math.random(); let px = x + (Math.random() - .5) * .32, py = base + Math.random() * h; if (f < .5) px = x + (Math.random() < .5 ? -.16 : .16); else if (f < .7) py = base + h; L.push(px, py, (Math.random() - .5) * .32); } } for (let i = 0; i < PN * .12; i++) { const t = Math.random() * 9; L.push((t - 4.5) * .46, -1.7 + .35 * Math.pow(1.27, t) + .35, 0); } return fromList(L, 4.6); },
  cluster() { const nodes = [[0, 0, 0, .75], [-2, 1.1, .3, .42], [1.9, 1.3, -.2, .5], [-1.7, -1.3, .2, .38], [1.8, -1.2, .4, .5], [0, 2.2, -.4, .32], [0, -2.2, .3, .32]], L = [], tot = nodes.reduce((s, n) => s + n[3] * n[3], 0); nodes.forEach(n => fib(Math.round(PN * .7 * n[3] * n[3] / tot), n[3], L, n[0], n[1], n[2])); nodes.slice(1).forEach(n => seg(L, nodes[0], n, PN * .04, .03)); [[1, 5], [2, 5], [3, 6], [4, 6], [1, 3], [2, 4]].forEach(([a, b]) => seg(L, nodes[a], nodes[b], PN * .012)); return fromList(L, 4.8); },
  chip() { const L = [], P = 1.6; for (let i = 0; i < PN * .32; i++) L.push(Math.round((Math.random() - .5) * 18) / 10, Math.round((Math.random() - .5) * 18) / 10, .05); [[[-P, -P, 0], [P, -P, 0]], [[P, -P, 0], [P, P, 0]], [[P, P, 0], [-P, P, 0]], [[-P, P, 0], [-P, -P, 0]]].forEach(([a, b]) => seg(L, a, b, PN * .04)); for (let k = 0; k < 12; k++) { const o = -1.4 + k * (2.8 / 11); seg(L, [o, P, 0], [o, P + .55, 0], PN * .006); seg(L, [o, -P, 0], [o, -P - .55, 0], PN * .006); seg(L, [P, o, 0], [P + .55, o, 0], PN * .006); seg(L, [-P, o, 0], [-P - .55, o, 0], PN * .006); } const c = Math.cos(-.55), s = Math.sin(-.55); for (let i = 0; i < L.length; i += 3) { const y = L[i + 1], z = L[i + 2]; L[i + 1] = y * c - z * s; L[i + 2] = y * s + z * c; } return fromList(L, 4.4); },
  skyline() { const L = [], base = -1.8; [[-2.5, .6, 1.5], [-1.7, .7, 2.8], [-.85, .55, 2], [0, .8, 3.5], [.95, .6, 2.4], [1.75, .7, 3], [2.55, .5, 1.3]].forEach(([x, w, h]) => { const n = Math.round(PN * .1 * h / 2.4); for (let k = 0; k < n; k++) L.push(x + Math.round((Math.random() - .5) * w / .12) * .12, base + Math.round(Math.random() * h / .16) * .16, (Math.random() - .5) * .05); seg(L, [x - w / 2, base, 0], [x - w / 2, base + h, 0], PN * .01); seg(L, [x + w / 2, base, 0], [x + w / 2, base + h, 0], PN * .01); seg(L, [x - w / 2, base + h, 0], [x + w / 2, base + h, 0], PN * .008); }); seg(L, [3.2, base, 0], [3.2, 2.5, 0], PN * .03); seg(L, [1.6, 2.5, 0], [4.1, 2.5, 0], PN * .03); seg(L, [2.2, 2.5, 0], [2.2, 1.6, 0], PN * .008); seg(L, [-3.4, base, 0], [4.2, base, 0], PN * .04); return fromList(L, 5.2); },
  pillars() { const L = []; [-2.1, -.7, .7, 2.1].forEach(x => { for (let i = 0; i < PN * .22; i++) { const a = Math.random() * 6.283; L.push(x + Math.cos(a) * .36, -1.8 + Math.random() * 3.6, Math.sin(a) * .36); } }); seg(L, [-2.8, -1.85, 0], [2.8, -1.85, 0], PN * .06, .08); seg(L, [-2.8, 1.9, 0], [2.8, 1.9, 0], PN * .06, .08); return fromList(L, 4.8); },
  shield() { const L = [], sd = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy), 0, 1); return Math.hypot(px - ax - dx * t, py - ay - dy * t); }; while (L.length < 50000 * 3) { const x = (Math.random() - .5) * 3.4, y = -2.3 + Math.random() * 4.1, w = y > -.2 ? 1.6 - Math.max(0, y - 1.4) * .6 : 1.6 * Math.sqrt(Math.max(0, (y + 2.2) / 2)); if (Math.abs(x) > w || y > 1.7) continue; if (Math.min(sd(x, y, -.7, .05, -.15, -.6), sd(x, y, -.15, -.6, .85, .8)) < .17) continue; if (!(w - Math.abs(x) < .08 || y > 1.62) && Math.random() < .35) continue; L.push(x, y, (Math.random() - .5) * .25); } return fromList(L, 4.2); },
  ring() { const L = []; for (let i = 0; i < PN; i++) { const a = Math.random() * 6.283, r = 2 + (Math.random() - .5) * .25 * Math.random(); L.push(Math.cos(a) * r, Math.sin(a) * r, (Math.random() - .5) * .3); } return fromList(L, 4.6); },
  wave() { const L = []; for (let i = 0; i < PN; i++) { const x = (Math.random() - .5) * 7, z = (Math.random() - .5) * 4; L.push(x, Math.sin(x * 1.3) * .5 * Math.cos(z * 1.1) - .2, z); } return fromList(L, 6); },
  async globe() {
    try {
      const [{ feature }, topo] = await Promise.all([import('https://cdn.jsdelivr.net/npm/topojson-client@3.1.0/+esm'), fetch('https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/land-110m.json').then(r => r.json())]);
      const land = feature(topo, topo.objects.land), W = 1024, H = 512, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const ctx = cv.getContext('2d'); ctx.fillStyle = '#fff';
      land.features.flatMap(f => f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates).forEach(poly => { ctx.beginPath(); poly.forEach(ring => { let px = null; ring.forEach(([lo, la], k) => { const x = (lo + 180) / 360 * W, y = (90 - la) / 180 * H; if (!k || Math.abs(x - px) > W / 2) ctx.moveTo(x, y); else ctx.lineTo(x, y); px = x; }); ctx.closePath(); }); ctx.fill('evenodd'); });
      const img = ctx.getImageData(0, 0, W, H).data, L = [], M = 90000, ga = Math.PI * (3 - Math.sqrt(5));
      for (let i = 0; i < M; i++) { const y = 1 - 2 * (i + .5) / M, rr = Math.sqrt(1 - y * y), t = ga * i, x = Math.cos(t) * rr, z = Math.sin(t) * rr, lat = 90 - Math.acos(y) * 180 / Math.PI; let lon = Math.atan2(z, -x) * 180 / Math.PI - 180; if (lon < -180) lon += 360; const px = Math.min(W - 1, Math.max(0, ((lon + 180) / 360 * W) | 0)), py = Math.min(H - 1, ((90 - lat) / 180 * H) | 0); if ((img[(py * W + px) * 4 + 3] > 128 && lat > -58) || Math.random() < .03) L.push(x * 2.2, y * 2.2, z * 2.2); }
      return fromList(L, 4.4);
    } catch (e) { return fromList(fib(PN, 2.2)); }
  }
};
function wordShape(text) {
  const cv = document.createElement('canvas'), ctx = cv.getContext('2d'), f = '800 200px "Hanken Grotesk", sans-serif';
  ctx.font = f; cv.width = Math.ceil(ctx.measureText(text).width) + 40; cv.height = 260; ctx.font = f; ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, cv.width / 2, 135);
  return fromList(sampleCanvas(cv, 6, .25, (r, g, b, a) => a > 128), 5.6);
}
function logoShape(url) {
  return new Promise(res => {
    const img = new Image(); img.crossOrigin = 'anonymous';
    img.onload = () => { const W = 900, H = Math.round(900 * img.naturalHeight / img.naturalWidth) || 300, cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.getContext('2d').drawImage(img, 0, 0, W, H); res(fromList(sampleCanvas(cv, 6, .2, (r, g, b, a) => a > 100 && (.3 * r + .59 * g + .11 * b) < 235), 5.2)); };
    img.onerror = () => res(fromList(fib(PN, 2.3))); img.src = url;
  });
}
export async function shape(key) {
  if (SH[key]) return SH[key];
  if (key.startsWith('word:')) SH[key] = wordShape(key.slice(5));
  else if (key.startsWith('logo:')) SH[key] = await logoShape(key.slice(5));
  else SH[key] = await (BUILD[key] || BUILD.sphere)();
  return SH[key];
}

/* ---------- swarm ---------- */
const VERT = `
uniform float uMix,uT,uPx,uMA,uScatter; uniform vec3 uMouse; attribute vec3 aB; attribute vec3 aR; varying float vA; varying float vG;
void main(){
  float m=clamp(uMix*1.7-aR.x*.7,0.,1.); m=m<.5?4.*m*m*m:1.-pow(-2.*m+2.,3.)/2.;
  vec3 p=mix(position,aB,m);
  vec3 dir=normalize(aR-.5+.0001);
  p+=dir*sin(m*3.14159)*(.6+aR.y*1.4);
  p+=dir*uScatter*(1.+aR.z*3.);
  p+=vec3(sin(uT*.7+aR.x*30.),cos(uT*.6+aR.y*30.),sin(uT*.5+aR.z*30.))*.025;
  vec4 wp=modelMatrix*vec4(p,1.); vec3 d=wp.xyz-uMouse; float f=exp(-dot(d,d)*.9)*uMA; wp.xyz+=normalize(d+.0001)*f*.7;
  vec4 mv=viewMatrix*wp; gl_Position=projectionMatrix*mv;
  gl_PointSize=uPx*(1.2+aR.z*2.4)*(8./-mv.z)*(1.+f*1.5);
  vA=.35+aR.y*.65; vG=f+step(.985,aR.z);
}`;
const FRAG = `
uniform vec3 uA,uB; uniform float uO; varying float vA; varying float vG;
void main(){ vec2 c=gl_PointCoord-.5; float d=length(c); if(d>.5)discard; float a=smoothstep(.5,.0,d);
  gl_FragColor=vec4(mix(uA,uB,clamp(vG,0.,1.)),a*vA*uO); }`;

export function mount(canvas, opts = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'high-performance' });
  const DPR = Math.min(devicePixelRatio, 1.75); renderer.setPixelRatio(DPR);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 1, .1, 100); cam.position.z = opts.z || 9;
  const g = new THREE.BufferGeometry(), A = new Float32Array(PN * 3), B = new Float32Array(PN * 3), R = new Float32Array(PN * 3);
  for (let i = 0; i < PN * 3; i++) { R[i] = Math.random(); A[i] = (Math.random() - .5) * 14; B[i] = A[i]; }
  g.setAttribute('position', new THREE.BufferAttribute(A, 3)); g.setAttribute('aB', new THREE.BufferAttribute(B, 3)); g.setAttribute('aR', new THREE.BufferAttribute(R, 3));
  const light = opts.light;
  const U = { uMix: { value: 0 }, uT: { value: 0 }, uPx: { value: DPR * (SMALL ? 1.6 : 1.9) }, uMA: { value: 0 }, uScatter: { value: 0 }, uMouse: { value: new THREE.Vector3(99, 99, 0) },
    uA: { value: new THREE.Color(light ? '#1d4fa8' : '#9CC7FF') }, uB: { value: new THREE.Color(light ? '#0b0d12' : '#ffffff') }, uO: { value: 1 } };
  const mat = new THREE.ShaderMaterial({ uniforms: U, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, blending: light ? THREE.NormalBlending : THREE.AdditiveBlending });
  const pts = new THREE.Points(g, mat); pts.frustumCulled = false;
  const holder = new THREE.Group(); holder.add(pts); scene.add(holder);
  if (opts.offset) holder.position.set(...opts.offset);

  let mix = { v: 1 }, tween = null, cur = null;
  async function morph(key) {
    if (key === cur) return; cur = key;
    const target = await shape(key); if (cur !== key) return;
    // capture where every particle is right now
    const m0 = mix.v;
    for (let i = 0; i < PN; i++) { let m = clamp(m0 * 1.7 - R[i * 3] * .7, 0, 1); m = m < .5 ? 4 * m * m * m : 1 - Math.pow(-2 * m + 2, 3) / 2; for (let k = 0; k < 3; k++) A[i * 3 + k] = A[i * 3 + k] + (B[i * 3 + k] - A[i * 3 + k]) * m; }
    B.set(target); g.attributes.position.needsUpdate = true; g.attributes.aB.needsUpdate = true;
    tween?.kill(); mix.v = 0; U.uMix.value = 0;
    tween = window.gsap.to(mix, { v: 1, duration: opts.dur || 2.2, ease: 'power2.inOut', onUpdate: () => U.uMix.value = mix.v });
  }

  // pointer + drag
  const mouse = new THREE.Vector2(), ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), hit = new THREE.Vector3();
  let inside = false, rotY = 0, rotX = 0, tRotY = 0, tRotX = 0, drag = null, vel = 0;
  const host = opts.host || canvas.parentElement;
  host.addEventListener('pointermove', e => { const r = canvas.getBoundingClientRect(); mouse.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); inside = true; if (drag) { const dx = e.clientX - drag.x; vel = dx * .006; tRotY = drag.r + dx * .006; drag.x2 = e.clientX; } });
  host.addEventListener('pointerleave', () => inside = false);
  if (opts.drag) { host.addEventListener('pointerdown', e => { drag = { x: e.clientX, r: tRotY }; host.classList.add('grabbing'); }); addEventListener('pointerup', () => { drag = null; host.classList.remove('grabbing'); }); }

  function size() { const w = canvas.clientWidth, h = canvas.clientHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
  size(); addEventListener('resize', size);
  let visible = true; new IntersectionObserver(([e]) => visible = e.isIntersecting).observe(canvas);
  const clock = new THREE.Clock(); let ma = 0;
  const api = { morph, holder, U, cam, setRot: (y) => tRotY = y, get rot() { return tRotY; }, scatter: v => window.gsap.to(U.uScatter, { value: v, duration: .9, ease: 'power3.out' }), fade: v => window.gsap.to(U.uO, { value: v, duration: .8 }) };
  renderer.setAnimationLoop(() => {
    if (!visible || document.hidden) return;
    const dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime; U.uT.value = t;
    ma += ((inside ? 1 : 0) - ma) * .08; U.uMA.value = ma;
    ray.setFromCamera(mouse, cam); if (ray.ray.intersectPlane(plane, hit)) U.uMouse.value.copy(hit);
    if (!drag) { tRotY += (opts.spin ?? .12) * dt + vel; vel *= .94; }
    rotY += (tRotY - rotY) * .08; tRotX = inside && !drag ? -mouse.y * .18 : 0; rotX += (tRotX - rotX) * .05;
    pts.rotation.y = rotY + (inside && !opts.drag ? mouse.x * .25 : 0); pts.rotation.x = rotX;
    renderer.render(scene, cam);
  });
  if (opts.shape) morph(opts.shape);
  return api;
}
