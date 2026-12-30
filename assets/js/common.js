(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, phone = matchMedia('(max-width: 767px)');
  var top = $('[data-top]');
  var solid = function () { top.classList.toggle('solid', scrollY > 40); };
  addEventListener('scroll', solid, { passive: true }); solid();

  /* Experience cards open on large screens only; on phones they are all shown */
  $$('[data-kindcard]').forEach(function (k) { k.querySelector('button').addEventListener('click', function () { if (phone.matches) return; $$('[data-kindcard]').forEach(function (o) { o.classList.toggle('open', o === k); o.querySelector('button').setAttribute('aria-expanded', o === k); }); }); });

  if (window.Swiper) {
    if ($('.hero')) {
      var thumbs = $$('[data-hero]');
      var hero = new Swiper('.hero', { effect: 'fade', fadeEffect: { crossFade: true }, loop: true, speed: 900, autoplay: calm ? false : { delay: 3800, disableOnInteraction: false }, on: { slideChange: function () { var i = this.realIndex; thumbs.forEach(function (t, n) { t.classList.toggle('on', n === i); }); $$('[data-hcopy]').forEach(function (c) { c.classList.toggle('on', +c.dataset.hcopy === i); }); $('.thumbs').scrollTo({ left: thumbs[i].offsetLeft - thumbs[0].offsetLeft, behavior: 'smooth' }); } } });
      thumbs.forEach(function (t) { t.addEventListener('click', function () { hero.slideToLoop(+t.dataset.hero); }); });
    }
    /* Carousels: coverflow on phones, a plain slider on larger screens */
    var live = [];
    var start = function () {
      live.forEach(function (s) { s.destroy(true, true); }); live = [];
      $$('[data-carousel]').forEach(function (el) {
        /* a product page removes the other variants, so only existing ones are here */
        var name = el.dataset.carousel, n = el.querySelectorAll('.swiper-slide').length, per = +el.dataset.per;
        var many = n >= 6, scope = el.closest('section');
        var o = { speed: 550, loop: many, rewind: !many, watchSlidesProgress: true, autoplay: calm ? false : { delay: 2500, disableOnInteraction: false, pauseOnMouseEnter: true } };
        var p = scope.querySelector('.tp, .' + name + '-p'), q = scope.querySelector('.tn, .' + name + '-n');
        if (p) o.navigation = { prevEl: p, nextEl: q };
        if (phone.matches) { o.effect = 'coverflow'; o.centeredSlides = true; o.slidesPerView = 1.35; o.initialSlide = many ? 0 : 1; o.coverflowEffect = { rotate: 30, stretch: 0, depth: 140, modifier: 1, slideShadows: false }; }
        else { o.slidesPerView = 2; o.spaceBetween = 18; o.breakpoints = { 1100: { slidesPerView: per } }; }
        live.push(new Swiper(el, o));
      });
    };
    start(); phone.addEventListener('change', start);
  }
  /* Film: the player loads only when asked for */
  var vbox = $('[data-videobox]');
  if (vbox) {
    $('[data-film]').addEventListener('click', function () { var f = document.createElement('video'); f.src = this.dataset.film; f.controls = true; f.autoplay = true; f.loop = true; f.playsInline = true; f.setAttribute('aria-label', 'Boat on the Karnaphuli river'); f.onerror = function () { vbox.querySelector('div').textContent = 'The video could not load. Check your internet connection and try again.'; }; vbox.querySelector('div').appendChild(f); vbox.showModal(); f.play().catch(function () {}); });
    vbox.addEventListener('close', function () { vbox.querySelector('div').textContent = ''; });
  }
  /* Gallery popup */
  var lb = $('[data-lightbox]');
  if (lb) {
    var shots = $$('[data-shot]'), at = 0;
    var show = function (i) { at = (i + shots.length) % shots.length; var s = shots[at].querySelector('img'), m = lb.querySelector('img'); m.src = s.src.replace(/w=\d+/, 'w=1800'); m.alt = s.alt; lb.querySelector('figcaption').textContent = s.alt; lb.querySelector('[data-pos]').textContent = (at + 1) + ' / ' + shots.length; };
    shots.forEach(function (b, i) { b.addEventListener('click', function () { show(i); lb.showModal(); }); });
    lb.querySelector('[data-prev]').addEventListener('click', function () { show(at - 1); });
    lb.querySelector('[data-next]').addEventListener('click', function () { show(at + 1); });
    lb.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') show(at - 1); if (e.key === 'ArrowRight') show(at + 1); });
  }
  $$('dialog.modal').forEach(function (d) { d.addEventListener('click', function (e) { if (e.target === d || e.target.closest('[data-close]')) d.close(); }); });
  /* Blog topics and link copy */
  $$('[data-topic]').forEach(function (b) { b.addEventListener('click', function () { $$('[data-topic]').forEach(function (o) { o.setAttribute('aria-pressed', o === b); }); $$('[data-post]').forEach(function (p) { p.hidden = b.dataset.topic !== 'All' && p.dataset.post !== b.dataset.topic; }); if (window.AOS) AOS.refresh(); }); });
  $$('[data-copy]').forEach(function (b) { b.addEventListener('click', function () { if (navigator.clipboard) navigator.clipboard.writeText(location.href).then(function () { b.setAttribute('data-done', ''); }); }); });
  if (window.AOS) { AOS.init({ once: true, duration: 600, disable: calm }); addEventListener('load', function () { AOS.refreshHard(); }); }
  else $$('[data-aos]').forEach(function (n) { n.removeAttribute('data-aos'); });
})();
