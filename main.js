/* Talentbridge — Sample 6 · The Journey
   One continuous camera flight. Every chapter is a station on the same route,
   joined by gates; one particle swarm becomes each part of the story. */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
const gsap = window.gsap, ST = window.ScrollTrigger; gsap.registerPlugin(ST);

/* ===================== DATA (talentbridge.co) ===================== */
const COMPANIES = [
  { id: 'biltflow', name: 'Biltflow', cat: 'Construction Intelligence', logo: 'assets/biltflow.svg', tint: 'var(--t-sand)', desc: 'The AI operating system for construction — BiltFlow OS™ connects every team, document, estimate, and supplier into one intelligent agentic workflow, from site discovery to project closeout.', site: 'https://biltflow.com/', page: '/portfolio/biltflow/', meta: ['BiltFlow OS™', 'Agentic workflow'] },
  { id: 'replaice', name: 'Replaice Technologies', cat: 'Technology and Engineering', logo: 'assets/replaice.png', tint: 'var(--t-sky)', desc: 'Autonomous AI Agents for enterprise growth — agentic CRM/ERP/HRMS/DMS systems, enterprise RAG (eRAG), AI Agent Workspace, LLM gateway.', site: 'https://replaice.ai/', page: '/portfolio/replaice-technologies/', meta: ['eRAG', 'AI Agent Workspace', 'LLM gateway'] },
  { id: 'huntjobs', name: 'HuntJobs', cat: 'AI · Talent Marketplace', logo: 'assets/huntjobs.webp', tint: 'var(--t-lav)', desc: 'Your next opportunity, delivered in a heartbeat. An AI-powered jobs marketplace matching professionals with employers globally. Mobile apps available on the App Store and Google Play; used by candidates hired at major global companies.', site: 'https://huntjobs.ai/', page: '/portfolio/huntjobs/', meta: ['App Store', 'Google Play'] },
  { id: 'skyforge', name: 'Skyforge', full: 'Skyforge Humanoids and Robotics', cat: 'Humanoids · Robotics', logo: null, wordmark: 'SKYFORGE', tint: 'var(--t-gold)', desc: 'Humanoids for industry. Skyforge builds humanoid robotics and operational intelligence for industrial environments, operating from Singapore, Bangalore and San Francisco — orchestrated and governed from Singapore.', site: null, page: '/portfolio/skyforge/', meta: ['Singapore', 'Bangalore', 'San Francisco'] },
  { id: 'tribe', name: 'Tribe', cat: 'Property and Lifestyle Technology', logo: 'assets/tribe.svg', tint: 'var(--t-sage)', desc: 'The AI-powered operating and lifestyle platform for modern rental communities - connecting leasing, residents, property teams and neighbourhood services through one intelligent experience.', site: null, page: '/portfolio/tribe/', meta: ['Rental communities'] }
];
const PRACTICES = [
  { t: 'Investment', lead: 'Permanent Capital.', p: "We deploy our own patient capital with complete alignment and active ownership. We don't dabble. We dominate.", shape: 'bars' },
  { t: 'Venture Building', lead: 'Deep operational and capital deployment.', p: 'Our 120+ team works inside every venture — forming companies, developing commercial models and scaling operating infrastructure.', shape: 'cluster' },
  { t: 'Technology & Engineering', lead: 'IP at the core.', p: 'We build proprietary systems designed to compound, scaling these innovations globally from our Singapore headquarters. 39+ patents filed across our portfolio.', shape: 'chip' },
  { t: 'Construction Intelligence', lead: 'The AI operating system for construction.', p: 'BiltFlow OS™ connects every team, document, estimate, and supplier into one intelligent agentic workflow, from site discovery to project closeout.', shape: 'skyline' }
];
const CITIES = [
  { name: 'Singapore', tag: 'Group HQ', tz: 'Asia/Singapore', ll: [1.35, 103.82] },
  { name: 'Sydney', tag: 'Australia', tz: 'Australia/Sydney', ll: [-33.87, 151.21] },
  { name: 'Bangalore', tag: 'India', tz: 'Asia/Kolkata', ll: [12.97, 77.59] },
  { name: 'San Francisco', tag: 'USA', tz: 'America/Los_Angeles', ll: [37.77, -122.42] },
  { name: 'London', tag: 'UK', tz: 'Europe/London', ll: [51.5, -0.12] }
];
/* the route: 17 stops, 9 chapters */
const STEPS = [
  { shape: 'hg', size: 2.6, glass: 1, sky: 1, ch: 0 },
  { shape: 'sphere', size: 5, ch: 1, spin: 1 },
  { shape: 'core', size: 6, ch: 2, spin: 1 },
  ...COMPANIES.map(c => ({ shape: 'logo-' + c.id, size: 4.4, ch: 3 })),
  ...PRACTICES.map(p => ({ shape: p.shape, size: 6, ch: 4 })),
  { shape: 'pillars', size: 6, ch: 5 },
  { shape: 'globe', size: 4.8, ch: 6, globe: 1 },
  { shape: 'globe', size: 4.8, ch: 6, globe: 1, sg: 1 },
  { shape: 'shield', size: 4.8, ch: 7 },
  { shape: 'hg', size: 2.6, glass: 1, sky: 1, ch: 8 }
];
const CHAPTERS = [
  { name: 'Dawn', step: 0, sky: ['#3a2418', '#06070b'] }, { name: 'One house', step: 1, sky: ['#10203f', '#05060a'] },
  { name: 'The Heart', step: 2, sky: ['#061d3a', '#020309'] }, { name: 'Portfolio', step: 3, sky: ['#1a1630', '#05060a'] },
  { name: 'Practice', step: 8, sky: ['#0d2533', '#04070a'] }, { name: 'Principles', step: 12, sky: ['#241c10', '#060504'] },
  { name: 'Global', step: 13, sky: ['#08214a', '#03050b'] }, { name: 'Governance', step: 15, sky: ['#161b26', '#05060a'] },
  { name: 'Let’s build', step: 16, sky: ['#3a2418', '#06070b'] }
];
const N = STEPS.length;

const $ = (s, e = document) => e.querySelector(s);
const $$ = (s, e = document) => [...e.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover)').matches;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('on'), 2200); };
const logoHTML = c => c.logo ? `<img src="${c.logo}" alt="${c.name} logo">` : `<span class="wm">${c.wordmark}</span>`;

