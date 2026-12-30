(function () {
  var P = window.PLACES, H = window.DHAKA;
  var $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var taka = function (n) { return '৳' + n.toLocaleString('en-US'); };
  var next = function (p) { var d = new Date(); d.setDate(d.getDate() + 2); for (var i = 0; i < 420; i++) { if (d.getDay() === p.weekday && p.months.indexOf(d.getMonth() + 1) > -1) return d; d.setDate(d.getDate() + 1); } };
  var day = function (d) { return d ? d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : 'Ask us'; };
  var codes = { 'coxs-bazar': 'COX', 'saint-martin': 'STM', sajek: 'SJK', bandarban: 'BDB', rangamati: 'RGM', sundarbans: 'SDB', sreemangal: 'SMG', sylhet: 'SYL', tanguar: 'TGR' };
  var route = $('[data-route]'), bus = $('[data-bus]'), frame;

  function travel() {
    cancelAnimationFrame(frame);
    var len = route.getTotalLength(), t0;
    var put = function (k) { var pt = route.getPointAtLength(len * k); bus.setAttribute('cx', pt.x); bus.setAttribute('cy', pt.y); };
    if (calm) return put(1);
    put(0);
    frame = requestAnimationFrame(function step(t) { t0 = t0 || t; var k = Math.min(1, (t - t0) / 1100); put(k * k * (3 - 2 * k)); if (k < 1) frame = requestAnimationFrame(step); });
  }
  function select(id) {
    var p = P[id];
    $$('[data-pin]').forEach(function (g) { g.classList.toggle('on', g.dataset.pin === id); });
    $$('.chips [data-pick]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.pick === id); });
    var mx = (H[0] + p.x) / 2 - (p.y - H[1]) * 0.18, my = (H[1] + p.y) / 2 + (p.x - H[0]) * 0.18;
    route.setAttribute('d', 'M' + H[0] + ' ' + H[1] + 'Q' + mx + ' ' + my + ' ' + p.x + ' ' + p.y);
    travel();
    var ph = $('[data-photo-place]'); ph.src = window.PHOTOS[id]; ph.alt = p.name;
    [['name', p.name], ['line', p.line], ['hours', p.hours + ' hrs'], ['days', p.days + ' days'], ['next', day(next(p))], ['price', taka(p.price)]].forEach(function (r) { $('[data-' + r[0] + ']').textContent = r[1]; });
    $('#place').value = id; bill();
  }
  document.addEventListener('click', function (e) { var b = e.target.closest('[data-pick],[data-pin]'); if (!b) return;
    select(b.dataset.pick || b.dataset.pin);
    if (innerWidth < 1024) { if (b.closest('#map')) $('.place').scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); }
  });
  $$('[data-pin],[data-month]').forEach(function (g) { g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); g.dispatchEvent(new MouseEvent('click', { bubbles: true })); } }); });

  function bill() {
    var p = P[$('#place').value], a = +$('#ad').value, c = +$('#ch').value, pv = $('#pv').checked;
    var kid = Math.round(p.price * 0.6), room = pv ? 1500 * (a + c) : 0, total = a * p.price + c * kid + room;
    $('[data-ad]').textContent = a; $('[data-ch]').textContent = c;
    $('[data-billtitle]').textContent = p.title + ', ' + p.days + ' days';
    $('[data-total]').textContent = taka(total);
    var rows = [[a + ' × adult', taka(a * p.price)], [c + ' × child', taka(c * kid)], ['Private rooms', pv ? taka(room) : 'Not added'], ['Average per head', taka(Math.round(total / (a + c)))]];
    var ul = $('[data-lines]'); ul.textContent = '';
    rows.forEach(function (r) { var li = document.createElement('li'); r.forEach(function (x) { var s = document.createElement('span'); s.textContent = x; li.appendChild(s); }); ul.appendChild(li); });
    $('[data-send]').href = 'https://wa.me/8801000000000?text=' + encodeURIComponent(p.title + '\nAdults: ' + a + ', children: ' + c + '\nPrivate rooms: ' + (pv ? 'yes' : 'no') + '\nTotal: ' + taka(total));
  }
  ['#place', '#ad', '#ch', '#pv'].forEach(function (s) { $(s).addEventListener('input', bill); });

  $$('[data-ticket]').forEach(function (t) { var d = next(P[t.dataset.ticket]); t.querySelector('[data-d]').textContent = d.getDate(); t.querySelector('[data-m]').textContent = d.toLocaleDateString('en-GB', { month: 'short' }); t.querySelector('[data-w]').textContent = d.toLocaleDateString('en-GB', { weekday: 'long' }); });

  var moments = $$('[data-moment]');
  function scrolled() {
    var line = innerHeight * (innerWidth >= 1024 ? 0.55 : 0.75), best = moments[0];
    moments.forEach(function (m) { if (m.getBoundingClientRect().top < line) best = m; });
    moments.forEach(function (m) { m.classList.toggle('on', m === best); });
    $$('[data-photo]').forEach(function (f) { f.classList.toggle('on', f.dataset.photo === best.dataset.moment); });
  }
  addEventListener('scroll', scrolled, { passive: true }); addEventListener('resize', scrolled);

  function season(m) {
    $$('[data-month]').forEach(function (w) { w.classList.toggle('on', +w.dataset.month === m); });
    var ids = Object.keys(P).filter(function (k) { return P[k].months.indexOf(m) > -1; }), ul = $('[data-season]');
    ul.textContent = ''; $('[data-midnum]').textContent = ids.length;
    ids.forEach(function (k) { var li = document.createElement('li'), a = document.createElement('a'), s = document.createElement('small'); a.href = '#map'; a.dataset.pick = k; a.textContent = P[k].name; s.textContent = 'from ' + taka(P[k].price); a.appendChild(s); li.appendChild(a); ul.appendChild(li); });
  }
  $$('[data-month]').forEach(function (w) { w.addEventListener('click', function () { season(+w.dataset.month); }); });

  function packed() { var l = $('[data-packlist]:not([hidden])'), all = l.querySelectorAll('input'), n = l.querySelectorAll('input:checked').length; $('[data-bar]').style.width = (100 * n / all.length) + '%'; $('[data-count]').textContent = n + ' of ' + all.length + ' packed'; }
  $$('[data-packtab]').forEach(function (b) { b.addEventListener('click', function () { $$('[data-packphoto]').forEach(function (f) { f.classList.toggle('on', f.dataset.packphoto === b.dataset.packtab); }); $$('[data-packtab]').forEach(function (o) { o.setAttribute('aria-pressed', o === b); }); $$('[data-packlist]').forEach(function (l) { l.hidden = l.dataset.packlist !== b.dataset.packtab; }); packed(); }); });
  $$('[data-packlist] input').forEach(function (i) { i.addEventListener('change', packed); });

  select('sajek'); season(new Date().getMonth() + 1); packed(); scrolled();
})();
