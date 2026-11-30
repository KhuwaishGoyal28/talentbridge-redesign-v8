/* Talentbridge — Sample 8 · The Globe Journey
   One real Earth carries the whole story. Every scroll step is a stop on the
   globe: it turns, flies and changes look to match the content, while real
   photos and city footage move behind and beside it like a film. */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
const gsap = window.gsap;
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const lerpAng = (a, b, t) => { let d = ((b - a + 540) % 360) - 180; return a + d * t; };
const SMALL = innerWidth < 900;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

const STEPS = JSON.parse($('#journeyData').textContent);
const CHAPTERS = JSON.parse($('#chapterData').textContent);
const CITIES = JSON.parse($('#cityData').textContent);
const N = STEPS.length;
const story = $('#story'), stage = $('#stage');
story.style.height = `${N * 100}vh`;

/* ======================= THREE: the Earth ======================= */
const canvas = $('#globe');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, SMALL ? 1.5 : 2));
const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(38, 1, .1, 400);
const R = 2;
const world = new THREE.Group(), tilt = new THREE.Group(), spin = new THREE.Group();
world.add(tilt); tilt.add(spin); scene.add(world);

const llVec = (lat, lon, r = R) => { const p = (90 - lat) * Math.PI / 180, t = (lon + 180) * Math.PI / 180; return new THREE.Vector3(-r * Math.sin(p) * Math.cos(t), r * Math.cos(p), r * Math.sin(p) * Math.sin(t)); };
const loader = new THREE.TextureLoader();
const tex = src => new Promise(res => loader.load(src, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; res(t); }, undefined, () => res(null)));

