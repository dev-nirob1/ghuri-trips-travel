/* Ghuri Trips behaviour. Menu, tabs and accordion come from Preline. */
(function () {
  'use strict';
  var TOURS = window.TOURS || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var each = function (s, fn, r) { Array.prototype.forEach.call((r || document).querySelectorAll(s), fn); };
  var params = new URLSearchParams(location.search);
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var taka = function (n) { return '৳' + n.toLocaleString('en-US'); };
  var root = /\/pages\//.test(location.pathname) ? '' : 'pages/';
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var fmt = function (d) { return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }); };
  var many = function (n, one, more) { return n + ' ' + (n === 1 ? one : more); };
  var el = function (tag, text, cls) { var n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n; };

  /* Departures: the tour's weekday, inside its travel months, at least two days ahead */
  var departures = function (t, count) {
    var out = [], d = new Date();
    d.setDate(d.getDate() + 2);
    for (var i = 0; i < 420 && out.length < count; i += 1) {
      if (d.getDay() === t.weekday && t.months.indexOf(d.getMonth() + 1) !== -1) out.push(new Date(d));
      d.setDate(d.getDate() + 1);
    }
    return out;
  };

  /* One details page shows the item named in ?id= */
  var variants = document.querySelectorAll('[data-variant]');
  if (variants.length) {
    var match = Array.prototype.filter.call(variants, function (v) { return v.dataset.variant === params.get('id'); })[0] || variants[0];
    each('[data-variant]', function (v) { if (v !== match) v.remove(); else v.hidden = false; });
    document.title = match.dataset.title + ' | Ghuri Trips';
  }

  /* Saved trips */
  var KEY = 'ghuri-saved';
  var read = function () { try { return (JSON.parse(localStorage.getItem(KEY)) || []).filter(function (id) { return TOURS[id]; }); } catch (e) { return []; } };
  var saved = read();
  var paint = function () {
    each('[data-saved-count]', function (n) { n.textContent = saved.length; });
    each('[data-save]', function (b) { b.setAttribute('aria-pressed', saved.indexOf(b.dataset.save) !== -1); });
    var list = $('[data-saved-list]');
    if (!list) return;
    list.textContent = '';
    $('[data-saved-none]').hidden = saved.length > 0;
    saved.forEach(function (id) {
      var t = TOURS[id], card = el('article', '', 'trip card-saved'), img = el('img'), body = el('div', '', 'body');
      var pic = el('div', '', 'pic');
      img.src = t.img.replace('w=300', 'w=700'); img.alt = t.place;
      pic.appendChild(img); card.appendChild(pic); card.appendChild(body);
      body.appendChild(el('h3', t.title));
      var dl = el('dl', '', 'compare');
      var next = departures(t, 1)[0];
      [['Place', t.place], ['Length', many(t.days, 'day', 'days') + ', ' + many(t.nights, 'night', 'nights')], ['Best months', t.season], ['Next date', next ? fmt(next) : 'Ask us'], ['Price', taka(t.price)]].forEach(function (r) {
        dl.appendChild(el('dt', r[0])); dl.appendChild(el('dd', r[1]));
      });
      body.appendChild(dl);
      var foot = el('div', '', 'foot');
      var view = el('a', 'View tour', 'btn sun'); view.href = root + 'tour-details.html?id=' + id;
      if (!root) view.href = 'tour-details.html?id=' + id;
      var remove = el('button', 'Remove', 'btn line'); remove.type = 'button'; remove.setAttribute('data-save', id);
      foot.appendChild(view); foot.appendChild(remove); body.appendChild(foot);
      list.appendChild(card);
    });
  };
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-save]');
    if (!b) return;
    var i = saved.indexOf(b.dataset.save);
    if (i === -1) saved.push(b.dataset.save); else saved.splice(i, 1);
    try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (err) { /* saving is optional */ }
    paint();
    toast(i === -1 ? 'Trip saved.' : 'Removed from saved trips.');
  });
  var note, timer;
  function toast(text) {
    if (!note) { note = el('div', '', 'toast'); note.setAttribute('role', 'status'); document.body.appendChild(note); }
    note.textContent = text + ' ';
    var a = el('a', 'View saved'); a.href = root + 'saved.html'; note.appendChild(a);
    note.classList.add('on'); clearTimeout(timer); timer = setTimeout(function () { note.classList.remove('on'); }, 3000);
  }
  paint();

  /* Listing filters and sorting */
  var form = $('[data-filters]');
  if (form) {
    var list = $('[data-list]'), sort = $('[data-sort]');
    ['dest', 'month', 'budget'].forEach(function (k) {
      var v = params.get(k);
      if (!v) return;
      if (k === 'dest') each('input[name="dest"]', function (c) { c.checked = c.value === v; }, form);
      else form.elements[k].value = v;
    });
    var apply = function () {
      var checked = function (n) { return Array.prototype.map.call(form.querySelectorAll('input[name="' + n + '"]:checked'), function (c) { return c.value; }); };
      var dest = checked('dest'), type = checked('type'), days = checked('days');
      var max = Number(form.elements.budget.value), month = form.elements.month.value, shown = 0;
      $('[data-budget]').textContent = taka(max);
      var cards = Array.prototype.slice.call(list.querySelectorAll('[data-tour]'));
      var keys = { i: function (c) { return +c.dataset.i; }, low: function (c) { return +c.dataset.price; }, high: function (c) { return -c.dataset.price; }, short: function (c) { return +c.dataset.days; } };
      cards.sort(function (a, b) { return keys[sort.value](a) - keys[sort.value](b); }).forEach(function (c) {
        var d = c.dataset;
        var ok = (!dest.length || dest.indexOf(d.dest) !== -1) && (!type.length || type.indexOf(d.type) !== -1) && (!days.length || days.indexOf(d.days) !== -1) && +d.price <= max && (!month || d.months.split(',').indexOf(month) !== -1);
        c.hidden = !ok; if (ok) shown += 1;
        list.appendChild(c);
      });
      each('[data-count]', function (n) { n.textContent = shown; });
      $('[data-empty]').hidden = shown > 0;
    };
    form.addEventListener('input', apply);
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    sort.addEventListener('change', apply);
    each('[data-reset]', function (b) { b.addEventListener('click', function () { form.reset(); form.elements.month.value = ''; form.elements.budget.value = form.elements.budget.max; each('input[type="checkbox"]', function (c) { c.checked = false; }, form); apply(); }); });
    apply();
  }

  /* Price box on the tour page */
  var total = function (t, adults, children, priv) { return adults * t.price + children * Math.round(t.price * 0.6) + (priv ? 1500 * (adults + children) : 0); };
  each('[data-book]', function (box) {
    var id = box.dataset.book, t = TOURS[id], date = $('[data-date]', box), n = { adults: 2, children: 0 };
    departures(t, 8).forEach(function (d) { date.add(new Option(fmt(d), fmt(d))); });
    var update = function () {
      var priv = $('[data-private]', box).checked;
      $('[data-total]', box).textContent = taka(total(t, n.adults, n.children, priv));
      $('[data-go]', box).href = 'booking.html?' + new URLSearchParams({ tour: id, date: date.value, adults: n.adults, children: n.children, room: priv ? 'private' : 'shared' });
    };
    each('[data-step]', function (s) {
      var key = s.dataset.step, min = key === 'adults' ? 1 : 0;
      var change = function (by) { n[key] = Math.max(min, Math.min(20, n[key] + by)); $('output', s).textContent = n[key]; update(); };
      $('[data-minus]', s).addEventListener('click', function () { change(-1); });
      $('[data-plus]', s).addEventListener('click', function () { change(1); });
    }, box);
    box.addEventListener('change', update);
    update();
  });

  /* Booking summary */
  var summary = $('[data-summary]'), trip = '';
  if (summary && TOURS[params.get('tour')]) {
    var t = TOURS[params.get('tour')];
    var adults = Math.max(1, Math.min(20, parseInt(params.get('adults'), 10) || 1));
    var children = Math.max(0, Math.min(20, parseInt(params.get('children'), 10) || 0));
    var priv = params.get('room') === 'private';
    var when = params.get('date') || fmt(departures(t, 1)[0]);
    var lines = [['Tour', t.title], ['Date', when], ['Travellers', many(adults, 'adult', 'adults') + ', ' + many(children, 'child', 'children')], ['Room', priv ? 'Private' : 'Shared'], ['Total', taka(total(t, adults, children, priv))]];
    summary.appendChild(el('h2', 'Your trip', 'text-xl'));
    var dl = el('dl', '', 'compare');
    lines.forEach(function (r) { dl.appendChild(el('dt', r[0])); dl.appendChild(el('dd', r[1])); });
    summary.appendChild(dl);
    var back = el('a', 'Change', 'more'); back.href = 'tour-details.html?id=' + params.get('tour'); summary.appendChild(back);
    trip = lines.map(function (r) { return r[0] + ': ' + r[1]; }).join('\n');
    summary.hidden = false; $('[data-book-form]').hidden = false; $('[data-book-none]').hidden = true;
  }

  /* Forms: check, then offer to send on WhatsApp */
  each('form[data-validate]', function (f) {
    f.noValidate = true;
    var date = f.querySelector('input[type="date"]');
    if (date) { var m = new Date(); m.setDate(m.getDate() + 1); date.min = m.getFullYear() + '-' + String(m.getMonth() + 1).padStart(2, '0') + '-' + String(m.getDate()).padStart(2, '0'); }
    var problem = function (x) {
      var v = x.value.trim();
      if (x.required && !v) return 'Please fill in this field.';
      if (v && x.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return 'Enter an email like name@gmail.com.';
      if (v && x.type === 'tel' && !/^(\+?88)?01[3-9]\d{8}$/.test(v.replace(/[\s-]/g, ''))) return 'Enter a mobile number such as 01712345678.';
      if (v && x.type === 'date' && x.min && v < x.min) return 'Choose a date from tomorrow.';
      if (v && x.type === 'number' && Number(v) < 1) return 'Enter at least 1.';
      return '';
    };
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var first = null, lines = [f.dataset.subject];
      if (trip) lines.push(trip);
      each('input, select, textarea', function (x) {
        var old = x.parentElement.querySelector('.err'); if (old) old.remove();
        x.removeAttribute('aria-invalid');
        var msg = problem(x);
        if (msg) { x.parentElement.appendChild(el('p', msg, 'err')); x.setAttribute('aria-invalid', 'true'); first = first || x; }
        else if (x.value.trim()) lines.push(f.querySelector('label[for="' + x.id + '"]').textContent.replace(' (optional)', '') + ': ' + x.value.trim());
      }, f);
      var ok = $('[data-success]', f);
      ok.hidden = Boolean(first);
      if (first) first.focus(); else $('[data-wa]', ok).href = 'https://wa.me/' + window.WHATSAPP + '?text=' + encodeURIComponent(lines.join('\n'));
    });
  });

  /* Gallery thumbnails */
  each('[data-gallery]', function (g) {
    var main = $('[data-main]', g);
    each('[data-thumb]', function (b) {
      b.addEventListener('click', function () {
        main.src = b.querySelector('img').src.replace(/w=\d+/, 'w=1200');
        each('[data-thumb]', function (x) { x.setAttribute('aria-pressed', x === b); }, g);
      });
    }, g);
  });

})();
