/* Moover: menu, trip panels, planner, moo. No dependencies. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var WA = 'https://wa.me/27829034403?text=';

  /* header + dock */
  var hdr = $('#hdr'), dock = $('#dock'), last = 0, burger = $('#burger'), menu = $('#menu');
  function onScroll() {
    var y = scrollY, open = menu.classList.contains('is-open');
    hdr.classList.toggle('is-solid', y > 60 && !open);
    if (Math.abs(y - last) > 6) { hdr.classList.toggle('is-up', y > last && y > 500 && !open); last = y; }
    dock.classList.toggle('is-on', y > innerHeight * 0.6);
  }
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  function setMenu(o) {
    burger.setAttribute('aria-expanded', o);
    burger.setAttribute('aria-label', o ? 'Close menu' : 'Menu');
    menu.classList.toggle('is-open', o);
    menu.inert = !o;
    document.documentElement.style.overflow = o ? 'hidden' : '';
    if (window.__lenis) window.__lenis[o ? 'stop' : 'start']();
    onScroll();
  }
  burger.onclick = function () { setMenu(!menu.classList.contains('is-open')); };
  $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('is-open')) { setMenu(false); burger.focus(); } });

  /* trip panels */
  var P = $$('.panel');
  P.forEach(function (p) {
    function on() { P.forEach(function (q) { q.classList.toggle('is-on', q === p); }); }
    p.addEventListener('mouseenter', on);
    p.addEventListener('focusin', on);
    p.addEventListener('click', on);
  });

  /* dates on the South African clock, whatever the visitor's timezone */
  function today(add) {
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Johannesburg', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(Date.now() + (add || 0) * 864e5));
  }
  function wd(s) { return new Date(s + 'T12:00:00Z').getUTCDay(); }
  function nice(s) { return new Intl.DateTimeFormat('en-ZA', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(s + 'T12:00:00Z')); }

  /* planner. Rules come from Moover's own FAQ: hours, Sundays, 13 seats, two weeks' notice. */
  var f = $('#pf'), pax = 2, MAX = 40, date = $('#date'), time = $('#time'), AIR = 'Airport transfer';
  date.min = today();
  function val(id) { return $('#' + id).value.trim(); }
  function trip() { return f.querySelector('[name=trip]:checked').value; }
  function ride() { return pax <= 4 ? 'Mazda CX-5' : pax <= 13 ? 'The 13-seater bus' : 'Special request'; }
  function check() {
    var n = [], stop = false;
    if (date.value && date.value < today()) { n.push('That date has passed. Pick another one.'); stop = true; }
    else if (date.value && wd(date.value) === 0 && trip() !== AIR) { n.push('On Sundays we only do airport trips. Pick another day for this one.'); stop = true; }
    if (time.value && (time.value < '05:00' || time.value > '20:00')) n.push('That’s outside our normal hours (05:00 to 20:00), so there’s an additional cost.');
    if (pax > 13) n.push(date.value && date.value < today(14) ? 'Groups bigger than 13 need two weeks’ notice. Send it anyway and we’ll tell you if we can.' : 'Groups bigger than 13 are a special request and need two weeks’ notice.');
    return { n: n.join(' '), stop: stop };
  }
  function msg() {
    var L = ['Hi Moover! I’d like to book a trip.', '', 'Trip: ' + trip(), 'From: ' + (val('from') || '(to confirm)'), 'To: ' + (val('to') || '(to confirm)'),
      'Date: ' + (date.value ? nice(date.value) : '(to confirm)'), 'Pick-up time: ' + (time.value || '(to confirm)'), 'Passengers: ' + pax];
    if (trip() === AIR && val('flight')) L.push('Flight: ' + val('flight').toUpperCase());
    if ($('#ret').checked) L.push('Return trip: yes');
    if ($('#chair').checked) L.push('Child chair: yes (age 3+)');
    if ($('#bags').checked) L.push('Lots of luggage: yes');
    if (val('name')) L.push('Name: ' + val('name'));
    L.push('', 'Please send me a quote.');
    return L.join('\n');
  }
  function paint() {
    var c = check(), note = $('#note'), m = msg(), s = $('#send');
    $('#tTrip').textContent = trip();
    $('#tPax').textContent = pax + (pax === 1 ? ' passenger' : ' passengers');
    $('#pax').textContent = pax;
    $('#less').disabled = pax <= 1;
    $('#more').disabled = pax >= MAX;
    $('#tFrom').textContent = val('from') || 'From where?';
    $('#tTo').textContent = val('to') || 'Where to?';
    $('#tDate').textContent = date.value ? nice(date.value) : 'Pick a date';
    $('#tTime').textContent = time.value || 'Pick a time';
    $('#tRide').textContent = ride();
    $('#flightF').hidden = trip() !== AIR;
    note.hidden = !c.n;
    if (note.textContent !== c.n) note.textContent = c.n;
    note.classList.toggle('is-stop', c.stop);
    date.classList.toggle('bad', c.stop);
    s.classList.toggle('is-off', c.stop);
    s.setAttribute('aria-disabled', c.stop);
    if (c.stop) s.removeAttribute('href'); else s.href = WA + encodeURIComponent(m);
    $('#mail').href = 'mailto:bookings@moover.co.za?subject=' + encodeURIComponent('Trip request: ' + trip()) + '&body=' + encodeURIComponent(m);
  }
  function fixRoute() {
    var t = $('#to'), fr = $('#from');
    if (trip() === AIR) { if (!t.value && fr.value !== 'OR Tambo') t.value = 'OR Tambo'; }
    else { if (t.value === 'OR Tambo') t.value = ''; if (fr.value === 'OR Tambo') fr.value = 'Midstream'; }
    paint();
  }
  f.addEventListener('input', paint);
  f.addEventListener('submit', function (e) { e.preventDefault(); });
  $$('[name=trip]').forEach(function (r) { r.addEventListener('change', fixRoute); });
  $('#less').onclick = function () { pax = Math.max(1, pax - 1); paint(); };
  $('#more').onclick = function () { pax = Math.min(MAX, pax + 1); paint(); };
  $('#swap').onclick = function () { var a = $('#from'), b = $('#to'), t = a.value; a.value = b.value; b.value = t; paint(); };
  $$('[data-trip]').forEach(function (a) { a.addEventListener('click', function () { f.querySelector('[name=trip][value="' + a.dataset.trip + '"]').checked = true; fixRoute(); }); });
  $$('[data-pax]').forEach(function (a) { a.addEventListener('click', function () { pax = +a.dataset.pax; paint(); }); });
  paint();

  /* odometer digits */
  $$('#odo span').forEach(function (s) {
    var i = document.createElement('i');
    i.textContent = '0\n1\n2\n3\n4\n5\n6\n7\n8\n9';
    s.appendChild(i);
    i.style.transform = 'translateY(-' + s.dataset.d + '0%)';
  });

  /* stars */
  var cv = $('#stars'), lw = innerWidth;
  function stars() {
    var w = cv.offsetWidth, h = cv.offsetHeight, d = Math.min(devicePixelRatio || 1, 2), x = cv.getContext('2d'), s = 7;
    cv.width = w * d; cv.height = h * d; x.scale(d, d);
    function r() { s = (s * 16807) % 2147483647; return s / 2147483647; }
    for (var i = 0; i < w * h / 5200; i++) {
      x.globalAlpha = 0.25 + r() * 0.7;
      x.fillStyle = r() > 0.85 ? '#f7a61c' : '#fffdf7';
      x.beginPath(); x.arc(r() * w, r() * h, 0.5 + r() * 1.3, 0, 7); x.fill();
    }
  }
  stars();
  addEventListener('resize', function () { if (innerWidth !== lw) { lw = innerWidth; stars(); } });

  /* the moo: a sawtooth throat through moving vowel formants. Only ever on tap. */
  var ac;
  function moo(ctx, t) {
    var o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), v = ctx.createOscillator(), vg = ctx.createGain(), mix = ctx.createGain();
    o.type = 'sawtooth'; o2.type = 'square';
    [[o, 1], [o2, 0.5]].forEach(function (q) {
      q[0].frequency.setValueAtTime(128 * q[1], t);
      q[0].frequency.linearRampToValueAtTime(168 * q[1], t + 0.35);
      q[0].frequency.linearRampToValueAtTime(150 * q[1], t + 0.9);
      q[0].frequency.exponentialRampToValueAtTime(92 * q[1], t + 1.45);
      q[0].connect(mix);
    });
    v.frequency.value = 5.5; vg.gain.value = 3; v.connect(vg); vg.connect(o.frequency); mix.gain.value = 0.5;
    [[260, 420, 5, 1], [700, 950, 7, 0.55], [2300, 2500, 9, 0.1]].forEach(function (q) {
      var b = ctx.createBiquadFilter(), k = ctx.createGain();
      b.type = 'bandpass'; b.Q.value = q[2];
      b.frequency.setValueAtTime(q[0], t);
      b.frequency.linearRampToValueAtTime(q[1], t + 0.5);
      b.frequency.linearRampToValueAtTime(q[0], t + 1.4);
      k.gain.value = q[3]; mix.connect(b); b.connect(k); k.connect(g);
    });
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.9, t + 0.18);
    g.gain.setValueAtTime(0.9, t + 0.95);
    g.gain.linearRampToValueAtTime(0, t + 1.5);
    g.connect(ctx.destination);
    [o, o2, v].forEach(function (n) { n.start(t); n.stop(t + 1.55); });
  }
  window.__moo = moo;
  $('#moo').onclick = function () {
    this.classList.remove('is-moo'); void this.offsetWidth; this.classList.add('is-moo');
    var C = window.AudioContext || window.webkitAudioContext;
    if (!C) return;
    ac = ac || new C(); ac.resume(); moo(ac, ac.currentTime + 0.02);
  };
})();