const earthU = {
  tDay: { value: null }, tNight: { value: null }, tSpec: { value: null }, tBump: { value: null },
  uSun: { value: new THREE.Vector3(-.55, .35, 1).normalize() }, uDay: { value: 1 }, uLight: { value: 0 },
  uPaper: { value: new THREE.Color('#eef2f8') }, uReady: { value: 0 }
};
const earth = new THREE.Mesh(new THREE.SphereGeometry(R, 160, 160), new THREE.ShaderMaterial({
  uniforms: earthU,
  vertexShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vW;
    void main(){ vUv=uv; vN=normalize(mat3(modelMatrix)*normal); vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `uniform sampler2D tDay,tNight,tSpec,tBump; uniform vec3 uSun,uPaper; uniform float uDay,uLight,uReady; varying vec2 vUv; varying vec3 vN; varying vec3 vW;
    void main(){
      vec3 n=normalize(vN); vec3 V=normalize(cameraPosition-vW); vec3 L=normalize(uSun);
      // cheap relief from the topology map
      float h=texture2D(tBump,vUv).r, hx=texture2D(tBump,vUv+vec2(.0008,0.)).r, hy=texture2D(tBump,vUv+vec2(0.,.0008)).r;
      float relief=((h-hx)+(h-hy))*2.2;
      float lit=smoothstep(-.18,.38,dot(n,L))*uDay;
      vec3 day=texture2D(tDay,vUv).rgb; vec3 night=texture2D(tNight,vUv).rgb;
      float water=texture2D(tSpec,vUv).r;
      vec3 H=normalize(L+V); float sp=pow(max(dot(n,H),0.),60.)*water*lit*.9;
      vec3 c=day*(.06+lit*(1.05+relief))+night*vec3(1.,.8,.55)*(1.-lit)*1.7+vec3(.75,.85,1.)*sp;
      c=mix(c,c*vec3(.82,.92,1.15),.25);                      // brand-cool grade
      float fr=pow(1.-max(dot(n,V),0.),3.);
      c+=vec3(.36,.6,1.)*fr*(.55+lit*.4);
      // light theme: pale paper globe (dots draw the land on top)
      vec3 paper=uPaper*(.86+.14*dot(n,V))-relief*.15;
      c=mix(c,paper,uLight);
      gl_FragColor=vec4(c,uReady);
    }`,
  transparent: true
}));
spin.add(earth);

// atmosphere
const atmo = new THREE.Mesh(new THREE.SphereGeometry(R * 1.09, 96, 96), new THREE.ShaderMaterial({
  uniforms: { uO: { value: 1 }, uC: { value: new THREE.Color('#5B9BFF') } },
  vertexShader: `varying vec3 vN; void main(){ vN=normalize(normalMatrix*normal); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform float uO; uniform vec3 uC; varying vec3 vN; void main(){ float i=pow(max(.66-dot(vN,vec3(0.,0.,1.)),0.),3.2); gl_FragColor=vec4(uC*i*1.1,i*uO); }`,
  side: THREE.BackSide, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false
}));
world.add(atmo);

// dotted land (data mode)
const dotsU = { uO: { value: 0 }, uC: { value: new THREE.Color('#9CC7FF') }, uPx: { value: renderer.getPixelRatio() } };
const dots = new THREE.Points(new THREE.BufferGeometry(), new THREE.ShaderMaterial({
  uniforms: dotsU,
  vertexShader: `uniform float uPx; attribute float aR; varying float vF; varying float vR;
    void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); vec3 n=normalize(normalMatrix*position); vF=smoothstep(-.05,.35,n.z); vR=aR; gl_Position=projectionMatrix*mv; gl_PointSize=uPx*(1.1+aR*.9)*(7./-mv.z); }`,
  fragmentShader: `uniform float uO; uniform vec3 uC; varying float vF; varying float vR; void main(){ vec2 c=gl_PointCoord-.5; if(length(c)>.5) discard; gl_FragColor=vec4(uC,uO*vF*(.55+vR*.45)); }`,
  transparent: true, depthWrite: false
}));
spin.add(dots);
function buildDots(img) {
  const W = 1024, H = 512, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d'); ctx.drawImage(img, 0, 0, W, H); const d = ctx.getImageData(0, 0, W, H).data;
  const M = SMALL ? 26000 : 52000, ga = Math.PI * (3 - Math.sqrt(5)), P = [], A = [];
  for (let i = 0; i < M; i++) {
    const y = 1 - 2 * (i + .5) / M, rr = Math.sqrt(1 - y * y), t = ga * i, x = Math.cos(t) * rr, z = Math.sin(t) * rr;
    const lat = 90 - Math.acos(y) * 180 / Math.PI; let lon = Math.atan2(z, -x) * 180 / Math.PI - 180; if (lon < -180) lon += 360;
    const px = clamp(((lon + 180) / 360 * W) | 0, 0, W - 1), py = clamp(((90 - lat) / 180 * H) | 0, 0, H - 1);
    if (d[(py * W + px) * 4] < 100) { P.push(x * R * 1.006, y * R * 1.006, z * R * 1.006); A.push(Math.random()); }
  }
  dots.geometry.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  dots.geometry.setAttribute('aR', new THREE.Float32BufferAttribute(A, 1));
}

// city markers
const markers = {};
Object.entries(CITIES).forEach(([k, c]) => {
  const g = new THREE.Group(), n = llVec(c.ll[0], c.ll[1], R * 1.004);
  g.position.copy(n); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n.clone().normalize());
  const dot = new THREE.Mesh(new THREE.CircleGeometry(.028, 24), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true }));
  const ring = new THREE.Mesh(new THREE.RingGeometry(.05, .062, 48), new THREE.MeshBasicMaterial({ color: '#5B9BFF', transparent: true, side: THREE.DoubleSide, depthWrite: false }));
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, 1, 8, 1, true), new THREE.MeshBasicMaterial({ color: '#9CC7FF', transparent: true, opacity: .8, depthWrite: false, blending: THREE.AdditiveBlending }));
  beam.rotation.x = Math.PI / 2; beam.position.z = .5; beam.scale.y = .001;
  g.add(dot, ring, beam); spin.add(g);
  markers[k] = { g, dot, ring, beam, on: 0, tag: $(`.mk[data-k="${k}"]`), seed: Math.random() * 6 };
});

