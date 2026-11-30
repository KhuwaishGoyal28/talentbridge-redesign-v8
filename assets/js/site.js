/* Talentbridge — Sample 7 · shared behaviour for every sub page */
import { mount } from './fx.js';
const gsap = window.gsap, ST = window.ScrollTrigger; gsap.registerPlugin(ST);
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover)').matches;
document.documentElement.classList.add('js');

/* ---------- smooth scroll ---------- */
let lenis = null;
if (!reduce && window.Lenis && fine) {
  lenis = new window.Lenis({ lerp: .09 });
  lenis.on('scroll', ST.update);
  gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
}
window.__lenis = lenis;
const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('on'), 2400); };

/* ---------- page transition ---------- */
const curtain = $('#curtain');
function enter() {
  const tl = gsap.timeline();
  tl.set(curtain, { clipPath: 'inset(0 0 0 0)' })
    .fromTo('#curtain svg', { scale: .9, opacity: 1 }, { scale: 1.05, opacity: 0, duration: .5, ease: 'power2.in' })
    .to(curtain, { clipPath: 'inset(0 0 100% 0)', duration: 1, ease: 'expo.inOut' }, '-=.1')
    .add(() => { curtain.style.visibility = 'hidden'; heroIn(); }, '-=.55');
}
function leave(href) {
  curtain.style.visibility = 'visible';
  gsap.timeline({ onComplete: () => location.href = href })
    .fromTo(curtain, { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: .75, ease: 'expo.inOut' })
    .fromTo('#curtain svg', { scale: .7, opacity: 0 }, { scale: 1, opacity: 1, duration: .4, ease: 'expo.out' }, '-=.25')
    .fromTo('#curtain .c-bar', { scaleX: 0 }, { scaleX: 1, duration: .35, ease: 'power2.inOut' }, '<');
}
document.addEventListener('click', e => {
  const a = e.target.closest('a[href]'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
  const href = a.getAttribute('href');
  if (href.startsWith('#')) { e.preventDefault(); const t = $(href); if (t) lenis ? lenis.scrollTo(t, { offset: -70, duration: 1.4 }) : t.scrollIntoView({ behavior: 'smooth' }); setMenu(false); return; }
  if (href.startsWith('mailto:') || href.startsWith('tel:') || /^https?:/.test(href) && !href.startsWith(location.origin)) return;
  e.preventDefault(); setMenu(false); leave(href);
});
addEventListener('pageshow', e => { if (e.persisted) { curtain.style.visibility = 'hidden'; } });

/* ---------- header ---------- */
const hdr = $('#hdr');
let lastY = 0;
function headerState() {
  const y = scrollY;
  hdr.classList.toggle('solid', y > 40);
  hdr.classList.toggle('hide', y > 300 && y > lastY && !$('#menu').classList.contains('open'));
  lastY = y;
  // light / dark header from the section underneath
  const probe = document.elementsFromPoint(innerWidth / 2, 38).find(el => el.closest?.('[data-theme]') && !el.closest('#hdr'));
  const sec = probe?.closest('[data-theme]');
  hdr.classList.toggle('light', sec ? sec.dataset.theme === 'light' : false);
  $('#progress').style.transform = `scaleX(${y / Math.max(1, document.documentElement.scrollHeight - innerHeight)})`;
}
addEventListener('scroll', headerState, { passive: true }); headerState();

/* ---------- menu ---------- */
const menu = $('#menu'), burger = $('#burger');
function setMenu(open) {
  if (open === menu.classList.contains('open')) return;
  menu.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); menu.setAttribute('aria-hidden', !open);
  document.body.classList.toggle('locked', open); open ? lenis?.stop() : lenis?.start();
  if (open) { gsap.fromTo('.menu-l a.big', { yPercent: 110 }, { yPercent: 0, duration: 1, stagger: .05, delay: .25, ease: 'expo.out' }); gsap.fromTo('.menu-r > *:not(video)', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: .8, stagger: .06, delay: .4, ease: 'expo.out' }); $('#menu video')?.play().catch(() => {}); }
}
burger.onclick = () => setMenu(!menu.classList.contains('open'));
$('#menuX').onclick = () => setMenu(false);
addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

/* ---------- clocks ---------- */
const clocks = $$('[data-tz]').map(el => ({ el, f: new Intl.DateTimeFormat('en-GB', { timeZone: el.dataset.tz, hour: '2-digit', minute: '2-digit', hour12: false }) }));
const tick = () => { const n = new Date(); clocks.forEach(c => c.el.textContent = c.f.format(n)); }; tick(); setInterval(tick, 10000);