/* ===================== CAPTIONS FROM DATA ===================== */
$('#coCaps').outerHTML = COMPANIES.map((c, i) => `
  <article class="cap" data-step="${3 + i}">
    <p class="kicker mono">03 · Operating Companies</p>
    <p class="co-meta mono"><b>0${i + 1} / 05</b><span>${c.cat}</span></p>
    <h2 class="h"><span class="ln"><span>${c.name}</span></span></h2>
    <p class="body">${c.desc}</p>
    <div class="co-card"><div class="co-logo" style="background:${c.tint}">${logoHTML(c)}</div>
      <div class="co-actions"><button data-case="${i}">Open case <span>→</span></button><a href="${c.page}">Company page →</a></div></div>
    <div class="co-dots">${COMPANIES.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div>
  </article>`).join('');
$('#prCaps').outerHTML = PRACTICES.map((p, i) => `
  <article class="cap" data-step="${8 + i}">
    <p class="kicker mono">04 · How we build</p>
    <div class="pr-big">0${i + 1}</div>
    <h2 class="h"><span class="ln"><span>${p.t}</span></span></h2>
    <p class="pr-lead">${p.lead}</p>
    <p class="body">${p.p}</p>
    <a class="cap-link" href="/practice/${['investment', 'venture-building', 'technology-engineering', 'construction-intelligence'][i]}/">Explore the practice <span>→</span></a>
  </article>`).join('');
/* every chapter links into its own sub page */
const CAP_LINKS = { 1: ['/about/', 'About Talentbridge'], 2: ['/about/approach/', 'Our approach'], 12: ['/about/vision-values/', 'Vision & values'], 13: ['/regions/', 'Global presence'], 14: ['/about/why-singapore/', 'Why Singapore'], 15: ['/about/#governance', 'Governance'] };
Object.entries(CAP_LINKS).forEach(([k, [h, l]]) => { const c = document.querySelector(`.cap[data-step="${k}"]`); if (c) c.insertAdjacentHTML('beforeend', `<a class="cap-link" href="${h}">${l} <span>→</span></a>`); });
$('#cities').innerHTML = CITIES.map((c, i) => `<li data-c="${i}"><span class="cn">${c.name}</span><span class="tg">${c.tag}</span><span class="tm">--:--:--</span></li>`).join('');
const caps = []; $$('.cap').forEach(c => caps[+c.dataset.step] = c);

/* route + index */
$('#routeStops').innerHTML = CHAPTERS.map((c, i) => `<li><button data-ch="${i}" aria-label="Go to ${c.name}"><i></i><span>${c.name}</span></button></li>`).join('');
$('#indexList').innerHTML = CHAPTERS.map((c, i) => `<li><a href="#story" data-ch="${i}"><span class="mono">${String(i + 1).padStart(2, '0')}</span>${c.name}<em>${c.step + 1}</em></a></li>`).join('');
$('#stepTot').textContent = N;

/* ===================== SCROLL (Lenis + story length) ===================== */
const story = $('#story');
story.style.height = `${N * 100}vh`;
let lenis = null;
if (!reduce && window.Lenis && fine) {
  lenis = new window.Lenis({ lerp: .08 });
  lenis.on('scroll', ST.update);
  gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
  lenis.stop();
}
const go = y => lenis ? lenis.scrollTo(y, { duration: 1.6, easing: t => 1 - Math.pow(1 - t, 4) }) : scrollTo({ top: y, behavior: 'smooth' });
const stepY = i => story.offsetTop + i * innerHeight;
const goStep = i => go(stepY(clamp(i, 0, N - 1)));
document.addEventListener('click', e => {
  const out = e.target.closest('a[href^="/"]');
  if (out && !e.metaKey && !e.ctrlKey && !e.shiftKey) { e.preventDefault(); $('#leave').classList.add('on'); setTimeout(() => location.href = out.getAttribute('href'), 700); return; }
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  e.preventDefault(); setIndex(false);
  if (a.dataset.ch !== undefined) return goStep(CHAPTERS[+a.dataset.ch].step);
  const t = document.querySelector(a.getAttribute('href')); if (t === story) return goStep(0);
  if (t) go(t.offsetTop);
});
$$('#routeStops button').forEach(b => b.onclick = () => goStep(CHAPTERS[+b.dataset.ch].step));
// gentle snap so every stop lands framed
let snapT; addEventListener('scroll', () => {
  clearTimeout(snapT);
  snapT = setTimeout(() => {
    const r = story.getBoundingClientRect(); if (r.top > 0 || r.bottom < innerHeight) return;
    const f = -r.top / innerHeight, near = Math.round(f);
    if (Math.abs(f - near) > .02 && Math.abs(f - near) < .45) go(stepY(near));
  }, 220);
}, { passive: true });
addEventListener('keydown', e => {
  if (!$('#case').classList.contains('open')) {
    const r = story.getBoundingClientRect(); if (r.top > 1 || r.bottom < innerHeight) return;
    const cur = Math.round(-r.top / innerHeight);
    if (e.key === 'ArrowDown' || e.key === 'PageDown') { e.preventDefault(); goStep(cur + 1); }
    if (e.key === 'ArrowUp' || e.key === 'PageUp') { e.preventDefault(); goStep(cur - 1); }
  }
});

/* index menu */
const idx = $('#index'), idxBtn = $('#indexBtn');
function setIndex(open) { if (open === !idx.hidden) return; idx.hidden = !open; idxBtn.setAttribute('aria-expanded', open); if (open) gsap.fromTo('#indexList li', { opacity: 0, x: 20 }, { opacity: 1, x: 0, stagger: .04, duration: .6, ease: 'expo.out' }); }
idxBtn.onclick = () => setIndex(idx.hidden);
document.addEventListener('click', e => { if (!idx.hidden && !idx.contains(e.target) && !idxBtn.contains(e.target)) setIndex(false); });

/* cursor */
if (fine) {
  const cur = $('#cursor'); document.body.classList.add('has-cursor');
  const qx = gsap.quickTo(cur, 'x', { duration: .2, ease: 'power3' }), qy = gsap.quickTo(cur, 'y', { duration: .2, ease: 'power3' });
  addEventListener('pointermove', e => { qx(e.clientX); qy(e.clientY); cur.classList.toggle('big', !!e.target.closest?.('a, button, label, input, textarea, .ccard')); });
}

