/* birkenborg.dev · «Living Counsel» · delt JS. Ingen biblioteker. */
(() => {
  'use strict';
  const root = document.documentElement;
  const mq = matchMedia('(prefers-reduced-motion: reduce)');
  const saveData = !!(navigator.connection && navigator.connection.saveData);
  const rm = mq.matches;
  if (rm) root.classList.add('rm');
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const idle = window.requestIdleCallback ? (f => requestIdleCallback(f, { timeout: 2500 })) : (f => setTimeout(f, 700));
  const afterLoad = f => (document.readyState === 'complete' ? idle(f) : addEventListener('load', () => idle(f), { once: true }));
  const vt = fn => (document.startViewTransition && !rm ? document.startViewTransition(fn) : fn());
  const onView = (el, cb, opt = { threshold: .25 }) => {
    const io = new IntersectionObserver(es => es.forEach(e => cb(e.isIntersecting, e)), opt);
    io.observe(el); return io;
  };
  const playSafe = v => { const p = v.play(); if (p && p.catch) p.catch(() => {}); };

  /* ---------- mobilmenu ---------- */
  const mb = $('.menu-b'), nav = $('.bar nav');
  if (mb && nav) {
    mb.addEventListener('click', () => {
      const o = nav.classList.toggle('open');
      mb.setAttribute('aria-expanded', o);
    });
    nav.addEventListener('click', e => { if (e.target.closest('a')) { nav.classList.remove('open'); mb.setAttribute('aria-expanded', 'false'); } });
    addEventListener('keydown', e => { if (e.key === 'Escape') { nav.classList.remove('open'); mb.setAttribute('aria-expanded', 'false'); } });
  }

  /* ---------- 1 · sagsmappe ---------- */
  function initDossier(d) {
    const panes = $$('.pane', d), btns = $$('.rail button', d);
    const vid = $('video', d), pp = $('.pp', d);
    const dwell = 3300;
    let run = 0, started = false, visible = false;
    function show(i) {
      d.dataset.stage = i;
      d.style.setProperty('--fill', Math.max(i, 0) / 3);
      panes.forEach((p, k) => {
        const on = k === i;
        if (on && !p.classList.contains('on')) { p.classList.remove('on'); void p.offsetWidth; }
        p.classList.toggle('on', on);
      });
      btns.forEach((b, k) => {
        b.classList.toggle('done', k < i);
        k === i ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current');
      });
    }
    async function play() {
      const id = ++run;
      show(-1);
      await wait(rm ? 0 : 300);
      for (let i = 0; i < 4; i++) {
        if (id !== run) return;
        show(i);
        if (i < 3) await wait(dwell);
      }
    }
    btns.forEach(b => b.addEventListener('click', () => { run++; show(+b.dataset.go); }));
    $('.replay', d).addEventListener('click', () => { setMode('flow'); play(); });

    function ensureSrc() {
      if (!vid || vid.dataset.ready) return;
      const s = document.createElement('source');
      s.src = vid.dataset.src; s.type = 'video/webm';
      vid.appendChild(s); vid.dataset.ready = '1'; vid.load();
    }
    function setPP() { if (pp) { pp.classList.toggle('on', !vid.paused); pp.textContent = vid.paused ? 'Afspil' : 'Pause'; pp.setAttribute('aria-label', vid.paused ? 'Afspil optagelsen' : 'Sæt optagelsen på pause'); } }
    function setMode(m) {
      const apply = () => {
        d.dataset.mode = m;
        $$('.modes button', d).forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === m));
        if (m === 'video') {
          run++; ensureSrc();
          if (!rm && !saveData) playSafe(vid);
          setPP();
        } else if (vid) { vid.pause(); }
      };
      if ((d.dataset.mode || 'flow') === m) return;
      vt(apply);
    }
    $$('.modes button', d).forEach(b => b.addEventListener('click', () => setMode(b.dataset.mode)));
    if (pp) pp.addEventListener('click', () => { vid.paused ? playSafe(vid) : vid.pause(); });
    if (vid) { vid.addEventListener('play', setPP); vid.addEventListener('pause', setPP);
      onView(d, v => { if (!v && !vid.paused) vid.pause(); }, { threshold: .05 }); }

    if (rm) { show(3); }
    else {
      show(-1);
      onView(d, v => { visible = v; if (v && !started) { started = true; afterLoad(play); } }, { threshold: .3 });
    }
  }
  $$('.dossier').forEach(initDossier);

  /* ---------- 3 · filmisk galleri ---------- */
  function initGallery(g) {
    const vid = $('video', g), txt = $('.txtframe', g), vwrap = $('.vid', g);
    const btns = $$('.picker button', g), caps = $$('.fcap', g);
    const tcl = $('.tc-l', g), tcr = $('.tc-r', g), pp = $('.pp', g);
    let cur = btns[0], inView = false, ready = false;
    function setPP() { pp.classList.toggle('on', !vid.paused); pp.textContent = vid.paused ? 'Afspil' : 'Pause'; pp.setAttribute('aria-label', vid.paused ? 'Afspil optagelsen' : 'Sæt optagelsen på pause'); }
    function load(b) {
      if (b.dataset.kind === 'text') { vwrap.hidden = true; txt.hidden = false; txt.querySelector('b').textContent = b.dataset.big; txt.querySelector('span').textContent = b.dataset.note; vid.pause(); return; }
      txt.hidden = true; vwrap.hidden = false;
      vid.poster = b.dataset.poster; vid.setAttribute('aria-label', 'Skærmoptagelse: ' + b.dataset.title);
      tcl.textContent = b.dataset.url; tcr.textContent = b.dataset.tag;
      if (ready) {
        $$('source', vid).forEach(s => s.remove());
        const s = document.createElement('source'); s.src = b.dataset.v; s.type = 'video/webm'; vid.appendChild(s); vid.load();
        if (inView && !rm && !saveData) playSafe(vid);
      }
      setPP();
    }
    function select(b) {
      if (b === cur) return;
      const apply = () => {
        btns.forEach(x => x.setAttribute('aria-pressed', x === b));
        caps.forEach(c => (c.hidden = c.dataset.for !== b.dataset.id));
        cur = b; load(b); if (gi) gi.textContent = idx() + 1;
      };
      vt(apply);
    }
    const gi = $('[data-gi]', g);
    const idx = () => btns.indexOf(cur);
    const step = d => select(btns[(idx() + d + btns.length) % btns.length]);
    $('.gprev', g)?.addEventListener('click', () => step(-1));
    $('.gnext', g)?.addEventListener('click', () => step(1));
    btns.forEach(b => b.addEventListener('click', () => select(b)));
    pp.addEventListener('click', () => { vid.paused ? playSafe(vid) : vid.pause(); });
    vid.addEventListener('play', setPP); vid.addEventListener('pause', setPP);
    onView(g, v => {
      inView = v;
      if (v && !ready) { ready = true; load(cur); }
      if (cur.dataset.kind === 'text') return;
      if (v) { if (!rm && !saveData) playSafe(vid); } else vid.pause();
    }, { threshold: .35, rootMargin: '0px 0px 120px 0px' });
    setPP();
  }
  $$('[data-gallery]').forEach(initGallery);

  /* ---------- film i hero: hentes først i viewport ---------- */
  $$('[data-film]').forEach(fm => {
    const v = $('video', fm), pp = $('.pp', fm);
    let ready = false;
    const setPP = () => { pp.classList.toggle('on', !v.paused); pp.textContent = v.paused ? 'Afspil' : 'Pause'; pp.setAttribute('aria-label', v.paused ? 'Afspil optagelsen' : 'Sæt optagelsen på pause'); };
    const ensure = () => { if (ready) return; ready = true; const s = document.createElement('source'); s.src = v.dataset.src; s.type = 'video/webm'; v.appendChild(s); v.load(); };
    pp.addEventListener('click', () => { ensure(); v.paused ? playSafe(v) : v.pause(); });
    v.addEventListener('play', setPP); v.addEventListener('pause', setPP);
    onView(fm, vis => {
      if (vis) { if (!rm && !saveData) { ensure(); playSafe(v); } } else v.pause();
    }, { threshold: .4, rootMargin: '0px 0px 80px 0px' });
    setPP();
  });

  /* ---------- faner (rådgivning) ---------- */
  $$('[data-tabs]').forEach(t => {
    const tabs = $$('[role=tab]', t), pans = $$('[role=tabpanel]', t);
    const pick = (b, focus) => {
      const apply = () => {
        tabs.forEach(x => { const on = x === b; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; });
        pans.forEach(p => (p.hidden = p.id !== b.getAttribute('aria-controls')));
      };
      vt(apply); if (focus) b.focus();
    };
    tabs.forEach((b, i) => {
      b.addEventListener('click', () => pick(b));
      b.addEventListener('keydown', e => {
        const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (d) { e.preventDefault(); pick(tabs[(i + d + tabs.length) % tabs.length], true); }
        if (e.key === 'Home') { e.preventDefault(); pick(tabs[0], true); }
        if (e.key === 'End') { e.preventDefault(); pick(tabs[tabs.length - 1], true); }
      });
    });
    if (location.hash === '#ai') pick(tabs[1]);
  });

  /* ---------- AI-politik: punkterne folder sig ud til instrukser ---------- */
  $$('[data-policy]').forEach(p => {
    const btns = $$('.pol-sum', p), panes = $$('.pol-pane', p);
    let run = 0, started = false;
    const set = n => {
      btns.forEach(b => b.setAttribute('aria-pressed', b.dataset.p === String(n)));
      panes.forEach(x => x.classList.toggle('on', x.dataset.p === String(n)));
    };
    btns.forEach(b => b.addEventListener('click', () => { run++; set(b.dataset.p); }));
    if (rm) return;
    onView(p, async v => {
      if (!v || started) return; started = true;
      const id = ++run;
      for (const b of btns) { if (id !== run) return; set(b.dataset.p); await wait(2600); }
    }, { threshold: .4 });
  });

  /* ---------- samtykke til analytics (GA4 først efter accept) ---------- */
  const GA = 'G-ED5CV08513';
  function loadGA() {
    if (window.__ga) return; window.__ga = 1;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date()); window.gtag('config', GA);
    const s = document.createElement('script'); s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA; document.head.appendChild(s);
  }
  const getC = () => { try { return localStorage.getItem('bd-consent'); } catch { return null; } };
  const setC = v => { try { localStorage.setItem('bd-consent', v); } catch {} };
  const cb = $('.consent');
  if (getC() === 'yes') loadGA();
  else if (cb && !getC()) cb.hidden = false;
  if (cb) cb.addEventListener('click', e => {
    const b = e.target.closest('[data-consent]'); if (!b) return;
    setC(b.dataset.consent); cb.hidden = true; if (b.dataset.consent === 'yes') loadGA();
  });
  $$('[data-consent-open]').forEach(b => b.addEventListener('click', () => { if (cb) cb.hidden = false; }));

  /* ---------- kontaktformular → lead-endpoint ---------- */
  const contexts = {
    jura: ['Juridisk rådgivning', 'Kontrakter og formueret, selskabsret, ansættelse, GDPR/compliance og AI-aftaler. Du får svar med, hvad jeg har forstået, og hvad næste skridt er.'],
    ai: ['AI-rådgivning', 'AI-regler for medarbejdere eller en løsning, der skal bygges. Prisindikation får du i svaret.']
  };
  $$('form[data-lead]').forEach(f => {
    const picks = $$('.areapick button');
    const ctx = $('.ctx');
    const sel = $('select[name=omraade]', f);
    const pk = $('select[name=pakke]', f);
    function pickArea(k, pre) {
      const apply = () => {
        picks.forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k));
        if (ctx) { $('h3', ctx).textContent = contexts[k][0]; $('p', ctx).textContent = contexts[k][1]; }
        $$('option', sel).forEach(o => { o.hidden = o.dataset.k !== k; o.disabled = o.dataset.k !== k; });
        const first = $$('option', sel).find(o => !o.disabled); if (first) sel.value = first.value;
        $$('option', pk).forEach(o => { const ok = o.dataset.k === 'all' || o.dataset.k === k; o.hidden = !ok; o.disabled = !ok; });
        if (pre) { if (pre.area) sel.value = pre.area; pk.value = pre.pkg; } else pk.value = '';
      };
      vt(apply);
    }
    picks.forEach(b => b.addEventListener('click', () => pickArea(b.dataset.k)));
    pk.addEventListener('change', () => {
      const o = pk.selectedOptions[0];
      if (o && o.dataset.area) { sel.value = o.dataset.area; }
    });
    const q = new URLSearchParams(location.search);
    const pkg = q.get('pakke');
    const pkgOpt = pkg && $$('option', pk).find(o => o.value === pkg);
    const k0 = pkgOpt && pkgOpt.dataset.k !== 'all' ? pkgOpt.dataset.k : (q.get('omraade') === 'ai' ? 'ai' : 'jura');
    const pre = pkgOpt ? { pkg: pkgOpt.value, area: pkgOpt.dataset.area } : null;
    pickArea(k0, pre);
    const subj = q.get('emne'), ref = q.get('artikel');
    const ta = $('textarea', f);
    if (ta && (subj || ref) && !ta.value) ta.value = (subj ? 'Emne: ' + subj.slice(0, 120) + '\n' : '') + (ref ? 'Artikel: ' + ref.slice(0, 200) + '\n' : '') + '\n';
    f.addEventListener('submit', async e => {
      e.preventDefault();
      const st = $('.status', f), btn = $('button[type=submit]', f);
      if (!f.reportValidity()) return;
      const d = Object.fromEntries(new FormData(f).entries());
      if (d.website) return; // honeypot
      btn.disabled = true; st.textContent = 'Sender …'; st.className = 'status';
      const pkgName = pk.selectedOptions[0] && pk.value ? pk.selectedOptions[0].textContent : '';
      const body = { niche: 'smv', name: d.name, company: d.company, email: d.email, phone: '', message: 'Område: ' + d.omraade + (pkgName ? '\nPakke: ' + pkgName : '') + '\n\n' + d.message, utm_source: q.get('utm_source') || '', utm_campaign: q.get('utm_campaign') || '' };
      try {
        const r = await fetch('https://bot.birkenborg.dev/internal/lead', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
        if (!r.ok) throw new Error(r.status);
        if (typeof window.gtag === 'function') window.gtag('event', 'generate_lead', { form_niche: 'smv', lead_source: body.utm_source || 'direct' });
        st.textContent = 'Tak. Jeg vender tilbage med, hvad jeg har forstået, og hvad næste skridt er.'; st.className = 'status fok'; f.reset(); pickArea(k0, pre);
      } catch (_) {
        st.textContent = 'Noget gik galt. Skriv direkte til philip@birkenborg.dev.'; st.className = 'status ferr'; btn.disabled = false;
      }
    });
  });

  /* ---------- skrifter: søgning, emnefilter og «Vis flere» ---------- */
  (() => {
    const arc = $('[data-arc]'); if (!arc) return;
    const items = $$('li', arc), chips = $$('.chip2'), inp = $('#q'), cnt = $('[data-count]'), none = $('[data-none]'), more = $('[data-more]');
    const STEP = 12, HEAD = 7; // fremhævet + 6 kort, derefter kompakt liste
    let topic = new URLSearchParams(location.search).get('emne') || '', shown = STEP;
    function apply() {
      const t = (inp ? inp.value : '').trim().toLowerCase();
      const filtering = !!(topic || t);
      arc.classList.toggle('filtering', filtering);
      const hits = items.filter(i => (!topic || i.dataset.topic === topic) && (!t || i.dataset.q.includes(t)));
      const limit = filtering ? shown : HEAD + shown;
      items.forEach(i => { i.hidden = true; });
      hits.forEach((i, n) => { i.hidden = n >= limit; });
      chips.forEach(c => c.setAttribute('aria-pressed', (c.dataset.topic || '') === topic));
      if (cnt) cnt.textContent = hits.length; if (none) none.hidden = hits.length > 0;
      if (more) more.parentElement.hidden = hits.length <= limit;
    }
    chips.forEach(c => c.addEventListener('click', () => {
      topic = c.dataset.topic || ''; shown = STEP;
      const u = new URL(location.href); topic ? u.searchParams.set('emne', topic) : u.searchParams.delete('emne'); history.replaceState(null, '', u);
      vt(apply);
    }));
    if (inp) inp.addEventListener('input', () => { shown = STEP; apply(); });
    if (more) more.addEventListener('click', () => { shown += STEP; apply(); });
    apply();
  })();

  /* ---------- video i løbende sektioner: pause uden for viewport ---------- */
  $$('video[data-lazy]').forEach(v => {
    onView(v, vis => {
      if (vis) { if (!v.dataset.ready && v.dataset.src) { v.src = v.dataset.src; v.dataset.ready = '1'; v.load(); } if (!rm && !saveData && v.dataset.ready) playSafe(v); }
      else v.pause();
    }, { threshold: .3 });
  });

  /* ---------- artikel: indholdsfortegnelse ---------- */
  const toc = $$('.toc a');
  if (toc.length) {
    const map = new Map(toc.map(a => [a.getAttribute('href').slice(1), a]));
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { toc.forEach(a => a.removeAttribute('aria-current')); const a = map.get(e.target.id); if (a) a.setAttribute('aria-current', 'true'); }
    }), { rootMargin: '-20% 0px -70% 0px' });
    map.forEach((_, id) => { const h = document.getElementById(id); if (h) io.observe(h); });
  }
  const rb = $('.readbar .trk i');
  if (rb) {
    let tick = false;
    const upd = () => { tick = false; const h = document.documentElement; rb.style.setProperty('--rp', Math.min(1, h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)).toFixed(4)); };
    addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true }); upd();
  }
})();
