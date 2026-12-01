/* Página pública del portfolio.
   Lee el contenido desde Supabase (tabla site_content) y arma la página.
   Si Supabase no responde, muestra el contenido de ejemplo de content-default.js. */
(function () {
  'use strict';

  var app = document.getElementById('app');
  var C = null;            // contenido actual
  var home = null, detail = null;
  var leadSpans = [];
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- utilidades ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  // Solo deja pasar enlaces seguros (https, http, mailto, tel o rutas propias).
  function safe(u) {
    u = String(u == null ? '' : u).trim();
    return /^(https?:\/\/|\/|#|mailto:|tel:)/i.test(u) ? u : '';
  }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function words(s, cls) {
    return String(s || '').split(/\s+/).filter(Boolean).map(function (w) {
      return '<span' + (cls ? ' class="' + cls + '"' : '') + '>' + esc(w) + '</span>';
    }).join(' ');
  }
  // Fondo de colores suaves para los proyectos que todavía no tienen foto.
  function art(h, i) {
    h = Array.isArray(h) && h.length >= 3 ? h : [18, 45, 345];
    var a = +h[i % 3] || 0, b = +h[(i + 1) % 3] || 0, c = +h[(i + 2) % 3] || 0;
    var x1 = 15 + (i * 29) % 70, y1 = 15 + (i * 41) % 70;
    var x2 = 100 - x1, y2 = 100 - y1;
    var x3 = 15 + (i * 53 + 30) % 70, y3 = 12 + (i * 17 + 20) % 40;
    return 'radial-gradient(55% 65% at ' + x1 + '% ' + y1 + '%, hsl(' + a + ' 90% 58%) 0, transparent 62%), ' +
           'radial-gradient(50% 60% at ' + x2 + '% ' + y2 + '%, hsl(' + b + ' 88% 56%) 0, transparent 62%), ' +
           'radial-gradient(60% 70% at ' + x3 + '% ' + y3 + '%, hsl(' + c + ' 85% 50%) 0, transparent 66%), ' +
           'hsl(' + a + ' 55% 7%)';
  }

  /* ---------- carga del contenido ---------- */
  function configured() {
    var u = window.SUPABASE_URL, k = window.SUPABASE_KEY;
    return !!(u && k && !/PEGAR_AQUI/.test(u + k));
  }
  function normalize(data) {
    var def = window.DEFAULT_CONTENT;
    var d = data && typeof data === 'object' ? data : {};
    var site = Object.assign({}, def.site, d.site || {});
    site.colors = Object.assign({}, def.site.colors, (d.site && d.site.colors) || {});
    if (!Array.isArray(site.social)) site.social = [];
    if (!Array.isArray(site.skills)) site.skills = [];
    var projects = Array.isArray(d.projects) ? d.projects : def.projects;
    projects = projects.map(function (p, i) {
      p = Object.assign({}, p);
      p.title = p.title || 'Proyecto';
      p.slug = String(p.slug || ('proyecto-' + (i + 1)));
      p.stack = Array.isArray(p.stack) ? p.stack : [];
      p.images = Array.isArray(p.images) ? p.images : [];
      p.hues = Array.isArray(p.hues) && p.hues.length >= 3 ? p.hues : [18, 45, 345];
      return p;
    });
    return { site: site, projects: projects };
  }
  function loadContent() {
    if (!configured()) return Promise.resolve(window.DEFAULT_CONTENT);
    var key = window.SUPABASE_KEY;
    var headers = { apikey: key };
    if (/^eyJ/.test(key)) headers.Authorization = 'Bearer ' + key;
    var ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 7000);
    return fetch(window.SUPABASE_URL.replace(/\/+$/, '') + '/rest/v1/site_content?id=eq.main&select=data', {
      headers: headers, signal: ctrl ? ctrl.signal : undefined
    }).then(function (r) {
      if (!r.ok) throw new Error('http ' + r.status);
      return r.json();
    }).then(function (rows) {
      clearTimeout(timer);
      return rows && rows[0] && rows[0].data ? rows[0].data : window.DEFAULT_CONTENT;
    }).catch(function () {
      clearTimeout(timer);
      return window.DEFAULT_CONTENT;
    });
  }

  /* ---------- piezas de la página ---------- */
  function applyColors(c) {
    var ok = /^#[0-9a-f]{3,8}$/i;
    var st = document.documentElement.style;
    if (ok.test(c.bg)) st.setProperty('--bg', c.bg);
    if (ok.test(c.fg)) st.setProperty('--fg', c.fg);
    if (ok.test(c.muted)) st.setProperty('--muted', c.muted);
  }
  function navHtml(s) {
    var img = safe(s.logoImage);
    var logo = img
      ? '<a class="logo" href="#inicio"><img src="' + esc(img) + '" alt="' + esc(s.logoText || s.name) + '"></a>'
      : '<a class="logo" href="#inicio">' + esc(s.logoText || s.name) + '</a>';
    return '<nav aria-label="Principal">' + logo +
      '<span class="clock">' + esc(s.city) + ' { <span data-clock>--:--</span> }</span>' +
      '<div class="nav-links"><a href="#sobre-mi">Sobre mí</a><a href="#proyectos">Proyectos</a><a href="#habilidades">Habilidades</a></div>' +
      '<a class="btn" href="#contacto">Contacto <span aria-hidden="true">↗</span></a></nav>';
  }
  function heroHtml(s) {
    var img = safe(s.heroImage);
    var visual = img
      ? '<div class="art photo hero-art"><img src="' + esc(img) + '" alt="' + esc(s.name) + '"></div>'
      : '<div class="art art-1 hero-art" role="img" aria-label="Composición abstracta de color"></div>';
    return '<header class="hero" id="inicio"><h1 class="fit" id="name">' + words(s.name) + '</h1>' +
      '<div class="hero-meta"><p>' + esc(s.name) + '<br>' + esc(s.role) + '</p>' +
      '<p>Origen<br>' + esc(s.born) + '</p>' + visual + '<p>©' + esc(s.year) + '</p></div></header>';
  }
  function aboutHtml(s) {
    return '<section class="sec" id="sobre-mi"><div class="sec-label">(Sobre mí)</div><div class="sec-body">' +
      '<p class="lead" id="lead"><span class="lead-indent" aria-hidden="true"></span>' + words(s.about) + '</p></div></section>';
  }
  function cardHtml(p, i, n) {
    var cover = safe(p.cover);
    var media = cover
      ? '<div class="art photo"><img src="' + esc(cover) + '" alt="' + esc(p.title) + '" loading="lazy"></div>'
      : '<div class="art" style="background:' + art(p.hues, 0) + '"></div>';
    var kind = esc(p.kind).replace(' · ', '<br>');
    var code = safe(p.code) ? '<a href="' + esc(safe(p.code)) + '" target="_blank" rel="noopener">Código ↗</a>' : '';
    var k = Math.min(i, 4);
    return '<article class="card" style="--i:' + k + '"><div class="tab">No. ' + pad(i + 1) + '</div>' +
      '<a class="cover' + (cover ? ' has-img' : '') + '" href="#' + esc(p.slug) + '" aria-label="Ver proyecto ' + esc(p.title) + '">' + media +
      '<div class="cover-meta"><p>' + esc(p.title) + '<br>No. ' + pad(i + 1) + '</p><p>Año<br>' + esc(p.year) + '</p><p>' + kind + '</p></div></a>' +
      '<div class="proj-info"><h3>' + esc(p.title) + '</h3><p class="desc">' + esc(p.summary) + '</p>' +
      '<p class="stack">' + p.stack.map(esc).join('<br>') + '</p>' +
      '<p class="go"><a href="#' + esc(p.slug) + '">Ver proyecto ↗</a>' + code + '</p></div></article>';
  }
  function projectsHtml(s, ps) {
    if (!ps.length) return '';
    return '<section id="proyectos" aria-labelledby="h-proyectos"><div class="work-head"><h2 id="h-proyectos">' + esc(s.projectsTitle || 'Proyectos') +
      '</h2><sup>(' + pad(ps.length) + ')</sup></div><div class="projects">' +
      ps.map(function (p, i) { return cardHtml(p, i, ps.length); }).join('') + '</div></section>';
  }
  function skillsHtml(s) {
    if (!s.skills.length) return '';
    return '<section class="sec" id="habilidades"><div class="sec-label">(Habilidades)</div><div class="sec-body"><div class="rows">' +
      s.skills.map(function (k, i) {
        return '<div class="row"><h3>' + esc(k.title) + '</h3><p>' + esc(k.text) + '</p><span class="n">{' + pad(i + 1) + '}</span></div>';
      }).join('') + '</div></div></section>';
  }
  function contactHtml(s) {
    var social = s.social.filter(function (x) { return safe(x.url); }).map(function (x) {
      return '<a href="' + esc(safe(x.url)) + '" target="_blank" rel="noopener">' + esc(x.label || x.url) + '</a>';
    }).join('');
    return '<section class="contact" id="contacto" aria-labelledby="h-contacto"><div class="label">(Contacto)</div>' +
      '<h2 class="fit" id="h-contacto" style="font-size:12vw">' + words(s.contactTitle || 'Hablemos').replace(/<\/span> <span>/g, '&nbsp;</span><span>') + '</h2>' +
      '<div class="contact-foot"><p>' + esc(s.city) + '<br>{ <span data-clock>--:--</span> }</p>' +
      '<div><p class="mail-line"><span id="email">' + esc(s.email) + '</span><button class="copy" id="copy" type="button">Copiar</button></p><p>' + esc(s.phone) + '</p></div>' +
      '<p class="social">' + social + '</p><p>©' + esc(s.year) + ' ' + esc(s.name) + '</p></div></section>';
  }

  /* ---------- vista de un proyecto ---------- */
  function shotHtml(p, s, i) {
    var u = safe(s.url);
    var size = ['full', 'half', 'center'].indexOf(s.size) >= 0 ? s.size : 'full';
    var media = u
      ? '<div class="art photo"><img src="' + esc(u) + '" alt="' + esc(s.caption || p.title) + '" loading="lazy"></div>'
      : '<div class="art" style="background:' + art(p.hues, i) + '" role="img" aria-label="Imagen de ejemplo"></div>';
    var cap = s.caption ? '<figcaption><span>(' + pad(i + 1) + ')</span>' + esc(s.caption) + '</figcaption>' : '';
    return '<figure class="shot ' + size + '">' + media + cap + '</figure>';
  }
  function detailHtml(p, idx) {
    var ps = C.projects;
    var next = ps.length > 1 ? ps[(idx + 1) % ps.length] : null;
    var links = [];
    if (safe(p.site)) links.push('<a href="' + esc(safe(p.site)) + '" target="_blank" rel="noopener">Ver sitio ↗</a>');
    if (safe(p.code)) links.push('<a href="' + esc(safe(p.code)) + '" target="_blank" rel="noopener">Código ↗</a>');
    return '<a class="back" href="#proyectos">← Todos los proyectos</a>' +
      '<div class="d-label">(Proyecto No. ' + pad(idx + 1) + ')</div>' +
      '<h1 class="fit d-title">' + words(p.title) + '</h1>' +
      '<dl class="d-meta"><div><dt>Año</dt><dd>' + esc(p.year) + '</dd></div><div><dt>Rol</dt><dd>' + esc(p.role) + '</dd></div>' +
      '<div><dt>Tecnologías</dt><dd>' + (p.stack.map(esc).join('<br>') || '—') + '</dd></div>' +
      '<div><dt>Enlaces</dt><dd>' + (links.join('<br>') || '—') + '</dd></div></dl>' +
      '<section class="sec tight"><div class="sec-label">(Resumen)</div><div class="sec-body"><p class="d-lead">' + esc(p.summary) + '</p></div></section>' +
      (p.images.length ? '<section class="d-gallery"><div class="d-label">(Galería) ' + pad(p.images.length) + '</div><div class="shots">' +
        p.images.map(function (s, i) { return shotHtml(p, s, i); }).join('') + '</div></section>' : '') +
      (next ? '<a class="next" href="#' + esc(next.slug) + '"><span class="d-label">(Siguiente proyecto)</span><span class="next-title">' + esc(next.title) + ' ↗</span></a>' : '');
  }

  /* ---------- ajustes visuales ---------- */
  function fitOne(el) {
    if (!el || !el.getClientRects().length) return;
    var avail = el.parentElement.clientWidth;
    if (!avail) return;
    el.style.fontSize = '100px';
    var w = el.scrollWidth;
    if (w) el.style.fontSize = (100 * avail / w * 0.995) + 'px';
  }
  function fitAll() {
    Array.prototype.forEach.call(document.querySelectorAll('.fit'), fitOne);
  }
  var raf = 0;
  function paintLead() {
    raf = 0;
    var lead = document.getElementById('lead');
    if (!lead || !leadSpans.length) return;
    var r = lead.getBoundingClientRect(), vh = window.innerHeight;
    var p = reduce ? 1 : (vh * 0.85 - r.top) / (vh * 0.3 + r.height);
    p = Math.max(0, Math.min(1, p));
    var lit = p * leadSpans.length;
    leadSpans.forEach(function (sp, i) {
      sp.style.opacity = (0.3 + 0.7 * Math.max(0, Math.min(1, lit - i))).toFixed(3);
    });
  }
  function reqPaint() { if (!raf) raf = requestAnimationFrame(paintLead); }

  function tickClock() {
    var tz = C.site.timezone, t = '';
    try {
      t = new Intl.DateTimeFormat('es-AR', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: tz || undefined }).format(new Date());
    } catch (e) {
      try { t = new Intl.DateTimeFormat('es-AR', { hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date()); } catch (e2) { t = ''; }
    }
    Array.prototype.forEach.call(document.querySelectorAll('[data-clock]'), function (c) { c.textContent = t; });
  }

  /* ---------- navegación entre portada y proyectos ---------- */
  function route() {
    var h = '';
    try { h = decodeURIComponent(location.hash.replace(/^#/, '')); } catch (e) { h = ''; }
    var idx = -1;
    C.projects.forEach(function (p, i) { if (p.slug === h) idx = i; });
    if (idx >= 0) {
      home.hidden = true;
      detail.innerHTML = detailHtml(C.projects[idx], idx);
      detail.hidden = false;
      fitAll();
      window.scrollTo({ top: 0, behavior: 'instant' });
    } else {
      var wasDetail = !detail.hidden;
      detail.hidden = true; detail.innerHTML = '';
      home.hidden = false;
      fitAll(); paintLead();
      var el = h ? document.getElementById(h) : null;
      if (el) el.scrollIntoView({ behavior: 'instant' });
      else if (wasDetail || !h) window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }

  /* ---------- arranque ---------- */
  function start(data) {
    C = normalize(data);
    var s = C.site;
    applyColors(s.colors);
    document.title = s.pageTitle || s.name || 'Portfolio';
    var meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute('content', String(s.about || '').slice(0, 160));
    app.innerHTML = navHtml(s) + '<div id="home">' + heroHtml(s) + aboutHtml(s) + projectsHtml(s, C.projects) + skillsHtml(s) + contactHtml(s) + '</div><main id="detail" hidden></main>';
    home = document.getElementById('home');
    detail = document.getElementById('detail');
    leadSpans = Array.prototype.slice.call(document.querySelectorAll('#lead > span:not(.lead-indent)'));

    tickClock(); setInterval(tickClock, 20000);
    window.addEventListener('scroll', reqPaint, { passive: true });
    window.addEventListener('resize', function () { fitAll(); reqPaint(); });
    window.addEventListener('hashchange', route);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitAll);
    window.addEventListener('load', fitAll);

    document.addEventListener('click', function (e) {
      var btn = e.target.closest && e.target.closest('#copy');
      if (!btn) return;
      var mail = document.getElementById('email');
      function done(ok) {
        btn.textContent = ok ? 'Copiado' : 'Seleccioná y copiá';
        setTimeout(function () { btn.textContent = 'Copiar'; }, 1800);
      }
      function select() {
        var r = document.createRange(); r.selectNodeContents(mail);
        var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r);
      }
      try {
        navigator.clipboard.writeText(mail.textContent).then(function () { done(true); }, function () { select(); done(false); });
      } catch (err) { select(); done(false); }
    });

    route();
  }

  loadContent().then(start);
})();