/* live data */
let tasks = 140283, msgs = 892105;
const fmts = CITIES.map(c => new Intl.DateTimeFormat('en-GB', { timeZone: c.tz, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }));
setInterval(() => {
  if (document.hidden) return;
  tasks += 1 + (Math.random() * 3 | 0); msgs += 3 + (Math.random() * 11 | 0);
  $('#tasks').textContent = tasks.toLocaleString('en-US'); $('#msgs').textContent = msgs.toLocaleString('en-US');
  const n = new Date(); $$('#cities .tm').forEach((t, i) => t.textContent = fmts[i].format(n));
}, 1000);
function countUp(el) { const to = +el.dataset.count, suf = el.dataset.suf || '', o = { v: 0 }; gsap.to(o, { v: to, duration: 1.8, ease: 'power3.out', onUpdate: () => el.textContent = Math.round(o.v) + suf }); }

/* ===================== CAPTION CHOREOGRAPHY ===================== */
let activeStep = -1, counted = false;
function showStep(i) {
  if (i === activeStep) return;
  const prev = caps[activeStep]; activeStep = i;
  if (prev) { gsap.killTweensOf(prev); gsap.to(prev, { opacity: 0, filter: 'blur(8px)', duration: .45, ease: 'power2.in', onComplete: () => prev.classList.remove('on') }); }
  const c = caps[i]; if (!c) return;
  gsap.killTweensOf(c); c.classList.add('on');
  gsap.fromTo(c, { opacity: 0, filter: 'blur(10px)' }, { opacity: 1, filter: 'blur(0px)', duration: .9, delay: .15, ease: 'power2.out' });
  gsap.fromTo($$('.ln > span', c), { yPercent: 115 }, { yPercent: 0, duration: 1.2, stagger: .08, delay: .15, ease: 'expo.out' });
  gsap.fromTo([...c.children].filter(el => !el.matches('.h, .big, .quote')), { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 1, stagger: .07, delay: .3, ease: 'expo.out' });
  if (i === 1 && !counted) { counted = true; $$('.stats b').forEach(countUp); }
  // HUD
  const ch = CHAPTERS.reduce((a, c, k) => c.step <= i ? k : a, 0);
  $('#sceneNum').textContent = String(ch + 1).padStart(2, '0'); $('#sceneName').textContent = CHAPTERS[ch].name;
  $('#stepNum').textContent = String(i + 1).padStart(2, '0');
  $$('#routeStops button').forEach((b, k) => { b.classList.toggle('on', k === ch); b.classList.toggle('done', k < ch); });
  $$('#indexList a').forEach((a, k) => a.classList.toggle('on', k === ch));
  gsap.to('#stage', { '--sky1': CHAPTERS[ch].sky[0], '--sky2': CHAPTERS[ch].sky[1], duration: 1.4, ease: 'power2.out' });
}
document.addEventListener('click', e => { const b = e.target.closest('[data-case]'); if (b) openCase(+b.dataset.case, e.clientX, e.clientY); });
$$('#cities li').forEach(li => li.addEventListener('click', () => { cityPin = +li.dataset.c; }));
let cityPin = -1;

