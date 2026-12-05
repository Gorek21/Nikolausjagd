/* Nikolausjagd – App-Logik */
(() => {
  'use strict';

  const C = window.NIKOLAUS;
  const STEPS = ['intro', 'start', 'bild', 'geschenke', 'couch', 'foto', 'rudolf', 'code', 'finale', 'jubel'];
  const STATIONS = ['bild', 'geschenke', 'couch', 'foto', 'rudolf', 'code'];
  const STORE = 'nikolausjagd-v1';
  const TOTAL = C.code.laengen.reduce((a, b) => a + b, 0);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const wait = ms => new Promise(r => setTimeout(r, reduced ? Math.min(ms, 150) : ms));
  const vibrate = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (_) {} };

  /* ---------- Spielstand ---------- */

  const fresh = () => ({
    step: 0,
    bild: { keyIn: false, turned: false },
    gifts: [],
    photo: null,
    rudolf: { shown: 0, tip2: false },
    code: { entered: false, slots: Array(TOTAL).fill(null), tray: [] }
  });

  let S = fresh();
  try {
    const saved = JSON.parse(localStorage.getItem(STORE));
    if (saved && typeof saved.step === 'number') {
      S = Object.assign(fresh(), saved);
      if (!Array.isArray(S.code.slots) || S.code.slots.length !== TOTAL) S.code = fresh().code;
    }
  } catch (_) {}

  function save() {
    try { localStorage.setItem(STORE, JSON.stringify(S)); }
    catch (_) {
      // Speicher voll (z. B. wegen des Fotos): ohne Foto speichern
      try { localStorage.setItem(STORE, JSON.stringify(Object.assign({}, S, { photo: null }))); } catch (__) {}
    }
  }

  // Testen: ?schritt=geschenke springt direkt zu einem Schritt
  const jump = new URLSearchParams(location.search).get('schritt');
  if (jump && STEPS.includes(jump)) { S.step = STEPS.indexOf(jump); save(); }

  /* ---------- Navigation ---------- */

  const screens = Object.fromEntries(STEPS.map(n => [n, $(`.screen[data-step="${n}"]`)]));
  const topbar = $('#topbar');
  const progress = $('#progress');
  const onEnter = {};
  const onLeave = {};

  progress.innerHTML = STATIONS.map((n, i) =>
    `<li data-station="${n}"><svg viewBox="0 0 60 70" role="img" aria-label="Station ${i + 1}"><use href="#glocke"/></svg></li>`
  ).join('');

  function show(index, animate) {
    const name = STEPS[index];
    $$('.screen.is-active').forEach(s => {
      const prev = s.dataset.step;
      if (prev !== name && onLeave[prev]) onLeave[prev]();
      s.classList.remove('is-active', 'is-entering');
    });
    const el = screens[name];
    el.classList.add('is-active');
    if (animate && !reduced) {
      el.classList.add('is-entering');
      el.addEventListener('animationend', () => el.classList.remove('is-entering'), { once: true });
    }
    el.scrollTop = 0;

    const station = STATIONS.indexOf(name);
    topbar.hidden = index < STEPS.indexOf('bild');
    $$('li', progress).forEach((li, i) => {
      const done = station < 0 || i < station;
      li.classList.toggle('is-done', done);
      li.classList.toggle('is-current', i === station);
    });

    if (onEnter[name]) onEnter[name]();
    const heading = $('h1, h2', el);
    if (animate && heading) { heading.setAttribute('tabindex', '-1'); heading.focus({ preventScroll: true }); }
  }

  function go(index) {
    S.step = Math.max(0, Math.min(STEPS.length - 1, index));
    save();
    show(S.step, true);
  }

  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-next]');
    if (btn) go(S.step + 1);
  });

  /* ---------- Neu starten ---------- */

  const confirmReset = $('#confirmReset');
  $('#resetBtn').addEventListener('click', () => {
    if (confirmReset.showModal) confirmReset.showModal();
    else if (confirm('Die ganze Jagd von vorne beginnen?')) restart();
  });
  confirmReset.addEventListener('close', () => { if (confirmReset.returnValue === 'ok') restart(); });
  function restart() {
    try { localStorage.removeItem(STORE); } catch (_) {}
    location.href = location.pathname;
  }

  /* ---------- Schnee ---------- */

  $$('.snow').forEach(box => {
    if (reduced) return;
    let html = '';
    for (let i = 0; i < 38; i++) {
      const s = (2 + Math.random() * 5).toFixed(1);
      html += `<i style="left:${(Math.random() * 100).toFixed(1)}%;--s:${s}px;--o:${(.35 + Math.random() * .5).toFixed(2)};--d:${(7 + Math.random() * 8).toFixed(1)}s;--delay:${(-Math.random() * 15).toFixed(1)}s;--drift:${(Math.random() * 60 - 30).toFixed(0)}px"></i>`;
    }
    box.innerHTML = html;
  });

  /* ---------- 0 Intro: Glöckchen ---------- */

  const bells = $('#bells');
  function ring() {
    if (reduced) return;
    bells.classList.remove('is-ringing');
    void bells.offsetWidth;
    bells.classList.add('is-ringing');
  }
  bells.addEventListener('animationend', () => bells.classList.remove('is-ringing'));
  $$('.bell', bells).forEach(b => b.addEventListener('click', ring));
  onEnter.intro = () => setTimeout(ring, 400);

  /* ---------- 1 Start: Schieberegler ---------- */

  (() => {
    const track = $('#slide');
    const knob = $('#slideKnob');
    const fill = document.createElement('span');
    fill.className = 'slide__fill';
    track.prepend(fill);
    let startX = 0, x = 0, dragging = false, done = false;
    const max = () => track.clientWidth - knob.offsetWidth - 4;   // 2px Rand links und rechts

    function set(px, animate) {
      x = Math.max(0, Math.min(max(), px));
      const t = animate ? 'transform .3s ease, width .3s ease' : 'none';
      knob.style.transition = t;
      fill.style.transition = t;
      knob.style.transform = `translateX(${x}px)`;
      // vom linken Rand bis zur Mitte des Knopfs; in Ruhestellung gar nicht sichtbar
      fill.style.width = x > 0 ? `${x + knob.offsetWidth / 2 + 2}px` : '0px';
    }
    function finish() {
      if (done) return;
      done = true;
      set(max(), true);
      track.classList.add('is-done');
      vibrate(30);
      setTimeout(() => go(STEPS.indexOf('bild')), 450);
    }

    knob.addEventListener('pointerdown', e => {
      if (done) return;
      dragging = true;
      startX = e.clientX - x;
      knob.setPointerCapture(e.pointerId);
    });
    knob.addEventListener('pointermove', e => { if (dragging) set(e.clientX - startX, false); });
    const end = () => {
      if (!dragging) return;
      dragging = false;
      if (x > max() * 0.82) finish(); else set(0, true);
    };
    knob.addEventListener('pointerup', end);
    knob.addEventListener('pointercancel', end);
    // Tastatur: Enter, Leertaste oder Pfeil rechts
    knob.addEventListener('click', e => { if (e.detail === 0) finish(); });
    knob.addEventListener('keydown', e => { if (e.key === 'ArrowRight') finish(); });

    onEnter.start = () => { done = false; track.classList.remove('is-done'); set(0, false); };
  })();

  /* ---------- 2 Bildausschnitt ---------- */

  const B = C.bild;
  const cropImg = $('#cropImg');
  const lbImg = $('#lbImg');
  const placeholder = 'data:image/svg+xml,' + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600"><rect width="800" height="600" fill="#183D2A"/>` +
    `<g fill="none" stroke="#2F6B45" stroke-width="4">${Array.from({ length: 16 }, (_, i) => `<path d="M${i * 60 - 200} 0 l400 600"/>`).join('')}</g>` +
    `<text x="400" y="290" text-anchor="middle" font-family="sans-serif" font-size="44" font-weight="700" fill="#F3F6F1">Bild folgt</text>` +
    `<text x="400" y="345" text-anchor="middle" font-family="sans-serif" font-size="26" fill="#A9C2B2">${B.datei}</text></svg>`
  );
  [cropImg, lbImg].forEach(img => {
    img.addEventListener('error', () => { if (img.src !== placeholder) img.src = placeholder; });
    img.src = B.datei;
  });

  const zoomNow = () => (S.bild.turned ? B.zoomTipp : B.zoomStart);
  function styleCrop(img) {
    img.style.objectPosition = `${B.fokusX}% ${B.fokusY}%`;
    img.style.transformOrigin = `${B.fokusX}% ${B.fokusY}%`;
    img.style.transform = `scale(${zoomNow()})`;
  }
  styleCrop(cropImg);

  const lock = $('#lock');
  const lockText = $('#lockText');
  function renderLock() {
    lock.classList.toggle('is-key-in', S.bild.keyIn);
    lock.classList.toggle('is-turned', S.bild.turned);
    if (S.bild.turned) {
      lockText.textContent = 'Klick! Das Schloss ist offen.';
      lock.setAttribute('aria-label', 'Schloss ist offen');
      $('#unlockedMsg').hidden = false;
      $('#dropKitchen').hidden = false;
    } else if (S.bild.keyIn) {
      lockText.textContent = 'Und jetzt noch einmal tippen, um den Schlüssel umzudrehen.';
      lock.setAttribute('aria-label', 'Schlüssel umdrehen');
    }
  }
  renderLock();
  if (S.bild.keyIn) $('#dropWeak').open = true;

  lock.addEventListener('click', async () => {
    if (S.bild.turned) return;
    if (!S.bild.keyIn) {
      S.bild.keyIn = true;
      save();
      renderLock();
      vibrate(15);
      return;
    }
    S.bild.turned = true;
    save();
    renderLock();
    vibrate([20, 60, 40]);
    await wait(900);
    screens.bild.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    await wait(450);
    styleCrop(cropImg);
  });

  /* Vollbild-Vorschau mit Pinch-Zoom. Zeigt nie mehr als den aktuellen Ausschnitt. */
  (() => {
    const box = $('#lightbox');
    const frame = $('#lbFrame');
    const pan = $('#lbPan');
    const crop = $('#crop');
    let s = 1, tx = 0, ty = 0, W = 0, H = 0;
    const pts = new Map();
    let ref = null, lastTap = 0, moved = false;

    const clamp = () => {
      s = Math.max(1, Math.min(5, s));
      tx = Math.max(W - W * s, Math.min(0, tx));
      ty = Math.max(H - H * s, Math.min(0, ty));
    };
    const apply = () => { clamp(); pan.style.transform = `translate(${tx}px, ${ty}px) scale(${s})`; };
    const zoomAt = (ns, px, py) => {
      const cx = (px - tx) / s, cy = (py - ty) / s;
      s = ns;
      tx = px - cx * s;
      ty = py - cy * s;
      apply();
    };

    function open() {
      const aspect = crop.clientWidth / crop.clientHeight;
      W = Math.min(innerWidth, innerHeight * 0.8 * aspect);
      H = W / aspect;
      frame.style.width = `${W}px`;
      frame.style.height = `${H}px`;
      styleCrop(lbImg);
      s = 1; tx = 0; ty = 0;
      apply();
      box.hidden = false;
      $('#lbClose').focus();
    }
    function close() { box.hidden = true; pts.clear(); crop.focus(); }

    crop.addEventListener('click', open);
    $('#lbClose').addEventListener('click', close);
    box.addEventListener('click', e => { if (e.target === box) close(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !box.hidden) close(); });

    const snapshot = () => {
      const p = [...pts.values()];
      const r = frame.getBoundingClientRect();
      if (p.length >= 2) {
        ref = {
          s, tx, ty,
          dist: Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) || 1,
          mx: (p[0].x + p[1].x) / 2 - r.left,
          my: (p[0].y + p[1].y) / 2 - r.top
        };
      } else if (p.length === 1) {
        ref = { s, tx, ty, x: p[0].x, y: p[0].y };
      } else ref = null;
    };

    frame.addEventListener('pointerdown', e => {
      frame.setPointerCapture(e.pointerId);
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      moved = false;
      snapshot();
    });
    frame.addEventListener('pointermove', e => {
      if (!pts.has(e.pointerId) || !ref) return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const p = [...pts.values()];
      const r = frame.getBoundingClientRect();
      if (p.length >= 2) {
        moved = true;
        const dist = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y);
        const mx = (p[0].x + p[1].x) / 2 - r.left;
        const my = (p[0].y + p[1].y) / 2 - r.top;
        const ns = Math.max(1, Math.min(5, ref.s * dist / ref.dist));
        const cx = (ref.mx - ref.tx) / ref.s, cy = (ref.my - ref.ty) / ref.s;
        s = ns;
        tx = mx - cx * s;
        ty = my - cy * s;
        apply();
      } else if (p.length === 1) {
        const dx = p[0].x - ref.x, dy = p[0].y - ref.y;
        if (Math.abs(dx) + Math.abs(dy) > 4) moved = true;
        tx = ref.tx + dx;
        ty = ref.ty + dy;
        apply();
      }
    });
    const up = e => {
      if (!pts.has(e.pointerId)) return;
      const wasSingle = pts.size === 1;
      pts.delete(e.pointerId);
      snapshot();
      if (wasSingle && !moved && e.type === 'pointerup') {
        const now = Date.now();
        if (now - lastTap < 320) {
          const r = frame.getBoundingClientRect();
          zoomAt(s > 1.2 ? 1 : 2.5, e.clientX - r.left, e.clientY - r.top);
          lastTap = 0;
        } else lastTap = now;
      }
    };
    frame.addEventListener('pointerup', up);
    frame.addEventListener('pointercancel', up);
    frame.addEventListener('wheel', e => {
      e.preventDefault();
      const r = frame.getBoundingClientRect();
      zoomAt(s * (e.deltaY < 0 ? 1.15 : 1 / 1.15), e.clientX - r.left, e.clientY - r.top);
    }, { passive: false });
  })();

  /* ---------- 3 Geschenke ---------- */

  (() => {
    const COLORS = [
      { box: '#C8102E', band: '#F3F6F1' },
      { box: '#2F6B45', band: '#C8102E' },
      { box: '#F3F6F1', band: '#C8102E' },
      { box: '#B8122C', band: '#E6B33D' }
    ];
    const HOLD = 1300;
    const end = $('.gift-slide--end');
    const n = C.geschenke.length;

    C.geschenke.forEach((text, i) => {
      const c = COLORS[i % COLORS.length];
      const slide = document.createElement('div');
      slide.className = 'gift-slide';
      slide.innerHTML = `
        <p class="gift-count">Geschenk ${i + 1} von ${n}</p>
        <p class="note" hidden></p>
        <button class="gift" type="button" style="--box:${c.box};--band:${c.band}" aria-label="Geschenk ${i + 1}: gedrückt halten zum Öffnen">
          <span class="gift__box"><span class="gift__body"></span><span class="gift__band-h"></span><span class="gift__band-v"></span></span>
          <span class="gift__lid"><span class="gift__band-v"></span></span>
          <span class="gift__bow" aria-hidden="true"><svg viewBox="0 0 100 50"><use href="#schleife"/></svg></span>
          <span class="gift__ring" aria-hidden="true"><span></span></span>
        </button>`;
      $('.note', slide).textContent = text;
      end.before(slide);

      const btn = $('.gift', slide);
      const note = $('.note', slide);
      let raf = 0, t0 = 0;

      const setOpen = animate => {
        btn.classList.remove('is-holding');
        btn.classList.add('is-open');
        btn.style.setProperty('--p', 1);
        btn.setAttribute('aria-label', `Geschenk ${i + 1} ist offen`);
        if (animate) {
          setTimeout(() => { note.hidden = false; note.classList.add('is-popping'); }, reduced ? 0 : 380);
        } else note.hidden = false;
      };
      if (S.gifts[i]) setOpen(false);

      const tick = now => {
        const p = Math.min(1, (now - t0) / HOLD);
        btn.style.setProperty('--p', p.toFixed(3));
        if (p >= 1) {
          raf = 0;
          S.gifts[i] = true;
          save();
          vibrate([40, 40, 80]);
          setOpen(true);
          return;
        }
        raf = requestAnimationFrame(tick);
      };
      const start = () => {
        if (S.gifts[i] || raf) return;
        t0 = performance.now();
        btn.classList.add('is-holding');
        vibrate(HOLD);
        raf = requestAnimationFrame(tick);
      };
      const cancel = () => {
        if (!raf) return;
        cancelAnimationFrame(raf);
        raf = 0;
        vibrate(0);
        btn.classList.remove('is-holding');
        btn.style.setProperty('--p', 0);
      };

      btn.addEventListener('pointerdown', e => { if (e.button === 0) start(); });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(t => btn.addEventListener(t, cancel));
      btn.addEventListener('contextmenu', e => e.preventDefault());
      btn.addEventListener('keydown', e => {
        if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); start(); }
      });
      btn.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') cancel(); });
    });
  })();

  /* ---------- 5 Fahndungsfoto ---------- */

  (() => {
    const video = $('#camVideo');
    const photo = $('#camPhoto');
    const empty = $('#camEmpty');
    const err = $('#camError');
    const b = {
      open: $('#camOpen'), shoot: $('#camShoot'), file: $('#camFileLabel'),
      retake: $('#camRetake'), send: $('#camSend')
    };
    let stream = null;

    const buttons = list => Object.entries(b).forEach(([k, el]) => { el.hidden = !list.includes(k); });
    const stop = () => {
      if (stream) stream.getTracks().forEach(t => t.stop());
      stream = null;
      video.classList.remove('is-live');
      video.srcObject = null;
    };

    function fallback(msg) {
      err.textContent = msg;
      err.hidden = false;
      buttons(['file']);
    }

    function showPhoto(url) {
      photo.src = url;
      photo.hidden = false;
      empty.hidden = true;
      buttons(['retake', 'send']);
    }

    function capture(source, sw, sh) {
      // mittig auf 3:4 zuschneiden, max. 600 × 800
      const target = 3 / 4;
      let cw = sw, ch = sh;
      if (sw / sh > target) cw = sh * target; else ch = sw / target;
      const canvas = document.createElement('canvas');
      canvas.width = 600;
      canvas.height = 800;
      canvas.getContext('2d').drawImage(source, (sw - cw) / 2, (sh - ch) / 2, cw, ch, 0, 0, 600, 800);
      const url = canvas.toDataURL('image/jpeg', 0.78);
      S.photo = url;
      save();
      showPhoto(url);
      const flash = $('#flash');
      flash.classList.remove('is-on');
      void flash.offsetWidth;
      flash.classList.add('is-on');
    }

    b.open.addEventListener('click', async () => {
      err.hidden = true;
      if (!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia) || !window.isSecureContext) {
        fallback('Die Live-Kamera geht hier nicht. Nimm das Foto einfach mit der Handy-Kamera auf.');
        return;
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false });
        video.srcObject = stream;
        await video.play();
        video.classList.add('is-live');
        empty.hidden = true;
        buttons(['shoot']);
      } catch (e) {
        stop();
        fallback(e && e.name === 'NotAllowedError'
          ? 'Du hast den Kamerazugriff abgelehnt. Kein Problem: Nimm das Foto mit der Handy-Kamera auf.'
          : 'Die Kamera ließ sich nicht starten. Nimm das Foto mit der Handy-Kamera auf.');
      }
    });

    b.shoot.addEventListener('click', () => {
      if (!video.videoWidth) return;
      capture(video, video.videoWidth, video.videoHeight);
      vibrate(30);
      stop();
    });

    $('#camFile').addEventListener('change', e => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      const img = new Image();
      const url = URL.createObjectURL(f);
      img.onload = () => { capture(img, img.naturalWidth, img.naturalHeight); URL.revokeObjectURL(url); err.hidden = true; };
      img.onerror = () => fallback('Das Foto konnte nicht geladen werden. Versuch es nochmal.');
      img.src = url;
      e.target.value = '';
    });

    b.retake.addEventListener('click', () => {
      S.photo = null;
      save();
      photo.hidden = true;
      empty.hidden = false;
      buttons(['open']);
      b.open.click();
    });

    b.send.addEventListener('click', async () => {
      $('#camActions').hidden = true;
      $('#sending').hidden = false;
      await wait(2400);
      go(STEPS.indexOf('rudolf'));
    });

    onEnter.foto = () => {
      $('#camActions').hidden = false;
      $('#sending').hidden = true;
      err.hidden = true;
      if (S.photo) showPhoto(S.photo);
      else { photo.hidden = true; empty.hidden = false; buttons(['open']); }
    };
    onLeave.foto = stop;
  })();

  /* ---------- 6 Rudolf ---------- */

  (() => {
    const log = $('#chatLog');
    const tipBtn = $('#tipBtn');
    const toCode = $('#toCode');
    const msgs = C.rudolf.nachrichten;
    let running = false;

    const bubble = (text, cls) => {
      const el = document.createElement('p');
      el.className = 'bubble' + (cls ? ' ' + cls : '');
      el.textContent = text;
      log.append(el);
      return el;
    };
    const typing = async ms => {
      const el = document.createElement('p');
      el.className = 'bubble bubble--typing';
      el.setAttribute('aria-label', 'Rudolf schreibt');
      el.innerHTML = '<i></i><i></i><i></i>';
      log.append(el);
      await wait(ms);
      el.remove();
    };
    const tipClass = i => (i === msgs.length - 1 ? 'bubble--tip' : '');

    onEnter.rudolf = async () => {
      if (running) return;
      log.innerHTML = '';
      if (S.photo) {
        const me = document.createElement('div');
        me.className = 'bubble bubble--me';
        const img = new Image();
        img.src = S.photo;
        img.alt = 'Dein Fahndungsfoto';
        me.append(img);
        log.append(me);
      }
      for (let i = 0; i < S.rudolf.shown; i++) bubble(msgs[i], tipClass(i));
      if (S.rudolf.tip2) bubble(C.rudolf.zweiterTipp, 'bubble--tip');

      running = true;
      tipBtn.hidden = true;
      toCode.hidden = true;
      for (let i = S.rudolf.shown; i < msgs.length; i++) {
        await wait(i === 0 ? 600 : 300);
        await typing(1100 + msgs[i].length * 12);
        bubble(msgs[i], tipClass(i));
        S.rudolf.shown = i + 1;
        save();
        vibrate(15);
      }
      running = false;
      tipBtn.hidden = S.rudolf.tip2;
      toCode.hidden = false;
    };

    tipBtn.addEventListener('click', async () => {
      tipBtn.hidden = true;
      await typing(1200);
      bubble(C.rudolf.zweiterTipp, 'bubble--tip');
      S.rudolf.tip2 = true;
      save();
      vibrate(15);
    });
  })();

  /* ---------- 7 Anagramm ---------- */

  const decode = b64 => { try { return decodeURIComponent(escape(atob(b64))); } catch (_) { return null; } };
  const solution = C.code.loesung ? decode(C.code.loesung) : null;
  const norm = str => [...str].map(ch => (ch === 'ß' ? 'ß' : ch.toUpperCase())).filter(ch => /[A-ZÄÖÜß]/.test(ch)).join('');

  (() => {
    const slotsEl = $('#slots');
    const tray = $('#tray');
    const msg = $('#codeMsg');
    const input = $('#letterInput');
    const entry = $('#codeEntry');
    const entryMsg = $('#entryMsg');
    const play = $('#codePlay');
    let solved = false;

    // Feldreihen anlegen
    let k = 0;
    C.code.laengen.forEach((len, r) => {
      const row = document.createElement('div');
      row.className = 'slot-row';
      row.style.setProperty('--n', len);
      row.setAttribute('aria-label', `Wort ${r + 1}, ${len} Buchstaben`);
      for (let i = 0; i < len; i++, k++) {
        const s = document.createElement('div');
        s.className = 'slot';
        s.dataset.slot = k;
        row.append(s);
      }
      slotsEl.append(row);
    });
    const slotEls = $$('.slot', slotsEl);

    const tile = (letter, from) => {
      const t = document.createElement('button');
      t.type = 'button';
      t.className = 'tile';
      t.textContent = letter;
      t.dataset.from = from;
      t.setAttribute('aria-label', from.startsWith('slot')
        ? `${letter}, im Feld ${+from.split(':')[1] + 1}. Antippen legt ihn zurück.`
        : `${letter}, in der Ablage. Antippen setzt ihn ins nächste freie Feld.`);
      return t;
    };

    // Ablage so hoch machen, dass alle Klötze Platz haben, auch wenn sie leer ist.
    // Sonst rutschen die Knöpfe darunter beim Antippen unter den Finger.
    const TILE = 54, GAP = 8;
    function sizeTray() {
      const w = tray.clientWidth;
      if (!w) return;
      const perRow = Math.max(1, Math.floor((w + GAP) / (46 + GAP)));
      const rows = Math.ceil(TOTAL / perRow);
      tray.style.minHeight = `${rows * TILE + (rows - 1) * GAP}px`;
    }
    addEventListener('resize', sizeTray);

    function render() {
      sizeTray();
      slotEls.forEach((s, i) => {
        s.innerHTML = '';
        if (S.code.slots[i]) s.append(tile(S.code.slots[i], `slot:${i}`));
      });
      tray.innerHTML = '';
      S.code.tray.forEach((l, j) => tray.append(tile(l, `tray:${j}`)));
    }

    function commit() {
      save();
      render();
      check();
    }

    function check() {
      slotsEl.classList.remove('is-wrong', 'is-right');
      if (S.code.slots.some(l => !l)) { msg.textContent = ''; return; }
      if (!solution) { msg.textContent = 'Die Lösung ist noch nicht hinterlegt.'; return; }
      if (S.code.slots.join('') === norm(solution)) {
        solved = true;
        slotsEl.classList.add('is-right');
        msg.textContent = 'Richtig!';
        vibrate([60, 60, 120]);
        setTimeout(() => go(STEPS.indexOf('finale')), reduced ? 300 : 1500);
      } else {
        void slotsEl.offsetWidth;
        slotsEl.classList.add('is-wrong');
        msg.textContent = 'Das ergibt noch keinen Sinn. Tausch ein paar Buchstaben.';
        vibrate(80);
      }
    }

    const parse = from => { const [kind, i] = from.split(':'); return { kind, i: +i }; };
    const letterAt = f => (f.kind === 'slot' ? S.code.slots[f.i] : S.code.tray[f.i]);

    function tap(from) {
      if (solved) return;
      const f = parse(from);
      if (f.kind === 'slot') {
        S.code.tray.push(S.code.slots[f.i]);
        S.code.slots[f.i] = null;
      } else {
        const free = S.code.slots.indexOf(null);
        if (free < 0) { msg.textContent = 'Alle Felder sind voll. Tipp einen Buchstaben oben an, um ihn zurückzulegen.'; return; }
        S.code.slots[free] = S.code.tray[f.i];
        S.code.tray.splice(f.i, 1);
      }
      commit();
    }

    function drop(from, target) {
      if (solved || !target) return;
      const f = parse(from);
      const letter = letterAt(f);
      if (target === tray) {
        if (f.kind !== 'slot') return;
        S.code.slots[f.i] = null;
        S.code.tray.push(letter);
      } else if (target.dataset.slot != null) {
        const to = +target.dataset.slot;
        if (f.kind === 'slot' && f.i === to) return;
        const other = S.code.slots[to];
        S.code.slots[to] = letter;
        if (f.kind === 'slot') S.code.slots[f.i] = other;
        else if (other) S.code.tray[f.i] = other;
        else S.code.tray.splice(f.i, 1);
      } else return;
      commit();
    }

    // Ziehen und Antippen
    let drag = null;
    const targets = [tray, ...slotEls];
    const hit = (x, y) => {
      const el = document.elementFromPoint(x, y);
      return el ? el.closest('.slot, .tray') : null;
    };
    const mark = t => targets.forEach(el => el.classList.toggle('is-over', el === t));

    screens.code.addEventListener('pointerdown', e => {
      const t = e.target.closest('.tile');
      if (!t || solved || e.button !== 0) return;
      e.preventDefault();
      t.setPointerCapture(e.pointerId);
      drag = { el: t, from: t.dataset.from, x: e.clientX, y: e.clientY, ghost: null };
    });
    screens.code.addEventListener('pointermove', e => {
      if (!drag) return;
      if (!drag.ghost) {
        if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return;
        drag.ghost = document.createElement('div');
        drag.ghost.className = 'tile tile--ghost';
        drag.ghost.textContent = drag.el.textContent;
        document.body.append(drag.ghost);
        drag.el.classList.add('is-dragging');
      }
      drag.ghost.style.left = `${e.clientX}px`;
      drag.ghost.style.top = `${e.clientY}px`;
      mark(hit(e.clientX, e.clientY));
    });
    // Nach dem Antippen schickt der Browser noch einen Klick hinterher.
    // Der darf nicht auf einem Knopf landen, der gerade unter den Finger gerutscht ist.
    let blockClickUntil = 0;
    screens.code.addEventListener('click', e => {
      if (Date.now() < blockClickUntil && !e.target.closest('.tile')) {
        e.preventDefault();
        e.stopPropagation();
      }
    }, true);

    const finish = e => {
      if (!drag) return;
      const d = drag;
      drag = null;
      blockClickUntil = Date.now() + 450;
      mark(null);
      if (d.ghost) {
        d.ghost.remove();
        d.el.classList.remove('is-dragging');
        if (e.type === 'pointerup') drop(d.from, hit(e.clientX, e.clientY));
      } else if (e.type === 'pointerup') tap(d.from);
    };
    screens.code.addEventListener('pointerup', finish);
    screens.code.addEventListener('pointercancel', finish);
    // Tastatur
    screens.code.addEventListener('click', e => {
      const t = e.target.closest('.tile');
      if (t && e.detail === 0) tap(t.dataset.from);
    });

    // Phase 1: Wörter eintippen und bestätigen
    const sorted = str => [...str].sort().join('');
    function phase() {
      entry.hidden = S.code.entered;
      play.hidden = !S.code.entered;
    }

    entry.addEventListener('submit', e => {
      e.preventDefault();
      const letters = norm(input.value);
      if (!letters) { entryMsg.textContent = 'Tipp zuerst die Wörter von deinem Zettel ein.'; return; }
      if (letters.length !== TOTAL) {
        entryMsg.textContent = `Das sind ${letters.length} Buchstaben. Auf dem Zettel stehen ${TOTAL}. Vergleich nochmal.`;
        return;
      }
      if (solution && sorted(letters) !== sorted(norm(solution))) {
        entryMsg.textContent = 'Da hat sich ein Tippfehler eingeschlichen. Vergleich nochmal mit dem Zettel.';
        return;
      }
      input.blur();
      entryMsg.textContent = '';
      S.code.entered = true;
      S.code.slots = Array(TOTAL).fill(null);
      S.code.tray = [...letters];
      phase();
      commit();
      sizeTray();
      screens.code.scrollTop = 0;
      vibrate(20);
    });

    $('#reEnter').addEventListener('click', () => {
      S.code.entered = false;
      S.code.slots = Array(TOTAL).fill(null);
      S.code.tray = [];
      save();
      render();
      msg.textContent = '';
      phase();
      input.focus();
    });

    $('#backAll').addEventListener('click', () => {
      S.code.slots.forEach((l, i) => { if (l) { S.code.tray.push(l); S.code.slots[i] = null; } });
      commit();
    });

    onEnter.code = () => { solved = false; phase(); render(); msg.textContent = ''; requestAnimationFrame(sizeTray); };
  })();

  /* ---------- 8 Finale ---------- */

  onEnter.finale = () => {
    // Fraktur-Großbuchstaben sind schwer lesbar: Wörter groß-klein schreiben
    $('#finalWord').textContent = (solution || '').toLowerCase().replace(/(^|\s)(\S)/g, (m, sp, ch) => sp + ch.toUpperCase());
    $('#finalText').textContent = C.finale.text;
    vibrate([50, 80, 50, 80, 150]);
  };

  /* ---------- 9 Feier mit Konfetti ---------- */

  (() => {
    const canvas = $('#confetti');
    const ctx = canvas.getContext('2d');
    const COLORS = ['#C8102E', '#E6B33D', '#F3F6F1', '#2F6B45', '#E4344E', '#3F8A5A'];
    let parts = [], raf = 0;

    $('.jubel__title').textContent = C.jubel.titel;
    $('#story').innerHTML = '';
    C.jubel.geschichte.forEach(t => {
      const p = document.createElement('p');
      p.textContent = t;
      $('#story').append(p);
    });

    function resize() {
      const dpr = Math.min(2, devicePixelRatio || 1);
      canvas.width = innerWidth * dpr;
      canvas.height = innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function burst() {
      if (reduced) return;
      resize();
      const W = innerWidth, H = innerHeight;
      for (let i = 0; i < 170; i++) {
        const fromLeft = i % 2 === 0;
        const angle = (fromLeft ? -60 : -120) + (Math.random() * 40 - 20);
        const speed = 9 + Math.random() * 9;
        parts.push({
          x: fromLeft ? -10 : W + 10,
          y: H * (0.55 + Math.random() * 0.2),
          vx: Math.cos(angle * Math.PI / 180) * speed,
          vy: Math.sin(angle * Math.PI / 180) * speed,
          w: 6 + Math.random() * 7,
          h: 4 + Math.random() * 5,
          r: Math.random() * Math.PI,
          vr: (Math.random() - 0.5) * 0.35,
          c: COLORS[i % COLORS.length],
          round: Math.random() < 0.3,
          life: 0
        });
      }
      if (!raf) raf = requestAnimationFrame(frame);
    }

    function frame() {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      parts.forEach(p => {
        p.life++;
        p.vy += 0.28;
        p.vx *= 0.985;
        p.vy = Math.min(p.vy, 4.5);
        p.x += p.vx + Math.sin(p.life / 12) * 0.6;
        p.y += p.vy;
        p.r += p.vr;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.r);
        ctx.fillStyle = p.c;
        if (p.round) { ctx.beginPath(); ctx.arc(0, 0, p.h / 1.4, 0, Math.PI * 2); ctx.fill(); }
        else ctx.fillRect(-p.w / 2, -p.h / 2 * Math.abs(Math.cos(p.life / 8)), p.w, p.h * Math.abs(Math.cos(p.life / 8)) + 1);
        ctx.restore();
      });
      parts = parts.filter(p => p.y < innerHeight + 30);
      raf = parts.length ? requestAnimationFrame(frame) : 0;
      if (!raf) ctx.clearRect(0, 0, innerWidth, innerHeight);
    }

    $('#jubelWish').textContent = C.jubel.wunsch;

    $('#moreConfetti').addEventListener('click', () => { burst(); vibrate(40); });
    onEnter.jubel = () => {
      // Fahndungsfoto auf den Steckbrief, sonst die Mütze
      const img = $('#posterPhoto');
      // SVG-Elemente kennen .hidden nicht, darum das Attribut direkt setzen
      if (S.photo) img.src = S.photo;
      img.hidden = !S.photo;
      $('#posterHat').toggleAttribute('hidden', !!S.photo);
      vibrate([80, 60, 80, 60, 200]);
      setTimeout(burst, 250);
      setTimeout(burst, 1300);
    };
  })();

  /* ---------- Los ---------- */

  show(S.step, false);
})();
