/*
 * ZynAIde — scroll motion
 * - Smooth (inertial) wheel scrolling on desktop mice/trackpads. Touch, keyboard,
 *   scrollbar dragging and reduced-motion users keep native scrolling.
 * - Smooth anchor navigation (window.ZynScroll.to)
 * - Scroll progress line, scroll-linked hero, gentle parallax.
 * No dependencies. Disabled entirely under prefers-reduced-motion.
 */
(function () {
  'use strict';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;
  if (reduced) return;

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function maxY() { return root.scrollHeight - window.innerHeight; }
  function easeInOut(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  /* ---------------- smooth scrolling engine ---------------- */
  var finePointer = window.matchMedia('(pointer: fine)').matches;
  var current = window.scrollY, target = current, running = false, lastSet = current;
  var tween = null; // {from, to, start, dur}
  var LERP = 0.095;

  function step(now) {
    if (tween) {
      var k = clamp((now - tween.start) / tween.dur, 0, 1);
      current = tween.from + (tween.to - tween.from) * easeInOut(k);
      if (k >= 1) { current = tween.to; target = current; tween = null; }
    } else {
      current += (target - current) * LERP;
      if (Math.abs(target - current) < 0.4) current = target;
    }
    lastSet = current;
    window.scrollTo(0, current);
    if (tween || current !== target) requestAnimationFrame(step);
    else running = false;
  }
  function run() { if (!running) { running = true; requestAnimationFrame(step); } }
  function stop() { running = false; tween = null; current = target = window.scrollY; }

  var api = {
    enabled: false,
    to: function (y) {
      y = clamp(y, 0, maxY());
      var from = window.scrollY, dist = Math.abs(y - from);
      if (dist < 2) return;
      current = from;
      tween = { from: from, to: y, start: performance.now(), dur: clamp(dist / 2.6, 650, 1500) };
      target = y;
      run();
    }
  };
  window.ZynScroll = api;

  if (finePointer) {
    api.enabled = true;
    root.style.scrollBehavior = 'auto'; // the engine handles smoothing
    window.addEventListener('wheel', function (e) {
      if (e.ctrlKey || e.defaultPrevented) return;                       // pinch / zoom
      if (document.body.classList.contains('menu-open')) return;
      if (e.target.closest && e.target.closest('textarea, select, dialog[open], [data-native-scroll]')) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;                // horizontal gestures
      e.preventDefault();
      var d = e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? window.innerHeight : 1);
      if (!running) { current = target = window.scrollY; }
      if (tween) { target = current; tween = null; }
      target = clamp(target + d, 0, maxY());
      run();
    }, { passive: false });
    // any native scroll input takes over immediately
    ['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) {
      window.addEventListener(ev, function (e) {
        if (ev === 'keydown' && /^(Shift|Control|Alt|Meta|Tab)$/.test(e.key)) return;
        if (running) stop();
      }, { passive: true });
    });
    window.addEventListener('resize', function () { target = clamp(target, 0, maxY()); });
  }

  /* ---------------- scroll-linked effects ---------------- */
  var bar = document.querySelector('.scroll-progress span');
  var hero = document.querySelector('.hero');
  var heroTrack = document.querySelector('.hero-track');
  var heroCopy = document.querySelector('.hero__copy');
  var heroStage = document.querySelector('.hero__stage');
  var cue = document.querySelector('.scroll-cue');
  var parallax = [
    ['.connect-art', 0.06], ['.coco__botanical', 0.14], ['.coco__preview', -0.05],
    ['.eco__net', 0.05], ['.closing__stage', 0.08], ['.strata', -0.04], ['.pull', -0.05]
  ].map(function (p) { return { el: document.querySelector(p[0]), k: p[1] }; }).filter(function (p) { return p.el; });

  var wide = window.matchMedia('(min-width: 901px)');
  var queued = false;
  function update() {
    queued = false;
    var y = window.scrollY, vh = window.innerHeight;
    if (bar) bar.style.transform = 'scaleX(' + (maxY() > 0 ? y / maxY() : 0).toFixed(4) + ')';

    // hero: copy drifts up and fades, emblem recedes slightly
    var pinned = root.classList.contains('pin-mode');
    if (pinned && heroTrack) {
      var tr = heroTrack.getBoundingClientRect();
      var sp = clamp(-tr.top / Math.max(1, heroTrack.offsetHeight - vh), 0, 1);
      if (window.ZynHero) window.ZynHero.setScrollProgress(sp);
      if (heroCopy) { heroCopy.style.translate = ''; heroCopy.style.opacity = ''; }
      if (heroStage) { heroStage.style.translate = ''; heroStage.style.scale = (1 + sp * 0.04).toFixed(4); }
      if (cue) cue.style.opacity = (1 - sp * 3).toFixed(3);
    } else if (hero) {
      var h = clamp(y / (hero.offsetHeight || vh), 0, 1);
      if (heroCopy) { heroCopy.style.translate = '0 ' + (-h * 90).toFixed(1) + 'px'; heroCopy.style.opacity = (1 - h * 1.1).toFixed(3); }
      if (heroStage) { heroStage.style.translate = '0 ' + (h * 70).toFixed(1) + 'px'; heroStage.style.scale = (1 - h * 0.1).toFixed(4); }
      if (cue) cue.style.opacity = (1 - h * 4).toFixed(3);
    }

    // gentle parallax (desktop only)
    parallax.forEach(function (p) {
      if (!wide.matches) { p.el.style.translate = ''; return; }
      var r = p.el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      var off = (r.top + r.height / 2) - vh / 2;
      p.el.style.translate = '0 ' + (-off * p.k).toFixed(1) + 'px';
    });
  }
  function queue() { if (!queued) { queued = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  update();

  /* ---------------- custom cursor ---------------- */
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    var cur = document.createElement('div');
    cur.className = 'cursor is-hidden';
    cur.setAttribute('aria-hidden', 'true');
    cur.innerHTML = '<span class="cursor__ring"></span><span class="cursor__dot"></span>';
    document.body.appendChild(cur);
    root.classList.add('has-cursor');
    var ring = cur.firstChild, dot = cur.lastChild;
    var mx = -100, my = -100, rx = -100, ry = -100, moving = false;
    var HOT = 'a, button, [role="tab"], .agent-net .is-agent, label, summary, .advisor, .partner, .member, .pf';
    var TEXT = 'input, textarea, select';
    function loop() {
      rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
      ring.style.transform = 'translate3d(' + rx.toFixed(1) + 'px,' + ry.toFixed(1) + 'px,0)';
      if (Math.abs(mx - rx) > 0.1 || Math.abs(my - ry) > 0.1) requestAnimationFrame(loop); else moving = false;
    }
    window.addEventListener('pointermove', function (e) {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      mx = e.clientX; my = e.clientY;
      dot.style.transform = 'translate3d(' + mx + 'px,' + my + 'px,0)';
      cur.classList.remove('is-hidden');
      var t = e.target;
      cur.classList.toggle('is-text', !!(t.closest && t.closest(TEXT)));
      cur.classList.toggle('is-link', !!(t.closest && !t.closest(TEXT) && t.closest(HOT)));
      cur.classList.toggle('is-stage', !!(t.closest && t.closest('.hero__stage, .closing__stage')));
      if (!moving) { moving = true; requestAnimationFrame(loop); }
    }, { passive: true });
    document.addEventListener('pointerleave', function () { cur.classList.add('is-hidden'); });
    document.addEventListener('mouseleave', function () { cur.classList.add('is-hidden'); });
    window.addEventListener('pointerdown', function () { cur.classList.add('is-down'); });
    window.addEventListener('pointerup', function () { cur.classList.remove('is-down'); });
  }
})();