/* ===================== SHAPES ===================== */
const NOISE = `vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){const vec2 C=vec2(1.0/6.0,1.0/3.0);const vec4 D=vec4(0.0,0.5,1.0,2.0);vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.0-g;vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;i=mod289(i);vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));float n_=0.142857142857;vec3 ns=n_*D.wyz-D.xzx;vec4 j=p-49.0*floor(p*ns.z*ns.z);vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.0*x_);vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;vec4 h=1.0-abs(x)-abs(y);vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);vec4 s0=floor(b0)*2.0+1.0;vec4 s1=floor(b1)*2.0+1.0;vec4 sh=-step(h,vec4(0.0));vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);m=m*m;return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));}`;
const SMALL = innerWidth < 760, PN = SMALL ? 7000 : 15000;
const SH = {};
const easeC = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
function fromList(list) {
  const M = list.length / 3, out = new Float32Array(PN * 3);
  let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
  for (let j = 0; j < M; j++) { const x = list[j * 3], y = list[j * 3 + 1]; a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, y); d = Math.max(d, y); }
  const cx = (a + b) / 2, cy = (c + d) / 2;
  for (let i = 0; i < PN; i++) { const j = (Math.random() * M) | 0; out[i * 3] = list[j * 3] - cx + (Math.random() - .5) * .02; out[i * 3 + 1] = list[j * 3 + 1] - cy + (Math.random() - .5) * .02; out[i * 3 + 2] = list[j * 3 + 2] + (Math.random() - .5) * .02; }
  out.size = Math.max(b - a, d - c) || 1; return out;
}
function sampleCanvas(cv, worldW, depth, test) { const ctx = cv.getContext('2d'), W = cv.width, H = cv.height, dt = ctx.getImageData(0, 0, W, H).data, L = []; const st = Math.max(2, Math.round(Math.sqrt(W * H / 60000))); for (let y = 0; y < H; y += st) for (let x = 0; x < W; x += st) { const k = (y * W + x) * 4; if (test(dt[k], dt[k + 1], dt[k + 2], dt[k + 3])) L.push((x - W / 2) / W * worldW, -(y - H / 2) / W * worldW, (Math.random() - .5) * depth); } return L; }
const fib = (n, r, out = [], cx = 0, cy = 0, cz = 0) => { const ga = Math.PI * (3 - Math.sqrt(5)); for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + .5) / n, rr = Math.sqrt(1 - y * y), t = ga * i; out.push(cx + Math.cos(t) * rr * r, cy + y * r, cz + Math.sin(t) * rr * r); } return out; };
const seg = (out, a, b, n, j = .02) => { for (let i = 0; i < n; i++) { const t = Math.random(); out.push(a[0] + (b[0] - a[0]) * t + (Math.random() - .5) * j, a[1] + (b[1] - a[1]) * t + (Math.random() - .5) * j, a[2] + (b[2] - a[2]) * t + (Math.random() - .5) * j); } };
function buildStatic() {
  { const cv = document.createElement('canvas'); cv.width = 1040; cv.height = 980; const ctx = cv.getContext('2d'); ctx.setTransform(.2, 0, 0, -.2, 0, 980); ctx.fillStyle = '#fff'; $$('#hgMark path').forEach(p => ctx.fill(new Path2D(p.getAttribute('d')))); SH.hg = fromList(sampleCanvas(cv, 5, .5, (r, g, b, a) => a > 128)); }
  SH.sphere = fromList(fib(PN, 2.3));
  { const L = fib(Math.round(PN * .3), .85), v = new THREE.Vector3(); [[.3, 0, 1.7], [1.1, .4, 2.1], [-.7, 1.2, 2.4], [.2, 2.1, 2.7], [1.5, -.8, 3]].forEach(([rx, rz, R]) => { const e = new THREE.Euler(rx, 0, rz); for (let i = 0; i < PN * .14; i++) { const a = Math.random() * 6.283; v.set(Math.cos(a) * R, (Math.random() - .5) * .04, Math.sin(a) * R).applyEuler(e); L.push(v.x, v.y, v.z); } const a0 = Math.random() * 6.28; v.set(Math.cos(a0) * R, 0, Math.sin(a0) * R).applyEuler(e); fib(260, .13, L, v.x, v.y, v.z); }); SH.core = fromList(L); }
  { const L = []; for (let i = 0; i < 10; i++) { const x = (i - 4.5) * .46, h = .35 * Math.pow(1.27, i), base = -1.7, n = Math.round(PN * .075 * (.4 + h / 3.2)); for (let k = 0; k < n; k++) { const f = Math.random(); let px = x + (Math.random() - .5) * .32, py = base + Math.random() * h; if (f < .5) px = x + (Math.random() < .5 ? -.16 : .16); else if (f < .7) py = base + h; L.push(px, py, (Math.random() - .5) * .32); } } for (let i = 0; i < PN * .12; i++) { const t = Math.random() * 9; L.push((t - 4.5) * .46, -1.7 + .35 * Math.pow(1.27, t) + .35, 0); } SH.bars = fromList(L); }
  { const nodes = [[0, 0, 0, .75], [-2, 1.1, .3, .42], [1.9, 1.3, -.2, .5], [-1.7, -1.3, .2, .38], [1.8, -1.2, .4, .5], [0, 2.2, -.4, .32], [0, -2.2, .3, .32]], L = [], tot = nodes.reduce((s, n) => s + n[3] * n[3], 0); nodes.forEach(n => fib(Math.round(PN * .7 * n[3] * n[3] / tot), n[3], L, n[0], n[1], n[2])); nodes.slice(1).forEach(n => seg(L, nodes[0], n, PN * .04, .03)); [[1, 5], [2, 5], [3, 6], [4, 6], [1, 3], [2, 4]].forEach(([a, b]) => seg(L, nodes[a], nodes[b], PN * .012)); SH.cluster = fromList(L); }
  { const L = [], P = 1.6; for (let i = 0; i < PN * .32; i++) L.push(Math.round((Math.random() - .5) * 18) / 10, Math.round((Math.random() - .5) * 18) / 10, .05); [[[-P, -P, 0], [P, -P, 0]], [[P, -P, 0], [P, P, 0]], [[P, P, 0], [-P, P, 0]], [[-P, P, 0], [-P, -P, 0]]].forEach(([a, b]) => seg(L, a, b, PN * .04)); for (let k = 0; k < 12; k++) { const o = -1.4 + k * (2.8 / 11); seg(L, [o, P, 0], [o, P + .55, 0], PN * .006); seg(L, [o, -P, 0], [o, -P - .55, 0], PN * .006); seg(L, [P, o, 0], [P + .55, o, 0], PN * .006); seg(L, [-P, o, 0], [-P - .55, o, 0], PN * .006); } const c = Math.cos(-.55), s = Math.sin(-.55); for (let i = 0; i < L.length; i += 3) { const y = L[i + 1], z = L[i + 2]; L[i + 1] = y * c - z * s; L[i + 2] = y * s + z * c; } SH.chip = fromList(L); }
  { const L = [], base = -1.8; [[-2.5, .6, 1.5], [-1.7, .7, 2.8], [-.85, .55, 2], [0, .8, 3.5], [.95, .6, 2.4], [1.75, .7, 3], [2.55, .5, 1.3]].forEach(([x, w, h]) => { const n = Math.round(PN * .1 * h / 2.4); for (let k = 0; k < n; k++) L.push(x + Math.round((Math.random() - .5) * w / .12) * .12, base + Math.round(Math.random() * h / .16) * .16, (Math.random() - .5) * .05); seg(L, [x - w / 2, base, 0], [x - w / 2, base + h, 0], PN * .01); seg(L, [x + w / 2, base, 0], [x + w / 2, base + h, 0], PN * .01); seg(L, [x - w / 2, base + h, 0], [x + w / 2, base + h, 0], PN * .008); }); seg(L, [3.2, base, 0], [3.2, 2.5, 0], PN * .03); seg(L, [1.6, 2.5, 0], [4.1, 2.5, 0], PN * .03); seg(L, [2.2, 2.5, 0], [2.2, 1.6, 0], PN * .008); seg(L, [-3.4, base, 0], [4.2, base, 0], PN * .04); SH.skyline = fromList(L); }
  { const L = []; [-2.1, -.7, .7, 2.1].forEach(x => { for (let i = 0; i < PN * .22; i++) { const a = Math.random() * 6.283; L.push(x + Math.cos(a) * .36, -1.8 + Math.random() * 3.6, Math.sin(a) * .36); } }); seg(L, [-2.8, -1.85, 0], [2.8, -1.85, 0], PN * .06, .08); seg(L, [-2.8, 1.9, 0], [2.8, 1.9, 0], PN * .06, .08); SH.pillars = fromList(L); }
  { const L = [], sd = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy), 0, 1); return Math.hypot(px - ax - dx * t, py - ay - dy * t); }; while (L.length < 60000 * 3) { const x = (Math.random() - .5) * 3.4, y = -2.3 + Math.random() * 4.1, w = y > -.2 ? 1.6 - Math.max(0, y - 1.4) * .6 : 1.6 * Math.sqrt(Math.max(0, (y + 2.2) / 2)); if (Math.abs(x) > w || y > 1.7) continue; if (Math.min(sd(x, y, -.7, .05, -.15, -.6), sd(x, y, -.15, -.6, .85, .8)) < .17) continue; if (!(w - Math.abs(x) < .08 || y > 1.62) && Math.random() < .35) continue; L.push(x, y, (Math.random() - .5) * .25); } SH.shield = fromList(L); }
}
function buildLogo(c) {
  return new Promise(res => {
    if (!c.logo) { const cv = document.createElement('canvas'), ctx = cv.getContext('2d'); ctx.font = '800 200px "Hanken Grotesk", sans-serif'; cv.width = ctx.measureText(c.wordmark).width + 40; cv.height = 260; ctx.font = '800 200px "Hanken Grotesk", sans-serif'; ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(c.wordmark, cv.width / 2, 135); SH['logo-' + c.id] = fromList(sampleCanvas(cv, 6, .25, (r, g, b, a) => a > 128)); return res(); }
    const img = new Image(); img.onload = () => { const W = 900, H = Math.round(900 * img.naturalHeight / img.naturalWidth) || 300, cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.getContext('2d').drawImage(img, 0, 0, W, H); SH['logo-' + c.id] = fromList(sampleCanvas(cv, 6, .2, (r, g, b, a) => a > 100 && (.3 * r + .59 * g + .11 * b) < 235)); res(); }; img.onerror = res; img.src = c.logo;
  });
}
function llVec(lat, lon, r) { const p = (90 - lat) * Math.PI / 180, t = (lon + 180) * Math.PI / 180; return new THREE.Vector3(-r * Math.sin(p) * Math.cos(t), r * Math.cos(p), r * Math.sin(p) * Math.sin(t)); }
async function buildGlobe() {
  try {
    const [{ feature }, topo] = await Promise.all([import('https://cdn.jsdelivr.net/npm/topojson-client@3.1.0/+esm'), fetch('https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/land-110m.json').then(r => r.json())]);
    const land = feature(topo, topo.objects.land), W = 1024, H = 512, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const ctx = cv.getContext('2d'); ctx.fillStyle = '#fff';
    land.features.flatMap(f => f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates).forEach(poly => { ctx.beginPath(); poly.forEach(ring => { let px = null; ring.forEach(([lo, la], k) => { const x = (lo + 180) / 360 * W, y = (90 - la) / 180 * H; if (!k || Math.abs(x - px) > W / 2) ctx.moveTo(x, y); else ctx.lineTo(x, y); px = x; }); ctx.closePath(); }); ctx.fill('evenodd'); });
    const img = ctx.getImageData(0, 0, W, H).data, L = [], M = 90000, ga = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < M; i++) { const y = 1 - 2 * (i + .5) / M, rr = Math.sqrt(1 - y * y), t = ga * i, x = Math.cos(t) * rr, z = Math.sin(t) * rr, lat = 90 - Math.acos(y) * 180 / Math.PI; let lon = Math.atan2(z, -x) * 180 / Math.PI - 180; if (lon < -180) lon += 360; const px = Math.min(W - 1, Math.max(0, ((lon + 180) / 360 * W) | 0)), py = Math.min(H - 1, ((90 - lat) / 180 * H) | 0); if ((img[(py * W + px) * 4 + 3] > 128 && lat > -58) || Math.random() < .03) L.push(x * 2.2, y * 2.2, z * 2.2); }
    SH.globe = fromList(L);
  } catch (e) { console.warn('globe data unavailable', e); SH.globe = fromList(fib(PN, 2.2)); }
  SH.globe.size = 4.4;
}