// arcs from Singapore
const arcU = { uDraw: { value: 0 }, uT: { value: 0 }, uC: { value: new THREE.Color('#9CC7FF') }, uO: { value: 1 } };
const arcs = new THREE.Group(); spin.add(arcs);
Object.keys(CITIES).filter(k => k !== 'sg').forEach((k, i) => {
  const a = llVec(...CITIES.sg.ll, R), b = llVec(...CITIES[k].ll, R), ang = a.angleTo(b), lift = 1 + ang * .28;
  const sl = t => { const v = a.clone().normalize().lerp(b.clone().normalize(), t).normalize(); return v.multiplyScalar(R * (1 + Math.sin(Math.PI * t) * (lift - 1))); };
  const curve = new THREE.CatmullRomCurve3(Array.from({ length: 24 }, (_, j) => sl(j / 23)));
  const m = new THREE.ShaderMaterial({
    uniforms: { ...arcU, uOff: { value: i * .23 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform float uDraw,uT,uOff,uO; uniform vec3 uC; varying vec2 vUv;
      void main(){ float t=vUv.x; if(t>uDraw) discard; float p=fract(uT*.35+uOff); float pulse=smoothstep(.08,0.,abs(t-p));
        gl_FragColor=vec4(mix(uC,vec3(1.),pulse),(.35+pulse*.9)*uO); }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
  });
  arcs.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 96, .0075, 6), m));
});
const arcMats = arcs.children.map(m => m.material);

// orbit rings with satellites (one per portfolio company)
const ringsG = new THREE.Group(); world.add(ringsG);
const ringMat = new THREE.MeshBasicMaterial({ color: '#9CC7FF', transparent: true, opacity: 0, depthWrite: false });
const orbits = [[2.75, .35, .2], [3.15, -.5, -.3], [3.6, 1.2, .1]].map(([r, rx, rz]) => {
  const o = new THREE.Group(); o.rotation.set(rx, 0, rz);
  o.add(new THREE.Mesh(new THREE.TorusGeometry(r, .004, 6, 220), ringMat));
  const sat = new THREE.Mesh(new THREE.SphereGeometry(.045, 16, 16), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0 }));
  sat.userData.r = r; o.add(sat); o.userData.sat = sat; ringsG.add(o); return o;
});

// stars
{
  const P = []; for (let i = 0; i < 2600; i++) { const v = new THREE.Vector3().randomDirection().multiplyScalar(60 + Math.random() * 90); P.push(v.x, v.y, v.z); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  var stars = new THREE.Points(g, new THREE.PointsMaterial({ color: '#cfe0ff', size: .18, transparent: true, opacity: .7, depthWrite: false }));
  scene.add(stars);
}

/* ======================= FILM: real pictures that move ======================= */
const cache = {};
function media(src) {
  if (cache[src]) return cache[src];
  let el;
  if (src.endsWith('.mp4')) { el = document.createElement('video'); Object.assign(el, { src, muted: true, loop: true, playsInline: true, preload: 'auto' }); el.setAttribute('muted', ''); el.setAttribute('playsinline', ''); }
  else { el = new Image(); el.src = src; el.alt = ''; el.decoding = 'async'; }
  return (cache[src] = el);
}
const films = [$('#filmA'), $('#filmB')]; let front = 0, curBg = null;
function setBg(m) {
  const key = m ? m.src : ''; if (key === curBg) return; curBg = key;
  const back = films[1 - front], old = films[front];
  back.replaceChildren(); gsap.killTweensOf(back);
  if (m) { const el = media(m.src); back.appendChild(el); el.play?.().catch(() => {}); back.style.filter = `blur(${m.blur || 0}px) saturate(${m.sat ?? .85})`; gsap.fromTo(back, { opacity: 0, scale: 1.12 }, { opacity: m.o, scale: 1.04, duration: 1.8, ease: 'power2.out' }); }
  gsap.to(old, { opacity: 0, duration: 1.4, ease: 'power2.out', onComplete: () => { old.querySelector('video')?.pause(); } });
  front = 1 - front;
}
const card = $('#card'), cardIn = $('#cardMedia'), cardLab = $('#cardLabel'); let curCard = null, cardTl = null;
function setCard(m, side) {
  const key = m ? m.src + side : ''; if (key === curCard) return; curCard = key;
  cardTl?.kill();
  cardTl = gsap.timeline()
    .to(card, { clipPath: 'inset(0% 0% 100% 0%)', duration: .6, ease: 'expo.in' })
    .add(() => {
      cardIn.querySelector('video')?.pause(); cardIn.replaceChildren();
      if (!m) return;
      card.classList.toggle('l', side < 0); card.classList.toggle('c', side === 0);
      const el = media(m.src); cardIn.appendChild(el); el.play?.().catch(() => {});
      cardLab.innerHTML = m.label || '';
    })
    .add(() => { if (m) gsap.fromTo(card, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: 'expo.out' }); if (m) gsap.fromTo(cardIn, { scale: 1.35 }, { scale: 1.06, duration: 1.8, ease: 'expo.out' }); });
}

