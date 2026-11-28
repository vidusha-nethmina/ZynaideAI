/* ZynAIde — page behaviour. No dependencies. */
(function () {
  'use strict';

  var CFG = window.ZYNAIDE_CONFIG || {};
  var G = window.ZynEmblem;
  var html = document.documentElement;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var SVGNS = 'http://www.w3.org/2000/svg';
  if (reduced) html.classList.add('reduced');

  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function el(tag, attrs, parent) {
    var n = document.createElementNS(SVGNS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function safeUrl(u) { return /^(https?:|mailto:|tel:)/i.test(u || '') ? u : ''; }
  function seeded(seed) { return function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }; }
  var statusLabels = CFG.statusLabels || {};
  var products = CFG.products || [];
  var coco = products.filter(function (p) { return p.id === 'coco'; })[0] || products[0] || {};
  var contact = CFG.contact || {};

  /* ---------------- emblem: hero ---------------- */
  var stageEl = $('.hero__stage');
  var heroCanvas = $('#hero-emblem');
  var replayBtn = $('[data-replay]');
  var hero = null;
  var pinMQ = window.matchMedia('(min-width: 901px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)');
  function setPinned() { html.classList.toggle('pin-mode', pinMQ.matches); if (hero) hero.setScrollDriven(pinMQ.matches); if (replayBtn && pinMQ.matches) replayBtn.hidden = true; }
  var STAGE_TEXT = [
    'Dormant intelligence. A silent network, full of potential.',
    'The first signal. One node awakens and begins to speak.',
    'Collective intelligence. Energy travels, and the network synchronises.',
    'Fully awakened. Independent minds, one intelligence.'
  ];
  var stageText = $('[data-stage-text]'), cueText = $('[data-cue-text]');
  var webgl = window.ZynEmblemGL && window.ZynEmblemGL.supported();
  function noGL() { html.classList.add('no-webgl'); }

  if (!webgl) noGL();
  else {
    try {
      var stageItems = $$('.stages li');
      var replayTimer;
      hero = new window.ZynEmblemGL(heroCanvas, {
        mode: 'awaken',
        reducedMotion: reduced,
        pointerTarget: $('.hero'),
        onLost: noGL,
        onStage: function (s) {
          stageItems.forEach(function (li) { li.classList.toggle('is-active', +li.getAttribute('data-stage') === s); });
          if (stageText) { stageText.classList.remove('is-swap'); void stageText.offsetWidth; stageText.textContent = STAGE_TEXT[s]; stageText.classList.add('is-swap'); }
          clearTimeout(replayTimer);
          if (s === 3 && !reduced && !pinMQ.matches) replayTimer = setTimeout(function () { replayBtn.hidden = false; }, 2600);
        },
        onProgress: function (p) { stageEl.style.setProperty('--awake', p.toFixed(3)); }
      });
      if (reduced) stageEl.style.setProperty('--awake', 1);
      replayBtn.addEventListener('click', function () { replayBtn.hidden = true; hero.replay(); });
      window.ZynHero = hero;
    } catch (e) { noGL(); }
  }
  setPinned();
  if (pinMQ.addEventListener) pinMQ.addEventListener('change', setPinned);
  if (cueText) cueText.textContent = pinMQ.matches && hero ? 'Scroll to awaken' : 'Scroll';

  /* ---------------- emblem: closing (lazy) ---------------- */
  var closingCanvas = $('#closing-emblem');
  if (webgl && !html.classList.contains('no-webgl') && 'IntersectionObserver' in window) {
    var lazy = new IntersectionObserver(function (en) {
      if (!en[0].isIntersecting) return;
      lazy.disconnect();
      try { new window.ZynEmblemGL(closingCanvas, { mode: 'converge', reducedMotion: reduced, pointerTarget: $('.closing') }); }
      catch (e) { $('.closing').classList.add('no-webgl'); closingCanvas.style.display = 'none'; $('.closing .emblem-fallback').style.display = 'block'; }
    }, { rootMargin: '100% 0px' });
    lazy.observe(closingCanvas);
  } else if (webgl) {
    try { new window.ZynEmblemGL(closingCanvas, { mode: 'converge', reducedMotion: true }); } catch (e) { noGL(); }
  }

  /* ---------------- navigation ---------------- */
  var nav = $('[data-nav]');
  var themed = $$('[data-surface]').filter(function (n) { return n !== nav && n.tagName !== 'HEADER'; });
  var spyMap = { home: 'home', about: 'about', technology: 'technology', capabilities: 'technology', products: 'products', roadmap: 'roadmap', team: 'team', contact: 'contact' };
  var spyLinks = $$('[data-spy]');
  var sections = $$('main section[id]');
  var ticking = false;

  function onScroll() {
    ticking = false;
    var y = window.scrollY;
    nav.classList.toggle('is-scrolled', y > 24);
    var probe = nav.offsetHeight / 2, theme = 'dark';
    for (var i = 0; i < themed.length; i++) {
      var r = themed[i].getBoundingClientRect();
      if (r.top <= probe && r.bottom > probe) { theme = themed[i].getAttribute('data-surface'); break; }
    }
    if (!document.body.classList.contains('menu-open')) nav.setAttribute('data-surface', theme);

    var mid = window.innerHeight * 0.4, current = null;
    sections.forEach(function (s) { var r = s.getBoundingClientRect(); if (r.top <= mid && r.bottom > mid) current = s.id; });
    var key = spyMap[current] || null;
    spyLinks.forEach(function (a) {
      if (a.getAttribute('data-spy') === key) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  // mobile menu
  var toggle = $('[data-menu-toggle]'), menu = $('[data-menu]');
  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.querySelector('.sr-only').textContent = open ? 'Close menu' : 'Open menu';
    document.body.classList.toggle('menu-open', open);
    if (open) {
      menu.hidden = false;
      requestAnimationFrame(function () { menu.classList.add('is-open'); });
      nav.setAttribute('data-surface', 'dark');
      var first = menu.querySelector('a'); if (first) first.focus();
    } else {
      menu.classList.remove('is-open'); menu.hidden = true; onScroll();
    }
  }
  toggle.addEventListener('click', function () { setMenu(toggle.getAttribute('aria-expanded') !== 'true'); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { setMenu(false); toggle.focus(); }
    if (e.key === 'Tab' && toggle.getAttribute('aria-expanded') === 'true') {
      var f = [toggle].concat($$('a', menu)), i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  });
  window.addEventListener('resize', function () { if (window.innerWidth > 1100 && toggle.getAttribute('aria-expanded') === 'true') setMenu(false); });

  // move focus to the section after in-page navigation (keyboard & screen readers)
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href').slice(1), target = id && document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    if (window.ZynScroll && window.ZynScroll.enabled) {
      window.ZynScroll.to(id === 'home' ? 0 : target.getBoundingClientRect().top + window.scrollY - nav.offsetHeight);
    } else target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    if (history.pushState) history.pushState(null, '', '#' + id);
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  });

  /* ---------------- reveals ---------------- */
  function revealAll() { $$('[data-reveal], [data-reveal-group], .hero__title').forEach(function (n) { n.classList.add('is-in'); }); }
  if (!('IntersectionObserver' in window) || reduced) revealAll();
  else {
    // Masked headings (clip-path) can't be observed directly: Chrome counts a fully
    // clipped element as not intersecting. Watch their parent and reveal the child.
    var masked = '.display, .closing__title, .coco__name';
    var proxies = new Map();
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        if (!e.isIntersecting) return;
        (proxies.get(e.target) || [e.target]).forEach(function (t) { t.classList.add('is-in'); });
        io.unobserve(e.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    $$('[data-reveal], [data-reveal-group]').forEach(function (n) {
      if (n.matches(masked) && n.parentElement) {
        var p = n.parentElement, list = proxies.get(p);
        if (list) list.push(n); else { proxies.set(p, [n]); io.observe(p); }
      } else io.observe(n);
    });
    requestAnimationFrame(function () { $('.hero__title').classList.add('is-in'); });
  }
  function whenVisible(node, cb, threshold) {
    if (!node) return;
    if (reduced || !('IntersectionObserver' in window)) { cb(); return; }
    var o = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { o.disconnect(); cb(); } }, { threshold: threshold || 0.3 });
    o.observe(node);
  }

  /* ---------------- 01 — fragments become a network ---------------- */
  (function connectArt() {
    var svg = $('.connect-art'); if (!svg) return;
    var guides = $('.connect-art__guides', svg), links = $('.connect-art__links', svg), nodesG = $('.connect-art__nodes', svg);
    [[20, 260, 500, 260], [260, 20, 260, 500], [60, 60, 460, 460]].forEach(function (l) { el('line', { x1: l[0], y1: l[1], x2: l[2], y2: l[3] }, guides); });
    var S = 78, pts = [];
    for (var q = -2; q <= 2; q++) for (var r = -2; r <= 2; r++) {
      if (Math.abs(q + r) > 2) continue;
      pts.push({ x: 260 + S * (q + r / 2), y: 260 + S * r * 0.866, core: q === 0 && r === 0 });
    }
    var rand = seeded(7);
    pts.forEach(function (p) {
      p.sx = 40 + rand() * 440; p.sy = 40 + rand() * 440;
    });
    for (var i = 0; i < pts.length; i++) for (var j = i + 1; j < pts.length; j++) {
      var d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
      if (d < S * 1.05) {
        var ln = el('line', { x1: pts[i].x, y1: pts[i].y, x2: pts[j].x, y2: pts[j].y }, links);
        ln.style.setProperty('--len', Math.ceil(d));
        ln.style.transitionDelay = (0.5 + Math.hypot(pts[i].x - 260, pts[i].y - 260) / 520) + 's';
      }
    }
    pts.forEach(function (p) {
      var c = el('circle', { cx: p.sx, cy: p.sy, r: p.core ? 9 : 5.5, 'class': p.core ? 'is-core' : '' }, nodesG);
      c.style.setProperty('--dx', (p.x - p.sx) + 'px'); c.style.setProperty('--dy', (p.y - p.sy) + 'px');
    });
    whenVisible(svg, function () { setTimeout(function () { svg.classList.add('is-connected'); }, reduced ? 0 : 350); }, 0.35);
  })();

  /* ---------------- 02 — agent network ---------------- */
  var AGENTS = {
    coordinator: { name: 'Coordinator Agent', role: 'Conducts the ensemble', desc: 'Manages incoming requests, organises workflows and coordinates communication between agents.', nodes: ['C'], edges: ['UL-C', 'C-LR'], z: [0, 1, 2] },
    research: { name: 'Research Agent', role: 'Finds what the institution knows', desc: 'Retrieves relevant information from authorised institutional knowledge sources using Retrieval-Augmented Generation (RAG).', nodes: ['UL', 'LL'], edges: ['UL-C', 'UL-LL'], z: [] },
    feasibility: { name: 'Feasibility Agent', role: 'Tests ideas against reality', desc: 'Evaluates findings against practical considerations, available options and real-world constraints.', nodes: ['UR'], edges: [], z: [0, 1] },
    review: { name: 'Review Agent', role: 'The careful final listener', desc: 'Checks reasoning, supporting references, limitations and response quality before delivering the final answer.', nodes: ['LR'], edges: ['C-LR', 'LR-B'], z: [] }
  };
  var net = $('.agent-net'), netParts = { nodes: {}, edges: {}, z: [], labels: {}, rings: {} };
  (function buildNet() {
    if (!net) return;
    var S = 100, N = G.nodes;
    function P(k) { return [N[k][0] * S, -N[k][1] * S]; }
    var g = el('g', {}, net);
    // request signal (dotted, not part of the emblem)
    var sig = el('line', { x1: 0, y1: -100, x2: 0, y2: -13, 'class': 'edge', 'stroke-dasharray': '2 4', opacity: .7 }, g);
    netParts.edges['T-C'] = sig;
    G.beams.forEach(function (b) {
      var a = P(b[0]), c = P(b[1]);
      netParts.edges[b[0] + '-' + b[1]] = el('line', { x1: a[0], y1: a[1], x2: c[0], y2: c[1], 'class': 'edge' }, g);
    });
    G.zQuads().forEach(function (q) {
      netParts.z.push(el('polygon', { points: q.quad.map(function (p) { return (p[0] * S).toFixed(1) + ',' + (-p[1] * S).toFixed(1); }).join(' '), 'class': 'zpoly' }, g));
    });
    var agentAt = { C: 'coordinator', UL: 'research', UR: 'feasibility', LR: 'review' };
    G.sphereNodes.forEach(function (k) {
      var p = P(k);
      netParts.rings[k] = el('circle', { cx: p[0], cy: p[1], r: 12.5, 'class': 'ring' }, g);
      var c = el('circle', { cx: p[0], cy: p[1], r: k === 'C' ? 13 : 12.5, 'class': 'node' + (agentAt[k] ? ' is-agent' : '') }, g);
      if (agentAt[k]) {
        c.setAttribute('data-agent', agentAt[k]);
        c.addEventListener('click', function () { selectAgent(agentAt[k], true); });
      }
      netParts.nodes[k] = c;
    });
    var labels = {
      T: ['Request', 0, -120, 'middle'], B: ['Response', 0, 127, 'middle'],
      UL: ['Research', -100, 0.5 * -100 - 18, 'middle'], UR: ['Feasibility', 100, -68, 'middle'],
      LR: ['Review', 100, 72, 'middle'], LL: ['Knowledge', -100, 72, 'middle'], C: ['Coordinator', 0, 30, 'middle']
    };
    Object.keys(labels).forEach(function (k) {
      var l = labels[k];
      var t = el('text', { x: l[1], y: l[2], 'text-anchor': l[3], 'paint-order': 'stroke', stroke: '#2C2535', 'stroke-width': 4 }, net);
      t.textContent = l[0];
      netParts.labels[k] = t;
    });
    netParts.pulse = el('circle', { r: 4, 'class': 'pulse', cx: 0, cy: -100 }, net);
  })();

  function setHot(spec) {
    if (!net) return;
    Object.keys(netParts.nodes).forEach(function (k) {
      var on = spec.nodes.indexOf(k) > -1;
      netParts.nodes[k].classList.toggle('is-hot', on);
      netParts.rings[k].classList.toggle('is-hot', on && k !== 'LL' && k !== 'T' && k !== 'B');
      netParts.labels[k].classList.toggle('is-hot', on);
    });
    Object.keys(netParts.edges).forEach(function (k) { netParts.edges[k].classList.toggle('is-hot', spec.edges.indexOf(k) > -1); });
    netParts.z.forEach(function (p, i) { p.classList.toggle('is-hot', spec.z.indexOf(i) > -1); });
  }

  var tabs = $$('.agent-tabs [role="tab"]'), panel = $('#panel-agent'), currentAgent = 'coordinator';
  function selectAgent(id, focus) {
    currentAgent = id;
    var a = AGENTS[id];
    tabs.forEach(function (t) {
      var on = t.getAttribute('data-agent') === id;
      t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
      if (on) { panel.setAttribute('aria-labelledby', t.id); if (focus) t.focus(); }
    });
    $('[data-agent-name]').textContent = a.name;
    $('[data-agent-role]').textContent = a.role;
    $('[data-agent-desc]').textContent = a.desc;
    setHot(a);
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { selectAgent(t.getAttribute('data-agent')); });
    t.addEventListener('keydown', function (e) {
      var k = e.key, n = null;
      if (k === 'ArrowDown' || k === 'ArrowRight') n = (i + 1) % tabs.length;
      if (k === 'ArrowUp' || k === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length;
      if (k === 'Home') n = 0; if (k === 'End') n = tabs.length - 1;
      if (n !== null) { e.preventDefault(); selectAgent(tabs[n].getAttribute('data-agent'), true); }
    });
  });
  selectAgent('coordinator');

  // trace a request through the network
  var FLOW = [
    { key: 'request', nodes: ['T'], edges: ['T-C'], z: [], path: ['T', 'C'] },
    { key: 'coordinator', agent: 'coordinator', nodes: ['C'], edges: [], z: [], path: ['C'] },
    { key: 'research', agent: 'research', nodes: ['UL', 'LL'], edges: ['UL-C', 'UL-LL'], z: [], path: ['C', 'UL', 'LL', 'UL'] },
    { key: 'feasibility', agent: 'feasibility', nodes: ['UR'], edges: [], z: [0, 1], path: ['UL', 'C', 'J1', 'UR'] },
    { key: 'review', agent: 'review', nodes: ['LR'], edges: ['C-LR'], z: [], path: ['UR', 'J1', 'C', 'LR'] },
    { key: 'response', nodes: ['B'], edges: ['LR-B'], z: [], path: ['LR', 'B'] }
  ];
  var flowItems = $$('.flow li'), playBtn = $('[data-play-flow]'), playing = false;
  var pulseToken = 0;
  function movePulse(path, dur, done) {
    var token = ++pulseToken;
    var pts = path.map(function (k) { return [G.nodes[k][0] * 100, -G.nodes[k][1] * 100]; });
    var pulse = netParts.pulse;
    if (reduced || pts.length < 2) { pulse.style.opacity = 0; setTimeout(done, reduced ? 700 : dur); return; }
    var lens = [], total = 0;
    for (var i = 1; i < pts.length; i++) { var d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); lens.push(d); total += d; }
    var t0 = performance.now();
    pulse.style.opacity = 1;
    (function f(t) {
      if (token !== pulseToken) return;
      var k = Math.min(1, (t - t0) / dur), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2, dist = e * total, i = 0;
      while (i < lens.length - 1 && dist > lens[i]) { dist -= lens[i]; i++; }
      var u = lens[i] ? dist / lens[i] : 1;
      pulse.setAttribute('cx', pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u);
      pulse.setAttribute('cy', pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u);
      if (k < 1) requestAnimationFrame(f); else done();
    })(t0);
  }
  if (playBtn) playBtn.addEventListener('click', function () {
    if (playing) return;
    playing = true; playBtn.setAttribute('aria-disabled', 'true');
    var i = 0;
    (function step() {
      if (i >= FLOW.length) {
        netParts.pulse.style.opacity = 0;
        flowItems.forEach(function (li) { li.classList.remove('is-hot'); });
        selectAgent(currentAgent);
        playing = false; playBtn.removeAttribute('aria-disabled');
        return;
      }
      var s = FLOW[i];
      flowItems.forEach(function (li) { li.classList.toggle('is-hot', li.getAttribute('data-flow') === s.key); });
      if (s.agent) {
        var a = AGENTS[s.agent];
        $('[data-agent-name]').textContent = a.name; $('[data-agent-role]').textContent = a.role; $('[data-agent-desc]').textContent = a.desc;
        tabs.forEach(function (t) { t.setAttribute('aria-selected', String(t.getAttribute('data-agent') === s.agent)); t.tabIndex = t.getAttribute('data-agent') === s.agent ? 0 : -1; });
        currentAgent = s.agent;
      }
      setHot(s);
      movePulse(s.path, 1100, function () { i++; setTimeout(step, 250); });
    })();
  });

  // pinned scene: scrolling steps through the request flow
  var agentsTrack = $('.agents-track'), flowCount = $('[data-flow-count]'), flowBar = $('.agents-progress__bar span'), lastStep = -1;
  function showFlowStep(i) {
    var st = FLOW[i];
    flowItems.forEach(function (li) { li.classList.toggle('is-hot', li.getAttribute('data-flow') === st.key); });
    if (st.agent) {
      var a = AGENTS[st.agent];
      $('[data-agent-name]').textContent = a.name; $('[data-agent-role]').textContent = a.role; $('[data-agent-desc]').textContent = a.desc;
      tabs.forEach(function (t) { var on = t.getAttribute('data-agent') === st.agent; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; });
      currentAgent = st.agent;
    }
    setHot(st);
    movePulse(st.path, 650, function () {});
    if (flowCount) flowCount.textContent = 'Step 0' + (i + 1) + ' / 0' + FLOW.length;
  }
  function agentScroll() {
    if (!agentsTrack || !pinMQ.matches || playing) return;
    var navH = nav.offsetHeight, r = agentsTrack.getBoundingClientRect();
    var total = agentsTrack.offsetHeight - (window.innerHeight - navH);
    if (total <= 0) return;
    var s = Math.max(0, Math.min(0.9999, -(r.top - navH) / total));
    if (flowBar) flowBar.style.transform = 'scaleX(' + ((Math.floor(s * FLOW.length) + 1) / FLOW.length).toFixed(3) + ')';
    if (r.top > window.innerHeight || r.bottom < 0) return;
    var step = Math.floor(s * FLOW.length);
    if (step !== lastStep) { lastStep = step; showFlowStep(step); }
  }
  window.addEventListener('scroll', function () { requestAnimationFrame(agentScroll); }, { passive: true });
  agentScroll();

  /* ---------------- 03 — capabilities ---------------- */
  var capTag = { planned: ['tag--planned', 'Planned'], 'in-development': ['tag--dev', 'In development'], implemented: ['tag--live', 'Implemented'] };
  var capList = $('[data-caps]');
  if (capList) {
    capList.setAttribute('data-reveal-group', '');
    capList.innerHTML = (CFG.capabilities || []).map(function (c, i) {
      var t = capTag[c.status] || capTag.planned;
      return '<li class="cap-row"><span class="cap-row__n">03.' + (i + 1) + '</span><h3>' + esc(c.title) + '</h3><span class="tag ' + t[0] + '">' + t[1] + '</span><p>' + esc(c.benefit) + '</p></li>';
    }).join('');
    if (!reduced && 'IntersectionObserver' in window) whenVisible(capList, function () { capList.classList.add('is-in'); }, 0.05);
    else capList.classList.add('is-in');
  }
  (function strata() {
    var g = $('.strata__plates'); if (!g) return;
    var layers = ['Institutional knowledge', 'Retrieval · RAG', 'Specialised agents', 'Review', 'Human oversight'];
    var cx = 100, base = 290, rx = 86, ry = rx * 0.42, th = 9;
    function hex(dy) { var p = []; for (var i = 0; i < 6; i++) { var a = i * Math.PI / 3; p.push((cx + rx * Math.cos(a)).toFixed(1) + ',' + (base + dy + ry * Math.sin(a)).toFixed(1)); } return p; }
    layers.forEach(function (name, i) {
      var pg = el('g', { 'class': 'plate' + (i === layers.length - 1 ? ' is-hot' : '') }, g);
      pg.style.transform = 'translateY(' + (-i * 54) + 'px)';
      pg.style.transitionDelay = (i * 0.08) + 's';
      var top = hex(0), bot = hex(th);
      // side band (front half)
      el('polygon', { points: [top[0], top[1], top[2], top[3], bot[3], bot[2], bot[1], bot[0]].join(' '), fill: '#D9D2C7' }, pg).setAttribute('class', 'plate-side');
      el('polygon', { points: top.join(' '), 'class': 'plate-top' }, pg);
      el('line', { x1: cx + rx + 4, y1: base, x2: cx + rx + 22, y2: base }, pg);
      var t = el('text', { x: cx + rx + 28, y: base + 3 }, pg); t.textContent = name;
    });
  })();

  /* ---------------- 04 — Coco ---------------- */
  (function cocoCTA() {
    var box = $('[data-coco-cta]'); if (!box) return;
    var st = $('[data-coco-status]'); if (st && coco.statusLabel) st.textContent = coco.statusLabel;
    var url = safeUrl(coco.url);
    if (url) {
      box.innerHTML = '<a class="btn btn--primary" href="' + esc(url) + '" target="_blank" rel="noopener">Launch ZynAIde Coco <span class="btn__arrow" aria-hidden="true">↗</span><span class="sr-only">(opens the ZynAIde Coco application in a new tab)</span></a>' +
        '<p class="coco__caps-note" style="margin:0">Opens the separate ZynAIde Coco application.</p>';
    } else {
      box.innerHTML = '<div class="soon"><span class="soon__label">Launch · Coming soon</span><p>The ZynAIde Coco application isn’t publicly available yet. <a href="#contact">Contact us</a> to follow the pilot or discuss collaboration.</p></div>';
    }
  })();

  (function frond() {
    var svg = $('.frond'); if (!svg) return;
    var g = el('g', { 'class': reduced ? '' : 'frond-sway' }, svg);
    var P0 = [110, 700], P1 = [250, 300], P2 = [520, 70];
    function at(t) { var u = 1 - t; return [u * u * P0[0] + 2 * u * t * P1[0] + t * t * P2[0], u * u * P0[1] + 2 * u * t * P1[1] + t * t * P2[1]]; }
    function tan(t) { var d = [2 * (1 - t) * (P1[0] - P0[0]) + 2 * t * (P2[0] - P1[0]), 2 * (1 - t) * (P1[1] - P0[1]) + 2 * t * (P2[1] - P1[1])]; var l = Math.hypot(d[0], d[1]); return [d[0] / l, d[1] / l]; }
    var rand = seeded(23), paths = [];
    for (var t = 0.14; t < 0.985; t += 0.026) {
      var p = at(t), d = tan(t), n = [-d[1], d[0]];
      var L = 30 + 190 * Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.05)), 0.9) * (1 - t * 0.35);
      [1, -1].forEach(function (side) {
        var ang = 0.62; // leaflets sweep towards the tip
        var dir = [n[0] * side * Math.cos(ang) + d[0] * Math.sin(ang), n[1] * side * Math.cos(ang) + d[1] * Math.sin(ang)];
        var end = [p[0] + dir[0] * L, p[1] + dir[1] * L + L * 0.22];
        var ctrl = [p[0] + dir[0] * L * 0.55, p[1] + dir[1] * L * 0.55 - L * 0.06];
        var path = el('path', { d: 'M' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ' Q' + ctrl[0].toFixed(1) + ' ' + ctrl[1].toFixed(1) + ' ' + end[0].toFixed(1) + ' ' + end[1].toFixed(1), 'class': 'leaflet' + (rand() > 0.8 ? ' is-lit' : '') }, g);
        path.style.transitionDelay = (0.4 + t * 1.6) + 's';
        paths.push(path);
      });
    }
    var rach = el('path', { d: 'M' + P0.join(' ') + ' Q' + P1.join(' ') + ' ' + P2.join(' '), 'class': 'rachis' }, g);
    paths.push(rach);
    paths.forEach(function (pa) { pa.style.setProperty('--len', Math.ceil(pa.getTotalLength ? pa.getTotalLength() : 400)); });
    whenVisible($('.coco__feature'), function () { svg.classList.add('is-grown'); }, 0.15);
  })();

  /* ---------------- 05 — ecosystem & portfolio ---------------- */
  var MOTIFS = {
    coco: { beams: ['UL-C', 'C-LR'], nodes: ['C', 'UL', 'LR'], z: true },
    public: { beams: ['T-UL', 'T-UR', 'UL-LL', 'UR-LR', 'LL-B', 'LR-B'], nodes: ['T', 'UL', 'UR', 'LL', 'LR', 'B'] },
    education: { beams: ['T-LL', 'T-LR', 'UL-B', 'UR-B'], nodes: ['T', 'B'] },
    research: { beams: ['T-UL', 'UL-LL', 'UL-B', 'UL-C'], nodes: ['UL', 'C'] },
    enterprise: { beams: ['UL-C', 'C-LR', 'T-UR', 'LL-B'], nodes: ['C', 'T', 'UR', 'LL', 'B'], z: true }
  };
  function miniEmblem(motif) {
    var m = MOTIFS[motif] || { beams: [], nodes: ['C'] }, S = 100, N = G.nodes, out = '';
    G.beams.forEach(function (b) {
      var k = b[0] + '-' + b[1], A = N[b[0]], B = N[b[1]];
      out += '<line x1="' + A[0] * S + '" y1="' + -A[1] * S + '" x2="' + B[0] * S + '" y2="' + -B[1] * S + '"' + (m.beams.indexOf(k) > -1 ? ' class="hl"' : '') + '/>';
    });
    if (m.z) G.zQuads().forEach(function (q) { out += '<polygon points="' + q.quad.map(function (p) { return p[0] * S + ',' + -p[1] * S; }).join(' ') + '" fill="currentColor" opacity=".55"/>'; });
    G.sphereNodes.forEach(function (k) { out += '<circle cx="' + N[k][0] * S + '" cy="' + -N[k][1] * S + '" r="' + (k === 'C' ? 11 : 10) + '"' + (m.nodes.indexOf(k) > -1 ? ' class="hl"' : '') + '/>'; });
    return '<svg viewBox="-104 -114 208 228" aria-hidden="true" focusable="false">' + out + '</svg>';
  }

  var pfList = $('[data-portfolio]');
  if (pfList) {
    pfList.innerHTML = products.map(function (p, i) {
      var url = safeUrl(p.url), live = url && (p.status === 'available' || p.status === 'in-development');
      var label = p.statusLabel || statusLabels[p.status] || p.status;
      var name = p.id === 'coco' ? 'ZynAIde <em>Coco</em>' : esc(p.name);
      var action = live ? '<a class="pf__link" href="' + esc(url) + '" target="_blank" rel="noopener">Launch ' + esc(p.name) + ' ↗<span class="sr-only"> (opens in a new tab)</span></a>'
        : (p.featured ? '<a class="pf__link" href="#products">View the product</a>' : '');
      return '<li class="pf' + (p.featured ? ' pf--featured' : '') + '"' + (p.motif === 'coco' ? ' style="color:var(--leaf-soft)"' : ' style="color:var(--silver)"') + '>' +
        '<div class="pf__top"><span class="pf__n">P.' + String(i + 1).padStart(2, '0') + (p.featured ? ' · First product' : '') + '</span><span class="pf__status pf__status--' + esc(p.status) + '">' + esc(label) + '</span></div>' +
        '<div class="pf__art">' + miniEmblem(p.motif) + '</div>' +
        '<p class="pf__domain">' + esc(p.domain || '') + '</p>' +
        '<h3 style="color:var(--pearl)">' + name + '</h3>' +
        '<p>' + esc(p.summary || '') + '</p>' + action + '</li>';
    }).join('');
    var note = document.createElement('p');
    note.className = 'portfolio-note';
    note.textContent = 'Future concepts are directions under exploration. They have no release dates and are not confirmed projects or partnerships.';
    pfList.parentNode.insertBefore(note, pfList.nextSibling);
  }

  (function eco() {
    var svg = $('.eco__net'); if (!svg) return;
    var lat = el('g', { 'class': 'lattice' }, svg);
    for (var x = -300; x <= 300; x += 60) el('line', { x1: x, y1: -170, x2: x + 98, y2: 170 }, lat);
    for (x = -300; x <= 400; x += 60) el('line', { x1: x, y1: -170, x2: x - 98, y2: 170 }, lat);
    var slots = [[-205, -62], [205, -62], [-205, 72], [205, 72], [0, -132], [0, 140], [-280, 5], [280, 5]];
    var all = products.concat([{ id: '_next', name: 'Next', ghost: true }]);
    var linksG = el('g', {}, svg), nodesG = el('g', {}, svg);
    all.forEach(function (p, i) {
      var s = slots[i % slots.length], ring = Math.floor(i / slots.length), sx = s[0] * (1 + ring * 0.25), sy = s[1] * (1 + ring * 0.2);
      var live = p.status === 'in-development' || p.status === 'available';
      var ln = el('line', { x1: 0, y1: 0, x2: sx, y2: sy, 'class': 'eco-link' + (live ? ' is-live' : '') }, linksG);
      if (p.ghost) ln.setAttribute('opacity', '.4');
      var g = el('g', { 'class': 'eco__node' + (live ? ' is-live' : ''), transform: 'translate(' + sx + ' ' + sy + ')' }, nodesG);
      g.style.transitionDelay = ln.style.transitionDelay = (0.25 + i * 0.18) + 's';
      el('circle', { r: 15, 'class': 'halo', 'stroke-dasharray': p.ghost ? '2 3' : '' }, g);
      if (!p.ghost) el('circle', { r: 5.5, 'class': 'core' }, g);
      else el('text', { y: 3, 'text-anchor': 'middle' }, g).textContent = '+';
      var t = el('text', { y: sy < 0 && Math.abs(sx) < 10 ? -24 : 32, 'text-anchor': 'middle' }, g);
      t.textContent = p.ghost ? 'Future products' : p.name;
      if (!p.ghost) {
        var st = el('text', { y: (sy < 0 && Math.abs(sx) < 10 ? -24 : 32) + 12, 'text-anchor': 'middle', opacity: .65 }, g);
        st.textContent = statusLabels[p.status] || '';
      }
    });
    var hub = el('g', { 'class': 'eco__hub' }, svg);
    el('circle', { r: 58, fill: '#17141F', stroke: 'rgba(201,201,208,.25)' }, hub);
    el('circle', { r: 70, fill: 'none', stroke: 'rgba(98,223,232,.18)', 'stroke-dasharray': '1 5' }, hub);
    var img = el('image', { href: (CFG.brand && CFG.brand.emblem) || 'assets/brand/emblem.svg', x: -32, y: -37, width: 64, height: 74 }, hub);
    img.setAttributeNS('http://www.w3.org/1999/xlink', 'href', (CFG.brand && CFG.brand.emblem) || 'assets/brand/emblem.svg');
    var cap = el('text', { y: 94, 'text-anchor': 'middle', 'class': '' , fill: '#C9C9D0', 'font-family': 'Geist Mono, monospace', 'font-size': 8, 'letter-spacing': '1.5' }, hub);
    cap.textContent = 'ZYNAIDE PLATFORM';
  })();

  /* ---------------- 07 — team ---------------- */
  (function team() {
    var list = $('[data-team]'), T = CFG.team || {};
    var intro = $('[data-team-intro]');
    if (intro && T.name) intro.textContent = T.name + ', ' + (T.institution || '') + '. A student team designing and building ZynAIde, from research and AI engineering to ethics and experience design.';
    if (!list) return;
    list.innerHTML = (T.members || []).map(function (m, i) {
      var initials = m.name.split(/\s+/).map(function (w) { return w.charAt(0); }).join('').slice(0, 2);
      var photo = m.photo ? '<img src="' + esc(m.photo) + '" alt="Portrait of ' + esc(m.name) + '" loading="lazy" decoding="async">'
        : '<div class="member__mono" aria-hidden="true"><svg viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice">' + latticeLines(i) + '</svg><b>' + esc(initials) + '</b></div>';
      var li = safeUrl(m.linkedin) ? '<a class="member__in" href="' + esc(m.linkedin) + '" target="_blank" rel="noopener" aria-label="' + esc(m.name) + ' on LinkedIn (opens in a new tab)">LinkedIn ↗</a>' : '';
      return '<li class="member" data-reveal><div class="member__frame"><span class="member__n">07.0' + (i + 1) + '</span>' + photo + '</div><h3>' + esc(m.name) + '</h3><p>' + esc(m.role) + '</p>' + li + '</li>';
    }).join('');
    $$('.member', list).forEach(function (n, i) {
      n.style.transitionDelay = (i * 0.08) + 's';
      if (reduced || !('IntersectionObserver' in window)) n.classList.add('is-in');
      else whenVisible(n, function () { n.classList.add('is-in'); }, 0.1);
    });
  })();
  function latticeLines(seed) {
    var out = '', s = 46, off = (seed * 17) % s;
    for (var x = -400; x < 700; x += s) {
      out += '<line x1="' + (x + off) + '" y1="0" x2="' + (x + off + 231) + '" y2="400"/>';
      out += '<line x1="' + (x + off) + '" y1="0" x2="' + (x + off - 231) + '" y2="400"/>';
    }
    return out;
  }

  /* ---------------- 08 — contact ---------------- */
  var email = (contact.email || '').trim(), phone = (contact.phone || '').trim();
  (function details() {
    var dl = $('[data-contact-details]'), rows = '';
    if (email) rows += '<dt>Email</dt><dd><a href="mailto:' + esc(email) + '">' + esc(email) + '</a></dd>';
    if (phone) rows += '<dt>Phone</dt><dd><a href="tel:' + esc(phone.replace(/\s+/g, '')) + '">' + esc(phone) + '</a></dd>';
    if (contact.location) rows += '<dt>Based in</dt><dd>' + esc(contact.location) + '</dd>';
    if (dl) dl.innerHTML = rows;
  })();

  var form = $('#contact-form');
  if (form) {
    var status = $('[data-form-status]'), submit = $('[data-submit]');
    var endpoint = ((CFG.form && CFG.form.endpoint) || '').trim();
    var mode = endpoint ? 'endpoint' : (email ? 'mailto' : 'none');
    if (mode === 'none') {
      submit.disabled = true; submit.setAttribute('aria-disabled', 'true');
      status.textContent = 'Online enquiries open soon. This form isn’t connected yet, so it can’t send messages.';
    } else if (mode === 'mailto') {
      submit.innerHTML = 'Open in your email app <span class="btn__arrow" aria-hidden="true">→</span>';
    }
    var fields = {
      name: { el: $('#f-name'), err: $('#e-name'), check: function (v) { return v.trim().length >= 2 ? '' : 'Please enter your name.'; } },
      email: { el: $('#f-email'), err: $('#e-email'), check: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Please enter a valid email address, like name@organisation.com.'; } },
      message: { el: $('#f-msg'), err: $('#e-msg'), check: function (v) { return v.trim().length >= 10 ? '' : 'Please write a short message (at least 10 characters).'; } }
    };
    function validate(key) {
      var f = fields[key], msg = f.check(f.el.value);
      f.err.textContent = msg;
      if (msg) f.el.setAttribute('aria-invalid', 'true'); else f.el.removeAttribute('aria-invalid');
      return !msg;
    }
    Object.keys(fields).forEach(function (k) {
      fields[k].el.addEventListener('blur', function () { if (fields[k].el.value) validate(k); });
      fields[k].el.addEventListener('input', function () { if (fields[k].el.getAttribute('aria-invalid')) validate(k); });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (mode === 'none') return;
      var ok = true, first = null;
      Object.keys(fields).forEach(function (k) { if (!validate(k)) { ok = false; first = first || fields[k].el; } });
      status.className = 'form__status';
      if (!ok) { status.textContent = 'Please check the highlighted fields.'; status.classList.add('is-error'); first.focus(); return; }
      if ($('#f-web').value) return; // honeypot filled: likely automated
      var data = {
        name: fields.name.el.value.trim(), email: fields.email.el.value.trim(),
        organisation: $('#f-org').value.trim(), message: fields.message.el.value.trim()
      };
      if (mode === 'mailto') {
        var subject = 'Enquiry from ' + data.name + (data.organisation ? ' (' + data.organisation + ')' : '');
        var body = data.message + '\n\n— ' + data.name + (data.organisation ? ', ' + data.organisation : '') + '\n' + data.email;
        window.location.href = 'mailto:' + email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
        status.innerHTML = 'Your email app should open with the message ready to send. Nothing is sent until you send it there. If it didn’t open, write to <a href="mailto:' + esc(email) + '">' + esc(email) + '</a>.';
        return;
      }
      submit.disabled = true; status.textContent = 'Sending…';
      fetch(endpoint, {
        method: (CFG.form && CFG.form.method) || 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(data)
      }).then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        status.textContent = 'Thank you, your message has been sent. We’ll reply by email.';
        status.classList.add('is-ok'); form.reset();
      }).catch(function () {
        status.innerHTML = 'Sorry, your message couldn’t be sent. Please try again' + (email ? ' or email <a href="mailto:' + esc(email) + '">' + esc(email) + '</a>' : '') + '.';
        status.classList.add('is-error');
      }).then(function () { submit.disabled = false; });
    });
  }

  /* ---------------- footer & privacy ---------------- */
  var yr = $('[data-year]'); if (yr) yr.textContent = (CFG.site && CFG.site.year) || new Date().getFullYear();
  var fp = $('[data-footer-products]');
  if (fp) {
    var cu = safeUrl(coco.url);
    fp.innerHTML = '<li><a href="' + (cu ? esc(cu) + '" target="_blank" rel="noopener' : '#products') + '">' + esc(coco.name || 'ZynAIde Coco') + (cu ? ' ↗' : '') + '</a></li>' +
      '<li><span>' + esc(coco.statusLabel || statusLabels[coco.status] || '') + '</span></li>' +
      '<li><a href="#roadmap">Future concepts</a></li>';
  }
  var fc = $('[data-footer-contact]');
  if (fc) {
    var c = '';
    if (email) c += '<li><a href="mailto:' + esc(email) + '">' + esc(email) + '</a></li>';
    if (phone) c += '<li><a href="tel:' + esc(phone.replace(/\s+/g, '')) + '">' + esc(phone) + '</a></li>';
    if (contact.location) c += '<li><span>' + esc(contact.location) + '</span></li>';
    c += '<li><a href="#contact">Partnership enquiries</a></li>';
    fc.innerHTML = c;
  }
  var fs = $('[data-footer-social]');
  if (fs) fs.innerHTML = (CFG.social || []).filter(function (s) { return safeUrl(s.url); }).map(function (s) {
    return '<li><a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.label) + '<span class="sr-only"> (opens in a new tab)</span></a></li>';
  }).join('');

  var dlg = $('#privacy');
  $$('[data-open-privacy]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (dlg && dlg.showModal) dlg.showModal(); else if (dlg) dlg.setAttribute('open', '');
    });
  });
  if (dlg) dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
})();