/* ===================== THE JOURNEY ENGINE ===================== */
let morphTo = () => {}, burst = () => {};
function initJourney() {
  const canvas = $('#gl');
  const R = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  R.setPixelRatio(Math.min(devicePixelRatio, SMALL ? 1.5 : 2)); R.outputColorSpace = THREE.SRGBColorSpace;
  R.toneMapping = THREE.ACESFilmicToneMapping;
  if ('transmissionResolutionScale' in R) R.transmissionResolutionScale = SMALL ? .5 : .75;
  const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x05060a, 30, 70);
  const cam = new THREE.PerspectiveCamera(38, 1, .1, 160); scene.add(cam);
  import('https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/environments/RoomEnvironment.js').then(({ RoomEnvironment }) => { scene.environment = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(R), .04).texture; }).catch(() => {});

  /* the route */
  const S = STEPS.map((_, i) => new THREE.Vector3(Math.sin(i * .85) * 8, Math.cos(i * .6) * 3, -i * 26));
  const camOff = i => new THREE.Vector3(Math.sin(i * 1.7) * 2.4, .5 + Math.sin(i * .9) * .7, 11);
  const camCurve = new THREE.CatmullRomCurve3(S.map((s, i) => s.clone().add(camOff(i))), false, 'centripetal');
  const swarmCurve = new THREE.CatmullRomCurve3(S.map(s => s.clone()), false, 'centripetal');
  const lookShift = () => SMALL ? new THREE.Vector3(0, -1.9, 0) : new THREE.Vector3(-3.2, 0, 0);
  const centerShift = () => new THREE.Vector3(0, SMALL ? -2 : -1.25, 0);

  /* gates — the logo's orbit, one between every stop */
  const gateMat = new THREE.LineBasicMaterial({ color: 0x5B9BFF, transparent: true, opacity: .6, fog: true });
  const gateMat2 = new THREE.LineBasicMaterial({ color: 0x9CC7FF, transparent: true, opacity: .18, fog: true });
  const dotTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, '#fff'); gr.addColorStop(.3, '#9CC7FF'); gr.addColorStop(1, 'rgba(91,155,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const circle = (r, n = 128) => new THREE.BufferGeometry().setFromPoints(new THREE.EllipseCurve(0, 0, r, r).getPoints(n).map(p => new THREE.Vector3(p.x, p.y, 0)));
  const gates = [];
  for (let i = 0; i < N - 1; i++) {
    const t = (i + .5) / (N - 1), p = camCurve.getPoint(t), tan = camCurve.getTangent(t);
    const g = new THREE.Group(); g.position.copy(p); g.lookAt(p.clone().add(tan));
    g.add(new THREE.LineLoop(circle(4.6), gateMat)); g.add(new THREE.LineLoop(circle(4.2), gateMat2));
    const ell = new THREE.LineLoop(circle(5.2), gateMat2); ell.scale.set(1, .42, 1); ell.rotation.z = (i % 2 ? .5 : -.5); g.add(ell);
    const dot = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex, transparent: true, depthWrite: false, toneMapped: false })); dot.scale.setScalar(.6); g.add(dot); g.userData.dot = dot;
    scene.add(g); gates.push(g);
  }
  /* dust along the route — gives the flight its speed */
  { const M = SMALL ? 2500 : 6000, pos = new Float32Array(M * 3), v = new THREE.Vector3();
    for (let k = 0; k < M; k++) { const base = camCurve.getPoint(Math.random()); v.randomDirection().multiplyScalar(4 + Math.random() * 18); pos.set([base.x + v.x, base.y + v.y, base.z + v.z], k * 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    scene.add(new THREE.Points(g, new THREE.PointsMaterial({ size: .07, color: 0x9CC7FF, transparent: true, opacity: .55, depthWrite: false, toneMapped: false, map: dotTex, blending: THREE.AdditiveBlending }))); }

  /* real sky — the client's sunrise video, carried by the camera */
  const vid = $('#sky'); vid.play?.().catch(() => {});
  const vtex = new THREE.VideoTexture(vid); vtex.colorSpace = THREE.SRGBColorSpace;
  const skyMat = new THREE.ShaderMaterial({ uniforms: { map: { value: vtex }, uK: { value: 1 }, uCover: { value: new THREE.Vector2(1, 1) } }, toneMapped: false, fog: false,
    vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'uniform sampler2D map; uniform float uK; uniform vec2 uCover; varying vec2 vUv; void main(){ vec3 c=texture2D(map,(vUv-.5)*uCover+.5).rgb; c=pow(c,vec3(2.2)); c*=mix(.3,.85,smoothstep(0.,.8,vUv.y))*(1.-.5*length(vUv-.5))*uK; gl_FragColor=vec4(pow(c,vec3(1./2.2)),1.); }' });
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), skyMat); sky.position.z = -60; cam.add(sky);

  /* glass orb at the first and last stop */
  const glass = new THREE.Mesh(new THREE.SphereGeometry(1.85, SMALL ? 64 : 128, SMALL ? 64 : 128), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0, transmission: 1, thickness: .7, ior: 1.33, clearcoat: 1, iridescence: .35, iridescenceIOR: 1.25, attenuationColor: new THREE.Color('#d6e6ff'), attenuationDistance: 12, envMapIntensity: .7 }));
  scene.add(glass);
  const key = new THREE.DirectionalLight(0xffffff, 2); key.position.set(-4, 6, 8); cam.add(key);

  /* the swarm */
  const outer = new THREE.Group(), inner = new THREE.Group(); outer.add(inner); scene.add(outer);
  const A = new Float32Array(PN * 3), B = new Float32Array(PN * 3), rnd = new Float32Array(PN);
  for (let i = 0; i < PN; i++) { const v = new THREE.Vector3().randomDirection().multiplyScalar(6 + Math.random() * 10); A.set([v.x, v.y, v.z], i * 3); B.set([v.x, v.y, v.z], i * 3); rnd[i] = Math.random(); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(A, 3)); geo.setAttribute('aB', new THREE.BufferAttribute(B, 3)); geo.setAttribute('aRand', new THREE.BufferAttribute(rnd, 1)); geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 100);
  const mouse = new THREE.Vector2(9, 9);
  const pmat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, toneMapped: false, blending: THREE.AdditiveBlending,
    uniforms: { uT: { value: 0 }, uMix: { value: 1 }, uPx: { value: R.getPixelRatio() }, uSize: { value: SMALL ? 2.4 : 2.8 }, uScatter: { value: reduce ? 0 : 1 }, uRepel: { value: fine ? 1 : 0 }, uAspect: { value: 1 }, uBurst: { value: 0 }, uMouse: { value: mouse }, uA: { value: new THREE.Color('#ffffff') }, uB: { value: new THREE.Color('#5B9BFF') }, uAlpha: { value: 1 } },
    vertexShader: `uniform float uT,uMix,uPx,uSize,uScatter,uRepel,uAspect,uBurst; uniform vec2 uMouse; attribute vec3 aB; attribute float aRand; varying float vR; varying float vG; ${NOISE}
      float ez(float t){return t<.5?4.*t*t*t:1.-pow(-2.*t+2.,3.)/2.;}
      void main(){ float t=ez(clamp((uMix-aRand*.4)/.6,0.,1.)); vec3 p=mix(position,aB,t); float sw=sin(t*3.14159);
        vec3 q=p*.5+uT*.06; vec3 n=vec3(snoise(q),snoise(q+17.3),snoise(q+41.7)); p+=n*(.025+sw*1.4*uScatter+uBurst*1.8*aRand);
        vec4 mv=modelViewMatrix*vec4(p,1.); vec4 cp=projectionMatrix*mv; vec2 nd=cp.xy/cp.w; vec2 dm=nd-uMouse; dm.x*=uAspect; float md=length(dm);
        float push=smoothstep(.2,0.,md)*uRepel; vec2 dir=md>1e-4?dm/md:vec2(0.); dir.x/=uAspect; mv.xy+=normalize(dir+1e-6)*push*.7;
        gl_Position=projectionMatrix*mv; gl_PointSize=uSize*uPx*(.55+aRand*.9)*(11./-mv.z); vR=aRand; vG=push; }`,
    fragmentShader: `uniform vec3 uA,uB; uniform float uAlpha; varying float vR; varying float vG;
      void main(){ float d=length(gl_PointCoord-.5); if(d>.5) discard; float a=smoothstep(.5,.05,d); vec3 c=mix(uA,uB,smoothstep(.45,1.,vR)); c=mix(c,uB,vG); gl_FragColor=vec4(c,a*uAlpha*(.55+vR*.35)); }` });
  inner.add(new THREE.Points(geo, pmat));

  /* globe extras */
  const markers = CITIES.map((c, i) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex, color: i ? 0xffd36b : 0xff4d3d, transparent: true, opacity: 0, depthWrite: false, depthTest: false, toneMapped: false })); m.position.copy(llVec(c.ll[0], c.ll[1], 2.26)); m.scale.setScalar(i ? .38 : .55); inner.add(m); return m; });
  const sgv = llVec(1.35, 103.82, 2.26);
  const arcs = CITIES.map((c, i) => { if (!i) return null; const b = llVec(c.ll[0], c.ll[1], 2.26), mid = sgv.clone().add(b).multiplyScalar(.5); mid.setLength(2.26 + sgv.distanceTo(b) * .45); const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(new THREE.QuadraticBezierCurve3(sgv, mid, b).getPoints(64)), new THREE.LineBasicMaterial({ color: 0x9CC7FF, transparent: true, opacity: 0, depthTest: false, toneMapped: false })); inner.add(l); return l; });

  let cur = 'cloud';
  morphTo = key => { const arr = SH[key]; if (!arr || key === cur) return; cur = key; const m = pmat.uniforms.uMix.value; for (let i = 0; i < PN; i++) { const t = m >= 1 ? 1 : easeC(clamp((m - rnd[i] * .4) / .6, 0, 1)), j = i * 3; A[j] += (B[j] - A[j]) * t; A[j + 1] += (B[j + 1] - A[j + 1]) * t; A[j + 2] += (B[j + 2] - A[j + 2]) * t; } B.set(arr); geo.attributes.position.needsUpdate = true; geo.attributes.aB.needsUpdate = true; pmat.uniforms.uMix.value = 0; };
  let bv = 0; burst = () => bv = 1;

  const resize = () => { const w = canvas.clientWidth, h = canvas.clientHeight; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); pmat.uniforms.uAspect.value = cam.aspect; };
  resize(); addEventListener('resize', resize);
  addEventListener('pointermove', e => mouse.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1));

  let f = 0, fS = 0, rotY = 0, scl = 1, lastIdx = -1;
  const tmp = new THREE.Vector3(), look = new THREE.Vector3();
  gsap.ticker.add((time, dtMs) => {
    const dt = Math.min(.05, dtMs / 1000), k = 1 - Math.pow(.002, dt);
    const r = story.getBoundingClientRect();
    f = clamp(-r.top / innerHeight, 0, N - 1); fS += (f - fS) * (1 - Math.pow(.0005, dt));
    const t = fS / (N - 1), idx = Math.round(fS), st = STEPS[idx], local = fS - idx + .5;
    if (idx !== lastIdx) { lastIdx = idx; if (booted) { showStep(idx); morphTo(st.shape); } }
    if (booted && cur !== st.shape) morphTo(st.shape); // late-loading shapes
    // camera along the route; look target blends between "offset for caption" and "centred" for hero/end
    const centred = Math.max(clamp(1 - fS * 1.2, 0, 1), clamp((fS - (N - 2)) * 1.2, 0, 1));
    cam.position.copy(camCurve.getPoint(t));
    const sp = swarmCurve.getPoint(t);
    look.copy(sp).add(lookShift().lerp(centerShift(), centred));
    const mx = mouse.x > 5 ? 0 : mouse.x, my = mouse.x > 5 ? 0 : mouse.y;
    look.x += mx * .6; look.y += my * .4;
    cam.lookAt(look);
    // swarm faces the camera
    outer.position.copy(sp); outer.quaternion.copy(cam.quaternion);
    const target = st.size / (SH[st.shape]?.size || 4.6) * (SMALL ? .66 : 1); scl += (target - scl) * k; outer.scale.setScalar(scl * (1 + bv * .05));
    outer.updateMatrixWorld(true);
    if (st.globe) { const ci = cityPin >= 0 ? cityPin : (st.sg ? 0 : Math.min(4, Math.floor(clamp(local, 0, .999) * 5)));
      $$('#cities li').forEach((li, k2) => li.classList.toggle('on', k2 === ci));
      const v = llVec(CITIES[ci].ll[0], CITIES[ci].ll[1], 1), a = Math.atan2(-v.x, v.z); const tgt = a + Math.round((rotY - a) / 6.2832) * 6.2832; rotY += (tgt - rotY) * (1 - Math.pow(.02, dt)); inner.rotation.set(.3, rotY, 0);
      markers.forEach((m, i) => { tmp.copy(m.position).applyMatrix4(inner.matrixWorld).sub(outer.position).applyQuaternion(cam.quaternion.clone().invert()); const facing = clamp((tmp.z / (2.26 * scl) + .15) * 2.5, 0, 1); m.material.opacity += (facing * (i === ci || i === 0 ? 1 : .45) - m.material.opacity) * k; });
      arcs.forEach((a2, i) => { if (a2) a2.material.opacity += ((i === ci ? .9 : .25) - a2.material.opacity) * k; });
    } else {
      if (cityPin >= 0) cityPin = -1;
      if (st.spin) rotY += dt * (reduce ? 0 : .25); else rotY += ((Math.round(rotY / 6.2832) * 6.2832 + mx * .4) - rotY) * k;
      inner.rotation.set(st.spin ? .25 : -my * .2, rotY, 0);
      markers.forEach(m => m.material.opacity *= .85); arcs.forEach(a2 => a2 && (a2.material.opacity *= .85));
    }
    // glass orb
    const gIdx = fS < N / 2 ? 0 : N - 1, gv = clamp(1 - Math.abs(fS - gIdx) * 1.4, 0, 1);
    glass.visible = gv > .01; glass.position.copy(S[gIdx]); glass.scale.setScalar(Math.max(.001, easeC(gv)));
    // sky video: full at the start and the end
    const sv = Math.max(clamp(1 - fS * 1.1, 0, 1), clamp((fS - (N - 2)) * 1.1, 0, 1));
    sky.visible = sv > .01; skyMat.uniforms.uK.value = sv;
    if (sky.visible) { const h = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * 60 * 2, w = h * cam.aspect; sky.scale.set(w, h, 1); const va = (vid.videoWidth || 16) / (vid.videoHeight || 9), ra = w / h; skyMat.uniforms.uCover.value.set(ra > va ? 1 : ra / va, ra > va ? va / ra : 1); }
    // gates pulse + travelling light
    gates.forEach((g, i) => { const a = time * 1.2 + i; g.userData.dot.position.set(Math.cos(a) * 4.6, Math.sin(a) * 4.6, 0); g.rotation.z += dt * .1 * (i % 2 ? 1 : -1); });
    bv *= Math.pow(.06, dt);
    const u = pmat.uniforms; u.uT.value = time; u.uMix.value = Math.min(1, u.uMix.value + dt / (reduce ? .5 : 1.6)); u.uBurst.value = reduce ? 0 : bv;
    // route fill
    $('#routeFill').style.transform = `scaleX(${fS / (N - 1)})`;
    if (r.bottom > 0 && r.top < innerHeight) R.render(scene, cam);
  });
}
$('#stage').addEventListener('click', e => { if (!e.target.closest('a, button, li, .co-card')) burst(); });

