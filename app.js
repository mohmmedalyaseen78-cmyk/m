/* الأدوات المشتركة: القائمة، الوضع المبسّط، النجوم والشهب، الحركة، ومحرك المحاكيات */
(() => {
  'use strict';
  const PAGES = [
    { href: 'index.html', t: 'الرئيسية', c: '#9b8cff', k: 'home' },
    { href: 'journey.html', t: 'الرحلة', c: '#ff8f5a', k: 'journey' },
    { href: 'shapes.html', t: 'الأشكال', c: '#4cc9f0', k: 'shapes' },
    { href: 'proofs.html', t: 'البراهين', c: '#b5f23d', k: 'proofs' },
    { href: 'lab.html', t: 'المختبر', c: '#f15bb5', k: 'lab' },
    { href: 'history.html', t: 'التاريخ', c: '#ffb547', k: 'history' },
    { href: 'people.html', t: 'العلماء', c: '#d49bff', k: 'people' },
    { href: 'sources.html', t: 'المصادر', c: '#9fb3c8', k: 'sources' },
    { href: 'about.html', t: 'عن المشروع', c: '#ffd6a5', k: 'about' }
  ];
  /* خطوات النظرية: الحالة معروفة مسبقًا وتظهر ألوانها بعد كشف كل نتيجة */
  const STEPS = [
    { t: 'التفرد ليس نقطة', s: 'ok' }, { t: 'حلقة تقف بنفسها', s: 'ok' }, { t: 'مادة عادية', s: 'ok' },
    { t: 'عقبة بنروز', s: 'warn' }, { t: 'عتبة الثقب الأسود', s: 'warn' }, { t: 'قلب منتظم', s: 'ok' },
    { t: 'ربط الحلقة بالقلب', s: 'warn' }, { t: 'هل تصمد؟', s: 'open' }, { t: 'هل تُرصد؟', s: 'warn' }
  ];
  const body = document.body, root = document.documentElement;
  const key = body.dataset.page || 'home';
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
  root.classList.add('js');
  const LITE = !!((navigator.connection && navigator.connection.saveData) || (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 2);
  if (LITE) root.classList.add('lite');
  body.classList.add('p-' + key);
  const idx = PAGES.findIndex(p => p.k === key);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- الرأس + زر الوضع المبسّط ---------- */
  const header = document.createElement('header');
  header.className = 'top';
  const NAV = p => `<a href="${p.href}" style="--c:${p.c}"${p.k === key ? ' aria-current="page"' : ''}>${p.t}${p.k === 'journey' ? '<i class="pr" aria-hidden="true"></i>' : ''}</a>`;
  header.innerHTML = '<div class="toprow"><a class="brand" href="index.html"><i></i>ما وراء النقطة</a>' +
    '<nav class="mini" aria-label="روابط سريعة">' + NAV(PAGES[1]) + NAV(PAGES[2]) + '</nav>' +
    '<button type="button" class="mode" id="mode" aria-pressed="false" title="يخفي المعادلات ويبقي الشرح والمحاكيات"><span class="sw"></span><span class="lbl">وضع مبسّط</span></button>' +
    '<button type="button" class="burger" id="burger" aria-label="القائمة" aria-expanded="false" aria-controls="drawer"><i></i><i></i><i></i></button></div>' +
    '<div class="tracker"><a class="tlabel" href="journey.html">تقدمك في النظرية <b id="tcount">0/9</b></a><div class="segs">' +
    STEPS.map((t, i) => `<a class="seg" href="journey.html#s${i + 1}" data-n="${i + 1}" title="الخطوة ${i + 1}: ${t.t}" aria-label="الخطوة ${i + 1}: ${t.t}"></a>`).join('') +
    '</div><span class="tcur" id="tcur"></span></div>';
  body.prepend(header);

  /* القائمة الجانبية */
  const drawer = document.createElement('div');
  drawer.className = 'drawer'; drawer.id = 'drawer'; drawer.hidden = true;
  drawer.innerHTML = '<div class="dback"></div><aside class="dpanel" role="dialog" aria-modal="true" aria-label="قائمة الموقع"><div class="dhead"><b>القائمة</b><button type="button" class="dclose" aria-label="إغلاق">✕</button></div><nav aria-label="أقسام الموقع">' +
    PAGES.map(p => `<a href="${p.href}" style="--c:${p.c}"${p.k === key ? ' aria-current="page"' : ''}><i></i>${p.t}${p.k === 'journey' ? '<i class="pr" aria-hidden="true"></i>' : ''}</a>`).join('') +
    '</nav><div class="dtools"><button type="button" id="dsearch">بحث <kbd>/</kbd></button><button type="button" id="dsound" aria-pressed="false">صوت هادئ: مغلق</button></div></aside>';
  body.append(drawer);
  const burger = header.querySelector('#burger');
  let lastFocus = null;
  const setMenu = v => {
    drawer.hidden = !v; burger.setAttribute('aria-expanded', String(v)); body.classList.toggle('noscroll', v);
    if (v) { lastFocus = document.activeElement; setTimeout(() => drawer.querySelector('nav a').focus(), 30); }
    else if (lastFocus) lastFocus.focus();
  };
  burger.addEventListener('click', () => setMenu(drawer.hidden));
  drawer.addEventListener('click', e => { if (e.target.closest('.dback,.dclose') || e.target.closest('nav a')) setMenu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !drawer.hidden) setMenu(false); });

  /* الرأس ينسحب عند النزول ويعود عند الصعود */
  {
    let ly = scrollY, tk = false;
    const hide = v => {
      header.classList.toggle('hide', v);
      root.style.setProperty('--hh', (v ? header.querySelector('.tracker').offsetHeight : header.offsetHeight) + 'px');
    };
    addEventListener('scroll', () => {
      if (tk) return; tk = true;
      requestAnimationFrame(() => {
        tk = false; const y = scrollY, d = y - ly;
        if (drawer.hidden) { if (y > 160 && d > 8) hide(true); else if (d < -8 || y < 100) hide(false); }
        ly = y;
      });
    }, { passive: true });
  }

  /* ---------- تتبع التقدم في النظرية ---------- */
  const VKEY = 'sg-visited';
  const readV = () => { try { return new Set(JSON.parse(localStorage.getItem(VKEY) || '[]')); } catch (e) { return new Set(); } };
  const writeV = v => { try { localStorage.setItem(VKEY, JSON.stringify([...v])); } catch (e) { /* التخزين غير متاح */ } };
  const visited = readV();
  let curStep = 0;
  function renderTracker() {
    header.querySelectorAll('.seg').forEach(a => {
      const n = +a.dataset.n, st = STEPS[n - 1].s;
      a.className = 'seg' + (visited.has(n) ? ' ' + st : '') + (n === curStep ? ' cur' : '');
    });
    header.querySelector('#tcount').textContent = visited.size + '/' + STEPS.length;
    const tc = header.querySelector('#tcur');
    tc.textContent = curStep ? 'الخطوة ' + curStep + ': ' + STEPS[curStep - 1].t : '';
    const pr = header.querySelector('.pr');
    if (pr) pr.style.setProperty('--p', (visited.size / STEPS.length * 100) + '%');
  }
  const visit = n => { if (!visited.has(n)) { visited.add(n); writeV(visited); } renderTracker(); };
  const setCurrent = n => { curStep = n; renderTracker(); };
  const nextUnvisited = () => { for (let i = 1; i <= STEPS.length; i++) if (!visited.has(i)) return i; return 0; };
  renderTracker();
  new ResizeObserver(() => { root.style.setProperty('--rowh', header.querySelector('.toprow').offsetHeight + 'px'); if (!header.classList.contains('hide')) root.style.setProperty('--hh', header.offsetHeight + 'px'); }).observe(header);

  const bar = document.createElement('div');
  bar.id = 'progress'; bar.setAttribute('aria-hidden', 'true');
  body.prepend(bar);

  const toast = msg => {
    const t = document.createElement('div');
    t.className = 'toast'; t.textContent = msg; t.setAttribute('role', 'status');
    body.append(t); setTimeout(() => t.remove(), 2600);
  };
  const KEY = 'sg-simple';
  const getSimple = () => { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; } };
  const putSimple = v => { try { localStorage.setItem(KEY, v ? '1' : '0'); } catch (e) { /* التخزين غير متاح */ } };
  const modeBtn = document.getElementById('mode');
  const sbar = document.createElement('div');
  sbar.className = 'simplebar'; sbar.hidden = true;
  sbar.innerHTML = '<span>الوضع المبسّط شغّال: المعادلات مخفية والشرح والمحاكيات ظاهرة</span><button type="button">أظهر المعادلات</button>';
  header.after(sbar);
  function applySimple(v, announce) {
    root.classList.toggle('simple', v);
    modeBtn.setAttribute('aria-pressed', String(v));
    sbar.hidden = !v;
    putSimple(v);
    if (announce) toast(v ? 'تم تفعيل الوضع المبسّط' : 'رجعت المعادلات');
  }
  modeBtn.addEventListener('click', () => applySimple(!root.classList.contains('simple'), true));
  sbar.querySelector('button').addEventListener('click', () => applySimple(false, true));
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('[data-simple-on]')) putSimple(true); });
  applySimple(getSimple(), false);

  /* ---------- التذييل ---------- */
  const main = document.querySelector('main');
  if (main) {
    const f = document.createElement('footer');
    f.className = 'foot';
    const prev = PAGES[idx - 1], next = PAGES[idx + 1];
    const link = (p, lbl) => `<a class="card" style="--c:${p.c};--cc:${p.c}" href="${p.href}"><small>${lbl}</small><h3 style="margin:0">${p.t}</h3></a>`;
    const nu = nextUnvisited();
    const cont = key === 'journey' ? '' : (nu
      ? `<a class="card" style="--cc:#ff8f5a" href="journey.html#s${nu}"><small>تابع رحلة النظرية (${visited.size}/${STEPS.length})</small><h3 style="margin:0">الخطوة ${nu}: ${STEPS[nu - 1].t}</h3></a>`
      : `<a class="card" style="--cc:#b5f23d" href="journey.html#verdict"><small>أنهيت الخطوات التسع</small><h3 style="margin:0">اقرأ الحكم النهائي</h3></a>`);
    f.innerHTML = '<div class="wrap"><div class="pn">' + cont + (prev ? link(prev, 'السابق') : '') + (next ? link(next, 'التالي') : '') +
      '</div><p class="disc">هذا الموقع شرح لفكرة بحثية قيد الاختبار، وليس نظرية مثبتة ولا ورقة محكّمة. ما ثبت وما لم يثبت موضح في <a href="journey.html#verdict">الحكم النهائي</a>. انظر أيضًا <a href="people.html">العلماء</a> و<a href="sources.html">المصادر</a> و<a href="about.html">عن المشروع</a>.</p></div>';
    main.after(f);

    /* فواصل متحركة بين الأقسام */
    $$('main>section').forEach((s, i, a) => { if (i < a.length - 1) { const d = document.createElement('div'); d.className = 'sweep'; d.setAttribute('aria-hidden', 'true'); s.after(d); } });

    /* زخرفة مدارية في رأس كل صفحة داخلية */
    const ph = document.querySelector('.phero');
    if (ph) {
      const d = document.createElement('div');
      d.className = 'deco'; d.setAttribute('aria-hidden', 'true');
      d.innerHTML = '<svg viewBox="-110 -110 220 220"><g class="a"><ellipse rx="100" ry="34" fill="none" stroke="var(--accent)" stroke-opacity=".5" stroke-width="2" transform="rotate(-24)"/><circle cx="100" r="6" fill="var(--accent)" transform="rotate(-24)"/></g>' +
        '<g class="b"><ellipse rx="70" ry="70" fill="none" stroke="var(--accent)" stroke-opacity=".28" stroke-dasharray="3 7"/><circle cy="-70" r="4" fill="#fff"/></g>' +
        '<g class="c"><ellipse rx="40" ry="14" fill="none" stroke="#fff" stroke-opacity=".35" transform="rotate(35)"/><circle cx="40" r="3.5" fill="var(--accent)" transform="rotate(35)"/></g>' +
        '<circle class="core" r="9" fill="#000" stroke="var(--accent)" stroke-width="2"/></svg>';
      (ph.querySelector('.wrap') || ph).prepend(d);
    }
  }

  /* ---------- توهج الخلفية وميلان البطاقات ---------- */
  let pend = null;
  addEventListener('pointermove', e => {
    if (pend) return;
    pend = requestAnimationFrame(() => {
      pend = null;
      root.style.setProperty('--mx', e.clientX + 'px');
      root.style.setProperty('--my', e.clientY + 'px');
    });
  }, { passive: true });
  document.addEventListener('pointermove', e => {
    const c = e.target.closest && e.target.closest('.card');
    if (!c) return;
    const r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    c.style.setProperty('--cx', x + 'px'); c.style.setProperty('--cy', y + 'px');
    if (FINE && !REDUCED && r.width < 700) {
      c.style.setProperty('--ry', ((x / r.width - .5) * 9).toFixed(2) + 'deg');
      c.style.setProperty('--rx', ((.5 - y / r.height) * 9).toFixed(2) + 'deg');
    }
  }, { passive: true });
  document.addEventListener('pointerout', e => {
    const c = e.target.closest && e.target.closest('.card');
    if (c && !c.contains(e.relatedTarget)) { c.style.removeProperty('--rx'); c.style.removeProperty('--ry'); }
  });

  /* ---------- النجوم والشهب ---------- */
  {
    const cv = document.createElement('canvas');
    cv.id = 'stars'; cv.setAttribute('aria-hidden', 'true');
    body.prepend(cv);
    const ctx = cv.getContext('2d');
    let W, H, dpr, S = [], px = 0, py = 0, tx = 0, ty = 0, meteor = null, nextM = 2500;
    const size = () => {
      dpr = Math.min(devicePixelRatio || 1, 1.5);
      W = cv.width = Math.round(innerWidth * dpr);
      H = cv.height = Math.round(innerHeight * dpr);
      const n = Math.round(Math.min(LITE ? 60 : 150, innerWidth * innerHeight / 9000));
      S = Array.from({ length: n }, () => ({ x: Math.random(), y: Math.random(), z: Math.random() * .9 + .1, p: Math.random() * 6.28, s: Math.random() * 1.5 + .5 }));
    };
    size();
    addEventListener('resize', size);
    addEventListener('pointermove', e => { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; }, { passive: true });
    let last = 0;
    const draw = t => {
      const dt = Math.min(50, t - last); last = t;
      px += (tx - px) * .05; py += (ty - py) * .05;
      ctx.clearRect(0, 0, W, H);
      for (const s of S) {
        const x = ((s.x * W - px * s.z * 60 * dpr) % W + W) % W;
        const y = ((s.y * H - py * s.z * 60 * dpr) % H + H) % H;
        const a = .25 + .55 * s.z * (.6 + .4 * Math.sin(t / 900 * s.s + s.p));
        ctx.fillStyle = 'rgba(255,255,255,' + a.toFixed(2) + ')';
        const q = s.z * 1.6 * dpr;
        ctx.fillRect(x, y, q, q);
      }
      if (!REDUCED && !LITE) {
        nextM -= dt;
        if (!meteor && nextM <= 0) {
          const sx = Math.random() * W, ang = .45 + Math.random() * .35;
          meteor = { x: sx, y: -20, vx: Math.cos(ang) * -(.9 + Math.random() * .5) * dpr, vy: Math.sin(ang) * (.9 + Math.random() * .5) * dpr, life: 1 };
          nextM = 4500 + Math.random() * 5000;
        }
        if (meteor) {
          const m = meteor, L = 90 * dpr;
          m.x += m.vx * dt * .9; m.y += m.vy * dt * .9; m.life -= dt / 1100;
          const n = Math.hypot(m.vx, m.vy), ux = m.vx / n, uy = m.vy / n;
          const g = ctx.createLinearGradient(m.x, m.y, m.x - ux * L, m.y - uy * L);
          g.addColorStop(0, 'rgba(255,255,255,' + Math.max(0, m.life).toFixed(2) + ')'); g.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.strokeStyle = g; ctx.lineWidth = 1.6 * dpr; ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(m.x - ux * L, m.y - uy * L); ctx.stroke();
          if (m.life <= 0 || m.y > H + 40) meteor = null;
        }
        requestAnimationFrame(draw);
      }
    };
    requestAnimationFrame(draw);
  }

  /* ---------- شريط تقدم التمرير ---------- */
  {
    let busy = false;
    const upd = () => {
      busy = false;
      const h = root.scrollHeight - innerHeight;
      bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, scrollY / h) : 0).toFixed(3) + ')';
    };
    addEventListener('scroll', () => { if (!busy) { busy = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();
  }

  /* ---------- الظهور المتدرج + عدّادات ---------- */
  {
    $$('h2').forEach(h => h.classList.add('rv'));
    $$('.grid.rv').forEach(g => {
      g.classList.remove('rv');
      [...g.children].forEach((c, i) => { c.classList.add('rv'); c.style.transitionDelay = Math.min(i, 8) * 70 + 'ms'; });
    });
    const count = el => {
      const to = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0);
      if (REDUCED) { el.textContent = to.toFixed(dec); return; }
      const t0 = performance.now(), D = 1400;
      const step = t => {
        const p = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - p, 3);
        el.textContent = (to * e).toFixed(dec);
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    const els = $$('.rv'), cnt = $$('[data-count]');
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => es.forEach(e => {
        if (!e.isIntersecting) return;
        const el = e.target;
        io.unobserve(el);
        if (el.dataset.count) { count(el); return; }
        el.classList.add('in');
        const d = parseFloat(el.style.transitionDelay) || 0;
        if (!el.matches('h2')) setTimeout(() => { el.classList.remove('rv'); el.style.transitionDelay = ''; }, 900 + d);
        else setTimeout(() => el.classList.remove('rv'), 900);
      }), { threshold: .08 });
      els.forEach(el => io.observe(el));
      cnt.forEach(el => io.observe(el));
    } else {
      els.forEach(el => el.classList.add('in'));
    }
  }

  /* ---------- محرك المحاكيات: يتوقف خارج الشاشة وعند إخفاء التبويب ---------- */
  function sim(canvas, draw, opts = {}) {
    const ctx = canvas.getContext('2d');
    let w = 10, h = 10, dpr = 1, vis = false, raf = 0, last = 0;
    const st = { ctx, t: 0, dirty: true, reduced: REDUCED, mouse: { x: 0, y: 0, in: false, down: false } };
    Object.defineProperty(st, 'w', { get: () => w });
    Object.defineProperty(st, 'h', { get: () => h });
    function frame(ts) {
      raf = 0;
      if (!vis || document.hidden) return;
      const dt = Math.min(.05, (ts - last) / 1000 || .016);
      last = ts;
      if (opts.static) {
        if (st.dirty) { st.dirty = false; draw(st, 0); }
        return;
      }
      st.t += dt;
      draw(st, dt);
      raf = requestAnimationFrame(frame);
    }
    st.invalidate = () => { st.dirty = true; if (vis && !raf) raf = requestAnimationFrame(frame); };
    const fit = () => {
      const r = canvas.getBoundingClientRect();
      dpr = Math.min(devicePixelRatio || 1, LITE ? 1 : (opts.dpr || 1.5));
      w = Math.max(10, r.width); h = Math.max(10, r.height);
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      st.invalidate();
    };
    new ResizeObserver(fit).observe(canvas);
    fit();
    const tg = opts.target || canvas;
    const pos = e => { const r = canvas.getBoundingClientRect(); st.mouse.x = e.clientX - r.left; st.mouse.y = e.clientY - r.top; };
    tg.addEventListener('pointermove', e => { pos(e); st.mouse.in = true; if (opts.static) st.invalidate(); });
    tg.addEventListener('pointerleave', () => { st.mouse.in = false; st.mouse.down = false; });
    tg.addEventListener('pointerdown', e => { pos(e); st.mouse.down = true; st.mouse.in = true; });
    addEventListener('pointerup', () => { st.mouse.down = false; });
    new IntersectionObserver(es => {
      vis = es[0].isIntersecting;
      if (vis && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
    }, { threshold: 0 }).observe(canvas);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && vis && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
    });
    return st;
  }

  /* شبكة الزمكان المنحنية */
  function warpGrid(ctx, w, h, masses, o = {}) {
    const step = o.step || 32, cols = Math.ceil(w / step) + 3, rows = Math.ceil(h / step) + 3, N = cols * rows;
    if (!warpGrid.b || warpGrid.b.length < N * 2) warpGrid.b = new Float32Array(N * 2);
    const b = warpGrid.b;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const x = (i - 1) * step, y = (j - 1) * step;
      let X = x, Y = y;
      for (const m of masses) {
        const dx = m.x - x, dy = m.y - y, g = m.k / (1 + (dx * dx + dy * dy) / (m.s * m.s));
        X += dx * g; Y += dy * g;
      }
      const q = 2 * (j * cols + i);
      b[q] = X; b[q + 1] = Y;
    }
    ctx.strokeStyle = o.color || 'rgba(255,255,255,.2)';
    ctx.lineWidth = o.lw || 1;
    ctx.beginPath();
    for (let j = 0; j < rows; j++) {
      ctx.moveTo(b[2 * j * cols], b[2 * j * cols + 1]);
      for (let i = 1; i < cols; i++) ctx.lineTo(b[2 * (j * cols + i)], b[2 * (j * cols + i) + 1]);
    }
    for (let i = 0; i < cols; i++) {
      ctx.moveTo(b[2 * i], b[2 * i + 1]);
      for (let j = 1; j < rows; j++) ctx.lineTo(b[2 * (j * cols + i)], b[2 * (j * cols + i) + 1]);
    }
    ctx.stroke();
  }
  function drawMass(ctx, m, color) {
    const R = m.s * .16;
    const g = ctx.createRadialGradient(m.x, m.y, R * .8, m.x, m.y, m.s * .9);
    g.addColorStop(0, color.replace('A', '.45')); g.addColorStop(1, color.replace('A', '0'));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(m.x, m.y, m.s * .9, 0, 6.2832); ctx.fill();
    ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(m.x, m.y, R, 0, 6.2832); ctx.fill();
    ctx.strokeStyle = color.replace('A', '.95'); ctx.lineWidth = 2; ctx.stroke();
  }

  /* تنسيق الأرقام */
  const SUP = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
  const sci = (x, d = 2) => {
    if (!isFinite(x) || x === 0) return '0';
    const e = Math.floor(Math.log10(Math.abs(x))), m = x / Math.pow(10, e);
    if (e > -3 && e < 4) return (+x.toPrecision(4)).toString();
    return m.toFixed(d) + ' × 10' + String(e).split('').map(c => SUP[c]).join('');
  };
  const dur = s => {
    if (s < 1e-3) return (s * 1e6).toFixed(1) + ' µs';
    if (s < 1) return (s * 1e3).toFixed(2) + ' ms';
    if (s < 60) return s.toFixed(1) + ' s';
    if (s < 3600) return (s / 60).toFixed(1) + ' min';
    return (s / 3600).toFixed(2) + ' h';
  };

  /* فتح برهان محدد من رابط مثل proofs.html#p3 */
  const openHash = () => {
    if (!location.hash) return;
    const el = document.getElementById(location.hash.slice(1));
    if (el && el.tagName === 'DETAILS') { el.open = true; setTimeout(() => el.scrollIntoView({ block: 'start' }), 60); }
  };
  addEventListener('hashchange', openHash);
  openHash();

  window.SG = { LITE, setMenu, visit, setCurrent, isVisited: n => visited.has(n), STEPS, sim, warpGrid, drawMass, sci, dur, REDUCED, PAGES, applySimple };
})();
;
/* أدوات خفيفة: بحث سريع وصوت هادئ اختياري. لا يظهر شيء منها حتى تطلبه */
(() => {
  const $ = id => document.getElementById(id);
  /* ---------- البحث ---------- */
  const IDX = [
    ['الرحلة (9 خطوات)', 'journey.html', 'رحلة خطوات تقدم'],
    ['الأساسيات', 'journey.html#basics', 'جاذبية انحناء ثقب أسود أفق تفرد'],
    ['المشاكل الحالية', 'journey.html#problems', 'انحناء لانهائي مسارات جاذبية كمومية'],
    ['التفرد ليس نقطة', 'journey.html#s1', 'كاسنر سيجار كير حلقة'],
    ['حلقة تقف بنفسها', 'journey.html#s2', 'توازن فورتون سرعة تيار شد'],
    ['مادة عادية', 'journey.html#s3', 'شرط الطاقة الصفرية NEC طاقة سالبة'],
    ['عقبة بنروز', 'journey.html#s4', 'مبرهنة بنروز سطح كوشي سطح محتجز'],
    ['عتبة الثقب الأسود', 'journey.html#s5', 'تخمين الطوق أفق كتلة حلقة'],
    ['قلب منتظم', 'journey.html#s6', 'هايوارد باردين دي سيتر انحناء محدود'],
    ['ربط الحلقة بالقلب', 'journey.html#s7', 'كثافة تطابق'],
    ['هل تصمد؟ الاستقرار', 'journey.html#s8', 'اهتزاز أنماط تضخم الكتلة أفق داخلي'],
    ['هل تُرصد؟', 'journey.html#s9', 'رصد تلسكوب أفق الحدث بلانك'],
    ['السقوط نحو القلب', 'journey.html#fall', 'مشهد سقوط زمن'],
    ['الحكم النهائي', 'journey.html#verdict', 'نتيجة خلاصة أين وصلنا مشاركة'],
    ['الأشكال: لماذا حلقة؟', 'shapes.html', 'إهليلج عقدة قطعة نقطة قرص'],
    ['البراهين', 'proofs.html', 'رياضيات معادلات اشتقاق'],
    ['المختبر', 'lab.html', 'محاكي حاسبة كتلة'],
    ['مقارنة ثلاثة ثقوب', 'lab.html#cmpd', 'شفارتسشيلد كير هايوارد جنبا إلى جنب'],
    ['التاريخ', 'history.html', 'خط زمني ميتشل لابلاس 1783'],
    ['العلماء', 'people.html', 'بنروز هوكينغ كير ثورن'],
    ['المصادر', 'sources.html', 'أوراق مراجع'],
    ['عن المشروع', 'about.html', 'محمد رسالة شكر'],
    ['شفارتسشيلد', 'people.html', 'كارل'], ['بنروز', 'people.html', 'روجر نوبل'], ['هوكينغ', 'people.html', 'إشعاع ستيفن'],
    ['كير', 'people.html', 'روي دوّار'], ['فيرنر', 'people.html', 'قرص كثافة سالبة'], ['هايوارد', 'people.html', 'قلب منتظم']
  ];
  const box = document.createElement('div');
  box.className = 'sbox'; box.hidden = true;
  box.innerHTML = '<div class="dback"></div><div class="sin" role="dialog" aria-label="بحث"><input id="sq" type="search" placeholder="ابحث: بنروز، هايوارد، أفق…" autocomplete="off"><ul class="sres" id="sr"></ul></div>';
  document.body.append(box);
  const q = $('sq'), res = $('sr');
  let sel = 0, shown = [];
  const norm = t => t.toLowerCase().replace(/[ًٌٍَُِّْ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
  const render = () => {
    const t = norm(q.value.trim());
    shown = (t ? IDX.filter(r => norm(r[0] + ' ' + r[2]).includes(t)) : IDX.slice(0, 8)).slice(0, 8);
    sel = 0;
    res.innerHTML = shown.length ? shown.map((r, i) => `<li><a href="${r[1]}"${i === 0 ? ' class="sel"' : ''}>${r[0]}<small>${r[1].replace('.html', '')}</small></a></li>`).join('') : '<li class="none">لا نتيجة. جرّب كلمة أقصر.</li>';
  };
  const open = v => {
    box.hidden = !v;
    if (v) { if (SG.setMenu) SG.setMenu(false); q.value = ''; render(); setTimeout(() => q.focus(), 20); }
  };
  q.addEventListener('input', render);
  box.addEventListener('click', e => { if (e.target.closest('.dback') || e.target.closest('a')) open(false); });
  addEventListener('keydown', e => {
    const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
    if (e.key === '/' && !typing && box.hidden) { e.preventDefault(); open(true); return; }
    if (box.hidden) return;
    if (e.key === 'Escape') open(false);
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault(); const L = res.querySelectorAll('a'); if (!L.length) return;
      L[sel].classList.remove('sel'); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + L.length) % L.length; L[sel].classList.add('sel'); L[sel].scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter') { const a = res.querySelectorAll('a')[sel]; if (a) location.href = a.getAttribute('href'); }
  });
  $('dsearch').addEventListener('click', () => open(true));

  /* ---------- صوت هادئ (مغلق دائمًا حتى تطلبه) ---------- */
  const btn = $('dsound');
  let ac = null, master = null, on = false;
  const build = () => {
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return false;
    ac = new A(); master = ac.createGain(); master.gain.value = 0;
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420; lp.connect(master); master.connect(ac.destination);
    [55, 82.5, 110.4, 164].forEach((f, i) => {
      const o = ac.createOscillator(); o.type = i % 2 ? 'sine' : 'triangle'; o.frequency.value = f;
      const g = ac.createGain(); g.gain.value = .12 / (i + 1);
      const l = ac.createOscillator(); l.frequency.value = .05 + i * .03; const lg = ac.createGain(); lg.gain.value = g.gain.value * .6;
      l.connect(lg); lg.connect(g.gain); o.connect(g); g.connect(lp); o.start(); l.start();
    });
    return true;
  };
  const sound = v => {
    if (v && !ac && !build()) { btn.textContent = 'الصوت غير مدعوم'; return; }
    on = v; btn.setAttribute('aria-pressed', String(v)); btn.textContent = 'صوت هادئ: ' + (v ? 'شغّال' : 'مغلق');
    if (ac) { if (v) ac.resume(); master.gain.cancelScheduledValues(ac.currentTime); master.gain.linearRampToValueAtTime(v ? .35 : 0, ac.currentTime + 1.2); if (!v) setTimeout(() => { if (!on) ac.suspend(); }, 1400); }
  };
  btn.addEventListener('click', () => sound(!on));
})();
;
/* شريط زمني مضغوط فوق صفحة التاريخ: النقاط على مقياس لوغاريتمي (الأحدث أوسع) */
document.addEventListener('DOMContentLoaded', () => {
  const tl = document.getElementById('tl'), chips = document.querySelector('.chips');
  if (!tl || !chips) return;
  const evs = [...tl.querySelectorAll('.ev')].filter(e => !isNaN(+e.dataset.y));
  const NOW = 2026, ln = a => Math.log(1 + a), a0 = ln(NOW - 1783), a1 = ln(NOW - 2022);
  const bar = document.createElement('div');
  bar.className = 'cosmos'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'شريط زمني للأحداث');
  const col = { theory: '#ffb547', sing: '#ff5a6e', obs: '#4cc9f0', idea: '#b5f23d' };
  const used = [];
  evs.forEach(e => {
    const y = +e.dataset.y, p = (a0 - ln(NOW - y)) / (a0 - a1) * 94 + 3;
    const b = document.createElement('button'); b.type = 'button'; b.style.right = p + '%'; b.style.setProperty('--cc', col[e.dataset.cat] || '#ffb547');
    b.setAttribute('aria-label', 'انتقل إلى ' + y); b.innerHTML = '<span>' + y + '</span>'; b.dataset.y = y;
    b.addEventListener('click', () => { if (e.hidden) { const all = document.querySelector('.chip[data-f=all]'); if (all) all.click(); } e.scrollIntoView({ behavior: 'smooth', block: 'center' }); });
    bar.append(b); used.push([b, e]);
  });
  const l1 = document.createElement('span'); l1.className = 'lab'; l1.style.right = '3%'; l1.textContent = '1783';
  const l2 = document.createElement('span'); l2.className = 'lab'; l2.style.left = '3%'; l2.textContent = '2022';
  bar.append(l1, l2);
  chips.before(bar);
  /* تمييز النقطة الحالية */
  const io = new IntersectionObserver(es => es.forEach(en => {
    if (!en.isIntersecting) return;
    used.forEach(([b, e]) => b.classList.toggle('cur', e === en.target));
  }), { rootMargin: '-40% 0px -50% 0px' });
  evs.forEach(e => io.observe(e));
});
;
(() => {
  const { sim, warpGrid, drawMass } = SG;
  const c = document.getElementById('sim-grid');
  if (!c) return;
  const slider = document.getElementById('gm');
  const out = document.getElementById('gm-o');
  const reset = document.getElementById('gm-reset');
  const M = { x: 0, y: 0 };
  let P = null, ready = false;
  const EPS = 16;
  const GM = () => 8e5 * parseFloat(slider.value);
  const vc = r => Math.sqrt(GM() * r * r / Math.pow(r * r + EPS * EPS, 1.5));
  function init(w, h) {
    M.x = w / 2; M.y = h / 2;
    const r = Math.min(w, h) * .3;
    P = { x: M.x + r, y: M.y, vx: 0, vy: -vc(r), tr: [] };
    ready = true;
  }
  slider.addEventListener('input', () => { out.textContent = (+slider.value).toFixed(1) + '×'; });
  reset.addEventListener('click', () => { ready = false; });
  sim(c, (s, dt) => {
    const { ctx, w, h } = s;
    if (!ready) init(w, h);
    if (s.mouse.down) {
      const k = Math.min(1, dt * 8);
      M.x += (s.mouse.x - M.x) * k; M.y += (s.mouse.y - M.y) * k;
    }
    const n = 8, d = dt / n, g = GM();
    for (let i = 0; i < n; i++) {
      const dx = M.x - P.x, dy = M.y - P.y, r2 = dx * dx + dy * dy + EPS * EPS, a = g / (r2 * Math.sqrt(r2));
      P.vx += dx * a * d; P.vy += dy * a * d;
      P.x += P.vx * d; P.y += P.vy * d;
    }
    P.tr.push(P.x, P.y);
    if (P.tr.length > 260) P.tr.splice(0, 2);
    if (P.x < -w || P.x > 2 * w || P.y < -h || P.y > 2 * h) ready = false;
    ctx.clearRect(0, 0, w, h);
    const mass = { x: M.x, y: M.y, s: 70 + 34 * parseFloat(slider.value), k: .78 };
    warpGrid(ctx, w, h, [mass], { step: w < 600 ? 26 : 30, color: 'rgba(46,230,197,.3)' });
    drawMass(ctx, mass, 'rgba(46,230,197,A)');
    ctx.beginPath();
    for (let i = 0; i < P.tr.length; i += 2) i ? ctx.lineTo(P.tr[i], P.tr[i + 1]) : ctx.moveTo(P.tr[i], P.tr[i + 1]);
    ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(P.x, P.y, 5, 0, 6.2832); ctx.fill();
  });
})();
;
(() => {
  const { sim, warpGrid, drawMass } = SG;
  const hero = document.querySelector('.hero');
  const c = document.getElementById('hero-canvas');
  if (!c) return;
  const m = { x: 0, y: 0, init: false };
  hero.addEventListener('pointermove', e => {
    const r = hero.getBoundingClientRect();
    hero.style.setProperty('--px', ((e.clientX - r.left) / r.width - .5).toFixed(3));
    hero.style.setProperty('--py', ((e.clientY - r.top) / r.height - .5).toFixed(3));
  }, { passive: true });
  sim(c, (s, dt) => {
    const { ctx, w, h } = s;
    ctx.clearRect(0, 0, w, h);
    let tx, ty;
    if (s.mouse.in) { tx = s.mouse.x; ty = s.mouse.y; }
    else { tx = w * (.5 + .3 * Math.cos(s.t * .4)); ty = h * (.5 + .24 * Math.sin(s.t * .55)); }
    if (!m.init) { m.x = tx; m.y = ty; m.init = true; }
    const k = Math.min(1, dt * 5);
    m.x += (tx - m.x) * k; m.y += (ty - m.y) * k;
    const size = Math.min(w, h) * .26;
    const mass = { x: m.x, y: m.y, s: size, k: .82 };
    warpGrid(ctx, w, h, [mass], { step: w < 600 ? 26 : 32, color: 'rgba(155,140,255,.34)' });
    SG.drawMass(ctx, mass, 'rgba(155,140,255,A)');
  }, { target: hero });
})();
;
/* صفحة «ببساطة»: شرائح تفاعلية + محاكي ثقب يبتلع الأجسام */
(() => {
  const { sim, warpGrid, drawMass } = SG;

  /* ---------- الشرائح ---------- */
  const box = document.getElementById('slides');
  if (box) {
    const slides = [...box.children], dots = document.getElementById('dots');
    let cur = 0;
    slides.forEach((_, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.setAttribute('aria-label', 'الشريحة ' + (i + 1));
      b.addEventListener('click', () => go(i));
      dots.append(b);
    });
    function mark(i) {
      cur = i;
      [...dots.children].forEach((d, k) => d.setAttribute('aria-current', k === i));
      document.getElementById('prev').disabled = i === 0;
      document.getElementById('next').disabled = i === slides.length - 1;
      document.getElementById('count').textContent = (i + 1) + ' / ' + slides.length;
    }
    function go(i) {
      i = Math.max(0, Math.min(slides.length - 1, i));
      slides[i].scrollIntoView({ behavior: SG.REDUCED ? 'auto' : 'smooth', inline: 'center', block: 'nearest' });
      mark(i);
    }
    document.getElementById('prev').addEventListener('click', () => go(cur - 1));
    document.getElementById('next').addEventListener('click', () => go(cur + 1));
    addEventListener('keydown', e => {
      if (e.target.matches('input')) return;
      if (e.key === 'ArrowLeft') go(cur + 1);
      if (e.key === 'ArrowRight') go(cur - 1);
    });
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting && e.intersectionRatio > .6) mark(slides.indexOf(e.target));
    }), { root: box, threshold: [.6] });
    slides.forEach(s => io.observe(s));
    mark(0);
  }

  /* ---------- ثقب أسود يبتلع الأجسام ---------- */
  const c = document.getElementById('bh');
  if (c) {
    const P = Array.from({ length: 9 }, (_, i) => ({ a: i * .7, r: 0, w: 0, k: i / 9 }));
    const spawn = (p, R) => { p.r = R * (.55 + Math.random() * .4); p.a = Math.random() * 6.28; p.k = Math.random(); };
    let init = false;
    sim(c, (s, dt) => {
      const { ctx, w, h } = s, m = Math.min(w, h), cx = w / 2, cy = h / 2, R0 = m * .5, hz = m * .045;
      if (!init) { P.forEach(p => spawn(p, R0)); init = true; }
      ctx.clearRect(0, 0, w, h);
      const mass = { x: cx, y: cy, s: m * .26, k: .9 };
      warpGrid(ctx, w, h, [mass], { step: w < 600 ? 26 : 30, color: 'rgba(126,232,250,.3)' });
      drawMass(ctx, mass, 'rgba(126,232,250,A)');
      for (const p of P) {
        const sp = 1.2 / Math.sqrt(Math.max(.05, p.r / R0));
        p.a += dt * sp; p.r -= dt * m * (.012 + .09 * Math.pow(1 - Math.min(1, p.r / R0), 2));
        if (p.r < hz) { spawn(p, R0); continue; }
        const x = cx + p.r * Math.cos(p.a), y = cy + p.r * Math.sin(p.a) * .78;
        const near = 1 - Math.min(1, p.r / R0);
        ctx.fillStyle = `rgba(255,${Math.round(255 - near * 140)},${Math.round(255 - near * 170)},1)`;
        ctx.beginPath(); ctx.arc(x, y, 3 + near * 2, 0, 6.2832); ctx.fill();
        const x2 = cx + p.r * Math.cos(p.a - .16 * sp), y2 = cy + p.r * Math.sin(p.a - .16 * sp) * .78;
        ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x2, y2); ctx.stroke();
      }
    });
  }
})();
;
(() => {
  const { sim } = SG;
  const c = document.getElementById('cigar');
  if (!c) return;
  const slider = document.getElementById('tau');
  const play = document.getElementById('tauPlay');
  const o = { st: document.getElementById('cg-stretch'), sq: document.getElementById('cg-squeeze'), v: document.getElementById('cg-vol'), t: document.getElementById('cg-tau') };
  let playing = !SG.REDUCED, hold = 0;
  play.textContent = playing ? 'إيقاف' : 'تشغيل';
  play.addEventListener('click', () => { playing = !playing; play.textContent = playing ? 'إيقاف' : 'تشغيل'; });
  const pts = [];
  for (const [r, n] of [[1, 56], [.66, 36], [.33, 18], [0, 1]])
    for (let i = 0; i < n; i++) pts.push([r * Math.cos(i / n * 6.2832), r * Math.sin(i / n * 6.2832)]);
  sim(c, (s, dt) => {
    const { ctx, w, h } = s;
    if (playing) {
      if (hold > 0) { hold -= dt; if (hold <= 0) slider.value = 0; }
      else {
        slider.value = Math.min(1, +slider.value + dt * .1);
        if (+slider.value >= 1) hold = 1.2;
      }
    }
    const u = +slider.value, tau = Math.pow(10, -2.6 * u);
    const stretch = Math.pow(tau, -1 / 3), squeeze = Math.pow(tau, 2 / 3);
    o.st.textContent = '×' + stretch.toFixed(2);
    o.sq.textContent = '×' + squeeze.toFixed(3);
    o.v.textContent = '×' + tau.toFixed(3);
    o.t.textContent = (tau * 100).toFixed(1) + '%';
    ctx.clearRect(0, 0, w, h);
    const cx = w / 2, cy = h / 2, R0 = Math.min(w, h) * .2;
    const sc = Math.min(1, (w * .44) / (R0 * stretch));
    ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.setLineDash([4, 6]);
    ctx.beginPath(); ctx.arc(cx, cy, R0, 0, 6.2832); ctx.stroke(); ctx.setLineDash([]);
    ctx.beginPath(); ctx.moveTo(0, cy); ctx.lineTo(w, cy); ctx.strokeStyle = 'rgba(255,255,255,.07)'; ctx.stroke();
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R0 * stretch * sc * 1.1);
    g.addColorStop(0, 'rgba(255,90,110,.28)'); g.addColorStop(1, 'rgba(255,90,110,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(cx, cy, R0 * stretch * sc * 1.1, Math.max(6, R0 * squeeze * sc * 2.2), 0, 0, 6.2832); ctx.fill();
    ctx.fillStyle = '#ff8a98';
    for (const [px, py] of pts) {
      ctx.beginPath();
      ctx.arc(cx + px * R0 * stretch * sc, cy + py * R0 * squeeze * sc, 2.4, 0, 6.2832);
      ctx.fill();
    }
  });
})();
;
(() => {
  const { sim } = SG;

  /* ---------- حلقة كير ثلاثية الأبعاد (M = 1) ---------- */
  const c = document.getElementById('kerr');
  if (c) {
    const sl = document.getElementById('spin');
    const o = { a: document.getElementById('k-a'), rp: document.getElementById('k-rp'), re: document.getElementById('k-re'), ring: document.getElementById('k-ring') };
    let yaw = 0, pitch = .5, ty = 0, tp = .5, auto = 0;
    sim(c, (s, dt) => {
      const { ctx, w, h } = s;
      const a = +sl.value;
      const rp = 1 + Math.sqrt(1 - a * a);
      o.a.textContent = a.toFixed(2); o.rp.textContent = rp.toFixed(3);
      o.re.textContent = Math.sqrt(rp * rp + a * a).toFixed(3); o.ring.textContent = a.toFixed(2);
      auto += dt * .25;
      if (s.mouse.in) { ty = (s.mouse.x / w - .5) * 5; tp = .12 + (s.mouse.y / h) * 1.25; }
      else { ty = auto; tp = .5 + .12 * Math.sin(s.t * .5); }
      const k = Math.min(1, dt * 4);
      yaw += (ty - yaw) * k; pitch += (tp - pitch) * k;
      const S = Math.min(w, h) * .19, cx = w / 2, cy = h / 2;
      const cy1 = Math.cos(yaw), sy1 = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
      const proj = (x, y, z) => {
        const x1 = x * cy1 - y * sy1, y1 = x * sy1 + y * cy1;
        const up = z * cp + y1 * sp, dep = y1 * cp - z * sp, f = 1 / (1 - dep * .06);
        return [cx + x1 * S * f, cy - up * S * f, dep];
      };
      ctx.clearRect(0, 0, w, h);
      const surface = (rf, n, col, lw) => {
        ctx.strokeStyle = col; ctx.lineWidth = lw;
        for (let m = 0; m < n; m++) {
          const ph = m / n * 6.2832;
          ctx.beginPath();
          for (let i = 0; i <= 40; i++) {
            const th = i / 40 * Math.PI, r = rf(th), rho = Math.sqrt(r * r + a * a) * Math.sin(th);
            const p = proj(rho * Math.cos(ph), rho * Math.sin(ph), r * Math.cos(th));
            i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]);
          }
          ctx.stroke();
        }
      };
      surface(th => 1 + Math.sqrt(1 - a * a * Math.cos(th) ** 2), 8, 'rgba(255,181,71,.2)', 1);
      surface(() => rp, 10, 'rgba(76,201,240,.42)', 1);
      /* الحلقة */
      const N = 120;
      for (let i = 0; i < N; i++) {
        const t0 = i / N * 6.2832, t1 = (i + 1) / N * 6.2832;
        const p0 = proj(a * Math.cos(t0), a * Math.sin(t0), 0), p1 = proj(a * Math.cos(t1), a * Math.sin(t1), 0);
        const al = .45 + .55 * (1 - (p0[2] / (a + .001) + 1) / 2);
        ctx.strokeStyle = 'rgba(255,255,255,' + Math.max(.25, al).toFixed(2) + ')';
        ctx.lineWidth = 3.2;
        ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke();
      }
      ctx.shadowColor = '#4cc9f0'; ctx.shadowBlur = 14; ctx.fillStyle = '#fff';
      for (let i = 0; i < 6; i++) {
        const t = s.t * (1.2 + a * 2) + i * 1.0472, p = proj(a * Math.cos(t), a * Math.sin(t), 0);
        ctx.beginPath(); ctx.arc(p[0], p[1], 3.4, 0, 6.2832); ctx.fill();
      }
      ctx.shadowBlur = 0;
    });
  }

  /* ---------- توازن الحلقة (فورتون) ---------- */
  const v = document.getElementById('vorton');
  if (v) {
    const sl = document.getElementById('vel');
    const out = document.getElementById('vel-o');
    const msg = document.getElementById('vel-msg');
    const rst = document.getElementById('vel-reset');
    const TU = .36;
    let R = 0, ang = 0, wait = 0;
    rst.addEventListener('click', () => { R = 0; });
    const arrow = (ctx, x, y, dx, dy, col) => {
      const L = Math.hypot(dx, dy); if (L < 2) return;
      const ux = dx / L, uy = dy / L;
      ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + dx, y + dy); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + dx, y + dy);
      ctx.lineTo(x + dx - ux * 9 - uy * 5, y + dy - uy * 9 + ux * 5);
      ctx.lineTo(x + dx - ux * 9 + uy * 5, y + dy - uy * 9 - ux * 5); ctx.fill();
    };
    sim(v, (s, dt) => {
      const { ctx, w, h } = s, m = Math.min(w, h);
      const vel = +sl.value, v2 = vel * vel, d = v2 - TU;
      out.textContent = vel.toFixed(2) + ' c';
      if (!R) R = m * .27;
      if (wait > 0) { wait -= dt; if (wait <= 0) R = m * .27; }
      else {
        R += d * m * .45 * dt;
        if (R < m * .06 || R > m * .46) wait = 1;
      }
      msg.textContent = Math.abs(d) < .012 ? 'متوازنة: الشدّ للداخل = الاندفاع للخارج' : (d < 0 ? 'الشدّ أقوى: الحلقة تنكمش' : 'الاندفاع أقوى: الحلقة تتمدد');
      ang += vel * 2.4 * dt;
      ctx.clearRect(0, 0, w, h);
      const cx = w / 2, cy = h / 2;
      ctx.strokeStyle = 'rgba(76,201,240,.55)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.2832); ctx.stroke();
      ctx.fillStyle = '#fff';
      for (let i = 0; i < 14; i++) {
        const t = ang + i / 14 * 6.2832;
        ctx.beginPath(); ctx.arc(cx + R * Math.cos(t), cy + R * Math.sin(t), 4, 0, 6.2832); ctx.fill();
      }
      const L = m * .3;
      for (let i = 0; i < 4; i++) {
        const t = i * 1.5708 + .785, x = cx + R * Math.cos(t), y = cy + R * Math.sin(t);
        arrow(ctx, x, y, -Math.cos(t) * TU * L, -Math.sin(t) * TU * L, '#ff5a6e');
        arrow(ctx, x, y, Math.cos(t) * v2 * L, Math.sin(t) * v2 * L, '#2ee6c5');
      }
    });
  }
})();

