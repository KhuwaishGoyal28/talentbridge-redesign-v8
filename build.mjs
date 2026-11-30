// Talentbridge — Sample 7 page generator.
// All copy below comes from the live talentbridge.co pages (scraped 2026-11-12).
// Run: node build.mjs  → writes about/, portfolio/, practice/, regions/, insights/, contact/
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

/* ======================= DATA ======================= */
const COMPANIES = [
  { slug: 'biltflow', name: 'Biltflow', cat: 'Construction intelligence', sector: 'construction', logo: '/assets/biltflow.svg', tint: 'var(--t-sand)', glow: '#3b2c16', loc: 'Global Operations', site: 'https://biltflow.com/', siteLabel: 'Visit Biltflow',
    desc: 'The AI operating system for construction — BiltFlow OS™ connects every team, document, estimate, and supplier into one intelligent agentic workflow, from site discovery to project closeout.',
    head: 'The AI operating system for construction.',
    body: ['BiltFlow OS™ is designed to unify the fragmented construction industry. By connecting every team, document, estimate, and supplier into a single intelligent agentic workflow, we bring unprecedented transparency and control to complex projects.', 'Operating globally, Biltflow provides commercial intelligence, data modeling, and operational oversight, orchestrating everything from site discovery to project closeout.'],
    chips: ['BiltFlow OS™', 'Agentic workflow', 'Commercial intelligence', 'Data modeling', 'Operational oversight'] },
  { slug: 'replaice-technologies', name: 'Replaice Technologies', short: 'Replaice', cat: 'Technology and engineering', sector: 'technology', logo: '/assets/replaice.png', tint: 'var(--t-sky)', glow: '#123060', loc: 'Bangalore', site: 'https://replaice.ai/', siteLabel: 'Visit Replaice Technologies',
    desc: 'Autonomous AI Agents for enterprise growth — agentic CRM/ERP/HRMS/DMS systems, enterprise RAG (eRAG), AI Agent Workspace, LLM gateway.',
    head: 'Autonomous AI agents for enterprise growth.',
    body: ['Replaice Technologies delivers enterprise-grade autonomous systems. Our suite includes agentic CRM, ERP, HRMS, and DMS solutions powered by enterprise RAG (eRAG) infrastructure.', 'Headquartered operationally in Bangalore with governance from Singapore, Replaice provides the AI Agent Workspace and LLM gateways that secure and scale institutional AI deployment, fully compliant with international and MAS Technology Risk Management frameworks.'],
    chips: ['Agentic CRM', 'ERP', 'HRMS', 'DMS', 'eRAG', 'AI Agent Workspace', 'LLM gateway'] },
  { slug: 'huntjobs', name: 'HuntJobs', cat: 'AI · Talent Marketplace', sector: 'talent', logo: '/assets/huntjobs.webp', tint: 'var(--t-lav)', glow: '#2a2160', loc: 'Global Operations', site: 'https://huntjobs.ai/', siteLabel: 'Visit HuntJobs',
    desc: 'Your next opportunity, delivered in a heartbeat. An AI-powered jobs marketplace matching professionals with employers globally. Mobile apps available on the App Store and Google Play; used by candidates hired at major global companies.',
    head: 'AI-powered talent matching at scale.',
    body: ['HuntJobs is a sophisticated talent marketplace leveraging AI to match top-tier professionals with employers globally. Delivering candidates in a heartbeat, the platform significantly reduces time-to-hire while improving retention outcomes.', 'Available on the App Store and Google Play, HuntJobs is utilized by major global companies and is a cornerstone of our human capital infrastructure.'],
    chips: ['AI matching', 'App Store', 'Google Play', 'Global employers'] },
  { slug: 'skyforge', name: 'Skyforge', full: 'Skyforge Humanoids and Robotics', cat: 'Humanoids · Robotics', sector: 'robotics', logo: null, wm: 'SKYFORGE', tint: 'var(--t-gold)', glow: '#3d3010', loc: 'Singapore · Bangalore · San Francisco', site: null,
    desc: 'Humanoids for industry. Skyforge builds humanoid robotics and operational intelligence for industrial environments, operating from Singapore, Bangalore and San Francisco — orchestrated and governed from Singapore.',
    head: 'Humanoids for industry.',
    body: ['Skyforge builds humanoid robotics and advanced operational intelligence specifically designed for industrial environments. We combine robust hardware engineering with proprietary AI models to automate physical tasks safely and efficiently.', 'Operating from San Francisco and Bangalore, with strict governance and orchestration from Singapore, Skyforge represents the convergence of deep-tech talent and institutional capital.'],
    chips: ['Humanoid robotics', 'Operational intelligence', 'Proprietary AI models', 'Industrial environments'] },
  { slug: 'tribe', name: 'Tribe', cat: 'Property and lifestyle technology', sector: 'property', logo: '/assets/tribe.svg', tint: 'var(--t-sage)', glow: '#1d3a24', loc: 'Global Operations', site: null,
    desc: 'The AI-powered operating and lifestyle platform for modern rental communities - connecting leasing, residents, property teams and neighbourhood services through one intelligent experience.',
    head: 'The intelligent operating system for rental living.',
    body: ['Tribe brings the entire rental journey into one connected platform - from property discovery and applications to leasing, payments, maintenance, amenities and everyday resident services.', 'Built around an AI-first operating model, Tribe connects residents, property teams and neighbourhood partners through intelligent workflows and a unified digital experience.', 'Residents can manage their home, access building services, book amenities, raise maintenance requests and discover nearby services from one place, while property teams gain greater automation, visibility and operational control.', 'With integrated AI assistants working across leasing, resident support and property operations, Tribe enables communities to operate more efficiently while delivering a more personalised living experience.'],
    chips: ['Leasing', 'Payments', 'Maintenance', 'Amenities', 'Resident services', 'AI assistants'] }
];
const PRACTICES = [
  { slug: 'investment', t: 'Investment', lead: 'Permanent Capital.', p: 'We deploy our own patient capital with complete alignment and active ownership.', img: '/assets/img/sg-arch.jpg', shape: 'bars', glow: '#122a4a', related: 'all' },
  { slug: 'venture-building', t: 'Venture Building', lead: 'Operational Depth.', p: 'Our 120+ team works inside every venture — forming companies, developing commercial models and scaling operating infrastructure.', img: '/assets/img/pr-venture.jpg', shape: 'cluster', glow: '#1b2350', related: 'all' },
  { slug: 'technology-engineering', t: 'Technology & Engineering', lead: 'IP at the Core.', p: 'We build proprietary systems designed to compound — 39+ patents filed across our portfolio.', img: '/assets/img/pr-tech.jpg', shape: 'chip', glow: '#0f2f55', related: ['replaice-technologies'] },
  { slug: 'construction-intelligence', t: 'Construction Intelligence', lead: 'The AI operating system for construction.', p: 'BiltFlow OS™ connects every team, document, estimate, and supplier into one intelligent agentic workflow.', img: '/assets/img/pr-construction.jpg', shape: 'skyline', glow: '#33260f', related: ['biltflow'] }
];
const PRACTICE_BODY = ['Our practice areas represent the convergence of capital, technology, and operating capability. We invest our own capital (Permanent Capital) and deploy our 120+ team worldwide (Operational Depth) to ensure the success of our ventures.', 'With IP at the core of our strategy, we build proprietary systems designed to compound, scaling these innovations globally from our Singapore headquarters.'];
const PRINCIPLES = [
  { t: 'Permanent Capital', p: "We invest our own capital, ensuring complete alignment with our ventures. We don't dabble. We dominate.", shape: 'bars' },
  { t: 'Operational Depth', p: 'Our 120+ team works inside every venture. We build from within, we do not advise from the sidelines — forming companies, developing commercial models and scaling operating infrastructure.', shape: 'cluster' },
  { t: 'IP at the Core', p: 'With 39+ patents filed across our portfolio, we develop proprietary, patent-protected technology designed to compound into long-term structural advantage.', shape: 'chip' },
  { t: 'Global by Design', p: 'We grow our core regions through autonomous products and partner with enterprises building their own AI — consistently governed from our Singapore headquarters.', shape: 'globe' }
];
const REGIONS = [
  { t: 'APAC', p: 'Group HQ in Singapore, scaling autonomous intelligence across South East Asia, India and Australia.' },
  { t: 'MENA', p: 'Enterprise AI deployments and strategic partnerships across the Gulf region.' },
  { t: 'UK/Europe', p: 'Capital integration and enterprise operating infrastructure for European markets.' },
  { t: 'North America', p: 'Deep-tech integration and scaling autonomous products across the Americas.' }
];
const CITIES = [
  { name: 'Singapore', region: 'APAC', tag: 'Group HQ', tz: 'Asia/Singapore', ll: [1.35, 103.82], img: 'aerial-singapore', vid: 'singapore' },
  { name: 'Sydney', region: 'APAC', tag: 'Australia', tz: 'Australia/Sydney', ll: [-33.87, 151.21], img: 'aerial-sydney', vid: 'sydney' },
  { name: 'Bangalore', region: 'APAC', tag: 'India', tz: 'Asia/Kolkata', ll: [12.97, 77.59], img: 'aerial-bangalore', vid: 'bangalore' },
  { name: 'San Francisco', region: 'North America', tag: 'USA', tz: 'America/Los_Angeles', ll: [37.77, -122.42], img: 'aerial-sf', vid: 'san-francisco' }
];
const BADGES = ['SOC 2 Type II', 'ISO/IEC 27001', 'ISO/IEC 42001 (AI)', 'GDPR', 'Singapore PDPA', 'MAS TRM Aligned', 'ACRA Registered'];
const VALUES = ['Conviction', 'Discipline', 'Ownership', 'Execution', 'Partnership', 'Long-term thinking'];
const NAV = [['/about/', 'About'], ['/portfolio/', 'Portfolio'], ['/practice/', 'Practice'], ['/insights/', 'Insights'], ['/regions/', 'Regions'], ['/contact/', 'Contact']];