/* ======================= CAPTIONS + HUD ======================= */
const caps = $$('.cap');
$('#routeStops').innerHTML = CHAPTERS.map((c, i) => `<li><button data-ch="${i}" aria-label="Go to ${c.name}"><i></i><span>${c.name}</span></button></li>`).join('');
const lenis = () => window.__lenis;
const stepY = i => story.offsetTop + i * innerHeight;
const goStep = i => { const y = stepY(clamp(i, 0, N - 1)); lenis() ? lenis().scrollTo(y, { duration: 1.8, easing: t => 1 - Math.pow(1 - t, 4) }) : scrollTo({ top: y, behavior: 'smooth' }); };
$$('#routeStops button').forEach(b => b.onclick = () => goStep(CHAPTERS[+b.dataset.ch].step));
$$('[data-go]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); goStep(+b.dataset.go); }));

let active = -1, counted = false;
function showStep(i) {
  if (i === active) return;
  const prev = caps[active]; active = i; const s = STEPS[i];
  if (prev) { gsap.killTweensOf(prev); gsap.to(prev, { opacity: 0, filter: 'blur(8px)', duration: .45, ease: 'power2.in', onComplete: () => prev.classList.remove('on') }); }
  const c = caps[i];
  if (c) {
    gsap.killTweensOf(c); c.classList.add('on');
    c.classList.toggle('to-r', s.x < 0); c.classList.toggle('to-c', s.x === 0);
    gsap.fromTo(c, { opacity: 0, filter: 'blur(10px)' }, { opacity: 1, filter: 'blur(0px)', duration: .9, delay: .15, ease: 'power2.out' });
    gsap.fromTo($$('.ln > span', c), { yPercent: 115 }, { yPercent: 0, duration: 1.25, stagger: .08, delay: .18, ease: 'expo.out' });
    gsap.fromTo([...c.children].filter(el => !el.matches('h1, h2, blockquote')), { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 1, stagger: .06, delay: .32, ease: 'expo.out' });
    if (!counted && c.querySelector('[data-count]')) { counted = true; $$('[data-count]', c).forEach(el => { const o = { v: 0 }, suf = el.dataset.suf || ''; gsap.to(o, { v: +el.dataset.count, duration: 2, delay: .4, ease: 'power3.out', onUpdate: () => el.textContent = Math.round(o.v) + suf }); }); }
  }
  // theme, background colours and film
  stage.dataset.theme = s.theme; stage.closest('[data-theme]')?.setAttribute('data-theme', s.theme);
  gsap.to(stage, { '--g1': s.g[0], '--g2': s.g[1], duration: 1.6, ease: 'power2.out' });
  setBg(s.bg); setCard(SMALL ? null : s.card, s.x);
  // HUD
  const ch = CHAPTERS.reduce((a, c, k) => c.step <= i ? k : a, 0);
  $('#sceneNum').textContent = String(ch + 1).padStart(2, '0'); $('#sceneName').textContent = CHAPTERS[ch].name;
  $('#stepNum').textContent = String(i + 1).padStart(2, '0');
  $$('#routeStops button').forEach((b, k) => { b.classList.toggle('on', k === ch); b.classList.toggle('done', k < ch); });
  Object.entries(markers).forEach(([k, m]) => m.focus = (s.focus === k || (s.focusAll && s.focusAll.includes(k))) ? 1 : 0);
}

/* live counters for The Heart */
let tasks = 140283, msgs = 892105;
setInterval(() => { if (document.hidden) return; tasks += 1 + (Math.random() * 3 | 0); msgs += 3 + (Math.random() * 11 | 0); $$('[data-live="tasks"]').forEach(e => e.textContent = tasks.toLocaleString('en-US')); $$('[data-live="msgs"]').forEach(e => e.textContent = msgs.toLocaleString('en-US')); }, 1000);
const secFmt = {}; setInterval(() => { const n = new Date(); $$('[data-clock]').forEach(e => { const tz = e.dataset.clock; secFmt[tz] ??= new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }); e.textContent = secFmt[tz].format(n); }); }, 1000);