/* ===================== HEADER THEME ===================== */
addEventListener('scroll', () => {
  const under = document.elementsFromPoint(innerWidth / 2, 40).find(el => !el.closest('.top') && !el.closest('.index'));
  document.body.classList.toggle('light-top', !!under?.closest('.companies'));
}, { passive: true });

/* ===================== COMPANIES + CASE ===================== */
$('#cgrid').innerHTML = COMPANIES.map((c, i) => `<button class="ccard" data-case="${i}" style="background:${c.tint}"><span class="mono">${c.cat}</span><span class="cl">${logoHTML(c)}</span><span><h3>${c.name}</h3><span class="go"><span>Open case</span><span>↗</span></span></span></button>`).join('');
gsap.from('.ccard', { y: 60, opacity: 0, stagger: .08, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '#cgrid', start: 'top 85%', once: true } });
const caseEl = $('#case'); let caseI = 0, lastFocus;
function fillCase() { const c = COMPANIES[caseI]; caseEl.style.background = c.tint; $('#caseCat').textContent = c.cat; $('#caseName').textContent = c.full || c.name; $('#caseDesc').textContent = c.desc; $('#caseLogo').innerHTML = logoHTML(c); $('#caseMeta').innerHTML = c.meta.map(m => `<li>${m}</li>`).join('') + '<li>Governed from Singapore</li>'; $('#caseLinks').innerHTML = (c.site ? `<a class="solid" href="${c.site}" target="_blank" rel="noopener">Visit website ↗</a>` : '') + `<a href="${c.page}">Full company page →</a>`; $('#caseIdx').textContent = `0${caseI + 1} / 05`; }
function openCase(i, x = innerWidth / 2, y = innerHeight / 2) { caseI = i; fillCase(); lastFocus = document.activeElement; caseEl.style.setProperty('--cx', x + 'px'); caseEl.style.setProperty('--cy', y + 'px'); caseEl.classList.add('open'); caseEl.setAttribute('aria-hidden', 'false'); document.body.classList.add('locked'); lenis?.stop(); gsap.fromTo('#caseName', { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1.1, delay: .3, ease: 'expo.out' }); setTimeout(() => $('#caseX').focus(), 400); }
function closeCase() { caseEl.classList.remove('open'); caseEl.setAttribute('aria-hidden', 'true'); document.body.classList.remove('locked'); lenis?.start(); lastFocus?.focus?.(); }
$('#caseX').onclick = closeCase;
$('#casePrev').onclick = () => { caseI = (caseI + 4) % 5; fillCase(); };
$('#caseNext').onclick = () => { caseI = (caseI + 1) % 5; fillCase(); };
addEventListener('keydown', e => { if (!caseEl.classList.contains('open')) { if (e.key === 'Escape') setIndex(false); return; } if (e.key === 'Escape') closeCase(); if (e.key === 'ArrowRight') $('#caseNext').click(); if (e.key === 'ArrowLeft') $('#casePrev').click(); });