/* ---------- متى تصبح الحلقة ثقبًا أسود؟ ---------- */
(() => {
  const { sim } = SG;
  const c = document.getElementById('rh');
  if (!c) return;
  const $ = id => document.getElementById(id);
  const wS = $('rh-w'), sS = $('rh-s');
  const N = 14, ph = Array.from({ length: N }, (_, i) => i / N);
  sim(c, (s, dt) => {
    const { ctx, w, h } = s, m = Math.min(w, h), cx = w / 2, cy = h / 2;
    const wt = +wS.value, R = +sS.value * m, Rs = R * wt, Rmax = m * .49;
    const trapped = wt >= 1;
    $('rh-w-o').textContent = wt.toFixed(2) + '×';
    $('rh-s-o').textContent = Math.round(+sS.value * 100) + '%';
    $('rh-ratio').textContent = wt.toFixed(2);
    $('rh-msg').textContent = trapped ? 'ثقب أسود: الحلقة صارت داخل أفقها والضوء لا يخرج' : (wt > .85 ? 'قريبة جدًا من العتبة' : 'ما زالت حلقة عادية: الضوء يخرج');
    $('rh-msg').style.color = trapped ? '#ff7a8a' : '#4cc9f0';
    ctx.clearRect(0, 0, w, h);
    if (trapped) {
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Rs * 1.5);
      g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(.62, 'rgba(0,0,0,.95)'); g.addColorStop(1, 'rgba(255,90,110,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, Rs * 1.5, 0, 6.2832); ctx.fill();
    }
    ctx.setLineDash([6, 6]); ctx.lineDashOffset = -s.t * 18;
    ctx.strokeStyle = trapped ? 'rgba(255,90,110,.95)' : 'rgba(255,255,255,.35)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, Math.max(2, Rs), 0, 6.2832); ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = 'rgba(76,201,240,.9)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.2832); ctx.stroke();
    ctx.fillStyle = '#fff';
    for (let i = 0; i < 10; i++) {
      const t = s.t * 1.1 + i / 10 * 6.2832;
      ctx.beginPath(); ctx.arc(cx + R * Math.cos(t), cy + R * Math.sin(t), 3.2, 0, 6.2832); ctx.fill();
    }
    ctx.shadowColor = '#ffd166'; ctx.shadowBlur = 10; ctx.fillStyle = '#ffd166';
    for (let i = 0; i < N; i++) {
      ph[i] = (ph[i] + dt * .22) % 1;
      const a = i / N * 6.2832 + .2, p = ph[i];
      let r, al = 1;
      if (trapped) { r = R + (Rs - R) * (.5 - .5 * Math.cos(p * 6.2832)); }
      else { r = R + p * (Rmax - R); al = 1 - p * .7; }
      ctx.globalAlpha = Math.max(.15, al);
      ctx.beginPath(); ctx.arc(cx + r * Math.cos(a), cy + r * Math.sin(a), 3, 0, 6.2832); ctx.fill();
    }
    ctx.globalAlpha = 1; ctx.shadowBlur = 0;
  });
})();
;
(() => {
  const { sim, sci, dur } = SG;
  const $ = id => document.getElementById(id);
  const ACC = '#f15bb5';

  /* ---------- 1) الكتلة والأفق والزمن ---------- */
  const lm = $('lm');
  if (lm) {
    const lr = $('lr');
    const upd = () => {
      const M = Math.pow(10, +lm.value);
      $('lm-o').textContent = sci(M, 2) + ' M☉';
      $('o-rs').textContent = sci(2.9532 * M, 2) + ' km';
      $('o-tau').textContent = dur(1.5474e-5 * M);
      if (lr) {
        const R = Math.pow(10, +lr.value);
        $('lr-o').textContent = sci(R, 2) + ' km';
        $('o-mneed').textContent = sci(R / 2.9532, 2) + ' M☉';
      }
    };
    lm.addEventListener('input', upd); if (lr) lr.addEventListener('input', upd);
    document.querySelectorAll('button[data-m]:not([data-l])').forEach(b => b.addEventListener('click', () => { lm.value = b.dataset.m; upd(); }));
    upd();
  }

  /* ---------- 2) هايوارد مقابل شفارتسشيلد ---------- */
  const cf = $('hf'), ck = $('hk');
  if (cf && ck) {
    const sl = $('ell');
    const f = (r, l) => 1 - 2 * r * r / (r * r * r + 2 * l * l);
    const K = (r, l) => {
      const h = Math.min(1e-3, r * .05);
      const d1 = (f(r + h, l) - f(r - h, l)) / (2 * h), d2 = (f(r + h, l) - 2 * f(r, l) + f(r - h, l)) / (h * h), q = 1 - f(r, l);
      return d2 * d2 + 4 * d1 * d1 / (r * r) + 4 * q * q / Math.pow(r, 4);
    };
    const horizons = l => {
      const g = r => r * r * r - 2 * r * r + 2 * l * l, res = [];
      let prev = g(.0005), pr = .0005;
      for (let r = .002; r <= 3; r += .002) {
        const cur = g(r);
        if (prev * cur < 0) {
          let a = pr, b = r;
          for (let i = 0; i < 50; i++) { const m = (a + b) / 2; (g(a) * g(m) <= 0) ? b = m : a = m; }
          res.push((a + b) / 2);
        }
        prev = cur; pr = r;
      }
      return res;
    };
    const axes = (ctx, w, h, pad, labels) => {
      ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = 1; ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.font = '12px JetBrains Mono, monospace';
      ctx.strokeRect(pad.l, pad.t, w - pad.l - pad.r, h - pad.t - pad.b);
      for (const [x, y, t, al] of labels) { ctx.textAlign = al || 'center'; ctx.fillText(t, x, y); }
    };
    const draw = () => {
      const l = +sl.value, hz = horizons(l);
      $('ell-o').textContent = l.toFixed(2) + ' M';
      $('o-hp').textContent = hz.length ? hz[hz.length - 1].toFixed(3) + ' M' : 'لا أفق';
      $('o-hm').textContent = hz.length > 1 ? hz[0].toFixed(3) + ' M' : '—';
      $('o-kc').textContent = sci(24 / Math.pow(l, 4), 2);
    };
    const s1 = sim(cf, s => {
      const { ctx, w, h } = s, p = { l: 38, r: 12, t: 14, b: 30 };
      ctx.clearRect(0, 0, w, h);
      const l = +sl.value, X = r => p.l + r / 3 * (w - p.l - p.r), Y = v => p.t + (1.2 - v) / 3.2 * (h - p.t - p.b);
      ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.moveTo(p.l, Y(0)); ctx.lineTo(w - p.r, Y(0)); ctx.stroke();
      const line = (fn, col, lw) => {
        ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath();
        let first = true;
        for (let i = 0; i <= 300; i++) {
          const r = .02 + i / 300 * 2.98, v = Math.max(-2, fn(r));
          const px = X(r), py = Y(v);
          first ? ctx.moveTo(px, py) : ctx.lineTo(px, py); first = false;
        }
        ctx.stroke();
      };
      line(r => 1 - 2 / r, 'rgba(255,90,110,.9)', 2);
      line(r => f(r, l), ACC, 2.5);
      for (const r of horizons(l)) {
        ctx.setLineDash([3, 4]); ctx.strokeStyle = 'rgba(255,255,255,.4)';
        ctx.beginPath(); ctx.moveTo(X(r), p.t); ctx.lineTo(X(r), h - p.b); ctx.stroke(); ctx.setLineDash([]);
      }
      axes(ctx, w, h, p, [[X(0), h - 12, '0'], [X(1.5), h - 12, 'r / M'], [X(3), h - 12, '3'], [p.l - 6, Y(0) + 4, '0', 'right'], [p.l - 6, Y(1) + 4, '1', 'right'], [p.l - 6, Y(-2) + 4, '-2', 'right'], [w - p.r - 6, p.t + 14, 'f(r)', 'right']]);
      ctx.textAlign = 'start'; ctx.fillStyle = ACC; ctx.fillText('هايوارد', p.l + 8, p.t + 16);
      ctx.fillStyle = '#ff7a8a'; ctx.fillText('شفارتسشيلد', p.l + 8, p.t + 32);
    }, { static: true });
    const s2 = sim(ck, s => {
      const { ctx, w, h } = s, p = { l: 38, r: 12, t: 14, b: 30 };
      ctx.clearRect(0, 0, w, h);
      const l = +sl.value, X = r => p.l + r / 3 * (w - p.l - p.r), Y = v => p.t + (8 - Math.min(8, Math.max(-1, v))) / 9 * (h - p.t - p.b);
      const line = (fn, col, lw) => {
        ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath();
        for (let i = 0; i <= 300; i++) {
          const r = .03 + i / 300 * 2.97, py = Y(Math.log10(fn(r)));
          i ? ctx.lineTo(X(r), py) : ctx.moveTo(X(r), py);
        }
        ctx.stroke();
      };
      line(r => 48 / Math.pow(r, 6), 'rgba(255,90,110,.9)', 2);
      line(r => K(r, l), ACC, 2.5);
      axes(ctx, w, h, p, [[X(0), h - 12, '0'], [X(1.5), h - 12, 'r / M'], [X(3), h - 12, '3'], [p.l - 6, Y(0) + 4, '10⁰', 'right'], [p.l - 6, Y(4) + 4, '10⁴', 'right'], [p.l - 6, Y(8) + 4, '10⁸', 'right'], [w - p.r - 6, p.t + 14, 'الانحناء K', 'right']]);
    }, { static: true });
    sl.addEventListener('input', () => { draw(); s1.invalidate(); s2.invalidate(); });
    draw();
  }

  /* ---------- 3) شرط الطاقة الصفري ---------- */
  const cn = $('nec');
  if (cn) {
    const rt = $('tu'), vv = $('vv'), eqb = $('nec-eq');
    const g = (n, v, T) => Math.pow(1 - v * n, 2) - T * Math.pow(n - v, 2);
    const msg = $('nec-msg');
    const st = sim(cn, s => {
      const { ctx, w, h } = s, p = { l: 40, r: 12, t: 14, b: 28 };
      const T = +rt.value, v = +vv.value;
      $('tu-o').textContent = T.toFixed(2); $('vv-o').textContent = v.toFixed(2) + ' c';
      let lo = 0, hi = 0;
      for (let i = 0; i <= 200; i++) { const y = g(-1 + i / 100, v, T); lo = Math.min(lo, y); hi = Math.max(hi, y); }
      hi = Math.max(hi, .5); lo = Math.min(lo, -.2);
      const X = n => p.l + (n + 1) / 2 * (w - p.l - p.r), Y = y => p.t + (hi - y) / (hi - lo) * (h - p.t - p.b);
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(255,90,110,.18)'; ctx.fillRect(p.l, Y(0), w - p.l - p.r, h - p.b - Y(0));
      ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.beginPath(); ctx.moveTo(p.l, Y(0)); ctx.lineTo(w - p.r, Y(0)); ctx.stroke();
      ctx.strokeStyle = ACC; ctx.lineWidth = 2.5; ctx.beginPath();
      for (let i = 0; i <= 200; i++) { const n = -1 + i / 100, y = g(n, v, T); i ? ctx.lineTo(X(n), Y(y)) : ctx.moveTo(X(n), Y(y)); }
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = 1; ctx.strokeRect(p.l, p.t, w - p.l - p.r, h - p.t - p.b);
      ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.font = '12px JetBrains Mono, monospace'; ctx.textAlign = 'center';
      ctx.fillText('-1', X(-1), h - 8); ctx.fillText('اتجاه الشعاع n', X(0), h - 8); ctx.fillText('+1', X(1), h - 8);
      ctx.textAlign = 'right'; ctx.fillText('0', p.l - 6, Y(0) + 4);
      const bad = lo < -1e-9 && Math.min(...Array.from({ length: 201 }, (_, i) => g(-1 + i / 100, v, T))) < -1e-9;
      msg.textContent = bad ? 'شرط الطاقة الصفري منتهك: توجد اتجاهات تعطي طاقة سالبة (المنطقة الحمراء)' : 'شرط الطاقة الصفري محقق في كل الاتجاهات';
      msg.style.color = bad ? '#ff7a8a' : '#b5f23d';
    }, { static: true });
    const inv = () => st.invalidate();
    rt.addEventListener('input', inv); vv.addEventListener('input', inv);
    eqb.addEventListener('click', () => {
      const T = +rt.value;
      if (T >= 1) { msg.textContent = 'عند T ≥ U لا يوجد توازن: يلزم v ≥ 1'; msg.style.color = '#ffb547'; return; }
      vv.value = Math.sqrt(T).toFixed(2); inv();
    });
  }
})();
;
/* صفحة الرحلة: الحدود والعدّادات، كشف النتائج، وأدوات الخطوات 4 و7 و8 و9 */
(() => {
  if (!document.getElementById('roadmap')) return;
  const { sim, STEPS, REDUCED } = SG;
  const $ = id => document.getElementById(id);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const COL = { ok: '#3ddc97', warn: '#ffb547', open: '#ff5a6e' };
  const steps = $$('.step[data-step]');

  /* ---------- خريطة الطريق ---------- */
  const rm = $('roadmap');
  const paintRoad = () => $$('a', rm).forEach(a => {
    const n = +a.dataset.n;
    a.className = SG.isVisited(n) ? STEPS[n - 1].s : '';
  });
  rm.innerHTML = STEPS.map((s, i) => `<a href="#s${i + 1}" data-n="${i + 1}"><i>${i + 1}</i>${s.t}</a>`).join('');
  paintRoad();

  /* ---------- أشرطة الحد ---------- */
  const g7 = { v: 0 }, g9 = { v: -79 };
  const live = {
    vel: () => +$('vel').value,
    tu: () => +$('tu').value,
    rh: () => parseFloat($('rh-ratio').textContent),
    g7: () => g7.v,
    g9: () => g9.v
  };
  const gauges = $$('.gauge').map(el => {
    const d = el.dataset, min = +d.min, max = +d.max, z1 = +d.z1, z2 = +d.z2;
    const pct = v => Math.max(0, Math.min(100, (v - min) / (max - min) * 100));
    el.innerHTML = '<div class="gl"><span></span><b></b></div><div class="gtrack"><div class="gzone"></div><div class="gmark"></div></div><div class="gscale"><span></span><span></span></div>';
    el.querySelector('.gl span').textContent = d.label;
    const fmt = v => d.fmt === 'log' ? '10^' + v.toFixed(1) : (Math.abs(v) < 10 ? v.toFixed(2) : v.toFixed(1));
    const sc = el.querySelectorAll('.gscale span');
    sc[0].textContent = fmt(min); sc[1].textContent = fmt(max);
    const z = el.querySelector('.gzone'); z.style.left = pct(z1) + '%'; z.style.width = Math.max(1.2, pct(z2) - pct(z1)) + '%';
    const mk = el.querySelector('.gmark'), val = el.querySelector('.gl b');
    const set = v => { mk.style.left = pct(v) + '%'; mk.classList.toggle('in', v >= z1 && v <= z2); val.textContent = fmt(v); };
    const g = { el, mk, set, live: live[d.live], stat: d.val !== undefined ? +d.val : null };
    if (g.live) mk.classList.add('on');
    return g;
  });
  setInterval(() => {
    for (const g of gauges) if (g.live && !document.hidden) { const v = g.live(); if (isFinite(v)) g.set(v); }
  }, 150);

  /* ---------- الكشف ---------- */
  function reveal(step, instant) {
    if (step.classList.contains('done')) return;
    step.classList.add('done');
    const n = +step.dataset.step, st = step.dataset.status;
    step.style.setProperty('--sc', COL[st]);
    const out = step.querySelector('.outcome'), btn = step.querySelector('.reveal');
    const lis = $$('.checks li', step);
    lis.forEach((li, i) => setTimeout(() => { li.classList.add('done', li.dataset.s); }, instant || REDUCED ? 0 : 350 + i * 380));
    const open = () => { out.classList.add('shown'); SG.visit(n); paintRoad(); };
    if (instant || REDUCED) open(); else setTimeout(open, 350 + lis.length * 380);
    step.querySelectorAll('.gauge').forEach(el => {
      const g = gauges.find(x => x.el === el);
      if (g && g.stat !== null) { g.set(g.stat); g.mk.classList.add('on'); }
    });
    if (btn) { btn.disabled = true; btn.textContent = 'تم الكشف'; btn.classList.remove('primary'); }
  }
  steps.forEach(s => {
    const b = s.querySelector('.reveal');
    if (b) b.addEventListener('click', () => reveal(s));
    if (SG.isVisited(+s.dataset.step)) reveal(s, true);
  });
  $('revealAll').addEventListener('click', () => { steps.forEach((s, i) => setTimeout(() => reveal(s), i * 250)); });

  /* ---------- الخطوة الحالية ---------- */
  const io = new IntersectionObserver(es => {
    es.forEach(e => { if (e.isIntersecting) SG.setCurrent(+e.target.dataset.step); });
  }, { rootMargin: '-35% 0px -55% 0px' });
  steps.forEach(s => io.observe(s));
  new IntersectionObserver(es => { if (es[0].isIntersecting) SG.setCurrent(0); }, { rootMargin: '-35% 0px -55% 0px' }).observe($('basics'));

  /* ---------- الخطوة 4: شروط مبرهنة بنروز ---------- */
  const pa = $('pen-a'), pb = $('pen-b'), po = $('pen-out');
  const pen = () => {
    const a = pa.checked, b = pb.checked;
    po.textContent = a && b ? 'النتيجة: التفرد حتمي. المسارات تنتهي، ولا مخرج.'
      : !a ? 'المبرهنة لا تنطبق، لكن الثمن مادة بطاقة سالبة غير مقبولة فيزيائيًا. هذا ليس مخرجنا.'
      : 'المبرهنة لا تنطبق لأن «سطح كوشي» مفقود. هذا هو المخرج الذي نفحصه: يحدث عند الأفق الداخلي، وهو ما سنبحث فيه (وقد توجد مخارج أخرى).';
  };
  pa.addEventListener('change', pen); pb.addEventListener('change', pen); pen();

  /* ---------- الخطوة 7: القلب والحلقة ---------- */
  const lr7 = $('lr7'), lr7o = $('lr7-o');
  const upd7 = () => { const r = +lr7.value; lr7o.textContent = r.toFixed(2); g7.v = 1 / (r * r); };
  lr7.addEventListener('input', upd7); upd7();
  const mc = $('match');
  const st7 = sim(mc, (s, dt) => {
    const { ctx, w, h, t } = s, cx = w / 2, cy = h / 2, R = Math.min(w, h) * .3, l = R * +lr7.value;
    ctx.clearRect(0, 0, w, h);
    const grd = ctx.createRadialGradient(cx, cy, 0, cx, cy, l);
    grd.addColorStop(0, 'rgba(241,91,181,.55)'); grd.addColorStop(1, 'rgba(241,91,181,.06)');
    ctx.fillStyle = grd; ctx.beginPath(); ctx.arc(cx, cy, l, 0, 6.2832); ctx.fill();
    ctx.strokeStyle = '#f15bb5'; ctx.lineWidth = 2; ctx.setLineDash([6, 6]); ctx.lineDashOffset = -t * 12; ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = '#4cc9f0'; ctx.lineWidth = 4; ctx.shadowColor = '#4cc9f0'; ctx.shadowBlur = 16;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.2832); ctx.stroke(); ctx.shadowBlur = 0;
    for (let i = 0; i < 24; i++) { const a = i / 24 * 6.2832 + t * .6; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx + R * Math.cos(a), cy + R * Math.sin(a), 2.5, 0, 6.2832); ctx.fill(); }
    ctx.fillStyle = '#4cc9f0'; ctx.font = '600 13px Cairo,sans-serif'; ctx.textAlign = 'center'; ctx.fillText('الحلقة R', cx, cy - R - 10);
    ctx.fillStyle = '#f15bb5'; ctx.fillText('القلب ℓ', cx, cy + (l > R ? l : R) + 20);
  });

  /* ---------- الخطوة 8: اهتزاز الحلقة ---------- */
  const mm = $('md-m'), ma = $('md-a');
  let gro = 0, amp = 1;
  $$('.chip[data-g]').forEach(b => b.addEventListener('click', () => {
    gro = +b.dataset.g; amp = 1;
    $$('.chip[data-g]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  }));
  const mod = () => { $('md-m-o').textContent = mm.value; $('md-a-o').textContent = (+ma.value).toFixed(2); };
  mm.addEventListener('input', mod); ma.addEventListener('input', mod); mod();
  sim($('modes'), (s, dt) => {
    const { ctx, w, h, t } = s, cx = w / 2, cy = h / 2, R = Math.min(w, h) * .32, m = +mm.value;
    amp = gro < 0 ? Math.max(0, amp - dt * .15) : gro > 0 ? Math.min(3.2, amp + dt * .25) : 1;
    if (gro > 0 && amp >= 3.2) amp = 1;
    if (gro < 0 && amp <= 0) amp = 1;
    const a = +ma.value * amp;
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(255,255,255,.2)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.2832); ctx.stroke();
    const col = a > .2 ? '#ff5a6e' : a > .1 ? '#ffb547' : '#3ddc97';
    ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.shadowColor = col; ctx.shadowBlur = 14; ctx.beginPath();
    for (let i = 0; i <= 200; i++) {
      const th = i / 200 * 6.2832, r = R * (1 + a * Math.cos(m * th - t * 1.6));
      const x = cx + r * Math.cos(th), y = cy + r * Math.sin(th);
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.closePath(); ctx.stroke(); ctx.shadowBlur = 0;
    ctx.fillStyle = col; ctx.font = '600 13px Cairo,sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(a > .2 ? 'السعة كبيرة: الحلقة تتفكك' : a > .1 ? 'السعة تكبر' : 'السعة صغيرة: مستقرة', cx, h - 12);
  });

  /* ---------- الخطوة 9: حاسبة الرصد ---------- */
  const l9 = $('l9'), m9 = $('m9');
  const upd9 = () => {
    const L = +l9.value, Mlog = +m9.value;
    const geo = Math.log10(1476.6) + Mlog;           /* log10 M بالأمتار */
    const rel = 2 * L - 2 * geo - Math.log10(4);      /* log10(ℓ²/4M²) */
    g9.v = Math.max(-80, rel);
    $('l9-o').textContent = '10^' + L.toFixed(1) + ' m';
    $('m9-o').textContent = '10^' + Mlog.toFixed(2) + ' M☉';
    $('o-rel').textContent = '≈ 10^' + rel.toFixed(1);
    $('o-obs').textContent = rel >= -2 ? 'نعم، ضمن دقة اليوم' : rel >= -6 ? 'ليس بعد (يحتاج دقة أعلى)' : 'لا، مستحيل عمليًا';
  };
  l9.addEventListener('input', upd9); m9.addEventListener('input', upd9); upd9();
  $$('button[data-l]').forEach(b => b.addEventListener('click', () => { l9.value = b.dataset.l; m9.value = b.dataset.m; upd9(); }));


  /* ---------- اختبار قصير بعد كل خطوة (يظهر بطلبك فقط) ---------- */
  const QZ = {
    1: [['ماذا يعني «التفرد» في التعريف الرياضي؟', ['نقطة صغيرة جدًا في المركز', 'نهاية مسارات الجسيمات الساقطة بعد زمن منتهٍ', 'جسم صلب كثيف'], 1], ['في ثقب كير الدوّار، التفرد على شكل…', ['نقطة', 'كرة', 'حلقة'], 2]],
    2: [['ما الذي يتوازن عندما تقف الحلقة؟', ['الشدّ الداخلي مع اندفاع التيار', 'الحرارة مع الضوء', 'الجاذبية مع الضغط الجوي'], 0], ['سرعة التيار المطلوبة تساوي…', ['سرعة الضوء', '√(T/U) من سرعة الضوء', 'صفر'], 1]],
    3: [['ماذا تعني «مادة عادية» هنا؟', ['طاقتها كما يراها أي شعاع ضوء لا تنزل تحت الصفر', 'ليست ساخنة', 'لا تدور'], 0], ['الشرط الضروري على T و U هو…', ['T ≥ 2U', 'U ≥ T', 'لا يوجد شرط'], 1]],
    4: [['هل تنجينا المادة العادية من مبرهنة بنروز؟', ['نعم تمامًا', 'لا، المبرهنة تنطبق عليها', 'المبرهنة لا تتعلق بالمادة'], 1], ['أي شرط نفحص كسره في فكرتنا؟', ['سطح كوشي', 'قانون حفظ الطاقة', 'ثبات سرعة الضوء'], 0]],
    5: [['هل تتغير عتبة الثقب الأسود للحلقة إذا غيّرنا حجمها؟', ['نعم، تكبر مع الحجم', 'لا، الشدّ المطلوب ثابت', 'تصغر مع الحجم'], 1], ['ما حالة هذا الرقم؟', ['برهان كامل', 'تقدير يعتمد على تخمين الطوق', 'تجربة مخبرية'], 1]],
    6: [['ما أعلى انحناء في قلب هايوارد؟', ['لانهائي', '24/ℓ⁴', 'صفر'], 1], ['كم أفقًا في نموذج هايوارد عندما يكون ℓ صغيرًا؟', ['أفق واحد', 'أفقان', 'لا أفق'], 1]],
    7: [['عند أي حجم تتساوى كثافة القلب وكثافة الحلقة؟', ['ℓ = R', 'ℓ = 2R', 'ℓ = 0'], 0], ['هل هذا اشتقاق من نظرية أعمق؟', ['نعم', 'لا، هو تطابق في الصيغ'], 1]],
    8: [['ما حالة سؤال استقرار الحلقة؟', ['محسوم بالإيجاب', 'مفتوح', 'محسوم بالسلب'], 1], ['ما الظاهرة التي تهدد الأفق الداخلي في الثقوب المشحونة والدوّارة؟', ['تضخم الكتلة', 'التبريد', 'الانكماش الحراري'], 0]],
    9: [['لو كان ℓ بطول بلانك، هل يُرصد الأثر على الأفق؟', ['نعم بسهولة', 'لا، الإزاحة بحدود 10⁻⁷⁹'], 1], ['ما الذي يجعل الفكرة علمية هنا؟', ['أنها لا تُختبر أبدًا', 'أنها تعطي تنبؤًا صريحًا يمكن دحضه'], 1]]
  };
  const BK = 'sg-badges';
  const badges = (() => { try { return new Set(JSON.parse(localStorage.getItem(BK) || '[]')); } catch (e) { return new Set(); } })();
  const saveB = () => { try { localStorage.setItem(BK, JSON.stringify([...badges])); } catch (e) { /* لا تخزين */ } };
  const paintBadges = () => {
    steps.forEach(s => s.querySelector('.sno').classList.toggle('star', badges.has(+s.dataset.step)));
    const bi = $('badgeinfo'); if (bi) bi.textContent = badges.size ? 'شارات الاختبار: ' + badges.size + '/9' : '';
  };
  const shuffle = a => { const r = a.map((x, i) => [x, i]); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
  /* نجمة تدور في وسط الشاشة ثم تطير إلى عدّاد النجوم */
  let sui = null;
  const ui = () => {
    if (sui) return sui;
    sui = document.createElement('div'); sui.className = 'starui'; sui.setAttribute('role', 'status');
    sui.innerHTML = '<span class="si">★</span><b>0</b><small>/9</small>'; document.body.append(sui); return sui;
  };
  let hideT = 0;
  function starFly() {
    const u = ui(), num = u.querySelector('b'); num.textContent = badges.size - 1;
    u.classList.add('on'); clearTimeout(hideT);
    const done = () => { num.textContent = badges.size; u.classList.remove('bump'); void u.offsetWidth; u.classList.add('bump'); hideT = setTimeout(() => u.classList.remove('on'), 3800); };
    if (REDUCED || !Element.prototype.animate) { done(); return; }
    const s = document.createElement('div'); s.className = 'flystar'; s.textContent = '★'; document.body.append(s);
    const tr = u.querySelector('.si').getBoundingClientRect();
    const dx = tr.left + tr.width / 2 - innerWidth / 2, dy = tr.top + tr.height / 2 - innerHeight / 2;
    s.animate([
      { transform: 'translate(-50%,-50%) scale(0) rotate(0deg)', opacity: 0 },
      { transform: 'translate(-50%,-50%) scale(1.5) rotate(200deg)', opacity: 1, offset: .35 },
      { transform: 'translate(-50%,-50%) scale(1.3) rotate(420deg)', opacity: 1, offset: .62 },
      { transform: 'translate(calc(-50% + ' + dx + 'px),calc(-50% + ' + dy + 'px)) scale(.28) rotate(720deg)', opacity: .95 }
    ], { duration: 1900, easing: 'cubic-bezier(.5,0,.3,1)' }).onfinish = () => { s.remove(); done(); };
  }
  function mountQuiz(step) {
    const n = +step.dataset.step, box = step.querySelector('.outcome .box');
    if (!box || box.querySelector('.quiz')) return;
    const wrap = document.createElement('div'); wrap.className = 'quiz';
    wrap.innerHTML = '<button class="btn" type="button">اختبر نفسك (سؤالان)</button>';
    box.append(wrap);
    wrap.querySelector('button').addEventListener('click', () => {
      let qi = 0, ok = 0;
      const ask = () => {
        const [q, opts, right] = QZ[n][qi];
        wrap.innerHTML = '<p class="qq"><span>' + (qi + 1) + ' / 2</span> ' + q + '</p><div class="opts"></div><p class="qf" aria-live="polite"></p>';
        const o = wrap.querySelector('.opts'), f = wrap.querySelector('.qf');
        shuffle(opts).forEach(([t, i]) => {
          const b = document.createElement('button'); b.type = 'button'; b.className = 'opt'; b.textContent = t;
          b.addEventListener('click', () => {
            if (o.dataset.done) return; o.dataset.done = 1;
            const good = i === right; if (good) ok++;
            b.classList.add(good ? 'good' : 'bad'); f.textContent = good ? 'صحيح' : 'ليس تمامًا: الجواب «' + opts[right] + '»';
            setTimeout(() => { qi++; if (qi < 2) ask(); else end(); }, good ? 900 : 1900);
          });
          o.append(b);
        });
      };
      const end = () => {
        if (ok === 2) { const fresh = !badges.has(n); badges.add(n); saveB(); paintBadges(); if (fresh) starFly(); }
        wrap.innerHTML = '<p class="qq">' + (ok === 2 ? 'ممتاز: حصلت على شارة هذه الخطوة.' : 'أجبت ' + ok + ' من 2. اقرأ النتيجة مرة أخرى وجرّب ثانية.') + '</p><button class="btn" type="button">' + (ok === 2 ? 'أعد الاختبار' : 'حاول ثانية') + '</button>';
        wrap.querySelector('button').addEventListener('click', () => { qi = 0; ok = 0; ask(); });
      };
      ask();
    });
  }
  steps.forEach(s => { new MutationObserver((m, ob) => { if (s.querySelector('.outcome.shown')) { mountQuiz(s); ob.disconnect(); } }).observe(s.querySelector('.outcome'), { attributes: true, attributeFilter: ['class'] }); if (s.querySelector('.outcome.shown')) mountQuiz(s); });
  paintBadges();

  /* ---------- مشهد السقوط ---------- */
  const fall = $('fall'), fc = $('fallc');
  if (fall && fc) {
    const ST = [
      [0, 'من بعيد', 'ثقب أسود ضخم. لا شيء غريب بعد.'],
      [.18, 'الأفق الخارجي', 'نقطة اللاعودة. لا تشعر بشيء، لكن الطريق للخلف أُغلق.'],
      [.46, 'بين الأفقين', 'الانحناء يشتد. في نموذجنا المنتظم يوجد أفق ثانٍ بالداخل.'],
      [.74, 'الأفق الداخلي', 'هنا أكبر شكوكنا: الاستقرار وتضخم الكتلة. لم نحسمه.'],
      [.88, 'القلب', 'انحناء كبير لكنه محدود (24/ℓ⁴)، لا لانهاية. هذا نموذج وليس مثبتًا.']
    ];
    let p = 0, shown = -1, fs = false, mp = 0;
    const stars = Array.from({ length: 120 }, () => ({ a: Math.random() * 6.2832, r: Math.random(), s: Math.random() * 1.4 + .4 }));
    const calc = () => { if (fs) { p = mp; return; } const r = fall.getBoundingClientRect(), H = Math.max(1, r.height - innerHeight); p = Math.max(0, Math.min(1, -r.top / H)); };
    const hud = () => {
      let k = 0; ST.forEach((s, i) => { if (p >= s[0]) k = i; });
      if (k !== shown) { shown = k; $('fall-t').textContent = ST[k][1]; $('fall-p').textContent = ST[k][2]; }
      $('fall-s').textContent = Math.round(p * 66) + ' ثانية';
    };
    const stf = sim(fc, s => {
      const { ctx, w, h } = s, cx = w / 2, cy = h / 2, diag = Math.hypot(w, h) / 2;
      ctx.clearRect(0, 0, w, h);
      const zoom = 1 + p * 5;
      for (const st of stars) {
        const r0 = st.r * diag, r1 = r0 * zoom, len = Math.min(r1 - r0, 40) * .6;
        const x = cx + Math.cos(st.a) * r1, y = cy + Math.sin(st.a) * r1;
        if (r1 > diag * 1.1) continue;
        ctx.strokeStyle = 'rgba(255,255,255,' + (.25 + st.r * .5) + ')'; ctx.lineWidth = st.s;
        ctx.beginPath(); ctx.moveTo(x - Math.cos(st.a) * len, y - Math.sin(st.a) * len); ctx.lineTo(x, y); ctx.stroke();
      }
      const ring = (pk, col, dash, lw) => {
        const r = diag * .5 * Math.exp((p - pk) * -6.5) * (pk < p ? 1 : 1);
        const rr = diag * .55 * Math.exp((pk - p) * -7);
        const R = Math.max(2, rr), a = Math.max(0, Math.min(1, 1.2 - Math.abs(Math.log(R / (diag * .55))) * .6));
        ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.setLineDash(dash);
        ctx.shadowColor = col; ctx.shadowBlur = 18; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.2832); ctx.stroke();
        ctx.shadowBlur = 0; ctx.setLineDash([]); ctx.globalAlpha = 1;
      };
      ring(.18, '#ff5a6e', [10, 8], 3); ring(.74, '#ffb547', [10, 8], 3);
      const core = Math.max(0, (p - .8) / .2), cr = 14 + core * diag * .35;
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, cr);
      g.addColorStop(0, 'rgba(241,91,181,' + (.25 + core * .75) + ')'); g.addColorStop(1, 'rgba(241,91,181,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, cr, 0, 6.2832); ctx.fill();
      if (p < .8) { ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(cx, cy, 12 + p * 20, 0, 6.2832); ctx.fill(); }
    }, { static: true });
    const onS = () => { calc(); hud(); stf.invalidate(); };
    const pin = fc.parentElement, fb = $('fall-fs'), fr = $('fall-r');
    const setP = v => { mp = Math.max(0, Math.min(1, v)); fr.value = mp; onS(); };
    const toggleFs = v => {
      if (v === fs) return;
      fs = v; pin.classList.toggle('fs', v); fb.setAttribute('aria-pressed', String(v)); fb.textContent = v ? 'خروج' : 'ملء الشاشة';
      document.body.classList.toggle('noscroll', v);
      if (v) { mp = p; fr.value = mp; try { if (pin.requestFullscreen) pin.requestFullscreen().catch(() => {}); } catch (e) { /* يكفي العرض الكامل داخل الصفحة */ } }
      else if (document.fullscreenElement) { try { document.exitFullscreen(); } catch (e) { /* تجاهل */ } }
      setTimeout(onS, 60);
    };
    fb.addEventListener('click', () => toggleFs(!fs));
    document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && fs) toggleFs(false); });
    fr.addEventListener('input', () => setP(+fr.value));
    pin.addEventListener('wheel', e => { if (!fs) return; e.preventDefault(); setP(mp + e.deltaY / 2200); }, { passive: false });
    let ty = null;
    pin.addEventListener('touchstart', e => { if (fs && !e.target.closest('input,button')) ty = e.touches[0].clientY; }, { passive: true });
    pin.addEventListener('touchmove', e => { if (!fs || ty === null) return; const y = e.touches[0].clientY; setP(mp + (ty - y) / (innerHeight * 1.6)); ty = y; e.preventDefault(); }, { passive: false });
    pin.addEventListener('touchend', () => { ty = null; });
    addEventListener('keydown', e => {
      if (!fs) return;
      if (e.key === 'Escape') toggleFs(false);
      else if (['ArrowDown', 'PageDown', ' ', 'ArrowLeft'].includes(e.key)) { e.preventDefault(); setP(mp + .04); }
      else if (['ArrowUp', 'PageUp', 'ArrowRight'].includes(e.key)) { e.preventDefault(); setP(mp - .04); }
    });
    addEventListener('scroll', () => requestAnimationFrame(onS), { passive: true }); addEventListener('resize', onS); onS();
  }

  /* ---------- بطاقة المشاركة ---------- */
  const sh = $('share');
  if (sh) sh.addEventListener('click', async () => {
    try { await document.fonts.ready; } catch (e) { /* تجاهل */ }
    const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d');
    x.fillStyle = '#07070d'; x.fillRect(0, 0, W, H);
    const g = x.createRadialGradient(W * .7, H * .15, 0, W * .7, H * .15, 900); g.addColorStop(0, 'rgba(255,143,90,.28)'); g.addColorStop(1, 'rgba(255,143,90,0)');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.direction = 'rtl'; x.textAlign = 'right';
    x.fillStyle = '#ff8f5a'; x.font = '700 34px Cairo,Tahoma,sans-serif'; x.fillText('ما وراء النقطة', W - 80, 120);
    x.fillStyle = '#ecebf5'; x.font = '900 84px Cairo,Tahoma,sans-serif'; x.fillText(SG.STEPS.every((_, i) => SG.isVisited(i + 1)) ? 'أنهيت رحلة' : 'أسير في رحلة', W - 80, 270); x.fillText('مركز الثقب الأسود', W - 80, 370);
    const vis = [...Array(9)].map((_, i) => SG.isVisited(i + 1));
    const cnt = { ok: 0, warn: 0, open: 0 }; vis.forEach((v, i) => { if (v) cnt[STEPS[i].s]++; });
    STEPS.forEach((st, i) => {
      const y = 470 + i * 78, col = vis[i] ? COL[st.s] : 'rgba(255,255,255,.14)';
      x.fillStyle = col; x.beginPath(); x.arc(W - 100, y, 22, 0, 6.2832); x.fill();
      x.fillStyle = vis[i] ? '#06060a' : '#8a88a5'; x.font = '800 24px Cairo,Tahoma,sans-serif'; x.textAlign = 'center'; x.fillText(String(i + 1), W - 100, y + 9);
      x.textAlign = 'right'; x.fillStyle = vis[i] ? '#ecebf5' : '#8a88a5'; x.font = '600 38px Cairo,Tahoma,sans-serif'; x.fillText(st.t, W - 150, y + 13);
      if (badges.has(i + 1)) { x.textAlign = 'left'; x.fillStyle = '#ffd36b'; x.font = '700 30px Cairo,Tahoma,sans-serif'; x.fillText('★', 90, y + 11); x.textAlign = 'right'; }
    });
    x.fillStyle = '#a3a1bd'; x.font = '600 34px Cairo,Tahoma,sans-serif';
    x.fillText(cnt.ok + ' اجتازت الحد · ' + cnt.warn + ' بشرط · ' + cnt.open + ' مفتوح', W - 80, 1235);
    x.fillStyle = '#6f6d8c'; x.font = '400 26px Cairo,Tahoma,sans-serif'; x.fillText('فكرة بحثية قيد الاختبار، وليست نظرية مثبتة', W - 80, 1290);
    c.toBlob(async blob => {
      if (!blob) return;
      const f = new File([blob], 'my-journey.png', { type: 'image/png' });
      try { if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: 'ما وراء النقطة' }); return; } } catch (e) { /* ألغى المشاركة */ }
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'my-journey.png'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    }, 'image/png');
  });

  /* ---------- الانتقال بحسب الرابط ---------- */
  if (location.hash) setTimeout(() => { const t = document.querySelector(location.hash); if (t) t.scrollIntoView(); }, 120);
})();
;
/* مستكشف الأشكال: خرزات ملونة بالانحناء + منحنى الانحناء */
(() => {
  const { sim } = SG;
  const c = document.getElementById('shp'), k = document.getElementById('kap');
  if (!c) return;
  const $ = id => document.getElementById(id);
  const N = 240;
  let shape = 'ring', d = +$('dist').value, geo = null;

  /* نقاط الشكل مغلقة، بطول محيط ثابت 2π ليكون التقارن عادلًا */
  function build() {
    let P = [];
    if (shape === 'ring') for (let i = 0; i < N; i++) { const t = i / N * 6.2832; P.push([Math.cos(t), Math.sin(t)]); }
    else if (shape === 'ellipse') { const b = 1 - .7 * d; for (let i = 0; i < N; i++) { const t = i / N * 6.2832; P.push([Math.cos(t), b * Math.sin(t)]); } }
    else if (shape === 'irregular') for (let i = 0; i < N; i++) { const t = i / N * 6.2832, r = 1 + d * (.32 * Math.sin(3 * t) + .22 * Math.cos(5 * t + 1) + .12 * Math.sin(7 * t)); P.push([r * Math.cos(t), r * Math.sin(t)]); }
    else if (shape === 'knot') for (let i = 0; i < N; i++) { const t = i / N * 6.2832; P.push([Math.sin(t) + 2 * Math.sin(2 * t), Math.cos(t) - 2 * Math.cos(2 * t)]); }
    else if (shape === 'segment') for (let i = 0; i < N; i++) P.push([-1 + 2 * i / (N - 1), 0]);
    else P.push([0, 0]);
    const closed = shape !== 'segment' && shape !== 'point';
    let L = 0; const n = P.length;
    for (let i = 0; i < n - (closed ? 0 : 1); i++) { const a = P[i], b = P[(i + 1) % n]; L += Math.hypot(b[0] - a[0], b[1] - a[1]); }
    const s = L ? 6.2832 / L : 1; P = P.map(p => [p[0] * s, p[1] * s]);
    /* الانحناء بفروق محدودة */
    const kap = P.map((_, i) => {
      if (!closed) return 0;
      const a = P[(i - 2 + n) % n], b = P[i], e = P[(i + 2) % n];
      const x1 = (e[0] - a[0]) / 4, y1 = (e[1] - a[1]) / 4;
      const x2 = (e[0] - 2 * b[0] + a[0]) / 4, y2 = (e[1] - 2 * b[1] + a[1]) / 4;
      const den = Math.pow(x1 * x1 + y1 * y1, 1.5);
      return den ? Math.abs((x1 * y2 - y1 * x2) / den) : 0;
    });
    const mean = kap.reduce((a, b) => a + b, 0) / n || 1;
    const mx = Math.max(...kap), mn = Math.min(...kap);
    return { P, kap, mean, mx, mn, closed };
  }
  function metrics() {
    const g = geo, v = g.closed ? Math.round((g.mx - g.mn) / g.mean * 100) : 0;
    const full = shape === 'ring' || shape === 'point';
    $('m-var').textContent = shape === 'point' ? '∞' : shape === 'segment' ? '—' : v + '%';
    $('m-sym').textContent = full ? 'كامل' : shape === 'ellipse' && d < .02 ? 'كامل' : 'لا';
    $('m-end').textContent = shape === 'segment' ? '2' : '0';
    $('m-cross').textContent = shape === 'knot' ? 'نعم (قريب)' : 'لا';
    $('m-msg').textContent = {
      ring: 'الانحناء ثابت على كل الحلقة، والتماثل كامل. هذا هو الشكل الذي تُبنى عليه الفكرة.',
      ellipse: 'كلما زاد التشوّه زاد التفاوت: يتجمع الانحناء عند الطرفين، فيفقد الشكل تماثله ويُتوقع أن يشع جاذبيًا.',
      irregular: 'بلا تماثل وانحناء متقلب: زمكان متغير ولا حل دقيق.',
      knot: 'انعطافات حادة وتقاطعات قريبة: قد تنقسم أو تُعيد الاتصال.',
      segment: 'نهايتان حرتان، كل واحدة نقطة تفرد جديدة. لا شيء يوازن الأطراف.',
      point: 'الانحناء لانهائي. هذه هي المشكلة الأصلية التي بدأنا منها.'
    }[shape];
  }
  function set(s) {
    shape = s; geo = build(); metrics();
    document.querySelectorAll('#chips .chip').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.s === s)));
    $('dist').disabled = !(s === 'ellipse' || s === 'irregular');
    kapDraw.invalidate && kapDraw.invalidate();
  }
  const heat = r => { /* r = κ / متوسط: أخضر → أصفر → أحمر */
    const t = Math.max(0, Math.min(1, (r - 1) / 1.6));
    return t < .5 ? `hsl(${150 - t * 2 * 90},85%,58%)` : `hsl(${60 - (t - .5) * 2 * 60},90%,58%)`;
  };
  geo = build();
  sim(c, (s, dt) => {
    const { ctx, w, h, t } = s;
    ctx.clearRect(0, 0, w, h);
    const g = geo, P = g.P;
    let xs = P.map(p => p[0]), ys = P.map(p => p[1]);
    const cx0 = (Math.min(...xs) + Math.max(...xs)) / 2, cy0 = (Math.min(...ys) + Math.max(...ys)) / 2;
    const sz = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys), .2);
    const sc = Math.min(w, h) * .74 / sz, X = i => w / 2 + (P[i][0] - cx0) * sc, Y = i => h / 2 + (P[i][1] - cy0) * sc;
    if (shape === 'point') {
      const r = 6 + 2 * Math.sin(t * 6);
      ctx.fillStyle = '#ff5a6e'; ctx.shadowColor = '#ff5a6e'; ctx.shadowBlur = 30; ctx.beginPath(); ctx.arc(w / 2, h / 2, r, 0, 6.2832); ctx.fill(); ctx.shadowBlur = 0;
      return;
    }
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.beginPath();
    P.forEach((_, i) => i ? ctx.lineTo(X(i), Y(i)) : ctx.moveTo(X(i), Y(i)));
    if (g.closed) ctx.closePath(); ctx.stroke();
    const step = 3, off = (t * 18) % step;
    for (let i = Math.floor(off); i < P.length; i += step) {
      const j = g.closed ? (i + Math.floor(t * 40)) % P.length : i;
      const r = g.closed ? g.kap[j] / g.mean : 1;
      ctx.fillStyle = g.closed ? heat(r) : '#4cc9f0';
      ctx.beginPath(); ctx.arc(X(j), Y(j), 3.2, 0, 6.2832); ctx.fill();
    }
    if (shape === 'segment') for (const i of [0, P.length - 1]) {
      const r = 8 + 3 * Math.sin(t * 7);
      ctx.fillStyle = '#ff5a6e'; ctx.shadowColor = '#ff5a6e'; ctx.shadowBlur = 24; ctx.beginPath(); ctx.arc(X(i), Y(i), r, 0, 6.2832); ctx.fill(); ctx.shadowBlur = 0;
    }
  });
  const kapDraw = sim(k, s => {
    const { ctx, w, h } = s, g = geo;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.font = '12px Cairo,sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('الانحناء على طول الشكل', 12, 16);
    if (!g.closed) { ctx.fillText(shape === 'point' ? 'غير معرّف (∞)' : 'مستقيم: انحناء 0 لكن النهايتان حرتان', 12, h / 2); return; }
    const top = 26, bot = h - 10, n = g.kap.length, mx = Math.max(g.mx, g.mean * 2.2);
    ctx.strokeStyle = 'rgba(61,220,151,.5)'; ctx.setLineDash([4, 5]); ctx.beginPath();
    const ym = bot - g.mean / mx * (bot - top); ctx.moveTo(10, ym); ctx.lineTo(w - 10, ym); ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = '#4cc9f0'; ctx.lineWidth = 2.5; ctx.beginPath();
    g.kap.forEach((v, i) => { const x = 10 + i / (n - 1) * (w - 20), y = bot - Math.min(v, mx) / mx * (bot - top); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
    ctx.stroke();
  }, { static: true });

  document.querySelectorAll('#chips .chip').forEach(b => b.addEventListener('click', () => set(b.dataset.s)));
  $('dist').addEventListener('input', e => { d = +e.target.value; $('dist-o').textContent = d.toFixed(2); geo = build(); metrics(); kapDraw.invalidate(); });
  $('dist-o').textContent = d.toFixed(2);
  set('ring');
})();
;
/* مقارنة ثلاثة مراكز: نقطة (شفارتسشيلد)، حلقة (كير)، قلب (هايوارد). M = 1، رسم تخطيطي */
(() => {
  const cs = document.getElementById('cmp-s');
  if (!cs) return;
  const { sim } = SG, $ = id => document.getElementById(id);
  const A = $('cmp-a'), L = $('cmp-l');
  const roots = l => { /* جذور r³ − 2r² + 2ℓ² = 0 الموجبة */
    const g = r => r * r * r - 2 * r * r + 2 * l * l, out = [];
    let prev = g(0.0001), pr = 0.0001;
    for (let r = .002; r < 3; r += .002) { const v = g(r); if (prev * v < 0) { let a = pr, b = r; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; g(a) * g(m) <= 0 ? b = m : a = m; } out.push((a + b) / 2); } prev = v; pr = r; }
    return out;
  };
  const f2 = (v, d = 2) => v.toFixed(d);
  const text = () => {
    const a = +A.value, l = +L.value, hr = roots(l), s = Math.sqrt(1 - a * a);
    $('cmp-a-o').textContent = f2(a); $('cmp-l-o').textContent = f2(l);
    $('cmp-s-t').innerHTML = '<li>المركز: <b>نقطة</b></li><li>الانحناء المركزي: <b>∞</b></li><li>الأفق: <b>r = 2</b></li>';
    $('cmp-k-t').innerHTML = '<li>المركز: <b>حلقة a = ' + f2(a) + '</b></li><li>الانحناء: <b>∞ على الحلقة</b></li><li>الأفقان: <b>' + f2(1 + s) + ' ، ' + f2(1 - s) + '</b></li>';
    $('cmp-h-t').innerHTML = hr.length ? '<li>المركز: <b>قلب بلا تفرد</b></li><li>الانحناء: <b>24/ℓ⁴ = ' + f2(24 / Math.pow(l, 4), 0) + '</b></li><li>الأفقان: <b>' + f2(hr[hr.length - 1]) + ' ، ' + f2(hr[0]) + '</b></li>' : '<li>المركز: <b>قلب بلا تفرد</b></li><li>الانحناء: <b>24/ℓ⁴ = ' + f2(24 / Math.pow(l, 4), 0) + '</b></li><li>الأفق: <b>لا أفق (جسم عادي)</b></li>';
  };
  const base = (s, k) => {
    const { ctx, w, h } = s; ctx.clearRect(0, 0, w, h);
    const R = Math.min(w, h) * .42 / 2.6;
    return { ctx, w, h, cx: w / 2, cy: h / 2, R };
  };
  const circle = (c, r, col, dash, lw) => { c.ctx.strokeStyle = col; c.ctx.lineWidth = lw || 2; c.ctx.setLineDash(dash || []); c.ctx.beginPath(); c.ctx.arc(c.cx, c.cy, Math.max(.5, r * c.R), 0, 6.2832); c.ctx.stroke(); c.ctx.setLineDash([]); };
  const probe = (c, t, rEnd, col) => { /* جسم يسقط حلزونيًا من r=2.6 إلى rEnd ثم يعاد */
    const T = 6, u = (t % T) / T, r = Math.max(rEnd, 2.6 - (2.6 - rEnd) * u * u * 1.15), a = -t * (1 + 1.6 / (r + .3));
    const x = c.cx + Math.cos(a) * r * c.R, y = c.cy + Math.sin(a) * r * c.R;
    c.ctx.fillStyle = col || '#fff'; c.ctx.shadowColor = col || '#fff'; c.ctx.shadowBlur = 12; c.ctx.beginPath(); c.ctx.arc(x, y, 4, 0, 6.2832); c.ctx.fill(); c.ctx.shadowBlur = 0;
  };
  sim(cs, s => {
    const c = base(s); circle(c, 2, '#ff5a6e', [7, 6]);
    c.ctx.fillStyle = '#ff5a6e'; c.ctx.shadowColor = '#ff5a6e'; c.ctx.shadowBlur = 18; c.ctx.beginPath(); c.ctx.arc(c.cx, c.cy, 4 + Math.sin(s.t * 6), 0, 6.2832); c.ctx.fill(); c.ctx.shadowBlur = 0;
    probe(c, s.t, 0);
  });
  sim($('cmp-k'), s => {
    const c = base(s), a = +A.value, sq = Math.sqrt(1 - a * a);
    circle(c, 1 + sq, '#ff5a6e', [7, 6]); circle(c, Math.max(.05, 1 - sq), '#ffb547', [4, 5]);
    circle(c, Math.max(.05, a), '#4cc9f0', [], 3.5);
    probe(c, s.t, a * .5, '#fff');
  });
  sim($('cmp-h'), s => {
    const c = base(s), l = +L.value, hr = roots(l);
    if (hr.length) { circle(c, hr[hr.length - 1], '#ff5a6e', [7, 6]); circle(c, hr[0], '#ffb547', [4, 5]); }
    const cr = Math.max(8, Math.min(l, 1) * c.R * 1.2), g = c.ctx.createRadialGradient(c.cx, c.cy, 0, c.cx, c.cy, cr);
    g.addColorStop(0, 'rgba(241,91,181,.9)'); g.addColorStop(1, 'rgba(241,91,181,0)');
    c.ctx.fillStyle = g; c.ctx.beginPath(); c.ctx.arc(c.cx, c.cy, cr, 0, 6.2832); c.ctx.fill();
    probe(c, s.t, l * .4, '#fff');
  });
  A.addEventListener('input', text); L.addEventListener('input', text); text();
})();

