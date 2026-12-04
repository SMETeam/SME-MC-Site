(() => {
  'use strict';

  const themes = {
    halloween: {
      '--accent1': '#ff9b35',
      '--accent2': '#b84d0b',
      '--accent2_transp': '#b84d0b66',
      '--background1': '#211927',
      '--background2': '#151019'
    },
    christmas: {
      '--accent1': '#ff6b6b',
      '--accent2': '#167a4a',
      '--accent2_transp': '#167a4a77',
      '--background1': '#1c2522',
      '--background2': '#122018'
    },
    newyear: {
      '--accent1': '#ffd166',
      '--accent2': '#a57418',
      '--accent2_transp': '#a574185e',
      '--background1': '#1c2030',
      '--background2': '#111725'
    },
    valentines: {
      '--accent1': '#ff83a9',
      '--accent2': '#ad3159',
      '--accent2_transp': '#ad315966',
      '--background1': '#281a25',
      '--background2': '#1c121c'
    },
    stpatricks: {
      '--accent1': '#70df81',
      '--accent2': '#237b43',
      '--accent2_transp': '#237b4366',
      '--background1': '#1b2920',
      '--background2': '#112017'
    },
    easter: {
      '--accent1': '#d9aeff',
      '--accent2': '#7857ae',
      '--accent2_transp': '#7857ae66',
      '--background1': '#242033',
      '--background2': '#191629'
    }
  };

  const holidayLogos = {
    halloween: {
      site: '/img/holiday-icons/icon-halloween.png?v=414f4ec1',
      shop: 'https://sme-mc.us/img/holiday-icons/icon-halloween.png?v=414f4ec1'
    },
    christmas: {
      site: '/img/holiday-icons/icon-xmas.png?v=fec3973e',
      shop: 'https://sme-mc.us/img/holiday-icons/icon-xmas.png?v=fec3973e'
    }
  };
  const originalLogos = new WeakMap();
  const originalFavicons = new WeakMap();

  const style = document.createElement('style');
  style.textContent = `
    ${Object.entries(themes).map(([name, colors]) =>
      `html[data-sme-event="${name}"] { ${Object.entries(colors).map(([property, color]) =>
        `${property}: ${color};`).join(' ')} }`
    ).join('\n')}
    html[data-sme-event] .main1_popup {
      background-color: var(--accent2_transp);
      border-color: var(--accent2);
      color: var(--accent1);
    }
    html[data-sme-event] body.wiki-page { background: var(--background1); }
    html[data-sme-event] .wiki-page :is(.enchants-table, .boss-card, .boss-info-panel, .dimension-card, .economy-card, .ob-card, .ob-callout) {
      background-color: var(--background2);
    }
    html[data-sme-event] .wiki-page :is(.enchants-table th, .boss-pill, .command-row code) {
      background-color: var(--accent2_transp);
    }
    html[data-sme-event="newyear"] img[data-sme-logo] { filter: hue-rotate(-175deg) saturate(1.2); }
    html[data-sme-event="valentines"] img[data-sme-logo] { filter: hue-rotate(120deg) saturate(1.2); }
    html[data-sme-event="stpatricks"] img[data-sme-logo] { filter: hue-rotate(-85deg) saturate(1.2); }
    html[data-sme-event="easter"] img[data-sme-logo] { filter: hue-rotate(65deg) saturate(1.15); }
    html[data-sme-event] .full-height .content::before { background-image: var(--sme-event-logo); }
    .sme-snow {
      position: fixed;
      inset: 0;
      z-index: 4;
      overflow: hidden;
      pointer-events: none;
      contain: strict;
    }
    .sme-snowflake {
      position: absolute;
      top: 0;
      left: var(--left);
      width: var(--size);
      height: var(--size);
      border-radius: 50%;
      background: #fff;
      opacity: var(--opacity);
      box-shadow: 0 0 7px #ffffffaa;
      animation: sme-snowfall var(--duration) linear var(--delay) infinite;
    }
    @keyframes sme-snowfall {
      from { transform: translate3d(0, -10vh, 0); }
      to { transform: translate3d(var(--drift), 110vh, 0); }
    }
    .sme-event-effects {
      position: fixed;
      inset: 0;
      z-index: 4;
      overflow: hidden;
      pointer-events: none;
      contain: strict;
    }
    .sme-heart {
      position: absolute;
      top: 0;
      left: var(--left);
      color: var(--heart-color);
      font-size: var(--size);
      line-height: 1;
      text-shadow: 0 0 12px #ff82aa88;
      opacity: 0;
      animation: sme-heart-float var(--duration) linear var(--delay) infinite;
    }
    @keyframes sme-heart-float {
      0% { transform: translate3d(0, 110vh, 0) rotate(-15deg); opacity: 0; }
      10% { opacity: 0.75; }
      85% { opacity: 0.75; }
      100% { transform: translate3d(var(--drift), -12vh, 0) rotate(20deg); opacity: 0; }
    }
    .sme-firework {
      position: absolute;
      width: 0;
      height: 0;
    }
    .sme-firework-spark {
      position: absolute;
      width: var(--size);
      height: var(--size);
      border-radius: 50%;
      background: var(--spark-color);
      box-shadow: 0 0 8px 2px var(--spark-color);
      animation: sme-firework-burst 1.3s ease-out forwards;
    }
    @keyframes sme-firework-burst {
      0% { transform: translate3d(0, 0, 0) scale(0.7); opacity: 1; }
      60% { opacity: 1; }
      100% { transform: translate3d(var(--x), var(--y), 0) scale(0.2); opacity: 0; }
    }
    @media (prefers-reduced-motion: reduce) {
      .sme-snow, .sme-event-effects { display: none; }
    }
  `;
  document.head.appendChild(style);

  let override = 'auto';
  let current = null;
  let snow = null;
  let effects = null;
  let fireworksTimer = null;

  function logoUrl() {
    if (!holidayLogos[current]) return null;
    const inShop = window.location.hostname === 'shop.sme-mc.us' ||
      (document.body && document.body.classList.contains('sme-store'));
    return holidayLogos[current][inShop ? 'shop' : 'site'];
  }

  function swapLogos() {
    const holidayUrl = logoUrl();
    document.querySelectorAll('img[src]').forEach((img) => {
      if (!originalLogos.has(img)) {
        const source = img.getAttribute('src');
        if (!/(?:^|\/)img\/logo\.png(?:[?#]|$)/i.test(source)) return;
        originalLogos.set(img, source);
        img.setAttribute('data-sme-logo', '');
      }
      const desired = holidayUrl || originalLogos.get(img);
      if (img.getAttribute('src') !== desired) img.setAttribute('src', desired);
    });
    document.querySelectorAll('link[rel~="icon"]').forEach((icon) => {
      if (!originalFavicons.has(icon)) originalFavicons.set(icon, icon.getAttribute('href'));
      const desired = holidayUrl || originalFavicons.get(icon);
      if (desired && icon.getAttribute('href') !== desired) icon.setAttribute('href', desired);
    });
    if (holidayUrl) document.documentElement.style.setProperty('--sme-event-logo', `url("${holidayUrl}")`);
    else document.documentElement.style.removeProperty('--sme-event-logo');
  }

  // Gregorian Easter Sunday; keeps the theme correct as Easter moves each year.
  function easterDate(year) {
    const a = year % 19;
    const b = Math.floor(year / 100);
    const c = year % 100;
    const d = Math.floor(b / 4);
    const e = b % 4;
    const f = Math.floor((b + 8) / 25);
    const g = Math.floor((b - f + 1) / 3);
    const h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4);
    const k = c % 4;
    const l = (32 + 2 * e + 2 * i - h - k + 7) % 7;
    const m = Math.floor((a + 11 * h + 22 * l) / 451);
    const month = Math.floor((h + l - 7 * m + 114) / 31);
    const day = ((h + l - 7 * m + 114) % 31) + 1;
    return Date.UTC(year, month - 1, day);
  }

  function automaticTheme() {
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth();
    const day = today.getDate();
    // Compare local calendar dates using UTC day numbers to avoid daylight-saving shifts.
    const date = Date.UTC(year, month, day);
    const dayMs = 24 * 60 * 60 * 1000;
    const easter = easterDate(year);

    if ((month === 11 && day >= 29) || (month === 0 && day <= 4)) return 'newyear';
    if (month === 1 && day >= 11 && day <= 17) return 'valentines';
    if (month === 2 && day >= 11 && day <= 17) return 'stpatricks';
    if (date >= easter - 3 * dayMs && date <= easter + 3 * dayMs) return 'easter';
    if (month === 9) return 'halloween';
    if (month === 11) return 'christmas';
    return null;
  }

  function addSnow() {
    if (snow || !document.body) return;
    snow = document.createElement('div');
    snow.className = 'sme-snow';
    snow.setAttribute('aria-hidden', 'true');
    const count = window.innerWidth < 600 ? 24 : 40;
    for (let i = 0; i < count; i++) {
      const flake = document.createElement('span');
      flake.className = 'sme-snowflake';
      flake.style.setProperty('--left', `${Math.random() * 100}%`);
      flake.style.setProperty('--size', `${2 + Math.random() * 4}px`);
      flake.style.setProperty('--opacity', `${0.35 + Math.random() * 0.55}`);
      flake.style.setProperty('--duration', `${9 + Math.random() * 13}s`);
      flake.style.setProperty('--delay', `${-Math.random() * 22}s`);
      flake.style.setProperty('--drift', `${Math.random() * 100 - 50}px`);
      snow.appendChild(flake);
    }
    document.body.appendChild(snow);
  }

  function clearEffects() {
    if (fireworksTimer !== null) {
      clearTimeout(fireworksTimer);
      fireworksTimer = null;
    }
    if (effects) {
      effects.remove();
      effects = null;
    }
  }

  function addEffects() {
    if (!document.body || effects || (current !== 'valentines' && current !== 'newyear')) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    effects = document.createElement('div');
    effects.className = 'sme-event-effects';
    effects.setAttribute('aria-hidden', 'true');
    document.body.appendChild(effects);

    if (current === 'valentines') {
      const count = window.innerWidth < 600 ? 14 : 24;
      for (let i = 0; i < count; i++) {
        const heart = document.createElement('span');
        heart.className = 'sme-heart';
        heart.textContent = '♥';
        heart.style.setProperty('--left', `${Math.random() * 100}%`);
        heart.style.setProperty('--size', `${14 + Math.random() * 20}px`);
        heart.style.setProperty('--heart-color', Math.random() < 0.5 ? '#ff83a9' : '#ffd1df');
        heart.style.setProperty('--duration', `${12 + Math.random() * 12}s`);
        heart.style.setProperty('--delay', `${-Math.random() * 24}s`);
        heart.style.setProperty('--drift', `${Math.random() * 120 - 60}px`);
        effects.appendChild(heart);
      }
      return;
    }

    function burst() {
      if (!effects || document.hidden) return;
      const firework = document.createElement('div');
      firework.className = 'sme-firework';
      firework.style.left = `${12 + Math.random() * 76}%`;
      firework.style.top = `${12 + Math.random() * 50}%`;
      const hue = Math.floor(Math.random() * 360);
      const count = window.innerWidth < 600 ? 18 : 26;
      for (let i = 0; i < count; i++) {
        const spark = document.createElement('span');
        spark.className = 'sme-firework-spark';
        const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.16;
        const distance = 45 + Math.random() * (window.innerWidth < 600 ? 55 : 100);
        spark.style.setProperty('--x', `${Math.cos(angle) * distance}px`);
        spark.style.setProperty('--y', `${Math.sin(angle) * distance}px`);
        spark.style.setProperty('--size', `${2 + Math.random() * 3}px`);
        spark.style.setProperty('--spark-color', `hsl(${(hue + Math.random() * 65) % 360} 100% 70%)`);
        firework.appendChild(spark);
      }
      effects.appendChild(firework);
      setTimeout(() => firework.remove(), 1300);
    }

    function launch() {
      burst();
      fireworksTimer = setTimeout(launch, 900 + Math.random() * 900);
    }
    launch();
  }

  function update() {
    const next = override === 'auto' ? automaticTheme() : override === 'off' ? null : override;
    if (next === current) return current;
    current = next;
    if (next) document.documentElement.dataset.smeEvent = next;
    else delete document.documentElement.dataset.smeEvent;
    swapLogos();
    if (next === 'christmas') addSnow();
    else if (snow) {
      snow.remove();
      snow = null;
    }
    clearEffects();
    addEffects();
    return current;
  }

  // Console: EventHandler.set('easter'), 'newyear', 'stpatricks', 'valentines', etc.
  window.EventHandler = {
    set(name) {
      if (name !== 'off' && name !== 'auto' && !Object.prototype.hasOwnProperty.call(themes, name)) {
        console.warn(`Unknown event: ${name}. Try ${Object.keys(themes).join(', ')}, auto, or off.`);
        return current;
      }
      override = name;
      return update();
    },
    get() { return current || 'off'; }
  };

  update();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      if (current === 'christmas') addSnow();
      addEffects();
      swapLogos();
    }, { once: true });
  }
  if (window.MutationObserver) {
    const observer = new window.MutationObserver((changes) => {
      if (changes.some((change) => [...change.addedNodes].some((node) =>
        node.nodeType === 1 &&
        (node.matches('img[src], link[rel~="icon"]') || node.querySelector('img[src], link[rel~="icon"]'))
      ))) swapLogos();
    });
    observer.observe(document.documentElement, { childList: true, subtree: true });
  }
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && override === 'auto') update();
  });
  setInterval(() => { if (override === 'auto') update(); }, 60 * 60 * 1000);
})();