/* ---------- cursor ---------- */
if (fine) {
  const cur = $('#cursor'); document.body.classList.add('has-cursor');
  const qx = gsap.quickTo(cur, 'x', { duration: .18, ease: 'power3' }), qy = gsap.quickTo(cur, 'y', { duration: .18, ease: 'power3' });
  addEventListener('pointermove', e => {
    qx(e.clientX); qy(e.clientY);
    const lab = e.target.closest?.('[data-cursor]');
    cur.classList.toggle('label', !!lab); if (lab) cur.firstElementChild.textContent = lab.dataset.cursor;
    cur.classList.toggle('big', !lab && !!e.target.closest?.('a, button, input, select, textarea, label'));
  });
  // magnetic
  $$('.btn, .pill, .burger').forEach(b => {
    b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * .25, y: (e.clientY - r.top - r.height / 2) * .35, duration: .5, ease: 'power3.out' }); });
    b.addEventListener('pointerleave', () => gsap.to(b, { x: 0, y: 0, duration: .8, ease: 'elastic.out(1, .4)' }));
  });
}

/* ---------- split headlines ---------- */
function split(el) {
  if (el.dataset.done) return; el.dataset.done = 1;
  // wrap each word, then group words into visual lines
  const html = el.innerHTML.trim(), tmp = document.createElement('div'); tmp.innerHTML = html;
  const words = [];
  (function walk(node, wrapTag) {
    [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) n.textContent.split(/(\s+)/).forEach(w => { if (w.trim()) words.push(wrapTag ? wrapTag.replace('%', w) : w); });
      else if (n.nodeName === 'BR') words.push('<br>');
      else { const open = n.outerHTML.slice(0, n.outerHTML.indexOf('>') + 1), close = `</${n.nodeName.toLowerCase()}>`; walk(n, open + '%' + close); }
    });
  })(tmp);
  el.innerHTML = words.map(w => w === '<br>' ? '<br>' : `<span class="wd" style="display:inline-block">${w}</span>`).join(' ');
  const lines = []; let top = null;
  $$('.wd, br', el).forEach(w => { if (w.nodeName === 'BR') { top = null; return; } const t = w.offsetTop; if (top === null || Math.abs(t - top) > 4) { lines.push([]); top = t; } lines[lines.length - 1].push(w.innerHTML); });
  el.innerHTML = lines.map(l => `<span class="ln"><span>${l.join(' ')}</span></span>`).join('');
}
const splits = $$('[data-split]');
function splitAll() { splits.forEach(el => { if (!el.closest('.hero')) split(el); }); }
document.fonts.ready.then(() => {
  splits.forEach(split);
  $$('[data-split]').forEach(el => {
    if (el.closest('.hero')) return;
    gsap.to($$('.ln > span', el), { y: 0, yPercent: 0, duration: 1.3, stagger: .09, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 86%' } });
  });
  ST.refresh();
});
let heroDone = false;
function heroIn() {
  if (heroDone) return; heroDone = true;
  document.fonts.ready.then(() => {
    const h = $('.hero'); if (!h) return;
    $$('[data-split]', h).forEach(split);
    gsap.fromTo($$('[data-split] .ln > span', h), { yPercent: 110, y: 0 }, { yPercent: 0, y: 0, duration: 1.5, stagger: .1, ease: 'expo.out' });
    gsap.fromTo($$('.crumb, .hero-foot, .hero-side, .hero-meta', h), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1.2, stagger: .1, delay: .35, ease: 'expo.out' });
    gsap.fromTo('.hero .bg img, .hero .bg video', { scale: 1.25 }, { scale: 1, duration: 2.4, ease: 'expo.out' });
  });
}

/* ---------- scroll animations ---------- */
if (!reduce) {
  $$('[data-reveal]').forEach(el => gsap.to(el, { opacity: 1, y: 0, duration: 1.2, ease: 'expo.out', delay: +(el.dataset.reveal || 0), scrollTrigger: { trigger: el, start: 'top 90%' } }));
  $$('.img-r').forEach(el => {
    gsap.to(el, { clipPath: 'inset(0% 0 0 0)', duration: 1.5, ease: 'expo.inOut', scrollTrigger: { trigger: el, start: 'top 85%' } });
    const m = el.querySelector('img, video'); if (m) gsap.fromTo(m, { yPercent: -12 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  $$('.hero .bg img, .hero .bg video').forEach(m => gsap.to(m, { yPercent: 14, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } }));
  gsap.to('.hero-in', { yPercent: -18, opacity: .2, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  // scrubbed statements: words light up as you read
  $$('[data-scrub]').forEach(el => {
    el.innerHTML = el.textContent.trim().split(/\s+/).map(w => `<span class="w">${w}</span>`).join(' ');
    gsap.to($$('.w', el), { opacity: 1, stagger: .05, ease: 'none', scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: true } });
  });
  // stacking cards shrink as the next one arrives
  $$('.stack-card').forEach((c, i, all) => { if (i === all.length - 1) return; gsap.to(c, { scale: .92, opacity: .55, ease: 'none', scrollTrigger: { trigger: all[i + 1], start: 'top bottom', end: 'top 30%', scrub: true } }); });
  // values wall
  $$('.vwall li').forEach(li => ST.create({ trigger: li, start: 'top 62%', end: 'bottom 38%', toggleClass: 'on' }));
  // horizontal pinned track
  $$('[data-hscroll]').forEach(sec => {
    const tr = $('.hs-track', sec);
    const dist = () => Math.max(0, tr.scrollWidth - innerWidth);
    gsap.to(tr, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: sec, start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1 } });
  });
} else { $$('[data-scrub]').forEach(el => el.style.opacity = 1); }

/* counters */
$$('[data-count]').forEach(el => {
  const to = +el.dataset.count, suf = el.dataset.suf ? `<sup>${el.dataset.suf}</sup>` : '';
  el.innerHTML = '0' + suf;
  ST.create({ trigger: el, start: 'top 88%', once: true, onEnter: () => { const o = { v: 0 }; gsap.to(o, { v: to, duration: 2, ease: 'power3.out', onUpdate: () => el.innerHTML = Math.round(o.v) + suf }); } });
});

/* ---------- particles ---------- */
const swarms = [];
$$('canvas[data-fx]').forEach(cv => {
  const inHero = !!cv.closest('.hero'), wide = innerWidth > 900;
  let off = cv.dataset.offset ? cv.dataset.offset.split(',').map(Number) : null;
  if (inHero) off = wide ? (off || [2.5, .35, 0]) : [0, 1.5, -1];
  const s = mount(cv, { shape: cv.dataset.fx, drag: cv.hasAttribute('data-drag'), light: cv.hasAttribute('data-light'), z: +cv.dataset.z || 9, spin: cv.dataset.spin !== undefined ? +cv.dataset.spin : .12, offset: off, host: cv.closest('[data-fx-host]') || cv.parentElement });
  swarms.push(s); cv._swarm = s;
  const base = inHero && !wide ? .6 : 1; s.holder.scale.setScalar(base);
  if (cv.closest('.hero')) gsap.to(s.holder.scale, { x: base * 1.35, y: base * 1.35, z: base * 1.35, ease: 'none', scrollTrigger: { trigger: cv.closest('.hero'), start: 'top top', end: 'bottom top', scrub: true } });
});
// elements that re-shape a swarm on hover / when scrolled into view
$$('[data-morph]').forEach(el => {
  const cv = $(el.dataset.target || 'canvas[data-fx]'); const s = cv?._swarm; if (!s) return;
  if (fine) el.addEventListener('pointerenter', () => s.morph(el.dataset.morph));
  if (el.hasAttribute('data-morph-scroll')) ST.create({ trigger: el, start: 'top 60%', end: 'bottom 40%', onEnter: () => s.morph(el.dataset.morph), onEnterBack: () => s.morph(el.dataset.morph) });
});
$$('[data-morph-reset]').forEach(el => { const s = $(el.dataset.target || 'canvas[data-fx]')?._swarm; if (s && fine) el.addEventListener('pointerleave', () => s.morph(el.dataset.morphReset)); });

/* ---------- portfolio: filter + peek ---------- */
const rows = $$('.row');
$$('.filters button').forEach(b => b.onclick = () => {
  $$('.filters button').forEach(x => x.classList.toggle('on', x === b));
  const f = b.dataset.f;
  rows.forEach(r => { const show = f === 'all' || r.dataset.sector === f; if (show && r.classList.contains('out')) { r.classList.remove('out'); gsap.fromTo(r, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: .7, ease: 'expo.out' }); } else if (!show) r.classList.add('out'); });
  ST.refresh();
});
const peek = $('#peek');
if (peek && fine) {
  const px = gsap.quickTo(peek, 'left', { duration: .5, ease: 'power3' }), py = gsap.quickTo(peek, 'top', { duration: .5, ease: 'power3' });
  rows.forEach(r => {
    r.addEventListener('pointerenter', () => { peek.style.background = r.dataset.tint; peek.innerHTML = r.dataset.logo ? `<img src="${r.dataset.logo}" alt="">` : `<span class="wm">${r.dataset.wm}</span>`; peek.classList.add('on'); });
    r.addEventListener('pointerleave', () => peek.classList.remove('on'));
    r.addEventListener('pointermove', e => { px(e.clientX + 30); py(e.clientY - 120); });
  });
}

/* ---------- cities: real video on hover / in view ---------- */
$$('.ex').forEach(el => { const v = $('video', el); if (!v || !fine) return; el.addEventListener('pointerenter', () => { el.classList.add('play'); v.play().catch(() => {}); }); el.addEventListener('pointerleave', () => { el.classList.remove('play'); v.pause(); }); });
$$('.city').forEach(c => {
  const v = $('video', c); if (!v) return;
  const play = () => { c.classList.add('play'); v.play().catch(() => {}); }, stop = () => { c.classList.remove('play'); v.pause(); };
  if (fine) { c.addEventListener('pointerenter', play); c.addEventListener('pointerleave', stop); }
  else ST.create({ trigger: c, start: 'top 65%', end: 'bottom 35%', onToggle: s => s.isActive ? play() : stop() });
});

/* ---------- globe tags follow the rotating swarm ---------- */
const gs = $('.globe-stage');
if (gs) {
  const cv = $('canvas', gs), s = cv._swarm, tags = $$('.gtag', gs);
  const ll = tags.map(t => t.dataset.ll.split(',').map(Number));
  const toV = ([lat, lon]) => { const p = (90 - lat) * Math.PI / 180, t = (lon + 180) * Math.PI / 180, r = 2.2 * (4.4 / 4.4); return [-r * Math.sin(p) * Math.cos(t), r * Math.cos(p), r * Math.sin(p) * Math.sin(t)]; };
  const vs = ll.map(toV);
  (function loop() {
    requestAnimationFrame(loop);
    const pts = s.holder.children[0], ry = pts.rotation.y, rx = pts.rotation.x, w = cv.clientWidth, h = cv.clientHeight, sc = s.holder.scale.x;
    vs.forEach(([x, y, z], i) => {
      let X = x * Math.cos(ry) + z * Math.sin(ry), Z = -x * Math.sin(ry) + z * Math.cos(ry), Y = y;
      const Y2 = Y * Math.cos(rx) - Z * Math.sin(rx), Z2 = Y * Math.sin(rx) + Z * Math.cos(rx);
      X *= sc; const Yw = Y2 * sc, Zw = Z2 * sc;
      const d = s.cam.position.z - Zw, f = 1 / Math.tan(20 * Math.PI / 180);
      const sx = w / 2 + X * f / d * h / 2, sy = h / 2 - Yw * f / d * h / 2;
      tags[i].style.transform = `translate(${sx - 4}px, ${sy - 6}px)`; tags[i].style.opacity = Zw > -.3 ? 1 : 0;
    });
  })();
  // city list turns the globe to that city
  $$('[data-city-lon]').forEach(el => el.addEventListener('pointerenter', () => { const lon = +el.dataset.cityLon; const target = -(lon + 90) * Math.PI / 180; const cur = s.rot; const k = Math.round((cur - target) / (Math.PI * 2)); s.setRot(target + k * Math.PI * 2); }));
}

/* ---------- article progress ---------- */
const art = $('.article');
if (art) ST.create({ trigger: art, start: 'top 40%', end: 'bottom 60%', onUpdate: s => $('#readBar').style.transform = `scaleX(${s.progress})` });

/* ---------- insights tabs ---------- */
$$('.tabs button').forEach(b => b.onclick = () => { $$('.tabs button').forEach(x => x.classList.toggle('on', x === b)); const f = b.dataset.f; $$('[data-kind]').forEach(p => p.hidden = !(f === 'all' || p.dataset.kind === f)); $('#empty').hidden = $$('[data-kind]').some(p => !p.hidden); });

/* ---------- forms (no backend: open email) ---------- */
$$('form[data-mail]').forEach(f => f.addEventListener('submit', e => {
  e.preventDefault(); if (!f.reportValidity()) return;
  const d = Object.fromEntries(new FormData(f));
  const subject = `${d.enquiry || 'Enquiry'} — ${d.name || ''}`.trim();
  const body = Object.entries(d).filter(([k, v]) => v && k !== 'message').map(([k, v]) => `${k[0].toUpperCase() + k.slice(1)}: ${v}`).join('\n') + `\n\n${d.message || ''}`;
  location.href = `mailto:hello@talentbridge.co?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  toast('Opening your email app…');
}));
$$('form.news').forEach(f => f.addEventListener('submit', e => { e.preventDefault(); toast('Thanks — you are on the list.'); f.reset(); }));

/* ---------- go ---------- */
enter();
addEventListener('load', () => ST.refresh());
