/* Moover motion: GSAP + ScrollTrigger + Lenis. Transform/opacity only. Content is visible without it. */
(function () {
  'use strict';
  var R = document.documentElement;
  if (R.classList.contains('still') || !window.gsap || !window.ScrollTrigger) { R.classList.remove('motion'); R.classList.add('still'); return; }
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  var $ = function (s) { return document.querySelector(s); };

  if (window.Lenis) {
    var lenis = window.__lenis = new Lenis({ duration: 1.05 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href^="#"]');
      var t = a && document.querySelector(a.getAttribute('href'));
      if (!t) return;
      e.preventDefault(); lenis.start(); lenis.scrollTo(t);
    });
  }
  /* wheels turn about their own axle: plain SVG attribute, no transform-origin guesswork */
  function spin(root) {
    var w = [].slice.call(document.querySelectorAll(root + ' .whl'));
    return function (a) { w.forEach(function (n) { n.setAttribute('transform', 'rotate(' + (a % 360).toFixed(1) + ')'); }); };
  }

  /* hero: the van drives in and brakes */
  var hero = $('.hero');
  hero.classList.add('is-driving');
  gsap.timeline()
    .from('#h1 .ln>span', { yPercent: 128, duration: 0.9, ease: 'power4.out', stagger: 0.08 }, 0.1)
    .from('.hero__sub,.hero .row', { y: 26, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.1, clearProps: 'all' }, 0.5)
    .from('.sp', { scale: 0, transformOrigin: '50% 50%', duration: 1.1, ease: 'back.out(1.6)', stagger: 0.06 }, 0.1)
    .from('#heroVan img', { xPercent: -140, duration: 1.6, ease: 'power3.out' }, 0.25)
    .add(function () { hero.classList.remove('is-driving'); }, 1.5)
    .to('#heroVan img', { rotation: 1, transformOrigin: '80% 90%', duration: 0.2, ease: 'power2.out' }, 1.6)
    .to('#heroVan img', { rotation: 0, duration: 0.8, ease: 'elastic.out(1,.4)' })
    .from('.hero__shadow', { opacity: 0, duration: 0.6 }, 1.2)
    .from('#moo svg,#moo span', { scale: 0, transformOrigin: '50% 50%', duration: 0.6, ease: 'back.out(2)' }, 1.6);
  gsap.to('#heroVan', { x: function () { return innerWidth * 0.5; }, ease: 'power1.in', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom 20%', scrub: 0.5, invalidateOnRefresh: true } });

  /* journey: one long road, pinned */
  var art = $('.jr__art svg'), wheels = spin('#jrVan');
  function dist() { return Math.max(0, art.getBoundingClientRect().width - innerWidth); }
  gsap.timeline({ scrollTrigger: { trigger: '#jrPin', start: 'top top', end: function () { return '+=' + dist() * 0.85; }, pin: true, scrub: 0.6, invalidateOnRefresh: true, onUpdate: function (s) { wheels(s.progress * dist() * 0.9); } } })
    .to('#jrWorld', { x: function () { return -dist(); }, ease: 'none', duration: 1 }, 0)
    .to('#jrHills', { x: function () { return -dist() * 0.28; }, ease: 'none', duration: 1 }, 0)
    .to('.jr__sun', { x: function () { return -innerWidth * 0.12; }, ease: 'none', duration: 1 }, 0)
    .set('#jrPlane', { scaleX: -1, opacity: 1 }, 0.74)
    .fromTo('#jrPlane', { x: 0, y: 0, rotation: 0 }, { x: function () { return -innerWidth * 1.5; }, y: function () { return -innerHeight * 0.34; }, rotation: 7, ease: 'power1.in', duration: 0.25 }, 0.75);
  gsap.to('#jrVan .vbody', { y: -2.2, duration: 0.16, repeat: -1, yoyo: true, ease: 'sine.inOut' });

  /* moon: the van jumps it */
  var orb = $('#orb'), mv = $('#moonVan'), pin = $('#moonPin'), mw = spin('#moonVan'), mo = { p: 0 };
  function jump() {
    var p = mo.p, pr = pin.getBoundingClientRect(), b = orb.getBoundingClientRect();
    var cx = b.left - pr.left + b.width / 2, cy = b.top - pr.top + b.height / 2, w = mv.offsetWidth, h = w * 0.44;
    var t = (-205 + p * 230) * Math.PI / 180, r = (b.width / 2 + h * 0.5) * (1.02 + 0.16 * Math.sin(Math.PI * p));
    gsap.set(mv, { x: cx + Math.cos(t) * r - w / 2, y: cy + Math.sin(t) * r - h / 2, rotation: t * 180 / Math.PI + 90, opacity: Math.max(0, Math.min(1, p * 9, (1 - p) * 9)) });
    mw(p * 1400);
  }
  gsap.to(mo, { p: 1, ease: 'none', onUpdate: jump, scrollTrigger: { trigger: pin, start: 'top top', end: '+=130%', pin: true, scrub: 0.5 } });
  gsap.from('#odo span i', { yPercent: 0, duration: 2.2, ease: 'power3.inOut', stagger: { each: 0.12, from: 'end' }, scrollTrigger: { trigger: '#odo', start: 'top 88%', once: true } });

  /* fleet, ticket, reviews, footer */
  gsap.utils.toArray('.veh__pic img').forEach(function (i, n) {
    gsap.from(i, { xPercent: n ? 70 : -70, ease: 'power3.out', duration: 1.3, scrollTrigger: { trigger: i.parentNode, start: 'top 80%', once: true } });
  });
  gsap.from('.tk', { y: 70, rotation: 3, duration: 1, ease: 'power3.out', clearProps: 'transform', scrollTrigger: { trigger: '.plan__grid', start: 'top 80%', once: true } });
  gsap.from('blockquote', { scale: 0.9, y: 50, duration: 0.9, ease: 'back.out(1.4)', stagger: 0.15, scrollTrigger: { trigger: '.say__q', start: 'top 85%', once: true } });
  var fw = spin('#ftrVan');
  gsap.fromTo('#ftrVan', { x: function () { return -innerWidth * 0.4; } }, { x: function () { return innerWidth * 0.92 - 230; }, ease: 'none', scrollTrigger: { trigger: '#ftrDrive', start: 'top bottom', end: 'max', scrub: 0.6, invalidateOnRefresh: true, onUpdate: function (s) { fw(s.progress * 1500); } } });

  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
})();