/* snap gently so each stop lands framed, and arrow keys step */
let snapT;
addEventListener('scroll', () => {
  clearTimeout(snapT);
  snapT = setTimeout(() => { const r = story.getBoundingClientRect(); if (r.top > 0 || r.bottom < innerHeight) return; const f = -r.top / innerHeight, near = Math.round(f); if (Math.abs(f - near) > .02 && Math.abs(f - near) < .42) goStep(near); }, 260);
}, { passive: true });
addEventListener('keydown', e => {
  const r = story.getBoundingClientRect(); if (r.top > 1 || r.bottom < innerHeight || document.body.classList.contains('locked')) return;
  const cur = Math.round(-r.top / innerHeight);
  if (e.key === 'ArrowDown' || e.key === 'PageDown') { e.preventDefault(); goStep(cur + 1); }
  if (e.key === 'ArrowUp' || e.key === 'PageUp') { e.preventDefault(); goStep(cur - 1); }
});

/* ======================= THE FLIGHT ======================= */
const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
addEventListener('pointermove', e => { mouse.tx = e.clientX / innerWidth - .5; mouse.ty = e.clientY / innerHeight - .5; });
function size() { const w = stage.clientWidth, h = stage.clientHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
addEventListener('resize', size); size();

const proj = new THREE.Vector3(), wp = new THREE.Vector3(), wn = new THREE.Vector3();
let pS = 0, last = performance.now(), T = 0;
const live = { lat: 0, lon: 0, dist: 6, x: 0, y: 0, day: 1, data: 0, arcs: 0, ring: 0, light: 0 };
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min((now - last) / 1000, .05); last = now; T += dt;
  if (document.hidden) return;
  const r = story.getBoundingClientRect();
  const pT = clamp(-r.top / innerHeight, 0, N - 1);
  pS += (pT - pS) * (reduce ? 1 : Math.min(1, dt * 4.2));
  const i0 = Math.floor(pS), A = STEPS[i0], B = STEPS[Math.min(i0 + 1, N - 1)], f = ease(pS - i0);
  const idx = Math.round(pS); if (idx !== active) showStep(idx);

  // interpolate every look parameter → the globe never stops moving between stops
  live.lat = lerp(A.lat, B.lat, f); live.lon = lerpAng(A.lon, B.lon, f); live.dist = lerp(A.dist, B.dist, f);
  live.x = lerp(SMALL ? 0 : A.x, SMALL ? 0 : B.x, f); live.y = lerp(SMALL ? (A.ym ?? .3) : A.y, SMALL ? (B.ym ?? .3) : B.y, f);
  for (const k of ['day', 'data', 'arcs', 'ring']) live[k] = lerp(A[k], B[k], f);
  live.light = lerp(A.theme === 'light' ? 1 : 0, B.theme === 'light' ? 1 : 0, f);

  mouse.x += (mouse.tx - mouse.x) * .04; mouse.y += (mouse.ty - mouse.y) * .04;
  const drift = reduce ? 0 : 1;
  const lat = live.lat + Math.sin(T * .13) * 2.5 * drift - mouse.y * 6, lon = live.lon + Math.sin(T * .09) * 5 * drift + mouse.x * 10;
  tilt.rotation.x = lat * Math.PI / 180;
  spin.rotation.y = Math.PI / 2 - (lon + 180) * Math.PI / 180;

  const dist = live.dist * (SMALL ? 1.5 : 1.28);
  cam.position.set(0, 0, dist); cam.lookAt(0, 0, 0);
  const halfH = Math.tan(cam.fov * Math.PI / 360) * dist, halfW = halfH * cam.aspect;
  world.position.set(live.x * halfW, live.y * halfH, 0);
  // the globe sits off-axis: turn it so the focused city faces the camera, not the screen centre
  world.rotation.y = Math.atan2(-world.position.x, dist);
  world.rotation.x = Math.abs(live.y) < .6 ? Math.atan2(world.position.y, dist) : 0;

  earthU.uDay.value = live.day; earthU.uLight.value = live.light;
  atmo.material.uniforms.uO.value = 1 - live.light * .85;
  dotsU.uO.value = Math.max(live.data, live.light) * .95;
  dotsU.uC.value.set('#9CC7FF').lerp(new THREE.Color('#1d4fa8'), live.light);
  arcU.uDraw.value = live.arcs; arcU.uT.value = T; arcMats.forEach(m => { m.uniforms.uDraw.value = live.arcs; m.uniforms.uT.value = T; m.blending = live.light > .5 ? THREE.NormalBlending : THREE.AdditiveBlending; m.uniforms.uC.value.set(live.light > .5 ? '#1d4fa8' : '#9CC7FF'); });
  ringMat.opacity = live.ring * (live.light > .5 ? .5 : .35); ringMat.color.set(live.light > .5 ? '#1d4fa8' : '#9CC7FF');
  ringsG.rotation.y += dt * .06;
  orbits.forEach((o, k) => { const s = o.userData.sat, a = T * (.25 + k * .08) + k * 2; s.position.set(Math.cos(a) * s.userData.r, 0, Math.sin(a) * s.userData.r); s.material.opacity = live.ring; s.material.color.set(live.light > .5 ? '#1d4fa8' : '#ffffff'); });
  stars.material.opacity = .7 * (1 - live.light);
  stars.rotation.y = T * .004 + live.lon * .002;

  // markers + projected labels
  Object.entries(markers).forEach(([k, m]) => {
    m.on += ((m.focus || 0) - m.on) * .06;
    const pulse = (T * .8 + m.seed) % 1;
    m.ring.scale.setScalar(1 + pulse * (1.4 + m.on * 2.5)); m.ring.material.opacity = (1 - pulse) * (.5 + m.on * .5);
    m.ring.material.color.set(live.light > .5 ? '#1d4fa8' : '#5B9BFF'); m.dot.material.color.set(live.light > .5 ? '#0b0d12' : '#ffffff');
    m.dot.scale.setScalar(1 + m.on * .8); m.beam.scale.y = .001 + m.on * .55; m.beam.position.z = m.beam.scale.y / 2; m.beam.material.opacity = m.on * .85;
    if (m.tag) {
      m.g.getWorldPosition(wp); wn.copy(wp).sub(world.position).normalize();
      const facing = wn.dot(proj.copy(cam.position).sub(wp).normalize());
      proj.copy(wp).project(cam);
      m.tag.style.transform = `translate(${(proj.x * .5 + .5) * stage.clientWidth}px, ${(-proj.y * .5 + .5) * stage.clientHeight}px)`;
      m.tag.style.opacity = facing > .15 ? (.55 + m.on * .45) : 0;
      m.tag.classList.toggle('on', m.on > .5);
    }
  });

  // film parallax: pictures keep drifting with the scroll inside each stop
  const local = pS - Math.round(pS);
  films.forEach(fm => fm.style.translate = `0 ${local * -6}%`);
  card.style.translate = `${mouse.x * -14}px ${local * -60 + Math.sin(T * .7) * 6}px`;

  renderer.render(scene, cam);
}

/* ======================= BOOT ======================= */
(async () => {
  const [day, night, spec, bump] = await Promise.all(['/assets/earth/earth-blue-marble.jpg', '/assets/earth/earth-night.jpg', '/assets/earth/earth-water.png', '/assets/earth/earth-topology.png'].map(tex));
  earthU.tDay.value = day; earthU.tNight.value = night; earthU.tSpec.value = spec; earthU.tBump.value = bump;
  if (spec) { spec.colorSpace = THREE.NoColorSpace; buildDots(spec.image); }
  if (bump) bump.colorSpace = THREE.NoColorSpace;
  gsap.to(earthU.uReady, { value: 1, duration: 1.6, ease: 'power2.out' });
  gsap.fromTo(world.scale, { x: .7, y: .7, z: .7 }, { x: 1, y: 1, z: 1, duration: 2.4, ease: 'expo.out' });
})();
// preload the next pictures quietly
STEPS.forEach(s => { if (s.card && !s.card.src.endsWith('.mp4')) media(s.card.src); if (s.bg && !s.bg.src.endsWith('.mp4')) media(s.bg.src); });
requestAnimationFrame(frame);