/* ======================= PARTIALS ======================= */
const esc = s => s.replace(/&(?!amp;|#)/g, '&amp;');
const logoTag = c => c.logo ? `<img src="${c.logo}" alt="${c.name} logo">` : `<span class="wm">${c.wm}</span>`;
const fxShape = c => c.logo ? `logo:${c.logo}` : `word:${c.wm}`;
const SVG = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><symbol id="hgMark" viewBox="0 0 520 490"><g transform="translate(0,490) scale(0.1,-0.1)"><path d="M2175 4409 c-16 -12 -115 -74 -220 -138 l-190 -118 -3 -1032 -2 -1031 -238 -1 c-130 -1 -304 -3 -387 -5 -82 -1 -162 0 -177 3 l-28 5 0 759 c0 418 -2 759 -4 759 -2 0 -62 -37 -133 -82 -71 -46 -165 -105 -211 -133 l-82 -50 0 -1321 0 -1321 217 -134 c119 -74 221 -135 225 -137 4 -2 9 302 10 675 l3 678 403 3 402 2 0 -347 c0 -192 3 -594 7 -895 l6 -548 217 0 217 0 6 422 c10 581 9 4008 0 4007 -5 0 -21 -9 -38 -20z"/><path d="M2612 2081 c1 -5 75 -72 162 -150 l159 -141 261 -2 c144 -1 329 -3 411 -3 83 -1 151 -4 153 -8 1 -4 2 -157 2 -339 l-1 -333 -237 -139 c-493 -290 -1207 -720 -1214 -730 -4 -6 -8 -62 -8 -123 l0 -113 264 0 264 0 358 218 c198 120 445 271 549 336 105 65 237 148 295 183 58 35 108 67 112 71 4 4 8 293 9 642 l2 635 -772 3 c-446 1 -771 -2 -769 -7z"/><path fill="#5B9BFF" d="M2584 4256 c-55 -37 -64 -55 -64 -127 0 -53 21 -85 75 -119 30 -18 44 -21 88 -15 28 4 63 13 77 20 30 16 61 51 53 59 -30 30 243 -39 392 -99 702 -281 1214 -882 1374 -1610 58 -264 67 -638 22 -890 -104 -583 -417 -1089 -897 -1452 -16 -12 -24 -22 -18 -22 18 -1 154 106 261 205 382 354 627 834 699 1364 30 224 14 559 -37 800 -122 567 -497 1106 -1004 1444 -184 122 -411 226 -627 286 -134 37 -167 48 -152 49 14 1 2 64 -16 86 -15 19 -113 55 -148 55 -15 0 -50 -15 -78 -34z"/></g></symbol></defs></svg>`;
const LOGO = `<svg class="logo-mark" viewBox="0 0 520 490" aria-hidden="true"><use href="#hgMark"/></svg><span class="logo-word"><b>HUNT</b><span>GLOBAL</span></span>`;

const header = active => `
<div class="progress" id="progress" aria-hidden="true"></div>
<header class="hdr" id="hdr">
  <a href="/" class="logo" aria-label="Talentbridge — home">${LOGO}</a>
  <nav class="nav" aria-label="Main">${NAV.slice(0, 5).map(([h, l]) => `<a href="${h}"${active === h ? ' class="on" aria-current="page"' : ''}>${l}</a>`).join('')}</nav>
  <div class="hdr-r"><a href="/" class="pill">The Journey</a><a href="/contact/" class="pill solid">Contact <span>→</span></a><button class="burger" id="burger" aria-label="Open menu" aria-expanded="false" aria-controls="menu"><i></i><i></i></button></div>
</header>
<div class="menu" id="menu" aria-hidden="true">
  <div class="menu-l"><ol>
    ${[['/', 'The Journey'], ...NAV].map(([h, l], i) => `<li><a class="big${active === h ? ' on' : ''}" href="${h}"><span class="mono">0${i}</span>${l}</a></li>`).join('')}
  </ol></div>
  <div class="menu-r">
    <video src="/assets/vid/singapore.mp4" muted loop playsinline preload="none" aria-hidden="true"></video>
    <button class="pill" id="menuX" style="align-self:flex-end">Close ✕</button>
    <div class="menu-sub">
      <div><p class="mono">About</p><a href="/about/vision-values/">Vision &amp; Values</a><a href="/about/approach/">Our Approach</a><a href="/about/why-singapore/">Why Singapore</a></div>
      <div><p class="mono">Portfolio</p>${COMPANIES.map(c => `<a href="/portfolio/${c.slug}/">${c.short || c.name}</a>`).join('')}</div>
      <div><p class="mono">Practice</p>${PRACTICES.map(p => `<a href="/practice/${p.slug}/">${esc(p.t)}</a>`).join('')}</div>
      <div><p class="mono">Insights</p><a href="/insights/institutional-ai/">Enterprise AI and Institutional Governance</a></div>
    </div>
    <div class="menu-clocks">${CITIES.map(c => `<div><span>${c.name}</span><b data-tz="${c.tz}">--:--</b></div>`).join('')}</div>
    <a class="menu-mail" href="mailto:hello@talentbridge.co">hello@talentbridge.co</a>
  </div>
</div>`;

const footer = () => `
<footer class="foot" data-theme="dark">
  <div class="wrap">
    <div class="foot-cta"><h2 data-split>Let’s build together.</h2><a href="/contact/" class="btn light">Contact Talentbridge <span>→</span></a></div>
    <div class="foot-cols">
      <div><a href="/" class="logo" aria-label="Talentbridge">${LOGO}</a><p style="color:rgba(255,255,255,.55);max-width:34ch;margin:22px 0 0">Singapore's Global Technology Holding Group. We build the companies that define industries.</p>
        <form class="news"><input type="email" required placeholder="Subscribe to our newsletter" aria-label="Email for newsletter"><button class="mono">Submit</button></form></div>
      <div><p class="mono">Talentbridge</p><a href="/about/">About Us</a><a href="/about/vision-values/">Vision &amp; Values</a><a href="/about/approach/">Approach</a><a href="/about/why-singapore/">Why Singapore</a><a href="/insights/">Insights</a></div>
      <div><p class="mono">Portfolio</p>${COMPANIES.map(c => `<a href="/portfolio/${c.slug}/">${c.name}</a>`).join('')}</div>
      <div><p class="mono">Practice</p>${PRACTICES.map(p => `<a href="/practice/${p.slug}/">${esc(p.t)}</a>`).join('')}</div>
      <div><p class="mono">Global Presence</p>${CITIES.map(c => `<a href="/regions/">${c.name} <span style="color:rgba(255,255,255,.35)">— ${c.tag}</span></a>`).join('')}<a href="/regions/">London <span style="color:rgba(255,255,255,.35)">— UK</span></a></div>
    </div>
    <div class="foot-bot mono"><span>© 2026 Talentbridge PTE Ltd. All rights reserved.</span><span>Level 8, 2 Venture Drive · Singapore 608526</span><span><a href="https://www.talentbridge.co/privacy" target="_blank" rel="noopener">Privacy Policy</a> · <a href="https://www.talentbridge.co/terms" target="_blank" rel="noopener">Terms &amp; Conditions</a></span></div>
    <p class="foot-word" aria-hidden="true">TALENTBRIDGE</p>
  </div>
</footer>`;

const layout = ({ title, desc, active, body, head = '', scripts = '' }) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} — Talentbridge</title>
<meta name="description" content="${desc}">
<meta name="theme-color" content="#05060a">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@100..900&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/css/site.css">
${head}
</head>
<body>
${SVG}
<div class="curtain" id="curtain" aria-hidden="true"><svg viewBox="0 0 520 490"><use href="#hgMark"/></svg><span class="c-word mono">Talentbridge</span><i class="c-bar"></i></div>
<div class="cursor" id="cursor" aria-hidden="true"><span></span></div>
${header(active)}
<main>
${body}
</main>
${footer()}
<div class="toast mono" id="toast" role="status" aria-live="polite"></div>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/lenis@1.1.13/dist/lenis.min.js"></script>
<script type="module" src="/assets/js/site.js"></script>
${scripts}
</body>
</html>`;

const crumb = list => `<p class="crumb mono"><a href="/">Talentbridge</a>${list.map(([l, h]) => `<i></i>${h ? `<a href="${h}">${l}</a>` : `<b>${l}</b>`}`).join('')}</p>`;
const hero = ({ crumbs, title, sub, fx, bg, glow, side, meta, extra = '', drag = false, offset }) => `
<section class="hero" data-theme="dark" style="--glow:${glow || '#10244a'}" data-fx-host>
  ${bg ? `<div class="bg">${bg.endsWith('.mp4') ? `<video src="${bg}" autoplay muted loop playsinline aria-hidden="true"></video>` : `<img src="${bg}" alt="" fetchpriority="high">`}</div>` : ''}
  ${fx ? `<canvas class="fx" data-fx="${fx}"${drag ? ' data-drag' : ''}${offset ? ` data-offset="${offset}"` : ''} aria-hidden="true"></canvas>` : ''}
  ${side ? `<div class="hero-side mono">${side}</div>` : ''}
  <div class="hero-in">
    ${crumb(crumbs)}
    <h1 class="h-xl" data-split>${title}</h1>
    ${meta ? `<div class="hero-meta">${meta.map(([k, v]) => `<div><span class="mono">${k}</span><b>${v}</b></div>`).join('')}</div>` : ''}
    <div class="hero-foot"><p>${sub}</p>${extra || '<span class="cue mono"><i></i>Scroll</span>'}</div>
  </div>
</section>`;
const next = (href, label, kicker = 'Next') => `<a class="next" href="${href}" data-theme="dark" data-cursor="Go"><div class="wrap"><span class="mono">${kicker}</span><h2><span>${label}</span><i>→</i></h2></div></a>`;
const marquee = items => `<div class="marquee" aria-hidden="true">${[0, 1].map(() => `<div class="marquee-track">${items.map(t => `<span>${t}</span>`).join('')}</div>`).join('')}</div>`;
const stats = () => `<div class="stats"><div><b data-count="5">5</b><span class="mono">Portfolio companies</span></div><div><b data-count="120" data-suf="+">120+</b><span class="mono">Team worldwide</span></div><div><b data-count="4">4</b><span class="mono">Operating regions</span></div><div><b data-count="39" data-suf="+">39+</b><span class="mono">Patents filed</span></div></div>`;
const clockSide = `<span>Group HQ · Singapore</span><b data-tz="Asia/Singapore">--:--</b><span>SGT · UTC+8</span>`;
const governance = (dark = false) => `
<section class="sec${dark ? ' dark' : ''}" id="governance" data-theme="${dark ? 'dark' : 'light'}">
  <div class="wrap">
    <div class="sec-head"><p class="kick mono">Governance</p><h2 class="h-l" data-split>Enterprise-grade Security &amp; Governance</h2></div>
    <div class="two"><p class="lede" data-reveal>Rigorous security and institutional governance are the foundations for our global enterprise AI deployment.</p><ul class="badges" data-reveal=".1">${BADGES.map(b => `<li>${b}</li>`).join('')}</ul></div>
  </div>
  <div style="margin-top:80px">${marquee(BADGES)}</div>
</section>`;
const cityGrid = () => `<div class="cities">${CITIES.map(c => `<article class="city" data-reveal data-cursor="Play">
  <img src="/assets/img/${c.img}.jpg" alt="Aerial view of ${c.name}" loading="lazy"><video src="/assets/vid/${c.vid}.mp4" muted loop playsinline preload="none" aria-hidden="true"></video>
  <div class="top mono"><span>${c.region}</span><span class="live">Live</span></div>
  <div><p class="mono" style="margin:0 0 8px;color:rgba(255,255,255,.6)">${c.tag}</p><h3>${c.name}</h3><span class="t" data-tz="${c.tz}">--:--</span></div>
</article>`).join('')}</div>`;
const companyRows = (list, big = true) => `<div class="rows">${list.map(c => { const i = COMPANIES.indexOf(c); return `
  <a class="row" href="/portfolio/${c.slug}/" data-sector="${c.sector}" data-tint="${c.tint}" ${c.logo ? `data-logo="${c.logo}"` : `data-wm="${c.wm}"`} data-cursor="View">
    <span class="mono">0${i + 1}</span><h3>${c.short || c.name}</h3><span class="mono hide-m">${c.cat}</span><p class="hide-m">${c.loc}</p><span class="go">→</span>
  </a>`; }).join('')}</div>`;

/* ======================= PAGES ======================= */
const pages = {};

pages['about/index.html'] = layout({ title: 'About', active: '/about/', desc: "Singapore's Global Technology Holding Group. We build the companies that define industries.", body: `
${hero({ crumbs: [['About']], title: 'We build the companies that define <em>industries.</em>', sub: 'A Singapore institution. Built for the world.', fx: 'hg', side: clockSide, glow: '#14305e' })}
<section class="sec" data-theme="light"><div class="wrap">
  <p class="kick mono">Who we are</p>
  <h2 class="h-m" data-split style="max-width:20ch;margin-bottom:50px">Singapore's global technology holding group.</h2>
  <p class="statement" data-scrub>We build the companies that define industries. We invest our own capital, operate from within, and hold proprietary IP designed to compound.</p>
  <div style="margin-top:clamp(70px,9vw,140px)">${stats()}</div>
</div></section>
<section class="sec soft" data-theme="light"><div class="wrap">
  <div class="sec-head"><p class="kick mono">How we operate</p><h2 class="h-l" data-split>Four principles behind every company we build.</h2></div>
  <div class="stack">${PRINCIPLES.map((p, i) => `<article class="stack-card"><span class="n">0${i + 1}</span><h3>${p.t}</h3><p>${p.p}</p></article>`).join('')}</div>
</div></section>
<section class="sec dark" data-theme="dark" style="overflow:hidden"><div class="wrap">
  <div class="two" style="align-items:center">
    <div><p class="kick mono">Why Singapore</p><blockquote class="quote" data-split><span class="q">“</span>Singapore is not where we happen to be. It is the strategic foundation everything we build is designed around.<span class="q">”</span></blockquote></div>
    <div><div class="img-r" style="aspect-ratio:4/5"><img src="/assets/img/sg-night.jpg" alt="Singapore skyline at night" loading="lazy"></div>
      <p class="p" style="margin-top:30px" data-reveal>Institutional IP framework. World-class governance. The gateway connecting enterprise partners across Sydney, Bangalore, London and San Francisco.</p>
      <a class="btn light" href="/about/why-singapore/" data-reveal>Read more <span>→</span></a></div>
  </div>
</div></section>
<section class="sec" data-theme="light"><div class="wrap">
  <div class="sec-head"><p class="kick mono">Group HQ · Singapore</p><h2 class="h-l" data-split>Four operating regions.</h2></div>
  <ul class="regions">${REGIONS.map((r, i) => `<li data-reveal><span class="mono">0${i + 1}</span><h3>${r.t}</h3><p>${r.p}</p></li>`).join('')}</ul>
</div></section>
<section class="sec soft" data-theme="light"><div class="wrap">
  <div class="sec-head"><p class="kick mono">Explore</p><h2 class="h-l" data-split>More about Talentbridge.</h2></div>
  <div class="explore">
    <a href="/about/vision-values/"><span class="mono">01</span><span class="arr">→</span><div><h3>Vision &amp; Values</h3><p>Operating principles that guide our venture building.</p></div></a>
    <a href="/about/approach/"><span class="mono">02</span><span class="arr">→</span><div><h3>Our Approach</h3><p>Permanent capital, operational depth, IP at the core.</p></div></a>
    <a href="/about/why-singapore/"><span class="mono">03</span><span class="arr">→</span><div><h3>Why Singapore</h3><p>Singapore as the strategic foundation for everything we build.</p></div></a>
    <a href="#governance"><span class="mono">04</span><span class="arr">→</span><div><h3>Recognition</h3><p>Institutional validation across our operating regions.</p></div></a>
  </div>
</div></section>
${governance(true)}
${next('/portfolio/', 'Portfolio')}` });

pages['about/vision-values/index.html'] = layout({ title: 'Vision & Values', active: '/about/', desc: 'Operating principles that guide our venture building.', body: `
${hero({ crumbs: [['About', '/about/'], ['Vision &amp; Values']], title: 'Vision &amp; <em>Values</em>', sub: 'Operating principles that guide our venture building.', fx: 'sphere', glow: '#1a2a5a' })}
<section class="sec" data-theme="light"><div class="wrap">
  <p class="kick mono">Our foundation</p>
  <p class="statement" data-scrub>Talentbridge is built on a foundation of Conviction, Discipline, Ownership, Execution, Partnership, and Long-term thinking. We do not dabble. We dominate.</p>
</div></section>
<section class="sec" data-theme="light" style="padding-top:0"><div class="wrap">
  <ul class="vwall">${VALUES.map((v, i) => `<li><span>${v}</span><span class="mono">0${i + 1}</span></li>`).join('')}</ul>
</div></section>
<section class="sec soft" data-theme="light"><div class="wrap two" style="align-items:center">
  <div><p class="kick mono">Conviction, backed by capital</p><h2 class="h-m" data-split style="margin-bottom:30px">We don't dabble. We dominate.</h2>
    <p class="p" data-reveal>Our conviction is backed by our own capital, ensuring complete alignment with the ventures we build. We execute with precision, leveraging our 120+ team of operators who work from within, driving growth rather than advising from the sidelines.</p></div>
  <div class="img-r" style="aspect-ratio:4/5"><img src="/assets/img/sg-arch.jpg" alt="Singapore architecture" loading="lazy"></div>
</div></section>
${next('/about/approach/', 'Our Approach')}` });

pages['about/approach/index.html'] = layout({ title: 'Our Approach', active: '/about/', desc: "Permanent capital, operational depth, IP at the core. We don't dabble. We dominate.", body: `
${hero({ crumbs: [['About', '/about/'], ['Our Approach']], title: 'We don’t dabble. We <em>dominate.</em>', sub: 'Permanent capital, operational depth, IP at the core — global by design.', fx: 'pillars', glow: '#2a2210' })}
<section class="sec dark morph-sec" data-theme="dark"><div class="wrap morph-wrap">
  <div class="morph-stick"><canvas data-fx="bars" id="apFx" data-z="10" aria-hidden="true"></canvas><p class="mono morph-lab">Four principles · one house</p></div>
  <div class="morph-steps">${PRINCIPLES.map((p, i) => `<div data-morph="${p.shape}" data-morph-scroll data-target="#apFx"><span class="mono" style="color:var(--blue2)">0${i + 1} / 04</span><h3 class="h-l" data-split>${p.t}</h3><p class="p" style="color:rgba(255,255,255,.72);font-size:20px">${p.p}</p></div>`).join('')}</div>
</div></section>
<section class="sec" data-theme="light"><div class="wrap">
  <p class="kick mono">Global by design</p>
  <p class="statement" data-scrub>Orchestrated from our Singapore headquarters, we scale our ventures across five global cities from Asia-Pacific to the Americas.</p>
  <div style="margin-top:clamp(70px,9vw,140px)">${stats()}</div>
</div></section>
${next('/about/why-singapore/', 'Why Singapore')}` });

pages['about/why-singapore/index.html'] = layout({ title: 'Why Singapore', active: '/about/', desc: 'Singapore as the strategic foundation for everything we build.', body: `
${hero({ crumbs: [['About', '/about/'], ['Why Singapore']], title: 'Why <em>Singapore</em>', sub: 'Singapore is not where we happen to be. It is the strategic foundation everything we build is designed around.', bg: '/assets/vid/singapore.mp4', side: clockSide })}
<section class="sec" data-theme="light"><div class="wrap">
  <p class="kick mono">The foundation</p>
  <p class="statement" data-scrub>“Singapore is not where we happen to be. It is the strategic foundation everything we build is designed around.”</p>
</div></section>
<section class="sec soft" data-theme="light"><div class="wrap two">
  <div class="img-r" style="aspect-ratio:4/5"><img src="/assets/img/sg-arch.jpg" alt="Singapore architecture" loading="lazy"></div>
  <div style="align-self:center">
    <p class="kick mono">Institutional by design</p>
    <h2 class="h-m" data-split style="margin-bottom:30px">The ultimate gateway to global capital.</h2>
    <p class="p" data-reveal>Singapore provides the institutional IP framework, world-class governance, and stability required to build enduring global enterprises. Operating within the robust MAS framework and registered with ACRA, we leverage Singapore as the ultimate gateway to global capital.</p>
    <p class="p" data-reveal>From this strategic foundation, we seamlessly connect enterprise partners across APAC, MENA, UK/Europe and North America with our operational centers in Sydney, Bangalore, London and San Francisco.</p>
    <ul class="badges" data-reveal style="margin-top:30px"><li>MAS TRM Aligned</li><li>ACRA Registered</li><li>Singapore PDPA</li></ul>
  </div>
</div></section>
<section class="sec dark" data-theme="dark"><div class="wrap">
  <div class="sec-head"><p class="kick mono">Connected from Singapore</p><h2 class="h-l" data-split>Operational centers, one governance.</h2></div>
  ${cityGrid()}
</div></section>
${next('/portfolio/', 'Portfolio')}` });

pages['portfolio/index.html'] = layout({ title: 'Portfolio', active: '/portfolio/', desc: 'Companies built for long-term relevance — technology, construction intelligence, talent, robotics and property platforms.', body: `
${hero({ crumbs: [['Portfolio']], title: 'Companies built for long-term <em>relevance.</em>', sub: 'Our portfolio comprises technology, construction intelligence, talent, robotics and property-related platforms operating globally.', fx: 'core', glow: '#1a1846' })}
<section class="sec" data-theme="light"><div class="wrap">
  <div class="sec-head"><p class="kick mono">All divisions · ${COMPANIES.length} companies</p><h2 class="h-l" data-split>The portfolio.</h2></div>
  <div class="filters" role="group" aria-label="Filter by sector"><button class="on" data-f="all">All Divisions</button><button data-f="construction">Construction</button><button data-f="technology">Technology</button><button data-f="talent">Talent</button><button data-f="robotics">Robotics</button><button data-f="property">Property</button></div>
  ${companyRows(COMPANIES)}
</div></section>
<section class="sec dark" data-theme="dark"><div class="wrap two" style="align-items:center">
  <div>
    <p class="kick mono">Every company, one swarm</p>
    <h2 class="h-l" data-split style="margin-bottom:40px">Hover a name. Watch it form.</h2>
    <ul class="morph-list">${COMPANIES.map((c, i) => `<li><a href="/portfolio/${c.slug}/" data-morph="${fxShape(c)}" data-target="#pfFx"><span class="mono">0${i + 1}</span>${c.short || c.name}<em class="mono">${c.cat}</em></a></li>`).join('')}</ul>
  </div>
  <div class="pf-stage"><canvas data-fx="${fxShape(COMPANIES[0])}" id="pfFx" data-z="9" data-spin="0" aria-hidden="true"></canvas></div>
</div></section>
<section class="sec" data-theme="light"><div class="wrap">
  <p class="kick mono">Governed from Singapore</p>
  <p class="statement" data-scrub>Every company is operated from within by our 120+ team, built on proprietary IP and governed from our Singapore headquarters.</p>
  <div style="margin-top:clamp(70px,9vw,140px)">${stats()}</div>
</div></section>
<div class="peek" id="peek" aria-hidden="true"></div>
${next('/practice/', 'How we build')}` });

COMPANIES.forEach((c, i) => {
  const nx = COMPANIES[(i + 1) % COMPANIES.length], others = COMPANIES.filter(o => o !== c);
  pages[`portfolio/${c.slug}/index.html`] = layout({ title: c.full || c.name, active: '/portfolio/', desc: c.desc, body: `
${hero({ crumbs: [['Portfolio', '/portfolio/'], [c.short || c.name]], title: c.full || c.name, sub: c.desc, fx: fxShape(c), glow: c.glow, offset: '2.2,0.6,0',
  meta: [['Sector', c.cat], ['Location', c.loc], ['Governance', 'Singapore HQ']],
  extra: c.site ? `<a class="btn light" href="${c.site}" target="_blank" rel="noopener">${c.siteLabel} <span>↗</span></a>` : '<span class="cue mono"><i></i>Scroll</span>' })}
<section class="sec" data-theme="light"><div class="wrap two">
  <div class="co-side">
    <div class="co-logo-card img-r" style="background:${c.tint}">${logoTag(c)}</div>
    <ul class="facts" style="margin-top:30px"><li><span class="mono">Company</span><span>${c.full || c.name}</span></li><li><span class="mono">Sector</span><span>${c.cat}</span></li><li><span class="mono">Location</span><span>${c.loc}</span></li><li><span class="mono">Governance</span><span>Singapore HQ</span></li><li><span class="mono">Portfolio</span><span>0${i + 1} / 0${COMPANIES.length}</span></li></ul>
  </div>
  <div>
    <p class="kick mono">${c.cat}</p>
    <h2 class="h-l" data-split style="margin-bottom:50px">${c.head}</h2>
    <p class="statement" data-scrub style="font-size:clamp(26px,2.6vw,42px);margin-bottom:50px">${c.body[0]}</p>
    ${c.body.slice(1).map(p => `<p class="p" data-reveal>${p}</p>`).join('')}
    <div class="chips" data-reveal>${c.chips.map(x => `<span>${x}</span>`).join('')}</div>
    ${c.site ? `<div class="btns" style="margin-top:40px" data-reveal><a class="btn" href="${c.site}" target="_blank" rel="noopener">${c.siteLabel} <span>↗</span></a></div>` : ''}
  </div>
</div></section>
<section class="sec soft" data-theme="light"><div class="wrap">
  <div class="sec-head"><p class="kick mono">Also in the portfolio</p><h2 class="h-l" data-split>More companies.</h2></div>
  ${companyRows(others)}
</div></section>
<div class="peek" id="peek" aria-hidden="true"></div>
${next(`/portfolio/${nx.slug}/`, nx.short || nx.name, 'Next company')}` });
});

pages['practice/index.html'] = layout({ title: 'Practice', active: '/practice/', desc: 'How we build — strategic operating capabilities across four key practices.', body: `
${hero({ crumbs: [['Practice']], title: 'How we <em>build.</em>', sub: 'Strategic operating capabilities across four key practices.', fx: 'bars', glow: '#0e2a40' })}
<section class="sec" data-theme="light"><div class="wrap">
  <div class="sec-head"><p class="kick mono">Four practices</p><h2 class="h-l" data-split>Capital, technology and operating capability.</h2></div>
  <div class="acc">${PRACTICES.map((p, i) => `<a href="/practice/${p.slug}/"${i === 0 ? ' class="on"' : ''} data-cursor="Explore"><img src="${p.img}" alt="" loading="lazy"><span class="n">0${i + 1}</span><div><h3>${esc(p.t)}</h3><p><b>${p.lead}</b> ${p.p}</p><span class="more mono">Explore practice →</span></div></a>`).join('')}</div>
</div></section>
<section class="sec dark morph-sec" data-theme="dark"><div class="wrap morph-wrap">
  <div class="morph-stick"><canvas data-fx="bars" id="prFx" data-z="10" aria-hidden="true"></canvas><p class="mono morph-lab">One swarm · four practices</p></div>
  <div class="morph-steps">${PRACTICES.map((p, i) => `<div data-morph="${p.shape}" data-morph-scroll data-target="#prFx"><span class="mono" style="color:var(--blue2)">0${i + 1} / 04</span><h3 class="h-l" data-split>${esc(p.t)}</h3><p class="lede" style="color:#fff;margin:10px 0 18px">${p.lead}</p><p class="p" style="color:rgba(255,255,255,.7)">${p.p}</p><a class="btn ghost" href="/practice/${p.slug}/" style="margin-top:20px">Explore practice <span>→</span></a></div>`).join('')}</div>
</div></section>
<section class="sec" data-theme="light"><div class="wrap">
  <p class="kick mono">Deep operational and capital deployment</p>
  <p class="statement" data-scrub>${PRACTICE_BODY[0]}</p>
</div></section>
${next('/regions/', 'Global Presence')}` });

PRACTICES.forEach((p, i) => {
  const nx = PRACTICES[(i + 1) % PRACTICES.length];
  const rel = p.related === 'all' ? COMPANIES : COMPANIES.filter(c => p.related.includes(c.slug));
  pages[`practice/${p.slug}/index.html`] = layout({ title: p.t, active: '/practice/', desc: `${p.t} — ${p.lead} ${p.p}`, body: `
${hero({ crumbs: [['Practice', '/practice/'], [esc(p.t)]], title: esc(p.t), sub: `<b style="color:#fff">${p.lead}</b> ${p.p}`, bg: p.img, fx: p.shape, glow: p.glow, offset: '2.4,0.4,0' })}
<section class="sec" data-theme="light"><div class="wrap two">
  <div><p class="kick mono">Practice 0${i + 1} / 04</p><h2 class="h-l" data-split>Deep operational and capital deployment.</h2></div>
  <div style="align-self:end"><p class="statement" data-scrub style="font-size:clamp(24px,2.3vw,38px);margin-bottom:30px">${PRACTICE_BODY[0]}</p><p class="p" data-reveal>${PRACTICE_BODY[1]}</p></div>
</div></section>
<section class="sec soft" data-theme="light"><div class="wrap">
  <div class="img-r" style="aspect-ratio:21/9"><img src="${p.img}" alt="${esc(p.t)}" loading="lazy"></div>
  <div class="stats" style="margin-top:80px;grid-template-columns:repeat(3,1fr)"><div><b data-count="120" data-suf="+">120+</b><span class="mono">Operators inside every venture</span></div><div><b data-count="39" data-suf="+">39+</b><span class="mono">Patents filed</span></div><div><b data-count="4">4</b><span class="mono">Operating regions</span></div></div>
</div></section>
<section class="sec" data-theme="light"><div class="wrap">
  <div class="sec-head"><p class="kick mono">${rel.length === COMPANIES.length ? 'Across the portfolio' : 'In the portfolio'}</p><h2 class="h-l" data-split>${rel.length === COMPANIES.length ? 'Every company we build.' : 'Where this practice operates.'}</h2></div>
  ${companyRows(rel)}
</div></section>
<section class="sec dark" data-theme="dark"><div class="wrap">
  <div class="sec-head"><p class="kick mono">All practices</p><h2 class="h-l" data-split>Four practices, one house.</h2></div>
  <ul class="regions">${PRACTICES.map((q, k) => `<li${q === p ? ' style="opacity:.4"' : ''}><span class="mono">0${k + 1}</span><h3><a href="/practice/${q.slug}/">${esc(q.t)}</a></h3><p>${q.lead}</p></li>`).join('')}</ul>
</div></section>
<div class="peek" id="peek" aria-hidden="true"></div>
${next(`/practice/${nx.slug}/`, esc(nx.t), 'Next practice')}` });
});

pages['regions/index.html'] = layout({ title: 'Global Presence', active: '/regions/', desc: 'Governed from Singapore. Delivering autonomous intelligence to the world.', body: `
${hero({ crumbs: [['Regions']], title: 'Global <em>Presence</em>', sub: 'Governed from Singapore. Delivering autonomous intelligence to the world.', bg: '/assets/img/global-cities.jpg', fx: 'ring', glow: '#0a2350', side: clockSide })}
<section class="sec" data-theme="light"><div class="wrap two">
  <div><p class="kick mono">01 · Enterprise partnership</p><h2 class="h-l" data-split>Regional growth through autonomous technology.</h2></div>
  <div style="align-self:end">
    <p class="statement" data-scrub style="font-size:clamp(24px,2.3vw,38px);margin-bottom:30px">Our global footprint is defined not by capital deployment, but by enterprise partnership.</p>
    <p class="p" data-reveal>We partner with large institutional clients across our key regions to build, integrate, and scale autonomous AI solutions.</p>
    <p class="p" data-reveal>By deploying our proprietary operating systems into these markets, we help accelerate regional growth, enabling our partners to operate with unprecedented intelligence and efficiency. Every deployment is orchestrator-led and governed from our Singapore headquarters, ensuring institutional-grade security and capability globally.</p>
  </div>
</div></section>
<section class="sec dark" data-theme="dark" style="padding-bottom:40px"><div class="wrap two globe-two">
  <div style="align-self:center">
    <p class="kick mono">Strategic Nodes</p>
    <h2 class="h-l" data-split style="margin-bottom:30px">Every node, one globe.</h2>
    <p class="p" style="color:rgba(255,255,255,.7)" data-reveal>Our presence across APAC, MENA, UK/Europe, and North America enables deep integration with regional enterprises. Drag the globe, or hover a city.</p>
    <ul class="node-list">${CITIES.map(c => `<li data-city-lon="${c.ll[1]}"><span class="mono">${c.region}</span><b>${c.name}</b><span class="mono" data-tz="${c.tz}">--:--</span></li>`).join('')}</ul>
  </div>
  <div class="globe-stage" data-fx-host><canvas data-fx="globe" data-drag data-z="8.4" data-spin=".08" aria-hidden="true"></canvas>
    <div class="globe-tags">${CITIES.map((c, i) => `<span class="gtag${i === 0 ? ' hq' : ''}" data-ll="${c.ll.join(',')}">${c.name}</span>`).join('')}<span class="gtag" data-ll="51.5,-0.12">London</span></div></div>
</div></section>
<section class="sec dark" data-theme="dark" style="padding-top:60px"><div class="wrap">
  <div class="sec-head"><p class="kick mono">Real footage · live local time</p><h2 class="h-l" data-split>Four cities, one operating rhythm.</h2></div>
  ${cityGrid()}
</div></section>
<section class="sec" data-theme="light"><div class="wrap">
  <div class="sec-head"><p class="kick mono">Operating regions</p><h2 class="h-l" data-split>APAC · MENA · UK/Europe · North America</h2></div>
  <ul class="regions">${REGIONS.map((r, i) => `<li data-reveal><span class="mono">0${i + 1}</span><h3>${r.t}</h3><p>${r.p}</p></li>`).join('')}</ul>
</div></section>
${next('/insights/', 'Insights')}` });

const POST = { slug: 'institutional-ai', kind: 'articles', year: '2024', t: 'Enterprise AI and Institutional Governance', d: 'How rigorous MAS and ACRA frameworks accelerate our global AI deployment.', img: '/assets/img/pr-tech.jpg',
  body: ['Enterprise AI does not fail on capability. It fails on trust. Boards, regulators, and enterprise counterparties do not ask whether a system is intelligent — they ask whether it is governed. This is where Singapore gives Talentbridge a structural advantage.', 'Operating within the MAS technology risk framework and as an ACRA-registered institution, every platform we build is designed for institutional scrutiny from day one: auditable decision trails, controlled model deployment, and data governance aligned with PDPA and GDPR. Governance is not a constraint on our velocity — it is the reason enterprises deploy our systems at all.', 'As autonomous systems move from pilots to production across construction, talent, and robotics, the companies that win will be those whose intelligence is matched by their accountability. We build both, from Singapore, for the world.'] };

pages['insights/index.html'] = layout({ title: 'Insights', active: '/insights/', desc: 'Research, updates, and market perspectives from the Talentbridge portfolio.', body: `
${hero({ crumbs: [['Insights']], title: '<em>Insights</em>', sub: 'Research, updates, and market perspectives from the Talentbridge portfolio.', fx: 'wave', glow: '#102a50' })}
<section class="sec" data-theme="light"><div class="wrap">
  <div class="tabs" role="group" aria-label="Filter insights"><button class="on" data-f="all">All Insights</button><button data-f="articles">Articles</button><button data-f="news">News</button></div>
  <a class="post" href="/insights/${POST.slug}/" data-kind="${POST.kind}" data-cursor="Read">
    <div class="img-r"><img src="${POST.img}" alt="" loading="lazy"></div>
    <div><p class="meta mono"><b>Articles</b><span>${POST.year}</span><span>3 min read</span></p><h2>${POST.t}</h2><p class="p">${POST.d}</p><span class="btn" style="margin-top:20px">Read article <span>→</span></span></div>
  </a>
  <p class="empty mono" id="empty" hidden>No news published yet — check back soon.</p>
</div></section>
${next('/contact/', 'Contact')}` });

pages[`insights/${POST.slug}/index.html`] = layout({ title: POST.t, active: '/insights/', desc: POST.d, body: `
<div class="readbar" aria-hidden="true"><b id="readBar"></b></div>
${hero({ crumbs: [['Insights', '/insights/'], ['Articles']], title: POST.t, sub: POST.d, fx: 'shield', glow: '#13284a', offset: '2.6,0.5,0', meta: [['Category', 'Articles'], ['Year', POST.year], ['Reading time', '3 min']] })}
<section class="sec" data-theme="light"><div class="wrap">
  <article class="article">
    <p class="drop" data-reveal>${POST.body[0]}</p>
    <blockquote class="pull" data-split>Enterprise AI does not fail on capability. It fails on trust.</blockquote>
    ${POST.body.slice(1).map(p => `<p data-reveal>${p}</p>`).join('')}
    <ul class="badges" style="margin-top:50px" data-reveal><li>MAS TRM Aligned</li><li>ACRA Registered</li><li>Singapore PDPA</li><li>GDPR</li></ul>
  </article>
</div></section>
${next('/insights/', 'All insights', 'Back to')}` });

pages['contact/index.html'] = layout({ title: 'Contact', active: '/contact/', desc: 'For investment opportunities, strategic partnerships and portfolio enquiries.', body: `
${hero({ crumbs: [['Contact']], title: 'Start a <em>conversation.</em>', sub: 'For investment opportunities, strategic partnerships and portfolio enquiries.', bg: '/assets/img/contact.jpg', fx: 'hg', glow: '#14305e', offset: '2.6,0.6,0', side: clockSide })}
<section class="sec" data-theme="light"><div class="wrap two">
  <div class="addr">
    <div data-reveal><span class="mono">Direct email</span><a href="mailto:hello@talentbridge.co">hello@talentbridge.co</a></div>
    <div data-reveal><span class="mono">Registered office</span><p>Level 8, 2 Venture Drive<br>Singapore 608526</p></div>
    <div data-reveal><span class="mono">Operating regions</span><p>APAC · MENA · UK/Europe</p></div>
    <div data-reveal><span class="mono">Local time · Singapore</span><p data-tz="Asia/Singapore">--:--</p></div>
  </div>
  <form class="form" data-mail novalidate>
    <label class="fld"><span class="mono">Full name *</span><input name="name" required autocomplete="name"></label>
    <label class="fld"><span class="mono">Email address *</span><input name="email" type="email" required autocomplete="email"></label>
    <label class="fld"><span class="mono">Company</span><input name="company" autocomplete="organization"></label>
    <label class="fld"><span class="mono">Position</span><input name="position" autocomplete="organization-title"></label>
    <label class="fld"><span class="mono">Region *</span><select name="region" required><option value="">Select a region</option>${['APAC', 'MENA', 'UK/Europe', 'ANZ', 'North America', 'Other'].map(r => `<option>${r}</option>`).join('')}</select></label>
    <label class="fld"><span class="mono">Enquiry type *</span><select name="enquiry" required><option value="">Select enquiry type</option>${['Investment opportunity', 'Strategic partnership', 'Portfolio enquiry', 'Technology and engineering', 'Construction intelligence', 'Media', 'Careers', 'General'].map(r => `<option>${r}</option>`).join('')}</select></label>
    <label class="fld full"><span class="mono">Message *</span><textarea name="message" rows="4" required></textarea></label>
    <button class="btn" type="submit">Send Enquiry <span>→</span></button>
    <p class="note mono">Opens your email app, addressed to hello@talentbridge.co</p>
  </form>
</div></section>
<section class="sec dark" data-theme="dark"><div class="wrap">
  <div class="sec-head"><p class="kick mono">Where we operate</p><h2 class="h-l" data-split>Governed from Singapore.</h2></div>
  ${cityGrid()}
</div></section>` });

/* ======================= HOME · THE GLOBE JOURNEY ======================= */
const L = (...lines) => lines.map(l => `<span class="ln"><span>${l}</span></span>`).join('');
const MK = { sg: { ll: [1.35, 103.82], name: 'Singapore', tag: 'Group HQ' }, syd: { ll: [-33.87, 151.21], name: 'Sydney', tag: 'APAC' }, blr: { ll: [12.97, 77.59], name: 'Bangalore', tag: 'APAC' }, sf: { ll: [37.77, -122.42], name: 'San Francisco', tag: 'North America' }, lon: { ll: [51.5, -0.12], name: 'London', tag: 'UK/Europe' } };
const ALL = Object.keys(MK);
const TINTS = { 'var(--t-sand)': ['#f6f2ea', '#e2d6c2'], 'var(--t-sky)': ['#f1f6fd', '#d3e2f5'], 'var(--t-lav)': ['#f5f3fe', '#dcd6f8'], 'var(--t-gold)': ['#fcf8ee', '#ecdcb3'], 'var(--t-sage)': ['#f2f6f0', '#d4e2cd'] };
const CO_GLOBE = { biltflow: { lat: 24, lon: 50, focus: 'sg', card: ['/assets/img/pr-construction.jpg', 'Construction intelligence · Global'] }, 'replaice-technologies': { lat: 12.97, lon: 77.59, focus: 'blr', dist: 5.2, card: ['/assets/img/aerial-bangalore.jpg', 'Bangalore · governed from Singapore'] }, huntjobs: { lat: 28, lon: 30, focusAll: ALL, card: ['/assets/img/global-cities.jpg', 'Global operations'] }, skyforge: { lat: 28, lon: -150, focusAll: ['sg', 'blr', 'sf'], arcs: 1, card: ['/assets/img/aerial-sf.jpg', 'San Francisco · Bangalore · Singapore'] }, tribe: { lat: 8, lon: 125, focus: 'sg', card: ['/assets/img/sg-arch.jpg', 'Modern rental communities'] } };
const PR_GLOBE = [{ day: .7, data: .15, ring: 1 }, { day: .3, data: .45, arcs: 1, ring: .3 }, { day: 0, data: 1, ring: .5 }, { day: 1, data: .1 }];
const PR_BG = ['/assets/img/sg-arch.jpg', '/assets/img/pr-venture.jpg', '/assets/img/pr-tech.jpg', '/assets/img/pr-construction.jpg'];
const base = { lat: 10, lon: 100, dist: 6, x: .4, y: 0, day: 1, data: 0, arcs: 0, ring: 0, theme: 'dark', g: ['#0b1a33', '#04060c'], bg: null, card: null, focus: null };
const J = [
  { ...base, x: 0, y: -1.12, ym: -1, dist: 4.6, lat: 18, lon: 96, g: ['#3a2418', '#06070b'], bg: { src: '/assets/hero-sunrise.mp4', o: .62 }, focus: 'sg', html: `
    <p class="k mono">Singapore · Global Technology Holding Group</p><h1>${L('Building companies', 'for an <em>autonomous</em> world.')}</h1>
    <p class="t">A Singapore institution. Built for the world.</p><p class="begin mono"><i></i>Scroll — the globe will take you through every part of our work</p>` },
  { ...base, lat: 1.35, lon: 103.82, dist: 5.4, day: .85, data: .1, g: ['#0b1a33', '#04060c'], bg: { src: '/assets/img/sg-night.jpg', o: .4, blur: 4 }, card: { src: '/assets/vid/singapore.mp4', label: '<span>Group HQ · Singapore</span><b data-clock="Asia/Singapore">--:--:--</b>' }, focus: 'sg', html: `
    <p class="k mono">01 · Group HQ · Singapore</p><h2>${L('Singapore’s global', 'technology holding', 'group.')}</h2>
    <p class="t">We build the companies that define industries. We invest our own capital, operate from within, and hold proprietary IP designed to compound.</p><a class="go" href="/about/">About Talentbridge <span>→</span></a>` },
  { ...base, lat: 22, lon: 88, dist: 7.4, day: .55, data: .7, ring: 1, g: ['#10203f', '#05060a'], bg: { src: '/assets/img/global-cities.jpg', o: .22, blur: 6 }, card: { src: '/assets/img/sg-arch.jpg', label: '<span>One house</span><b>Singapore HQ</b>' }, focusAll: ALL, html: `
    <p class="k mono">02 · One house</p><h2>${L('Capital, technology', 'and operating capability', 'under <em>one house.</em>')}</h2>
    <div class="j-stats"><div><b data-count="5">0</b><span class="mono">Portfolio companies</span></div><div><b data-count="120" data-suf="+">0</b><span class="mono">Team worldwide</span></div><div><b data-count="4">0</b><span class="mono">Operating regions</span></div><div><b data-count="39" data-suf="+">0</b><span class="mono">Patents filed</span></div></div>` },
  { ...base, x: -.4, lat: 16, lon: 92, dist: 6.4, day: 0, data: .35, arcs: 1, ring: .4, g: ['#061d3a', '#020309'], card: { src: '/assets/img/pr-tech.jpg', label: '<span>AI-first operating core</span><b>24 / 7</b>' }, focusAll: ALL, html: `
    <p class="k mono">03 · Operations</p><h2>${L('The <em>Heart.</em>')}</h2>
    <p class="lead">Orchestrated from Singapore. Scaling globally across APAC, MENA, UK/Europe and North America.</p>
    <div class="j-live"><div><span class="mono"><i class="livedot"></i>Tasks today</span><b data-live="tasks">140,283</b></div><div><span class="mono">Messages exchanged</span><b data-live="msgs">892,105</b></div></div>
    <p class="t hide-s">Specialized agents across Biltflow, Replaice, HuntJobs, Skyforge and Group HQ process data, monitor capital flows and execute operational directives around the clock.</p><a class="go" href="/about/approach/">Our approach <span>→</span></a>` },
  ...COMPANIES.map((c, i) => { const o = CO_GLOBE[c.slug]; return { ...base, x: -.42, lat: o.lat, lon: o.lon, dist: o.dist || 6.4, day: 0, data: 1, arcs: o.arcs || 0, ring: .6, theme: 'light', g: TINTS[c.tint], card: { src: o.card[0], label: `<span>${o.card[1]}</span><b>0${i + 1} / 05</b>` }, focus: o.focus || null, focusAll: o.focusAll || null, html: `
    <p class="k mono">04 · Portfolio · 0${i + 1} / 05</p>
    <div class="co-head"><div class="co-logo">${c.logo ? `<img src="${c.logo}" alt="${c.name} logo">` : `<span class="wm">${c.wm}</span>`}</div><span class="mono">${c.cat}</span></div>
    <h2>${L(c.full || c.name)}</h2><p class="t">${c.desc}</p>
    <div class="co-meta"><div><span class="mono">Location</span><b>${c.loc}</b></div><div><span class="mono">Governance</span><b>Singapore HQ</b></div></div>
    <div class="row2"><a class="go" href="/portfolio/${c.slug}/">Company page <span>→</span></a>${c.site ? `<a class="go" href="${c.site}" target="_blank" rel="noopener">Website <span>↗</span></a>` : ''}</div>` }; }),
  ...PRACTICES.map((p, i) => ({ ...base, x: .42, lat: 1.35 + i * 6, lon: 103.82 - 20 + i * 12, dist: 6.2, ...PR_GLOBE[i], g: ['#0d2533', '#04070a'], bg: { src: PR_BG[i], o: .42, blur: 0, sat: .7 }, focus: 'sg', html: `
    <p class="k mono">05 · How we build · 0${i + 1} / 04</p><div class="pr-n">0${i + 1}</div><h2>${L(esc(p.t))}</h2>
    <p class="lead">${p.lead}</p><p class="t">${p.p}</p><a class="go" href="/practice/${p.slug}/">Explore the practice <span>→</span></a>` })),
  { ...base, x: .44, lat: 10, lon: 60, dist: 8.2, day: .5, data: .6, ring: 1, g: ['#241c10', '#060504'], bg: { src: '/assets/img/sg-arch.jpg', o: .16, blur: 8 }, focusAll: ALL, html: `
    <p class="k mono">06 · How we operate</p><h2>${L('Four principles behind', 'every company we build.')}</h2>
    <ol class="prin">${PRINCIPLES.map((p, k) => `<li><span class="mono">0${k + 1}</span><div><b>${p.t}</b><p>${p.p}</p></div></li>`).join('')}</ol><a class="go" href="/about/vision-values/">Vision &amp; values <span>→</span></a>` },
  ...[['sg', 'Singapore', 'singapore', 'aerial-singapore', 'Asia/Singapore', 'APAC · Group HQ', 'Group HQ in Singapore, scaling autonomous intelligence across South East Asia, India and Australia.', .4],
      ['syd', 'Sydney', 'sydney', 'aerial-sydney', 'Australia/Sydney', 'APAC · Operational center', 'From our Singapore foundation we connect enterprise partners across APAC, MENA, UK/Europe and North America with our operational centers in Sydney, Bangalore, London and San Francisco.', -.4],
      ['blr', 'Bangalore', 'bangalore', 'aerial-bangalore', 'Asia/Kolkata', 'APAC · Operational center', 'Replaice Technologies is headquartered operationally in Bangalore, and Skyforge builds from Bangalore too — both governed from Singapore.', .4],
      ['sf', 'San Francisco', 'san-francisco', 'aerial-sf', 'America/Los_Angeles', 'North America', 'Deep-tech integration and scaling autonomous products across the Americas. Skyforge operates from San Francisco, with strict governance and orchestration from Singapore.', -.4]]
    .map(([k, name, vid, img, tz, tag, text, x], i) => ({ ...base, x, lat: MK[k].ll[0], lon: MK[k].ll[1], dist: 4.5, day: .9, data: .15, arcs: 1, g: ['#08214a', '#03050b'], bg: { src: `/assets/vid/${vid}.mp4`, o: .5, blur: 0, sat: .8 }, card: { src: `/assets/img/${img}.jpg`, label: `<span>${name} · aerial</span><b data-clock="${tz}">--:--:--</b>` }, focus: k, html: `
    <p class="k mono">07 · Global presence · 0${i + 1} / 04</p><p class="mono" style="opacity:.6;margin:0 0 10px">${tag}</p><h2>${L(name)}</h2>
    <div class="city-clock" data-clock="${tz}">--:--:--</div><p class="t">${text}</p><a class="go" href="/regions/">Global presence <span>→</span></a>` })),
  { ...base, x: -.42, lat: 1.35, lon: 103.82, dist: 3.7, day: .35, data: .2, g: ['#0a1426', '#03050b'], bg: { src: '/assets/img/sg-night.jpg', o: .55, blur: 0 }, focus: 'sg', html: `
    <p class="k mono">08 · Why Singapore</p><blockquote>${L('“Singapore is not where', 'we happen to be. It is the', 'strategic foundation', 'everything we build is', 'designed around.”')}</blockquote>
    <p class="t">Operating within the robust MAS framework and registered with ACRA, we leverage Singapore as the ultimate gateway to global capital.</p><a class="go" href="/about/why-singapore/">Why Singapore <span>→</span></a>` },
  { ...base, x: .42, lat: 20, lon: 105, dist: 7, day: .15, data: 1, ring: 1, arcs: .5, g: ['#161b26', '#05060a'], focusAll: ALL, html: `
    <p class="k mono">09 · Governance</p><h2>${L('Enterprise-grade', 'Security &amp; Governance.')}</h2>
    <p class="t">Rigorous security and institutional governance are the foundations for our global enterprise AI deployment.</p>
    <ul class="j-badges">${BADGES.map(b => `<li>${b}</li>`).join('')}</ul>` },
  { ...base, x: 0, y: -1.12, ym: -1, dist: 4.6, lat: 18, lon: 96, g: ['#3a2418', '#06070b'], bg: { src: '/assets/hero-sunrise.mp4', o: .62 }, arcs: 1, focusAll: ALL, html: `
    <p class="k mono">10 · Work with us</p><h1>${L('Let’s build', 'what comes <em>next.</em>')}</h1>
    <p class="t">For investment opportunities, strategic partnerships and portfolio enquiries, speak with Talentbridge. Governed from Singapore.</p>
    <div class="btns"><a class="btn light" href="/contact/">Start a conversation <span>→</span></a><a class="btn ghost" href="/portfolio/">Explore the portfolio <span>→</span></a></div>` }
];
const JCH = [['Dawn', 0], ['Singapore', 1], ['One house', 2], ['The Heart', 3], ['Portfolio', 4], ['Practice', 9], ['Principles', 13], ['Cities', 14], ['Why Singapore', 18], ['Governance', 19], ['Let’s build', 20]].map(([name, step]) => ({ name, step }));
const jdata = J.map(({ html, ...rest }) => rest);
pages['index.html'] = layout({ title: 'The Globe Journey', active: '/', desc: "Singapore's Global Technology Holding Group. We build the companies that define industries — follow the journey around the globe.",
  head: '<link rel="stylesheet" href="/assets/css/home.css"><link rel="preload" as="image" href="/assets/earth/earth-blue-marble.jpg">',
  scripts: '<script type="module" src="/assets/js/home.js"></script>', body: `
<section class="story" id="story" aria-label="The Talentbridge journey" data-theme="dark">
  <div class="stage" id="stage" data-theme="dark">
    <div class="film" id="filmA" aria-hidden="true"></div><div class="film" id="filmB" aria-hidden="true"></div>
    <div class="shade" aria-hidden="true"></div>
    <canvas id="globe" aria-hidden="true"></canvas>
    <div class="grain" aria-hidden="true"></div>
    <div class="mks" aria-hidden="true">${Object.entries(MK).map(([k, c]) => `<span class="mk" data-k="${k}"><b>${c.name}</b><span>${c.tag}</span></span>`).join('')}</div>
    <figure class="card" id="card" aria-hidden="true"><div class="card-media" id="cardMedia"></div><figcaption class="card-label" id="cardLabel"></figcaption></figure>
    <p class="scene mono" aria-live="polite"><span id="sceneNum">01</span><i></i><span id="sceneName">Dawn</span></p>
    <p class="meter mono" aria-hidden="true"><span id="stepNum">01</span> / ${J.length}</p>
    <div class="caps">${J.map((s, i) => `<article class="cap" data-step="${i}">${s.html}</article>`).join('')}</div>
    <nav class="route" aria-label="Journey route"><ol id="routeStops"></ol></nav>
  </div>
</section>
<script type="application/json" id="journeyData">${JSON.stringify(jdata)}</script>
<script type="application/json" id="chapterData">${JSON.stringify(JCH)}</script>
<script type="application/json" id="cityData">${JSON.stringify(Object.fromEntries(Object.entries(MK).map(([k, c]) => [k, { ll: c.ll }])))}</script>
<section class="sec" data-theme="light"><div class="wrap">
  <div class="sec-head"><p class="kick mono">Keep exploring</p><h2 class="h-l" data-split>Every stop has its own page.</h2></div>
  <div class="ex-grid">
    <a href="/about/" class="ex"><img src="/assets/img/sg-night.jpg" alt="" loading="lazy"><span class="mono">01 · About</span><b>We build the companies that define industries.</b></a>
    <a href="/portfolio/" class="ex"><img src="/assets/img/global-cities.jpg" alt="" loading="lazy"><span class="mono">02 · Portfolio</span><b>Companies built for long-term relevance.</b></a>
    <a href="/practice/" class="ex"><img src="/assets/img/pr-tech.jpg" alt="" loading="lazy"><span class="mono">03 · Practice</span><b>How we build.</b></a>
    <a href="/regions/" class="ex"><video src="/assets/vid/sydney.mp4" muted loop playsinline preload="none"></video><img src="/assets/img/aerial-sydney.jpg" alt="" loading="lazy"><span class="mono">04 · Regions</span><b>Governed from Singapore.</b></a>
    <a href="/insights/" class="ex"><img src="/assets/img/pr-construction.jpg" alt="" loading="lazy"><span class="mono">05 · Insights</span><b>Enterprise AI and Institutional Governance.</b></a>
    <a href="/about/why-singapore/" class="ex"><video src="/assets/vid/singapore.mp4" muted loop playsinline preload="none"></video><img src="/assets/img/aerial-singapore.jpg" alt="" loading="lazy"><span class="mono">06 · Why Singapore</span><b>The strategic foundation.</b></a>
  </div>
</div></section>` });

for (const [path, html] of Object.entries(pages)) { mkdirSync(dirname(path), { recursive: true }); writeFileSync(path, html); }
console.log('built', Object.keys(pages).length, 'pages:\n' + Object.keys(pages).join('\n'));
