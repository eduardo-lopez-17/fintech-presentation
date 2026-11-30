(() => {
  'use strict';

  // ---------- configuration ----------
  // Where the game is hosted. The presentation never modifies the game; it only embeds it.
  // On our own domains, use a same-origin path so it follows http/https;
  // anywhere else (e.g. opening the file locally) we use the full http address.
  const SAME_HOST = ['eirenehome.me', 'www.eirenehome.me', 'eduardo-lopez-17.github.io'];
  const GAME_BASE = SAME_HOST.includes(location.hostname)
    ? '/juego-5m/game/'
    : 'http://eirenehome.me/juego-5m/game/';
  const qs = new URLSearchParams(location.search);
  const ROOM = (qs.get('room') || 'class').replace(/[^\w-]/g, '').slice(0, 30) || 'class';
  const TOTAL = 30 * 60; // seconds

  const SEGMENTS = [
    { name: 'AI Transparency & Prep Disclosure', from: 0, to: 5 },
    { name: 'The Hook & Problem Statement', from: 5, to: 10 },
    { name: 'Applied Analysis & Frameworks', from: 10, to: 18 },
    { name: 'Interactive Class Activity', from: 18, to: 24 },
    { name: 'The Entrepreneurial Playbook', from: 24, to: 27 },
    { name: 'Q&A Session', from: 27, to: 30 },
  ];
  const COLORS = { Hayato: '#5aa9ff', Krishiv: '#f5b83d', Chloe: '#3ecf8e', Angel: '#c792ea', Everyone: '#eef2f8' };
  const ROLES = { Hayato: 'Intro, Playbook & Sources', Krishiv: 'Hook & Problem', Chloe: 'Analysis', Angel: 'Class Activity' };

  const $ = (id) => document.getElementById(id);
  const deck = $('deck');
  const slides = [...document.querySelectorAll('.slide')];
  const pad = (n) => String(n).padStart(2, '0');
  const fmt = (s) => { const a = Math.abs(Math.round(s)); return pad(Math.floor(a / 60)) + ':' + pad(a % 60); };

  // planned start/end (seconds) for each slide, from data-min
  let acc = 0;
  slides.forEach((s, i) => {
    const min = parseFloat(s.dataset.min || '1');
    s.planStart = acc; acc += min * 60; s.planEnd = acc;
    const seg = SEGMENTS[+s.dataset.seg];

    // header: segment + speaker
    const head = document.createElement('div');
    head.className = 'slide-head';
    const speakers = [s.dataset.speaker, s.dataset.speaker2].filter(Boolean);
    head.innerHTML =
      `<span class="seg-label">${pad(seg.from)}–${pad(seg.to)} min · ${seg.name}</span>` +
      `<span class="speakers">${speakers.map((n) =>
        `<span class="speaker"><span class="av" style="--c:${COLORS[n] || '#5aa9ff'}">${n === 'Everyone' ? '★' : n[0]}</span>` +
        `<span><b>${n}</b>${ROLES[n] ? ' · ' + ROLES[n] : ''}</span></span>`).join(' ')}</span>`;
    s.prepend(head);
    const num = document.createElement('div');
    num.className = 'slide-num';
    num.textContent = `${i + 1} / ${slides.length}`;
    s.append(num);
  });
  document.querySelectorAll('.speakers').forEach((el) => { el.style.display = 'flex'; el.style.gap = '8px'; });

  // ---------- scaling ----------
  function fit() {
    const vp = $('viewport');
    const scale = Math.min(vp.clientWidth / 1600, vp.clientHeight / 900);
    deck.style.transform = `scale(${scale})`;
  }
  window.addEventListener('resize', fit);

  // ---------- progress bar (one block per timetable segment) ----------
  const progress = $('progress');
  SEGMENTS.forEach((seg, k) => {
    const el = document.createElement('div');
    el.className = 'seg';
    el.style.flex = String(seg.to - seg.from);
    el.title = `${pad(seg.from)}–${pad(seg.to)} · ${seg.name}`;
    el.innerHTML = '<i></i>';
    el.onclick = () => go(slides.findIndex((s) => +s.dataset.seg === k));
    progress.append(el);
  });

  // ---------- navigation ----------
  let cur = 0;
  function go(i) {
    i = Math.max(0, Math.min(slides.length - 1, i));
    cur = i;
    slides.forEach((s, k) => {
      s.classList.toggle('active', k === i);
      s.classList.toggle('past', k < i);
      s.setAttribute('aria-hidden', k === i ? 'false' : 'true');
    });
    $('counter').textContent = `${i + 1} / ${slides.length}`;
    $('prev').disabled = i === 0;
    $('next').disabled = i === slides.length - 1;
    const segIdx = +slides[i].dataset.seg;
    const seg = SEGMENTS[segIdx];
    $('seg-name').textContent = `${pad(seg.from)}–${pad(seg.to)} · ${seg.name}`;
    $('plan').textContent = `This slide: ${fmt(slides[i].planStart)}–${fmt(slides[i].planEnd)} · ${slides[i].dataset.speaker}`;
    [...progress.children].forEach((el, k) => {
      const segSlides = slides.filter((s) => +s.dataset.seg === k);
      const done = segSlides.filter((s) => slides.indexOf(s) <= i).length;
      el.classList.toggle('done', k < segIdx);
      el.firstChild.style.width = k === segIdx ? (done / segSlides.length * 100) + '%' : '';
    });
    if (slides[i].classList.contains('game-slide')) loadGame(false);
    if (location.hash !== '#' + (i + 1)) history.replaceState(null, '', '#' + (i + 1));
    renderTimer();
  }
  const next = () => go(cur + 1);
  const prev = () => go(cur - 1);
  $('next').onclick = next;
  $('prev').onclick = prev;
  window.addEventListener('hashchange', () => {
    const n = parseInt(location.hash.slice(1), 10);
    if (n && n - 1 !== cur) go(n - 1);
  });

  document.addEventListener('keydown', (e) => {
    if (e.target.closest && e.target.closest('input,textarea')) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key;
    if (k === 'ArrowRight' || k === 'PageDown' || k === ' ' || k === 'ArrowDown') { e.preventDefault(); next(); }
    else if (k === 'ArrowLeft' || k === 'PageUp' || k === 'ArrowUp' || k === 'Backspace') { e.preventDefault(); prev(); }
    else if (k === 'Home') go(0);
    else if (k === 'End') go(slides.length - 1);
    else if (k === 'p' || k === 'P') togglePresent();
    else if (k === 'f' || k === 'F') toggleFullscreen();
    else if (k === 's' || k === 'S') running ? stop() : start();
    else if (k === '?') toggleHelp();
    else if (k === 'Escape') { if (!$('help').hidden) toggleHelp(); else if (document.body.classList.contains('present') && !document.fullscreenElement) setPresent(false); }
  });

  // swipe on touch screens
  let tx = null;
  document.addEventListener('touchstart', (e) => { tx = e.touches[0].clientX; }, { passive: true });
  document.addEventListener('touchend', (e) => {
    if (tx === null) return;
    const dx = e.changedTouches[0].clientX - tx; tx = null;
    if (Math.abs(dx) > 60) dx < 0 ? next() : prev();
  });

  // ---------- timer (survives page reloads) ----------
  const KEY = 'knightian-timer';
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (_) {}
  let accum = saved.accum || 0;           // seconds counted before the current run
  let startedAt = saved.startedAt || null; // epoch ms when the current run started
  let running = !!startedAt;
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify({ accum, startedAt })); } catch (_) {} };
  const elapsed = () => accum + (running ? (Date.now() - startedAt) / 1000 : 0);

  function start() { if (running) return; startedAt = Date.now(); running = true; persist(); renderTimer(); }
  function stop() { if (!running) return; accum = elapsed(); startedAt = null; running = false; persist(); renderTimer(); }
  function reset() { accum = 0; startedAt = null; running = false; persist(); renderTimer(); }
  $('t-start').onclick = start;
  $('t-stop').onclick = stop;
  $('t-reset').onclick = reset;
  $('mini-timer').onclick = () => (running ? stop() : start());

  function renderTimer() {
    const t = elapsed();
    const s = slides[cur];
    $('clock').textContent = fmt(t);
    const box = document.querySelector('.timer');
    box.classList.toggle('running', running);
    box.classList.toggle('over', t > TOTAL);
    $('t-start').disabled = running;
    $('t-stop').disabled = !running;

    const pace = $('pace');
    let label, cls;
    if (t === 0 && !running) { label = 'not started'; cls = 'ontime'; }
    else if (t > s.planEnd) { label = `${fmt(t - s.planEnd)} behind`; cls = 'behind'; }
    else if (t < s.planStart) { label = `${fmt(s.planStart - t)} ahead`; cls = 'ahead'; }
    else { label = `on time · ${fmt(s.planEnd - t)} left`; cls = 'ontime'; }
    pace.textContent = label;
    pace.className = cls;

    const mini = $('mini-timer');
    mini.innerHTML = `${fmt(t)}<small>${label}</small>`;
    mini.classList.toggle('running', running);
    mini.classList.toggle('over', t > TOTAL);
  }
  setInterval(renderTimer, 250);

  // ---------- presentation mode ----------
  function setPresent(on) {
    document.body.classList.toggle('present', on);
    $('present').textContent = on ? 'Exit' : 'Present';
    setTimeout(fit, 50);
  }
  function togglePresent() {
    const on = !document.body.classList.contains('present');
    setPresent(on);
    if (on && !document.fullscreenElement && document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else if (!on && document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
  }
  function toggleFullscreen() {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {});
  }
  $('present').onclick = togglePresent;
  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement && document.body.classList.contains('present')) setPresent(false);
    setTimeout(fit, 50);
  });

  // show the controls while the mouse moves in presentation mode
  let idleTimer;
  document.addEventListener('mousemove', (e) => {
    const b = document.body;
    b.classList.remove('idle');
    if (!b.classList.contains('present')) return;
    b.classList.toggle('show-ui', e.clientY > window.innerHeight - 120);
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => { b.classList.add('idle'); b.classList.remove('show-ui'); }, 2500);
  });

  // ---------- help ----------
  function toggleHelp() { $('help').hidden = !$('help').hidden; }
  $('help-btn').onclick = toggleHelp;
  $('help-close').onclick = toggleHelp;
  $('help').onclick = (e) => { if (e.target.id === 'help') toggleHelp(); };

  // ---------- game embed + QR ----------
  const presenterUrl = GAME_BASE + 'index.html?room=' + encodeURIComponent(ROOM);
  const playerUrl = new URL(GAME_BASE, location.href.startsWith('http') ? location.href : 'http://eirenehome.me/').href + 'play.html?room=' + encodeURIComponent(ROOM);
  $('game-open').href = presenterUrl;
  function loadGame(force) {
    const f = $('game');
    if (!force && f.getAttribute('src')) return;
    f.src = force ? presenterUrl + '&t=' + Date.now() : presenterUrl;
    f.onload = () => f.parentElement.classList.add('loaded');
  }
  $('game-load').onclick = () => loadGame(true);

  try {
    const qr = qrcode(0, 'M');
    qr.addData(playerUrl);
    qr.make();
    $('hook-qr').innerHTML = qr.createSvgTag({ cellSize: 6, margin: 0, scalable: true });
  } catch (_) {
    $('hook-qr').textContent = playerUrl;
  }

  // ---------- start ----------
  const startAt = parseInt(location.hash.slice(1), 10);
  fit();
  go(startAt ? startAt - 1 : 0);
})();
