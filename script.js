/**
 * The Midnight Royal Celebration
 * All wedding content comes from config.json. Nothing here needs editing per client.
 *
 * 1 Helpers          5 Content rendering   9 Gallery lightbox
 * 2 Placeholder art  6 Royal gates        10 RSVP
 * 3 Ornaments        7 Music              11 Scroll effects
 * 4 Theme and fonts  8 Countdown          12 Particles and boot
 */
(() => {
  'use strict';

  /* ------------------------------ 1. Helpers ------------------------------ */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /** Create an element. Config strings are always set as text, never as HTML. */
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  const get = (obj, path) => path.split('.').reduce((o, k) => (o ? o[k] : undefined), obj);
  const escapeXml = (s) => String(s).replace(/[<>&"']/g, (c) => `&#${c.charCodeAt(0)};`);

  /** Allow only web and relative addresses (blocks javascript: and similar). */
  function safeUrl(url) {
    if (!url || typeof url !== 'string') return '';
    try {
      const parsed = new URL(url.trim(), location.href);
      return ['http:', 'https:', 'file:', 'blob:'].includes(parsed.protocol) ? url.trim() : '';
    } catch { return ''; }
  }

  /** Format "YYYY-MM-DD..." without shifting the day for guests in other time zones. */
  function formatDate(iso, options) {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || '');
    if (!m) return iso || '';
    return new Date(+m[1], m[2] - 1, +m[3]).toLocaleDateString('en-GB', options);
  }

  /* -------------------------- 2. Placeholder art -------------------------- */
  // Original SVG illustrations used whenever a photo path in config.json is empty or broken.
  let C = { navy: '#14243A', midnight: '#0B1728', gold: '#C9A96E', ivory: '#F5EBDD', beige: '#D9C6A5', mutedGold: '#A88954' };

  const toDataUri = (viewBox, body, align = 'xMidYMid') =>
    'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" preserveAspectRatio="${align} slice">${body}</svg>`);

  const times = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
  const rand = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const sky = (w, h, top, bottom, stars = 70, seed = 7) => {
    const r = rand(seed);
    return `<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient></defs>
      <rect width="${w}" height="${h}" fill="url(#s)"/>
      ${times(stars, () => `<circle cx="${(r() * w).toFixed(0)}" cy="${(r() * h * 0.6).toFixed(0)}" r="${(r() * 1.6 + 0.4).toFixed(1)}" fill="${C.ivory}" opacity="${(r() * 0.6 + 0.15).toFixed(2)}"/>`)}`;
  };

  // Onion dome with finial, sitting on baseline y
  const dome = (cx, y, w, h, fill) =>
    `<path d="M${cx - w / 2} ${y}C${cx - w * 0.72} ${y - h * 0.55} ${cx - w * 0.1} ${y - h * 0.68} ${cx} ${y - h}C${cx + w * 0.1} ${y - h * 0.68} ${cx + w * 0.72} ${y - h * 0.55} ${cx + w / 2} ${y}Z" fill="${fill}" stroke="${C.gold}" stroke-width="1.5"/>
     <path d="M${cx} ${y - h}v${-h * 0.28}" stroke="${C.gold}" stroke-width="2"/><circle cx="${cx}" cy="${y - h * 1.18}" r="${Math.max(2, w * 0.03)}" fill="${C.gold}"/>`;

  // Small pointed arch, used for windows and doorways
  const arch = (x, y, w, h, fill, extra = '') =>
    `<path d="M${x} ${y}v${-h * 0.62}Q${x} ${y - h * 0.86} ${x + w / 2} ${y - h}Q${x + w} ${y - h * 0.86} ${x + w} ${y - h * 0.62}V${y}Z" fill="${fill}" ${extra}/>`;

  // Open pavilion (chhatri)
  const chhatri = (cx, y, w, fill) =>
    `<rect x="${cx - w / 2}" y="${y - 6}" width="${w}" height="6" fill="${fill}"/>
     ${times(4, (i) => `<rect x="${cx - w * 0.4 + i * w * 0.25}" y="${y - w * 0.55}" width="${w * 0.05}" height="${w * 0.55}" fill="${fill}"/>`)}
     <rect x="${cx - w * 0.55}" y="${y - w * 0.62}" width="${w * 1.1}" height="7" fill="${fill}" stroke="${C.gold}"/>
     ${dome(cx, y - w * 0.62, w * 0.78, w * 0.58, fill)}`;

  function palace(baseY, wall) {
    const lit = (x, y, w, h) => arch(x, y, w, h, '#f0c878', 'opacity=".85"');
    const wing = (x, width, top) => `<rect x="${x}" y="${top}" width="${width}" height="${baseY - top}" fill="${wall}"/>
      <path d="M${x} ${top}h${width}" stroke="${C.gold}" stroke-width="2"/>
      ${times(Math.floor(width / 34), (i) => lit(x + 10 + i * 34, baseY - 14, 15, 36) + lit(x + 13 + i * 34, top + 36, 9, 20))}`;
    const tower = (cx, w, h) => `<rect x="${cx - w / 2}" y="${baseY - h}" width="${w}" height="${h}" fill="${wall}" stroke="${C.gold}" stroke-opacity=".5"/>
      ${lit(cx - 7, baseY - h + 50, 14, 30)}${lit(cx - 7, baseY - h + 100, 14, 30)}${chhatri(cx, baseY - h, w + 18, wall)}`;
    return `${wing(150, 470, baseY - 100)}${wing(980, 470, baseY - 100)}
      ${tower(150, 62, 185)}${tower(1450, 62, 185)}${tower(420, 54, 155)}${tower(1180, 54, 155)}
      ${wing(610, 380, baseY - 150)}
      ${chhatri(668, baseY - 150, 80, wall)}${chhatri(932, baseY - 150, 80, wall)}
      <rect x="722" y="${baseY - 215}" width="156" height="215" fill="${wall}" stroke="${C.gold}" stroke-width="1.5"/>
      ${dome(800, baseY - 215, 130, 115, wall)}
      ${arch(752, baseY, 96, 160, '#f0c878', `stroke="${C.gold}" stroke-width="5"`)}
      ${arch(774, baseY, 52, 108, wall)}
      <path d="M100 ${baseY}H1500" stroke="${C.gold}" stroke-width="2.5"/>`;
  }

  function palaceScene(dusk, hero = false) {
    const base = hero ? 790 : 740;
    const building = palace(base, dusk ? '#17223a' : '#0d1b30');
    const moonX = hero ? 1090 : 935;
    return (hero ? '' : sky(1600, 900, dusk ? '#23365a' : C.midnight, dusk ? '#b98a72' : '#213a5c', 110)) +
      `<circle cx="${moonX}" cy="${dusk ? 330 : 500}" r="34" fill="${C.ivory}" opacity=".9"/><circle cx="${moonX}" cy="${dusk ? 330 : 500}" r="80" fill="${C.ivory}" opacity=".08"/>
       <g>${building}</g>
       ${hero ? '' : `<rect y="${base}" width="1600" height="${900 - base}" fill="${C.midnight}"/>`}
       <g transform="translate(0 ${base * 2}) scale(1 -1)" opacity=".22">${building}</g>
       ${hero ? '' : times(9, (i) => `<path d="M${180 + (i % 3) * 90} ${base + 16 + i * 17}h${1100 - (i % 4) * 160}" stroke="${C.midnight}" stroke-width="4"/>`)}`;
  }

  const frame = (inner) => `${inner}<rect x="28" y="28" width="744" height="944" fill="none" stroke="${C.gold}" stroke-opacity=".55" stroke-width="2"/>`;

  const flower = (x, y, r, fill, petals = 8) =>
    `<g transform="translate(${x} ${y})">${times(petals, (i) => `<ellipse cy="${-r * 0.62}" rx="${r * 0.3}" ry="${r * 0.55}" fill="${fill}" transform="rotate(${(360 / petals) * i})"/>`)}<circle r="${r * 0.3}" fill="${C.gold}"/></g>`;

  const ART = {
    palace: () => toDataUri('400 120 800 780', palaceScene(false)),
    rings: () => toDataUri('0 0 800 1000', frame(`<rect width="800" height="1000" fill="${C.navy}"/>
      <circle cx="400" cy="500" r="290" fill="${C.gold}" opacity=".08"/>
      <g fill="none" stroke="${C.gold}" stroke-width="22"><circle cx="335" cy="525" r="125"/><circle cx="470" cy="525" r="125"/></g>
      <path d="M470 350l34 34-34 42-34-42z" fill="${C.ivory}"/>
      ${times(14, (i) => flower(400 + Math.cos(i / 14 * 6.283) * 300, 500 + Math.sin(i / 14 * 6.283) * 300, 22, C.beige, 6))}`)),
    marigold: () => toDataUri('0 0 800 1000', frame(`<rect width="800" height="1000" fill="#efe0c4"/>
      ${times(9, (s) => { const x = 60 + s * 85, n = 8 + ((s * 5) % 7);
        return `<path d="M${x} 0V${n * 70}" stroke="#5f7048" stroke-width="3"/>` +
          times(n, (i) => flower(x, 40 + i * 70, 36, (s + i) % 3 ? '#e39a22' : '#c8641c', 12)) +
          `<path d="M${x} ${n * 70}q-26 45 0 80q26-35 0-80z" fill="#5f7048"/>`; })}`)),
    mehendi: () => toDataUri('0 0 800 1000', frame(`<rect width="800" height="1000" fill="#7a3424"/>
      <g transform="translate(400 500)" fill="none" stroke="${C.ivory}" stroke-width="3">
      ${[60, 120, 200, 285, 360].map((r) => `<circle r="${r}"/>`).join('')}
      ${times(16, (i) => `<g transform="rotate(${i * 22.5})"><path d="M0-120C45-150 40-185 0-200C-40-185-45-150 0-120"/><path d="M0-200C70-235 50-280 0-285C-50-280-70-235 0-200"/><path d="M-70-352Q0-290 70-352"/><circle cy="-322" r="9"/></g>`)}
      ${times(8, (i) => `<ellipse cy="-90" rx="18" ry="30" transform="rotate(${i * 45})"/>`)}</g>`)),
    diyas: () => toDataUri('0 0 800 1000', frame(`<rect width="800" height="1000" fill="${C.midnight}"/>
      ${times(5, (row) => times(3 + (row % 2), (i) => { const x = (row % 2 ? 130 : 220) + i * 180, y = 220 + row * 160;
        return `<circle cx="${x}" cy="${y - 38}" r="70" fill="#f0a83c" opacity=".13"/>
          <path d="M${x} ${y - 80}q28 38 0 62q-28-24 0-62z" fill="#ffd27a"/>
          <path d="M${x - 58} ${y - 14}q58 24 116 0q-10 52-58 52t-58-52z" fill="#b5653a" stroke="${C.gold}" stroke-width="3"/>`; }))}`)),
    corridor: () => toDataUri('0 0 800 1000', frame(`<rect width="800" height="1000" fill="${C.navy}"/>
      ${times(6, (i) => { const w = 680 - i * 108, h = 900 - i * 130;
        return arch(400 - w / 2, 960 - i * 48, w, h, i === 5 ? '#f3d59a' : ['#1b2f4c', '#2a3f5c', '#4a5568', '#7d7263', '#b59a70'][i], `stroke="${C.gold}" stroke-width="4"`); })}`)),
    lotus: () => toDataUri('0 0 800 1000', frame(`<rect width="800" height="1000" fill="#1d3a4c"/>
      ${times(14, (i) => `<ellipse cx="400" cy="560" rx="${60 + i * 34}" ry="${18 + i * 11}" fill="none" stroke="${C.beige}" stroke-opacity="${0.35 - i * 0.022}"/>`)}
      ${[[400, 520, 1.5], [200, 760, .7], [610, 330, .6]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})" stroke="${C.gold}" stroke-width="2">
        <ellipse cy="48" rx="150" ry="34" fill="#3f6652"/>
        ${[-72, 72, -46, 46, -22, 22, 0].map((a) => `<path d="M0 40C-46 0-36-70 0-110C36-70 46 0 0 40" fill="#e6b7b2" transform="rotate(${a} 0 40)"/>`).join('')}</g>`).join('')}`)),
    mandap: () => toDataUri('0 0 800 1000', frame(`${sky(800, 1000, '#1b2c4a', '#a8776a', 40, 3)}
      <rect y="820" width="800" height="180" fill="${C.midnight}"/>
      ${[150, 280, 505, 635].map((x) => `<rect x="${x}" y="390" width="16" height="430" fill="${C.gold}"/>`).join('')}
      <path d="M110 390h580l-40-60H150z" fill="${C.navy}" stroke="${C.gold}" stroke-width="3"/>${dome(400, 330, 280, 170, C.navy)}
      ${times(4, (i) => `<path d="M${158 + i * 125} 392q58 100 116 0" fill="none" stroke="#e39a22" stroke-width="14" stroke-dasharray="2 14" stroke-linecap="round"/>`)}
      <circle cx="400" cy="770" r="90" fill="#f0a83c" opacity=".22"/><path d="M400 690q55 75 0 110q-55-35 0-110z" fill="#ffd27a"/>
      <path d="M340 795h120l-20 30h-80z" fill="#8a4b2d"/>`)),
    portrait: (initial) => toDataUri('0 0 800 1040', `${sky(800, 1040, C.midnight, '#4a5a7a', 60, initial.charCodeAt(0))}
      <circle cx="400" cy="470" r="215" fill="none" stroke="${C.gold}" stroke-width="2"/><circle cx="400" cy="470" r="195" fill="${C.gold}" opacity=".12"/>
      <text x="400" y="560" text-anchor="middle" font-family="Cinzel, Georgia, serif" font-size="260" fill="${C.ivory}">${escapeXml(initial)}</text>
      <path d="M0 880Q400 780 800 880V1040H0z" fill="${C.midnight}"/>
      ${times(11, (i) => flower(40 + i * 72, 890 - Math.sin((i / 10) * 3.1416) * 55, 34, i % 2 ? C.beige : '#d99a8f', 7))}
      <text x="400" y="975" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="30" fill="${C.beige}">Photograph to be added</text>`),
  };

  /** Use the configured photo, falling back to artwork if empty or broken. */
  function setImage(img, src, fallback) {
    img.onerror = () => { img.onerror = null; img.src = fallback; };
    img.src = safeUrl(src) || fallback;
  }

  /* ------------------------------ 3. Ornaments ---------------------------- */
  const ICONS = {
    rings: '<circle cx="18" cy="29" r="11"/><circle cx="30" cy="29" r="11"/><path d="M30 18l-5-6 3-4h4l3 4z"/>',
    haldi: '<path d="M7 25h34c-1 10-8 15-17 15S8 35 7 25z"/><path d="M13 25c2-8 20-8 22 0M24 13V7M15 15l-3-4M33 15l3-4"/>',
    mehendi: '<path d="M24 42C12 40 8 30 12 21c4-10 16-17 25-15-6 3-8 8-4 13 6 8 3 22-9 23z"/><circle cx="23" cy="28" r="6"/><path d="M23 17v2M13 29h2M31 29h2M23 37v2"/>',
    sangeet: '<path d="M13 15c8-4 14-4 22 0 6 6 6 12 0 18-8 4-14 4-22 0-6-6-6-12 0-18z"/><path d="M13 15v18M35 15v18M13 15l11 19 11-19M6 6l9 7M42 6l-9 7"/>',
    wedding: '<path d="M24 8c9 11 10 17 5 22-3 3-8 3-11 0-4-4-3-9 1-13 0 4 2 6 4 6-2-5-1-10 1-15z"/><path d="M9 34h30l-4 8H13z"/>',
    reception: '<path d="M10 9h13l-2 12c-1 5-8 5-9 0zM25 9h13l-2 12c-1 5-8 5-9 0zM17 25v14M31 25v14M11 40h12M25 40h12M24 3v3"/>',
  };

  function emblemSvg(a, b) {
    const initials = `${escapeXml(a)}<tspan font-size="24" dx="3" fill="${C.beige}">&amp;</tspan><tspan dx="3">${escapeXml(b)}</tspan>`;
    return `<svg viewBox="0 0 200 200" role="img" aria-label="Royal emblem with initials ${escapeXml(a)} and ${escapeXml(b)}">
      <g class="spin" fill="none" stroke="${C.gold}">${times(36, (i) => `<path d="M100 3c5 5 5 9 0 13-5-4-5-8 0-13z" transform="rotate(${i * 10} 100 100)"/>`)}</g>
      <circle cx="100" cy="100" r="78" fill="${C.midnight}"/>
      <g fill="none" stroke="${C.gold}">
        <circle class="draw" pathLength="1" cx="100" cy="100" r="78" stroke-width="2"/>
        <circle class="draw" pathLength="1" cx="100" cy="100" r="70" stroke-width=".8"/>
        <path class="draw" pathLength="1" d="M60 138q40 22 80 0M60 62q40-22 80 0"/>
      </g>
      <path d="M100 38l4 8-4 8-4-8zM100 146l4 8-4 8-4-8z" fill="${C.gold}"/>
      <text class="mono" x="100" y="116" text-anchor="middle" fill="${C.gold}" style="font-family:var(--f-royal);font-size:44px">${initials}</text>
    </svg>`;
  }

  /** Each door carries half of one grand cusped arch; together they complete it. */
  function buildDoors() {
    const half = (o) => `M${8 + o} 200V${84 + o}C${8 + o} ${70 + o} ${15 + o} ${62 + o} ${24 + o} ${61 + o}C${20 + o} ${47 + o} ${32 + o} ${38 + o} ${45 + o} ${40 + o}C${46 + o} ${27 + o} ${61 + o} ${20 + o} ${74 + o} ${25 + o}C${80 + o} ${17 + o} ${92 + o} ${15 + o} 100 ${7 + o}`;
    const svg = `<svg viewBox="0 0 100 200" preserveAspectRatio="none" fill="none" stroke="${C.gold}">
      <g vector-effect="non-scaling-stroke">
      ${[half(0), half(3.5)].map((d, i) => `<path d="${d}" stroke-width="${i ? 0.8 : 2}" opacity="${i ? 0.6 : 1}" vector-effect="non-scaling-stroke"/>`).join('')}
      </g></svg>`;
    $$('.gate__door').forEach((door) => {
      door.innerHTML = `<div class="door__lattice"></div>${svg}<div class="door__studs door__studs--top"></div><div class="door__studs door__studs--bottom"></div><div class="door__ring"></div>`;
    });
    const tile = `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" fill="none" stroke="${C.gold}" stroke-opacity=".17"><path d="M24 0L48 24 24 48 0 24zM24 12l12 12-12 12-12-12z"/><circle cx="0" cy="0" r="9"/><circle cx="48" cy="0" r="9"/><circle cx="0" cy="48" r="9"/><circle cx="48" cy="48" r="9"/></svg>`;
    document.documentElement.style.setProperty('--lattice', `url("data:image/svg+xml,${encodeURIComponent(tile)}")`);
  }

  /* --------------------------- 4. Theme and fonts ------------------------- */
  function applyTheme(cfg) {
    const root = document.documentElement.style;
    const names = { navy: '--navy', midnight: '--midnight', gold: '--gold', ivory: '--ivory', beige: '--beige', mutedGold: '--muted-gold' };
    Object.entries(names).forEach(([key, cssVar]) => {
      const value = cfg.theme?.[key];
      if (value && CSS.supports('color', value)) { C[key] = value; root.setProperty(cssVar, value); }
    });
    $('meta[name="theme-color"]').content = C.midnight;

    const fonts = { heading: ['--f-heading', 'serif'], royal: ['--f-royal', 'serif'], body: ['--f-body', 'sans-serif'], script: ['--f-script', 'cursive'] };
    const preloaded = ['Cormorant Garamond', 'Cinzel', 'Montserrat', 'Great Vibes'];
    Object.entries(fonts).forEach(([key, [cssVar, generic]]) => {
      const family = String(cfg.typography?.[key] || '').replace(/["\;{}]/g, '').trim();
      if (!family) return;
      root.setProperty(cssVar, `"${family}", ${generic}`);
      if (!preloaded.includes(family)) {
        const link = el('link');
        link.rel = 'stylesheet';
        link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}&display=swap`;
        document.head.append(link);
      }
    });
  }

  /* -------------------------- 5. Content rendering ------------------------ */
  let config;
  let galleryItems = [];

  function people(cfg) {
    const { bride, groom, order } = cfg.couple;
    const list = [{ ...bride, role: 'The Bride', initial: cfg.couple.initials.bride }, { ...groom, role: 'The Groom', initial: cfg.couple.initials.groom }];
    return order === 'groom-first' ? list.reverse() : list;
  }

  function render(cfg) {
    const [first, second] = people(cfg);

    document.title = cfg.meta?.title || document.title;
    if (cfg.meta?.description) $('meta[name="description"]').content = cfg.meta.description;

    $$('[data-text]').forEach((node) => { node.textContent = get(cfg, node.dataset.text) ?? ''; });
    $$('[data-names]').forEach((node) => { node.textContent = `${first.name} & ${second.name}`; });
    $('[data-first]').textContent = first.name;
    $('[data-second]').textContent = second.name;
    $('[data-monogram]').textContent = `${first.initial} & ${second.initial}`;
    $$('[data-emblem]').forEach((node) => { node.innerHTML = emblemSvg(first.initial, second.initial); });

    const longDate = formatDate(cfg.wedding.dateTime, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    $$('[data-date-long]').forEach((node) => { node.textContent = longDate; if (node.tagName === 'TIME') node.dateTime = cfg.wedding.dateTime; });

    // Hero background
    const heroBg = $('#hero-bg');
    const heroArt = toDataUri('0 390 1600 510', palaceScene(false, true), 'xMidYMax');
    const paint = (url) => { heroBg.style.backgroundImage = `url("${url}")`; };
    paint(heroArt);
    if (safeUrl(cfg.images?.hero)) {
      const probe = new Image();
      probe.onload = () => paint(new URL(cfg.images.hero, location.href).href);
      probe.src = cfg.images.hero;
    }

    // The couple
    $('#people').replaceChildren(...[first, second].map((p) => {
      const article = el('article', 'person');
      const figure = el('figure', 'person__photo reveal');
      const mask = el('div', 'arch');
      const img = el('img');
      img.alt = `Portrait of ${p.fullName || p.name}`;
      img.loading = 'lazy';
      img.decoding = 'async';
      setImage(img, p.photo, ART.portrait(p.initial));
      mask.append(img);
      figure.append(mask);

      const text = el('div', 'person__text reveal');
      const divider = el('div', 'divider');
      divider.append(el('i'));
      text.append(el('h3', 'person__name', p.name), el('p', 'person__role', p.role),
        el('p', 'person__parents', p.parents), divider, el('p', 'person__desc', p.description));
      article.append(figure, text);
      return article;
    }));

    // Events: panels alternate Navy and Ivory
    $('#timeline').replaceChildren(...(cfg.events || []).map((ev, i) => {
      const item = el('li', `event reveal event--${i % 2 ? 'ivory' : 'navy'}`);
      if (ev.accent && CSS.supports('color', ev.accent)) item.style.setProperty('--accent', ev.accent);
      else item.style.setProperty('--accent', C.gold);

      const when = el('time', 'event__when', formatDate(ev.date, { weekday: 'short', day: 'numeric', month: 'long' }));
      when.dateTime = ev.date;
      const panel = el('div', 'event__panel');
      const icon = el('div', 'event__icon');
      icon.setAttribute('aria-hidden', 'true');
      icon.innerHTML = `<svg viewBox="0 0 48 48">${ICONS[ev.icon] || ICONS.wedding}</svg>`;
      panel.append(icon, el('h3', 'event__name', ev.name), el('p', 'event__time', ev.time),
        el('p', 'event__venue', ev.venue), el('p', 'event__desc', ev.description));
      if (safeUrl(ev.mapsUrl)) {
        const link = el('a', `btn ${i % 2 ? 'btn--navy' : 'btn--line'}`, 'Directions');
        link.href = ev.mapsUrl;
        link.target = '_blank';
        link.rel = 'noopener';
        link.setAttribute('aria-label', `Directions to ${ev.name} (opens Google Maps)`);
        panel.append(link);
      }
      item.append(when, panel);
      return item;
    }));

    // Gallery
    galleryItems = (cfg.gallery || []).map((g) => {
      const art = (ART[g.art] && g.art !== 'portrait' ? ART[g.art] : ART.palace)();
      return { ...g, art, url: safeUrl(g.src) || art };
    });
    $('#gallery').hidden = !galleryItems.length;
    $('#mosaic').replaceChildren(...galleryItems.map((g, i) => {
      const button = el('button', 'shot reveal');
      button.type = 'button';
      button.setAttribute('aria-label', `Open photo: ${g.caption || g.alt}`);
      const inner = el('span', 'shot__inner');
      const img = el('img');
      img.alt = g.alt || '';
      img.loading = 'lazy';
      img.decoding = 'async';
      setImage(img, g.src, g.art);
      img.addEventListener('error', () => { g.url = g.art; });
      inner.append(img);
      button.append(inner, el('span', 'shot__caption', g.caption || ''));
      button.addEventListener('click', () => openLightbox(i));
      return button;
    }));

    // Venue
    const venueImg = $('#venue-img');
    venueImg.alt = `View of ${cfg.venue.name}`;
    setImage(venueImg, cfg.images?.venue, toDataUri('400 0 800 900', palaceScene(true)));
    const directions = $('#venue-directions');
    if (safeUrl(cfg.venue.mapsUrl)) directions.href = cfg.venue.mapsUrl; else directions.hidden = true;
    renderMap(cfg.venue);
  }

  /** The map appears only for a real Google Maps embed address. */
  function renderMap(venue) {
    let url;
    try { url = new URL(venue.embedUrl); } catch { return; }
    const isGoogle = url.protocol === 'https:' && /^(www\.|maps\.)?google\.[a-z.]+$/.test(url.hostname);
    const isEmbed = url.pathname.startsWith('/maps/embed') || url.searchParams.get('output') === 'embed';
    if (!isGoogle || !isEmbed) return;
    const frameEl = el('iframe');
    frameEl.src = url.href;
    frameEl.title = `Map to ${venue.name}`;
    frameEl.loading = 'lazy';
    frameEl.referrerPolicy = 'no-referrer-when-downgrade';
    frameEl.allowFullscreen = true;
    const box = $('#venue-map');
    box.replaceChildren(frameEl);
    box.hidden = false;
  }

  /* ---------------------------- 6. Royal gates ---------------------------- */
  function openGates() {
    const gate = $('#gate');
    if (gate.classList.contains('is-open')) return;
    startMusic(); // inside the click, as browsers require
    gate.classList.add('is-open');
    particles.burst(window.innerWidth / 2, window.innerHeight / 2, 90);

    setTimeout(() => document.body.classList.add('is-entered'), reducedMotion ? 0 : 1300);
    setTimeout(() => {
      gate.hidden = true;
      document.documentElement.classList.remove('locked');
      $('#site').inert = false;
      const target = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
      if (target) target.scrollIntoView(); else window.scrollTo(0, 0);
    }, reducedMotion ? 50 : 3400);
  }

  /* -------------------------------- 7. Music ------------------------------ */
  // With no music URL, an original instrumental (drone + plucked strings in Raga Yaman) is synthesised.
  const music = { playing: false, audio: null, ctx: null, master: null, timer: 0 };

  function createSynth(volume) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return false;
    const ctx = new Ctx();
    const master = ctx.createGain();
    master.gain.value = volume;
    const echo = ctx.createDelay(1);
    const feedback = ctx.createGain();
    echo.delayTime.value = 0.42;
    feedback.gain.value = 0.34;
    echo.connect(feedback).connect(echo);
    echo.connect(master);
    master.connect(ctx.destination);

    const note = (freq, at, length, level, type) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(level, at + (type === 'sine' ? length * 0.4 : 0.015));
      gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
      osc.connect(gain);
      gain.connect(master);
      if (type !== 'sine') gain.connect(echo);
      osc.start(at);
      osc.stop(at + length + 0.05);
    };

    const sa = 261.63; // C4
    const scale = [0, 2, 4, 6, 7, 9, 11, 12, 14, 16].map((s) => sa * 2 ** (s / 12));
    const phrase = [0, 1, 2, null, 4, 3, 2, null, 5, 6, 7, null, 6, 5, 4, 2, 1, null, 2, 4, 7, 8, 7, null, 5, 4, 2, 1, 0, null, null, null];
    let step = 0;
    let next = ctx.currentTime + 0.2;
    music.timer = setInterval(() => {
      if (ctx.state !== 'running') return;
      next = Math.max(next, ctx.currentTime);
      while (next < ctx.currentTime + 0.6) {
        if (step % 8 === 0) [sa / 4, sa * 3 / 8, sa / 2].forEach((f) => note(f, next, 6.5, 0.09, 'sine'));
        const degree = phrase[step % phrase.length];
        if (degree !== null) {
          note(scale[degree], next, 2.2, 0.13, 'triangle');
          note(scale[degree] * 2, next, 0.9, 0.025, 'triangle');
        }
        step += 1;
        next += 0.56;
      }
    }, 200);
    music.ctx = ctx;
    return true;
  }

  function startMusic() {
    const volume = Math.min(1, Math.max(0, config.music?.volume ?? 0.5));
    const url = safeUrl(config.music?.url);
    const useSynth = () => { music.audio = null; if (createSynth(volume)) setMusic(true); };
    $('#music').hidden = false;
    if (url) {
      music.audio = new Audio(url);
      music.audio.loop = true;
      music.audio.volume = volume;
      music.audio.addEventListener('error', useSynth, { once: true });
      setMusic(true);
    } else {
      useSynth();
    }
  }

  function setMusic(on) {
    music.playing = on;
    if (music.audio) {
      if (on) music.audio.play().catch((err) => { if (err.name === 'NotAllowedError') setMusic(false); });
      else music.audio.pause();
    } else if (music.ctx) {
      (on ? music.ctx.resume() : music.ctx.suspend()).catch(() => {});
    }
    $('#music').setAttribute('aria-pressed', String(on));
    $('#music-label').textContent = on ? 'Mute music' : 'Play music';
  }

  // Stay quiet when the guest switches back to WhatsApp
  document.addEventListener('visibilitychange', () => {
    if (!music.playing) return;
    if (music.audio) document.hidden ? music.audio.pause() : music.audio.play().catch(() => {});
    else if (music.ctx) (document.hidden ? music.ctx.suspend() : music.ctx.resume()).catch(() => {});
  });

  /* ------------------------------ 8. Countdown ---------------------------- */
  function startCountdown(iso) {
    const target = new Date(iso).getTime();
    if (Number.isNaN(target)) { $('#countdown').hidden = true; return; }
    let timer = 0;
    const set = (id, value) => {
      const node = $(id);
      const text = String(value).padStart(2, '0');
      if (node.textContent === text) return;
      node.textContent = text;
      node.classList.remove('tick');
      void node.offsetWidth; // restart the animation
      node.classList.add('tick');
    };
    const update = () => {
      const left = Math.floor((target - Date.now()) / 1000);
      if (left <= 0) {
        clearInterval(timer);
        $('#timer').hidden = true;
        $('#countdown .title').hidden = true;
        $('#countdown-done').hidden = false;
        return;
      }
      set('#t-days', Math.floor(left / 86400));
      set('#t-hours', Math.floor(left / 3600) % 24);
      set('#t-minutes', Math.floor(left / 60) % 60);
      set('#t-seconds', left % 60);
    };
    timer = setInterval(update, 1000);
    update();
  }

  /* -------------------------- 9. Gallery lightbox ------------------------- */
  let current = 0;

  function showPhoto(index) {
    current = (index + galleryItems.length) % galleryItems.length;
    const item = galleryItems[current];
    const img = $('#lb-img');
    img.classList.remove('swap');
    void img.offsetWidth;
    img.classList.add('swap');
    setImage(img, item.url, item.art);
    img.alt = item.alt || '';
    $('#lb-caption').textContent = item.caption || '';
    $('#lb-count').textContent = `${current + 1} of ${galleryItems.length}`;
  }

  function openLightbox(index) {
    showPhoto(index);
    $('#lightbox').showModal();
    document.documentElement.classList.add('locked');
  }

  function bindLightbox() {
    const box = $('#lightbox');
    $('#lb-close').addEventListener('click', () => box.close());
    $('#lb-prev').addEventListener('click', () => showPhoto(current - 1));
    $('#lb-next').addEventListener('click', () => showPhoto(current + 1));
    box.addEventListener('close', () => document.documentElement.classList.remove('locked'));
    box.addEventListener('click', (e) => { if (e.target === box || e.target.tagName === 'FIGURE') box.close(); });
    box.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') showPhoto(current - 1);
      if (e.key === 'ArrowRight') showPhoto(current + 1);
    });
    let startX = null; // swipe on touch screens
    box.addEventListener('touchstart', (e) => { startX = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
    box.addEventListener('touchend', (e) => {
      if (startX === null) return;
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 50) showPhoto(current + (dx < 0 ? 1 : -1));
      startX = null;
    }, { passive: true });
  }

  /* -------------------------------- 10. RSVP ------------------------------ */
  function rsvpMode() {
    const r = config.rsvp || {};
    if (r.mode === 'sheet' && /^https:\/\/script\.google\.com\/.+\/exec$/.test(String(r.endpoint || '').trim())) return 'sheet';
    if (r.mode === 'endpoint' && safeUrl(r.endpoint)) return 'endpoint';
    if (r.mode === 'whatsapp' && String(r.whatsappNumber || '').replace(/\D/g, '').length >= 10) return 'whatsapp';
    return 'demo';
  }

  function bindRsvp() {
    const form = $('#rsvp-form');
    const mode = rsvpMode();
    const max = Number(config.rsvp?.maxGuests) || 6;
    const name = $('#g-name');
    const count = $('#g-count');
    const status = $('#rsvp-status');
    const button = $('#rsvp-submit');
    count.max = max;

    if (config.rsvp?.deadline) {
      $('#rsvp-deadline').textContent = `Please reply by ${formatDate(config.rsvp.deadline, { day: 'numeric', month: 'long', year: 'numeric' })}`;
    }
    $('#rsvp-note').textContent = {
      demo: 'Preview mode: replies are checked but not sent or saved anywhere yet.',
      whatsapp: 'Your reply opens in WhatsApp. Press send there to deliver it.',
      endpoint: 'Your reply is sent securely to the hosts’ RSVP service.',
      sheet: 'Your reply goes straight to the hosts’ guest list.',
    }[mode];
    if (mode === 'whatsapp') button.textContent = 'Send on WhatsApp';

    const setError = (input, id, message) => {
      $(id).textContent = message;
      if (input) input.setAttribute('aria-invalid', String(Boolean(message)));
      return !message;
    };
    const attendance = () => form.elements.attendance.value;

    form.addEventListener('change', (e) => {
      if (e.target.name !== 'attendance') return;
      $('#guests-field').hidden = attendance() === 'decline';
      setError(null, '#e-attend', '');
    });
    name.addEventListener('input', () => setError(name, '#e-name', ''));
    count.addEventListener('input', () => setError(count, '#e-count', ''));

    // The same ID is reused on a retry, so one guest cannot be counted twice by accident
    const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
    let replyId = newId();

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      status.textContent = '';
      status.className = 'rsvp__status';
      const guest = name.value.trim();
      const choice = attendance();
      const guests = Number(count.value);

      const valid = [
        setError(name, '#e-name', guest.length >= 2 ? '' : 'Enter your name (at least 2 letters).'),
        setError(null, '#e-attend', choice ? '' : 'Choose accept or decline.'),
        setError(count, '#e-count', choice === 'decline' || (Number.isInteger(guests) && guests >= 1 && guests <= max) ? '' : `Enter a number from 1 to ${max}.`),
      ].every(Boolean);
      if (!valid) {
        status.textContent = 'Please correct the fields marked above.';
        status.classList.add('is-error');
        (form.querySelector('[aria-invalid="true"]') || form.elements.attendance[0]).focus();
        return;
      }

      const data = { name: guest, attendance: choice, guests: choice === 'accept' ? guests : 0, message: $('#g-message').value.trim() };
      const done = (text, ok = true) => { status.textContent = text; status.classList.add(ok ? 'is-success' : 'is-error'); };
      const reply = choice === 'accept' ? `${guest}, we are delighted you can join us.` : `${guest}, you will be missed.`;

      if (mode === 'demo') {
        done(`${reply} This is a preview, so your reply has not been sent or saved.`);
      } else if (mode === 'whatsapp') {
        const [first, second] = people(config);
        const lines = [`RSVP for the wedding of ${first.name} & ${second.name}`, `Name: ${data.name}`,
          `Attendance: ${choice === 'accept' ? 'Accepts' : 'Declines'}`, choice === 'accept' ? `Guests: ${data.guests}` : '',
          data.message ? `Message: ${data.message}` : ''].filter(Boolean);
        const number = String(config.rsvp.whatsappNumber).replace(/\D/g, '');
        const url = `https://wa.me/${number}?text=${encodeURIComponent(lines.join('\n'))}`;
        if (!window.open(url, '_blank')) location.href = url; else window.focus();
        done('WhatsApp is opening. Press send there to deliver your reply.');
      } else {
        button.disabled = true;
        button.textContent = 'Sending…';
        const abort = new AbortController();
        const timeout = setTimeout(() => abort.abort(), 15000);
        try {
          // Google Apps Script cannot answer a CORS preflight, so the sheet gets plain text
          const headers = mode === 'sheet'
            ? { 'Content-Type': 'text/plain;charset=utf-8' }
            : { 'Content-Type': 'application/json', Accept: 'application/json' };
          const res = await fetch(config.rsvp.endpoint.trim(), {
            method: 'POST',
            headers,
            body: JSON.stringify(mode === 'sheet' ? { ...data, id: replyId } : data),
            signal: abort.signal,
          });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          if (mode === 'sheet' && (await res.json()).ok !== true) throw new Error('Sheet rejected the reply');
          replyId = newId();
          form.reset();
          $('#guests-field').hidden = false;
          done(`${reply} Your reply has been sent.`);
        } catch {
          done('Your reply could not be sent. Check your connection and try again.', false);
        } finally {
          clearTimeout(timeout);
          button.disabled = false;
          button.textContent = 'Send RSVP';
        }
      }
    });
  }

  /* --------------------------- 11. Scroll effects ------------------------- */
  function bindScroll() {
    const nav = $('#nav');
    const menu = $('#menu');
    const toggle = $('#menu-btn');
    const heroBg = $('#hero-bg');
    const timeline = $('#timeline');

    const closeMenu = () => { menu.classList.remove('is-open'); toggle.setAttribute('aria-expanded', 'false'); toggle.textContent = 'Menu'; };
    toggle.addEventListener('click', () => {
      const open = menu.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.textContent = open ? 'Close' : 'Menu';
    });
    menu.addEventListener('click', (e) => { if (e.target.tagName === 'A') closeMenu(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });

    let ticking = false;
    const onScroll = () => {
      ticking = false;
      const y = window.scrollY;
      const shown = y > window.innerHeight * 0.6;
      nav.classList.toggle('is-shown', shown);
      if (!shown) closeMenu();
      if (!reducedMotion && y < window.innerHeight * 1.2) heroBg.style.transform = `translate3d(0, ${y * 0.18}px, 0)`;
    };
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });

    // Reveal on scroll
    const reveal = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      reveal.unobserve(entry.target);
    }), { threshold: 0.08 });
    // Events off to the side of the horizontal rail must not stay invisible
    $$('.reveal:not(.event)').forEach((node) => reveal.observe(node));
    const rail = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      $$('.event').forEach((node, i) => {
        node.style.transitionDelay = window.innerWidth > 832 ? `${i * 0.12}s` : '0s';
        node.classList.add('is-visible');
      });
      rail.disconnect();
    }, { threshold: 0.02 });
    rail.observe(timeline);

    new IntersectionObserver(([entry], observer) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      const box = $('.closing .emblem').getBoundingClientRect();
      particles.burst(box.left + box.width / 2, box.top + box.height / 2, 70);
      observer.disconnect();
    }, { threshold: 0.35 }).observe($('#closing'));

    // Highlight the current section in the menu
    const spy = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) $$('a', menu).forEach((a) => a.setAttribute('aria-current', String(a.hash === `#${entry.target.id}`)));
    }), { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach((section) => spy.observe(section));

    // Desktop event rail buttons
    const prev = $('#events-prev');
    const next = $('#events-next');
    const sync = () => {
      prev.disabled = timeline.scrollLeft < 5;
      next.disabled = timeline.scrollLeft + timeline.clientWidth > timeline.scrollWidth - 5;
      $('.timeline__controls').hidden = timeline.scrollWidth <= timeline.clientWidth + 5;
    };
    const move = (dir) => timeline.scrollBy({ left: dir * (timeline.firstElementChild?.offsetWidth + 26 || 320), behavior: reducedMotion ? 'auto' : 'smooth' });
    prev.addEventListener('click', () => move(-1));
    next.addEventListener('click', () => move(1));
    timeline.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    sync();
  }

  /* ------------------------- 12. Particles and boot ----------------------- */
  // Gold dust, drawn only over the gates, the hero and the closing section.
  const particles = (() => {
    const canvas = $('#particles');
    const ctx = canvas.getContext('2d');
    let width = 0, height = 0, dust = [], sparks = [], frameId = 0;
    const visible = new Set();

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      dust = Array.from({ length: width < 700 ? 28 : 60 }, () => ({
        x: Math.random() * width, y: Math.random() * height, r: Math.random() * 1.7 + 0.4,
        speed: Math.random() * 0.3 + 0.08, phase: Math.random() * 6.28,
      }));
    };

    const dot = (x, y, r, alpha) => {
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 6.283);
      ctx.fill();
    };

    const draw = (t) => {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = C.gold;
      // Skip the ambient dust once the guest has scrolled to a light section
      if (visible.size || !$('#gate').hidden) {
        dust.forEach((p) => {
          p.y -= p.speed;
          p.x += Math.sin(t / 1800 + p.phase) * 0.15;
          if (p.y < -5) { p.y = height + 5; p.x = Math.random() * width; }
          dot(p.x, p.y, p.r, 0.35 + Math.sin(t / 700 + p.phase) * 0.3);
        });
      }
      sparks = sparks.filter((s) => s.life > 0);
      sparks.forEach((s) => {
        s.x += s.vx; s.y += s.vy; s.vy += 0.025; s.vx *= 0.985; s.life -= 0.008;
        dot(s.x, s.y, s.r, s.life);
      });
      frameId = requestAnimationFrame(draw);
    };

    return {
      start() {
        if (reducedMotion || frameId) return;
        resize();
        window.addEventListener('resize', resize);
        const observer = new IntersectionObserver((entries) => entries.forEach((e) => {
          e.isIntersecting ? visible.add(e.target) : visible.delete(e.target);
        }), { threshold: 0.4 });
        observer.observe($('#home'));
        observer.observe($('#closing'));
        frameId = requestAnimationFrame(draw);
      },
      burst(x, y, amount) {
        if (reducedMotion) return;
        for (let i = 0; i < amount; i += 1) {
          const angle = Math.random() * 6.283, force = Math.random() * 4 + 1;
          sparks.push({ x, y, vx: Math.cos(angle) * force, vy: Math.sin(angle) * force - 1, r: Math.random() * 2.2 + 0.6, life: 1 });
        }
      },
    };
  })();

  function start(cfg) {
    // Check the essentials before drawing anything, so mistakes are reported clearly
    for (const key of ['couple.bride.name', 'couple.groom.name', 'couple.initials', 'wedding.dateTime', 'venue.name', 'messages']) {
      if (!get(cfg, key)) throw new Error(`config.json is missing "${key}".`);
    }
    config = cfg;
    applyTheme(cfg);
    buildDoors();
    render(cfg);
    startCountdown(cfg.wedding.dateTime);
    bindLightbox();
    bindRsvp();
    bindScroll();
    particles.start();

    $('#config-error').hidden = true;
    $('#music').addEventListener('click', () => setMusic(!music.playing));
    const enter = $('#enter');
    enter.disabled = false;
    enter.textContent = 'Enter the Celebration';
    enter.addEventListener('click', openGates);
    enter.focus({ preventScroll: true });
  }

  async function boot() {
    try {
      const res = await fetch('config.json', { cache: 'no-cache' });
      if (!res.ok) throw new Error(`config.json could not be found (HTTP ${res.status}).`);
      start(await res.json());
    } catch (err) {
      console.error(err);
      $('#config-error').hidden = false;
      $('#config-error-detail').textContent = location.protocol === 'file:' ? '' : err.message;
      $('#config-file').addEventListener('change', async (e) => {
        try { start(JSON.parse(await e.target.files[0].text())); }
        catch (problem) { $('#config-error-detail').textContent = problem.message; }
      });
    }
  }

  boot();
})();
