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
  // Google Consent Mode v2: alt afvist som standard; gtag.js hentes først efter «ja», og valget opdateres derefter.
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  const consentSignals = v => ({ ad_storage: v, ad_user_data: v, ad_personalization: v, analytics_storage: v });
  window.gtag('consent', 'default', { ...consentSignals('denied'), wait_for_update: 500 });
  function loadGA() {
    window.gtag('consent', 'update', consentSignals('granted'));
    if (window.__ga) return; window.__ga = 1;
    window.gtag('js', new Date()); window.gtag('config', GA);
    const s = document.createElement('script'); s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA; document.head.appendChild(s);
  }
  const getC = () => { try { return localStorage.getItem('bd-consent'); } catch { return null; } };
  const setC = v => { try { localStorage.setItem('bd-consent', v); } catch {} };
  const cb = $('.consent');
  if (getC() === 'yes') loadGA();
  else if (cb && !getC()) {
    // Banneret vises først efter første scroll eller 8 sekunder, så det ikke dækker handlingen på første skærm.
    const reveal = () => { removeEventListener('scroll', reveal); if (!getC()) cb.hidden = false; };
    addEventListener('scroll', reveal, { passive: true, once: true });
    setTimeout(reveal, 8000);
  }
  if (cb) cb.addEventListener('click', e => {
    const b = e.target.closest('[data-consent]'); if (!b) return;
    setC(b.dataset.consent); cb.hidden = true; if (b.dataset.consent === 'yes') loadGA(); else window.gtag('consent', 'update', consentSignals('denied'));
  });
  $$('[data-consent-open]').forEach(b => b.addEventListener('click', () => { if (cb) cb.hidden = false; }));

  /* ---------- måling uden samtykke: kun tællere, ingen cookies, intet id, ingen persondata ---------- */
  // Sendes til /api/funnel i sitets egen worker (daglige tællere pr. hændelse, ydelse og kilde).
  const track = (ev, extra = {}) => {
    try {
      const b = JSON.stringify({ ev, ...extra });
      if (navigator.sendBeacon) navigator.sendBeacon('/api/funnel', new Blob([b], { type: 'text/plain' }));
      else fetch('/api/funnel', { method: 'POST', body: b, keepalive: true }).catch(() => {});
    } catch {}
  };
  const ga = (name, params) => { if (window.__ga) window.gtag('event', name, params); };
  const paramsOf = href => { try { return new URL(href, location.origin).searchParams; } catch { return new URLSearchParams(); } };

  /* ---------- henvendelser: klik til kontaktsiden, mail og telefon ---------- */
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
    const href = a.getAttribute('href') || '';
    const tagged = a.dataset.track;
    if (href.startsWith('mailto:')) ga('contact_click', { method: 'email' });
    else if (href.startsWith('tel:')) ga('contact_click', { method: 'phone' });
    else if (/^\/kontakt\/?(\?|#|$)/.test(href)) {
      const hp = paramsOf(href), pakke = hp.get('pakke') || '';
      ga('kontakt_cta', { link_text: (a.textContent || '').trim().slice(0, 60), pakke });
      track('cta', { pakke, src: location.pathname });
      if (tagged) { ga(tagged, { pakke }); track(tagged, { pakke, src: location.pathname }); }
    }
  }, true);

  /* ---------- kontaktformular → lead-endpoint ---------- */
  // Tjekliste pr. ydelse: forudfylder beskrivelsen med spørgsmål, så henvendelsen kommer med de faktiske forhold.
  // Teksten kan overskrives. Ingen oplysninger er forudfyldt, kun spørgsmål.
  const CHECK = {
    'advarsel-opsigelse': ['Ansættelsesdato:', 'Stilling:', 'Er medarbejderen funktionær (ja/nej/ved ikke):', 'Hvad er der sket (uden navne og følsomme oplysninger):', 'Tidligere advarsler (ja/nej, hvornår, uden følsomme oplysninger):', 'Overenskomst (ja/nej):', 'Ønsket fratrædelsesdato:'],
    'fratraedelsesaftale': ['Ansættelsesdato:', 'Stilling:', 'Opsagt eller ikke endnu:', 'Ønsket fratrædelsesdato:', 'Hvad er I enige om, og hvad er uafklaret:'],
    'ansaettelseskontrakt': ['Stilling:', 'Startdato:', 'Løn og arbejdstid:', 'Overenskomst (ja/nej):', 'Prøvetid, konkurrence- eller kundeklausul ønsket (ja/nej):'],
    'kontrakt-tjek': ['Hvilken type kontrakt:', 'Antal sider:', 'Din rolle (kunde eller leverandør):', 'Frist for underskrift:', 'Hvad bekymrer dig mest:'],
    'ejeraftale': ['Antal ejere og ejerandele:', 'Selskabsform:', 'Hvad skal aftalen især afklare:'],
  };
  $$('form[data-lead]').forEach(f => {
    const pk = $('select[name=pakke]', f);
    const cvrEl = $('input[name=cvr]', f);
    const ta = $('textarea', f);
    const q = new URLSearchParams(location.search);
    // ?pakke=<slug> forvælger ydelsen
    const pkg = q.get('pakke') || '';
    const pkgOpt = pkg && $$('option', pk).find(o => o.value === pkg);
    const preselect = () => { pk.value = pkgOpt ? pkgOpt.value : ''; };
    preselect();
    const subj = q.get('emne'), ref = q.get('artikel');
    const buildText = () => (subj ? 'Emne: ' + subj.slice(0, 400) + '\n' : '') + (ref ? 'Artikel: ' + ref.slice(0, 200) + '\n' : '') + (CHECK[pk.value] ? (subj || ref ? '\n' : '') + CHECK[pk.value].join('\n') + '\n' : '');
    let auto = '';
    // Beskrivelsen er kun pligtfelt, når der ikke er valgt en ydelse.
    const syncRequired = () => { if (ta) ta.required = !pk.value; };
    const fill = () => {
      if (!ta) return;
      if (ta.value.trim() === auto.trim()) { auto = buildText(); ta.value = auto; }
    };
    if (ta) { auto = buildText(); if (!ta.value) ta.value = auto; }
    syncRequired();
    pk.addEventListener('change', () => { syncRequired(); fill(); });

    // fejl ved feltet, ikke browserens standardbobler
    const LABEL = { name: 'Skriv dit navn.', company: 'Skriv virksomhedens navn.', email: 'Skriv en gyldig mailadresse, fx navn@firma.dk.', cvr: 'CVR-nummer er 8 cifre, eller lad feltet stå tomt.', message: 'Beskriv kort, hvad opgaven drejer sig om, eller vælg en ydelse ovenfor.' };
    const clearErr = el => {
      el.removeAttribute('aria-invalid');
      if (el.dataset.desc !== undefined) {
        el.dataset.desc ? el.setAttribute('aria-describedby', el.dataset.desc) : el.removeAttribute('aria-describedby');
        delete el.dataset.desc;
      }
      const m = el.parentElement && el.parentElement.querySelector('.ferrmsg'); if (m) m.remove();
    };
    const showErr = el => {
      clearErr(el);
      el.setAttribute('aria-invalid', 'true');
      el.dataset.desc = el.getAttribute('aria-describedby') || '';
      const m = document.createElement('span'); m.className = 'ferrmsg'; m.id = el.id + '-e'; m.textContent = LABEL[el.name] || 'Tjek feltet.';
      el.parentElement.appendChild(m);
      el.setAttribute('aria-describedby', ((el.dataset.desc || '') + ' ' + m.id).trim());
    };
    $$('input, textarea, select', f).forEach(el => el.addEventListener('input', () => { if (el.hasAttribute('aria-invalid')) clearErr(el); if (el === cvrEl) cvrEl.setCustomValidity(''); }));

    let started = false;
    f.addEventListener('focusin', () => {
      if (started) return; started = true;
      ga('form_start', { pakke: pk.value }); track('form_start', { pakke: pk.value, src: ref || q.get('utm_source') || location.pathname });
    });

    f.addEventListener('submit', async e => {
      e.preventDefault();
      const st = $('.status', f), btn = $('button[type=submit]', f);
      cvrEl.value = cvrEl.value.replace(/\s+/g, '');
      cvrEl.setCustomValidity(!cvrEl.value || /^\d{8}$/.test(cvrEl.value) ? '' : 'CVR-nummer skal være 8 cifre.');
      const bad = $$('input, textarea, select', f).filter(el => el.name && el.name !== 'website' && !el.checkValidity());
      $$('[aria-invalid]', f).forEach(clearErr);
      if (bad.length) {
        bad.forEach(showErr); bad[0].focus();
        st.textContent = ''; st.className = 'status';
        ga('form_error', { field: bad[0].name, pakke: pk.value }); track('form_error', { pakke: pk.value, field: bad[0].name });
        return;
      }
      const d = Object.fromEntries(new FormData(f).entries());
      if (d.website) return; // honeypot
      btn.disabled = true; st.textContent = 'Sender …'; st.className = 'status';
      ga('form_submit', { pakke: pk.value }); track('form_submit', { pakke: pk.value });
      const pkgName = pk.selectedOptions[0] && pk.value ? pk.selectedOptions[0].textContent : '';
      const body = { niche: 'smv', name: d.name, company: d.company, email: d.email, phone: '', message: (d.cvr ? 'CVR: ' + d.cvr + '\n' : '') + (pkgName ? 'Ydelse: ' + pkgName + '\n' : '') + '\n' + (d.message || ''), utm_source: q.get('utm_source') || '', utm_campaign: q.get('utm_campaign') || '' };
      if (d.cvr) body.cvr = d.cvr;
      try {
        const r = await fetch('https://bot.birkenborg.dev/internal/lead', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
        if (!r.ok) throw new Error(r.status);
        ga('generate_lead', { form_niche: 'smv', lead_source: body.utm_source || 'direct', pakke: pk.value, artikel: ref || '' });
        track('lead_ok', { pakke: pk.value, src: ref || body.utm_source || location.pathname });
        const th = $('.thanks', f);
        if (th) {
          [...f.children].forEach(c => { c.hidden = c !== th; });
          th.hidden = false; th.setAttribute('tabindex', '-1'); th.focus();
        } else { st.textContent = 'Tak. Jeg vender tilbage med, hvad jeg har forstået, og hvad næste skridt er.'; st.className = 'status fok'; }
      } catch (_) {
        st.textContent = 'Noget gik galt. Skriv direkte til philip@birkenborg.dev.'; st.className = 'status ferr'; btn.disabled = false;
        track('form_error', { pakke: pk.value, field: 'send' });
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

  /* ---------- artikel: kontekst-CTA midt i teksten (efter første H2-afsnit, ellers ved ca. 40 %) ---------- */
  const mid = $('[data-midcta]'), prose = $('.prose');
  if (mid && prose) {
    const kids = [...prose.children];
    const h2s = kids.filter(k => k.tagName === 'H2');
    let at = null;
    if (h2s.length >= 2) at = h2s[1];                       // lige før andet H2, dvs. efter første afsnit
    else if (kids.length >= 6) at = kids[Math.floor(kids.length * 0.4)];
    if (at) { prose.insertBefore(mid, at); mid.classList.add('placed'); }
  }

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