/* ===================== FORMS ===================== */
$('#form').addEventListener('submit', e => { e.preventDefault(); const f = new FormData(e.target); const sub = `${f.get('topic')} — ${f.get('company') || f.get('name')}`; const body = `Name: ${f.get('name')}\nEmail: ${f.get('email')}\nCompany: ${f.get('company') || '-'}\nEnquiry: ${f.get('topic')}\n\n${f.get('message')}`; location.href = `mailto:hello@talentbridge.co?subject=${encodeURIComponent(sub)}&body=${encodeURIComponent(body)}`; $('#note').textContent = 'Your email app should now be open with the enquiry ready to send.'; });
$('#news').addEventListener('submit', e => { e.preventDefault(); location.href = `mailto:hello@talentbridge.co?subject=${encodeURIComponent('Newsletter subscription')}&body=${encodeURIComponent('Please subscribe: ' + $('#nEmail').value)}`; toast('Opening your email app…'); });

/* ===================== BOOT ===================== */
let booted = false;
try { initJourney(); } catch (e) { console.warn('WebGL unavailable', e); }
(async () => {
  const bar = $('#loaderBar'), pct = $('#loaderPct'); let p = 0; const set = v => { p = Math.max(p, v); bar.style.width = p + '%'; pct.textContent = String(Math.round(p)).padStart(3, '0'); };
  const tick = setInterval(() => set(Math.min(p + 1.5, 92)), 60);
  await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 2500))]); set(30);
  buildStatic(); set(50);
  await Promise.race([Promise.all(COMPANIES.map(buildLogo)), new Promise(r => setTimeout(r, 3000))]); set(70);
  await Promise.race([buildGlobe(), new Promise(r => setTimeout(r, 4000))]); if (!SH.globe) { SH.globe = SH.sphere; }
  await new Promise(r => { const v = $('#sky'); if (v.readyState >= 3) r(); else { v.addEventListener('canplay', r, { once: true }); setTimeout(r, 2500); } });
  clearInterval(tick); set(100);
  await new Promise(r => setTimeout(r, 350));
  gsap.to('#loader', { opacity: 0, duration: .9, ease: 'power2.inOut', onComplete: () => $('#loader').remove() });
  document.body.classList.remove('loading'); lenis?.start();
  booted = true;
  const i0 = Math.round(clamp(-story.getBoundingClientRect().top / innerHeight, 0, N - 1));
  activeStep = -1; showStep(i0); morphTo(STEPS[i0].shape);
})();

/* Sample 7: explore cards play the real city footage on hover */
$$('.ex').forEach(el => { const v = el.querySelector('video'); if (!v) return; el.addEventListener('pointerenter', () => { el.classList.add('play'); v.play().catch(() => {}); }); el.addEventListener('pointerleave', () => { el.classList.remove('play'); v.pause(); }); });
addEventListener('pageshow', e => { if (e.persisted) $('#leave').classList.remove('on'); });
