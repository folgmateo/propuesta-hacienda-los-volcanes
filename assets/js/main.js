/* Hacienda Los Volcanes · sitio de muestra. Interacciones.
   - Sin JS o con movimiento reducido: todo visible y estático (sin 3D, pin, rotación ni parallax).
   - Con movimiento: volcanes en parallax (3 capas) y sol que baja; título revelado por líneas;
     anillo 3D 360° fijado con scrub (escritorio y móvil); tilt en servicios con puntero fino.
   - Lenis solo en escritorio con puntero fino, movido por gsap.ticker (un único reloj).
   - Solo se animan transform y opacity. */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var desk = window.matchMedia('(min-width: 960px) and (pointer: fine)');
  var lenis = null;

  /* ---------- Menú móvil ---------- */
  var toggle = document.querySelector('.menu-toggle');
  var panel = document.getElementById('menu-panel');
  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    panel.hidden = !open;
    if (lenis) { if (open) lenis.stop(); else lenis.start(); }
  }
  toggle.addEventListener('click', function () { setMenu(toggle.getAttribute('aria-expanded') !== 'true'); });
  panel.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { setMenu(false); toggle.focus(); }
  });

  /* ---------- Movimiento ---------- */
  if (!window.gsap || !window.ScrollTrigger || reduce.matches) return;
  var gsap = window.gsap;
  var ST = window.ScrollTrigger;
  gsap.registerPlugin(ST);
  document.documentElement.classList.add('motion');

  if (desk.matches && window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.1, autoRaf: false, anchors: { offset: -100 } });
    lenis.on('scroll', ST.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }

  /* Hero: título por líneas, una vez */
  gsap.timeline({ defaults: { ease: 'power3.out' } })
    .from('.hero-title .ln > span', { yPercent: 110, duration: 1.1, stagger: 0.12 })
    .from('.hero-sub, .hero-actions', { y: 18, opacity: 0, duration: 0.8, stagger: 0.1 }, '-=0.6')
    .from('.sun', { y: 60, opacity: 0, duration: 1.4 }, 0);

  /* Hero: parallax de volcanes (atrás lento, delante rápido) y el sol se pone */
  var heroST = { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true };
  gsap.timeline({ scrollTrigger: heroST, defaults: { ease: 'none' } })
    .to('.layer-back', { yPercent: 22 }, 0)
    .to('.layer-mid', { yPercent: 12 }, 0)
    .to('.layer-front', { yPercent: 2 }, 0)
    .to('.sun', { yPercent: 160, xPercent: -40, opacity: 0.35 }, 0)
    .to('.hero-copy', { yPercent: -18, opacity: 0.2 }, 0);

  /* Titulares de sección: palabras dentro de máscara, una vez */
  document.querySelectorAll('.reveal-words, .statement-text').forEach(function (el) {
    var text = el.textContent.trim();
    var words = text.split(/\s+/);
    el.textContent = '';
    var sr = document.createElement('span');
    sr.className = 'sr-only';
    sr.textContent = text;
    el.appendChild(sr);
    words.forEach(function (w, i) {
      var s = document.createElement('span');
      s.className = 'w';
      s.setAttribute('aria-hidden', 'true');
      s.textContent = w;
      el.appendChild(s);
      if (i < words.length - 1) el.appendChild(document.createTextNode(' '));
    });
  });
  gsap.utils.toArray('.reveal-words').forEach(function (el) {
    gsap.from(el.querySelectorAll('.w'), {
      y: 28, opacity: 0, duration: 0.9, stagger: 0.05, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true }
    });
  });

  /* Servicios: entran una vez */
  gsap.from('.svc', {
    y: 50, opacity: 0, duration: 1, stagger: 0.12, ease: 'power3.out',
    scrollTrigger: { trigger: '.svc-grid', start: 'top 85%', once: true }
  });

  /* Servicios: tilt 3D sutil solo con puntero fino */
  if (desk.matches) {
    document.querySelectorAll('.svc').forEach(function (card) {
      var rx = gsap.quickTo(card, 'rotationX', { duration: 0.6, ease: 'power3' });
      var ry = gsap.quickTo(card, 'rotationY', { duration: 0.6, ease: 'power3' });
      var box = null;
      card.addEventListener('pointerenter', function () { box = card.getBoundingClientRect(); });
      card.addEventListener('pointermove', function (e) {
        if (!box) return;
        ry(((e.clientX - box.left) / box.width - 0.5) * 8);
        rx(-((e.clientY - box.top) / box.height - 0.5) * 6);
      });
      card.addEventListener('pointerleave', function () { rx(0); ry(0); box = null; });
    });
  }

  /* Galería: anillo 360° fijado; el sello gira al revés para mirar siempre al frente */
  var cards = gsap.utils.toArray('.rc');
  var mm = gsap.matchMedia();
  function ring(len) {
    var last = [];
    gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: '.gallery', start: 'top top', end: '+=' + len, pin: true, scrub: 0.6, anticipatePin: 1,
        onUpdate: function (self) {
          // Profundidad: las tarjetas de atrás se atenúan (solo opacity)
          var turn = self.progress * 360;
          cards.forEach(function (c, i) {
            var d = ((i * 60 - turn) % 360 + 540) % 360 - 180;
            var o = (0.35 + 0.65 * Math.max(0, Math.cos(d * Math.PI / 180))).toFixed(2);
            if (last[i] !== o) { last[i] = o; c.style.opacity = o; }
          });
        }
      }
    })
      .to('.ring', { rotationY: -360 }, 0)
      .to('.ring-seal', { rotationY: 360 }, 0);
    return function () { cards.forEach(function (c) { c.style.opacity = ''; }); };
  }
  mm.add('(min-width: 760px)', function () { return ring('250%'); });
  mm.add('(max-width: 759px)', function () { return ring('180%'); });

  /* Declaración: las palabras se encienden con el scroll */
  gsap.fromTo('.statement-text .w', { opacity: 0.18 }, {
    opacity: 1, stagger: 0.1, ease: 'none',
    scrollTrigger: { trigger: '.statement', start: 'top 75%', end: 'center 45%', scrub: true }
  });

  /* Ubicación y contacto: entran una vez */
  gsap.utils.toArray('.loc-address, .loc-note, .loc-actions, .map-frame, .contact .btn, .contact-list').forEach(function (el) {
    gsap.from(el, { y: 24, opacity: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
  });

  // Las fuentes cambian alturas: recalcular posiciones al cargarlas
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ST.refresh(); });
})();
