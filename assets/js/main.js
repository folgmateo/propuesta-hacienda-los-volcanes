/* Hacienda Los Volcanes · sitio de muestra. Interacciones.
   - Sin JS o con movimiento reducido: todo visible y estático (sin 3D, pin, rotación ni parallax).
   - Con movimiento: hero en 4 planos (ilustración con dolly-in, niebla, polvo dorado, texto en z);
     anillo 3D 360° fijado con scrub (escritorio y móvil); parallax dentro de las tarjetas y en la banda;
     tilt en servicios con puntero fino.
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

  var hero = document.querySelector('.hero');
  var mm = gsap.matchMedia();

  /* Hero: polvo dorado (muchas partículas en escritorio, pocas en móvil); se pausa fuera de pantalla */
  var dust = document.querySelector('.hero-dust');
  for (var k = 0, n = desk.matches ? 18 : 5; k < n; k++) {
    var p = document.createElement('i');
    p.style.cssText = 'left:' + (Math.random() * 100).toFixed(1) + '%;top:' + (25 + Math.random() * 70).toFixed(1) +
      '%;--d:' + (6 + Math.random() * 8).toFixed(1) + 's;--s:' + (0.5 + Math.random()).toFixed(2) +
      ';animation-delay:-' + (Math.random() * 12).toFixed(1) + 's';
    dust.appendChild(p);
  }
  ST.create({ trigger: hero, start: 'top top', end: 'bottom top', onToggle: function (self) { hero.classList.toggle('is-off', !self.isActive); } });

  /* Hero: entrada (una vez) */
  gsap.timeline({ defaults: { ease: 'power3.out' } })
    .from('.hero-img', { scale: 1.12, opacity: 0, duration: 2.2, ease: 'power2.out' }, 0)
    .from('.hero-title .ln > span', { yPercent: 110, duration: 1.1, stagger: 0.12 }, 0.3)
    .from('.hero-sub, .hero-actions', { y: 18, opacity: 0, duration: 0.8, stagger: 0.1 }, 0.9);

  /* Hero: cada plano a su velocidad + dolly-in; el texto avanza hacia la cámara (z) y se desvanece */
  gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } })
    .fromTo('.hero-media', { scale: 1.04 }, { scale: 1.22, yPercent: 6 }, 0)
    .to('.mist-back', { xPercent: -6, yPercent: -8 }, 0)
    .to('.mist-front', { xPercent: 8, yPercent: -24, opacity: 0.3 }, 0)
    .to('.hero-dust', { yPercent: -40 }, 0)
    .to('.hero-copy', { z: 200, y: -70, opacity: 0 }, 0);

  /* Galería 360°: anillo fijado (pin + scrub). La rotación sigue al scroll; nunca bloquea el gesto vertical. */
  var panels = gsap.utils.toArray('.rc');
  var shades = panels.map(function (el) { return el.querySelector('.rc-shade'); });
  var caps = gsap.utils.toArray('.ring-cap span');
  var N = panels.length, cur = -1, ringST = null, lastO = [];
  function sync(prog) {
    var turn = prog * 360;
    shades.forEach(function (s, i) {
      // Paneles laterales y traseros más oscuros (solo opacity)
      var o = ((1 - Math.cos((i * 360 / N - turn) * Math.PI / 180)) * 0.42).toFixed(2);
      if (lastO[i] !== o) { lastO[i] = o; s.style.opacity = o; }
    });
    var idx = Math.round(prog * N) % N;
    if (idx !== cur) { if (cur > -1) caps[cur].classList.remove('on'); caps[idx].classList.add('on'); cur = idx; }
  }
  function ring(len) {
    var tl = gsap.timeline({
      defaults: { ease: 'none' },
      onUpdate: function () { sync(tl.progress()); },
      scrollTrigger: { trigger: '.gallery', start: 'top top', end: '+=' + len, pin: true, scrub: 0.8, anticipatePin: 1 }
    });
    tl.fromTo('.ring', { rotationY: 0 }, { rotationY: -360 }, 0)
      .fromTo('.ring-tilt', { rotationX: -12 }, { rotationX: -5 }, 0);
    ringST = tl.scrollTrigger;
    sync(0);
    return function () { ringST = null; shades.forEach(function (s) { s.style.opacity = ''; }); lastO = []; };
  }
  mm.add('(min-width: 760px)', function () { return ring('300%'); });
  mm.add('(max-width: 759px)', function () { return ring('240%'); });

  // Anterior / siguiente: se desplaza hasta el ángulo del panel vecino (el scroll sigue siendo el que manda)
  function step(dir) {
    if (!ringST) return;
    var s = Math.round(ringST.progress * N) + dir;
    var y = s > N ? ringST.end + 2 : ringST.start + (ringST.end - ringST.start) * Math.max(0, s) / N;
    if (lenis) lenis.scrollTo(y, { duration: 1.1 }); else window.scrollTo({ top: y, behavior: 'smooth' });
  }
  var ui = document.querySelector('.ring-ui');
  var stage = document.querySelector('.ring-stage');
  ui.hidden = false;
  stage.tabIndex = 0;
  stage.setAttribute('role', 'group');
  stage.setAttribute('aria-label', 'Galería en anillo. Usa las flechas izquierda y derecha para girarla.');
  ui.addEventListener('click', function (e) { var b = e.target.closest('.ring-btn'); if (b) step(+b.dataset.dir); });
  document.querySelector('.gallery').addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); step(e.key === 'ArrowRight' ? 1 : -1); }
  });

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

  /* Servicios: entran una vez; la ilustración se desplaza dentro del marco */
  gsap.from('.svc', {
    y: 50, opacity: 0, duration: 1, stagger: 0.12, ease: 'power3.out',
    scrollTrigger: { trigger: '.svc-grid', start: 'top 85%', once: true }
  });
  gsap.utils.toArray('.svc-media img').forEach(function (img) {
    gsap.fromTo(img, { yPercent: -7 }, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: img.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } });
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

  /* Declaración: ilustración en parallax de fondo */
  gsap.fromTo('.statement-bg', { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.statement', start: 'top bottom', end: 'bottom top', scrub: true } });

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
