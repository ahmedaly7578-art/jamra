/* Jamra — motion. Fast, restrained, no bounce. */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return AR[+d]; }); }

  /* header settles as the page scrolls */
  var head = document.querySelector('.site-head');
  if (head) {
    var onScroll = function () { head.classList.toggle('is-scrolled', window.scrollY > 10); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* section reveals */
  var SEL = [
    '.sec-head', '.svc', '.step', '.tl-step', '.model', '.case', '.case-detail',
    '.stat', '.quote', '.faq details', '.cta-grid > div', '.contact-side',
    '.form-card', '.split > div', '.svc-detail > div', '.deliver'
  ].join(',');
  var els = [].slice.call(document.querySelectorAll(SEL));
  els.forEach(function (el) {
    var p = el.parentElement, i = 0;
    if (p) { i = [].slice.call(p.children).indexOf(el); }
    el.style.setProperty('--i', Math.max(0, Math.min(i, 5)));
    el.classList.add('reveal');
  });

  /* counters */
  function count(el) {
    if (el.dataset.counted) { return; }
    el.dataset.counted = '1';
    var walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), node = null, found = null;
    while ((node = walk.nextNode())) { if (/[٠-٩]/.test(node.nodeValue)) { found = node; break; } }
    if (!found) { return; }
    var txt = found.nodeValue, m = txt.match(/[٠-٩]+|[0-9]+/);
    if (!m) { return; }
    var raw = m[0], arabic = /[٠-٩]/.test(raw), val = 0, k;
    if (arabic) {
      for (k = 0; k < raw.length; k++) { val = val * 10 + AR.indexOf(raw.charAt(k)); }
    } else {
      val = parseInt(raw, 10);
    }
    if (!val) { return; }
    var pre = txt.slice(0, m.index), post = txt.slice(m.index + raw.length);
    var dur = 950, t0 = null;
    function out(n) { return arabic ? ar(n) : String(n); }
    function frame(ts) {
      if (!t0) { t0 = ts; }
      var p = Math.min(1, (ts - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      found.nodeValue = pre + out(Math.round(val * e)) + post;
      if (p < 1) { requestAnimationFrame(frame); }
    }
    found.nodeValue = pre + out(0) + post;
    requestAnimationFrame(frame);
  }
  var nums = [].slice.call(document.querySelectorAll('.stat .n,.case .metric .big,.case-detail .kpis .n'));

  function observe(list, cb, opts) {
    if (!('IntersectionObserver' in window)) { list.forEach(cb); return null; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { cb(en.target); io.unobserve(en.target); } });
    }, opts || { rootMargin: '0px 0px -6% 0px', threshold: 0.1 });
    list.forEach(function (e) { io.observe(e); });
    return io;
  }

  if (reduce) {
    els.forEach(function (e) { e.classList.add('in'); });
    nums.forEach(function (e) { e.dataset.counted = '1'; });
  } else {
    observe(els, function (e) { e.classList.add('in'); });
    observe(nums, count);
  }

  /* ember field: one spark, many sparks */
  var cv = document.querySelector('.hero-spark');
  var sparks = null;
  if (cv && cv.getContext && !reduce) {
    var ctx = cv.getContext('2d');
    var W = 0, H = 0, DPR = Math.min(2, window.devicePixelRatio || 1);
    var mob = window.matchMedia('(max-width:900px)').matches;
    var N = mob ? 15 : 34;
    var parts = [], running = false, last = 0, raf = 0;

    function measure() {
      var r = cv.parentElement.getBoundingClientRect();
      W = Math.max(1, Math.round(r.width));
      H = Math.max(1, Math.round(r.height));
      cv.width = Math.round(W * DPR);
      cv.height = Math.round(H * DPR);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    }
    function mk(p, init) {
      var cx = W * (mob ? 0.5 : 0.3), spread = W * (mob ? 0.44 : 0.26);
      p.x = cx + (Math.random() - 0.5) * 2 * spread;
      p.y = init ? H * (0.2 + Math.random() * 0.8) : H + 6;
      p.r = 1.1 + Math.random() * 2.1;
      p.v = H * 0.055 * (0.5 + Math.random());
      p.sw = 6 + Math.random() * 20;
      p.ph = Math.random() * 6.283;
      p.a = 0.22 + Math.random() * 0.6;
      p.t = 0;
      return p;
    }
    function seed() { parts = []; for (var i = 0; i < N; i++) { parts.push(mk({}, true)); } }
    function frame(ts) {
      if (!running) { return; }
      if (!last) { last = ts; }
      var dt = Math.min(0.05, (ts - last) / 1000); last = ts;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#E2532A';
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        p.y -= p.v * dt; p.t += dt;
        var x = p.x + Math.sin(p.t * 0.9 + p.ph) * p.sw;
        var cool = Math.min(1, Math.max(0, (p.y - H * 0.06) / (H * 0.5)));
        var warm = Math.min(1, p.t * 0.7);
        ctx.globalAlpha = Math.max(0, p.a * cool * warm);
        ctx.beginPath(); ctx.arc(x, p.y, p.r, 0, 6.2832); ctx.fill();
        if (p.y < -12) { mk(p, false); }
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    }
    function start() {
      if (running || !W) { return; }
      running = true; last = 0; raf = requestAnimationFrame(frame);
    }
    function stop() { running = false; cancelAnimationFrame(raf); }

    measure(); seed();
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (en) { if (en.isIntersecting) { start(); } else { stop(); } });
      }, { threshold: 0.02 }).observe(cv.parentElement);
    } else { start(); }
    document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
    window.addEventListener('resize', function () { measure(); seed(); if (running) { stop(); start(); } });
    window.addEventListener('jamra:show', function () { measure(); seed(); start(); });
    sparks = { measure: measure };
  }
})();

/* mobile menu */
(function () {
  var burger = document.querySelector('.burger');
  var nav = document.querySelector('.nav');
  var body = document.body;
  if (!burger || !nav) { return; }
  function set(open) {
    body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  burger.addEventListener('click', function (e) {
    e.preventDefault();
    e.stopPropagation();
    set(!body.classList.contains('menu-open'));
  });
  nav.addEventListener('click', function (e) {
    if (e.target.closest('a')) { set(false); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && body.classList.contains('menu-open')) { set(false); }
  });
  document.addEventListener('click', function (e) {
    if (body.classList.contains('menu-open') && !e.target.closest('.site-head')) { set(false); }
  });
  var mq = window.matchMedia('(min-width:901px)');
  var wide = function () { if (mq.matches) { set(false); } };
  if (mq.addEventListener) { mq.addEventListener('change', wide); } else if (mq.addListener) { mq.addListener(wide); }
  window.addEventListener('resize', wide);
})();
