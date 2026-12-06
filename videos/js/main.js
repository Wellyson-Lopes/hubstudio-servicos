(function () {
  'use strict';
  var cfg = window.HUB_CONFIG || {};
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- contato (lê js/config.js) ---------- */
  var zap = String(cfg.whatsapp || '').replace(/\D/g, '');
  var insta = String(cfg.instagram || '').replace(/^@/, '').trim();
  var mail = String(cfg.email || '').trim();
  var msg = String(cfg.mensagem || '');

  function urlFor(kind) {
    if (kind === 'whatsapp' && zap) return 'https://wa.me/' + zap + (msg ? '?text=' + encodeURIComponent(msg) : '');
    if (kind === 'instagram' && insta) return 'https://instagram.com/' + encodeURIComponent(insta);
    if (kind === 'email' && mail) return 'mailto:' + mail + (msg ? '?subject=' + encodeURIComponent('Orçamento de vídeos e Reels') + '&body=' + encodeURIComponent(msg) : '');
    return '';
  }
  function bestUrl() { return urlFor('whatsapp') || urlFor('email') || urlFor('instagram'); }

  function disable(a, label) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = a.className;
    b.setAttribute('aria-disabled', 'true');
    b.textContent = label;
    a.replaceWith(b);
  }

  var anyContact = !!bestUrl();
  document.querySelectorAll('[data-contact]').forEach(function (a) {
    var u = bestUrl();
    if (u) {
      a.href = u;
      if (/^https/.test(u)) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
    } else {
      disable(a, a.getAttribute('data-off') || 'Contato ainda não configurado');
    }
  });
  document.querySelectorAll('[data-contact-alt]').forEach(function (a) {
    var u = urlFor(a.getAttribute('data-contact-alt'));
    if (u) {
      a.href = u;
      if (/^https/.test(u)) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
    } else {
      disable(a, a.textContent.trim() + ' não configurado');
    }
  });
  if (!anyContact) {
    document.querySelectorAll('[data-contact-note]').forEach(function (n) {
      n.hidden = false;
      n.textContent = 'Os canais de contato desta página ainda não foram configurados. Preencha js/config.js (WhatsApp, Instagram ou e-mail) para ativar os botões.';
    });
  }

  /* ---------- forma de onda da trilha A1 ---------- */
  var wave = document.querySelector('#wave path');
  if (wave) {
    var d = 'M0 17';
    for (var i = 0; i <= 400; i += 2) {
      var seed = Math.sin(i * 0.37) * Math.cos(i * 0.113) + Math.sin(i * 1.7) * 0.35;
      var gate = Math.abs(Math.sin(i * 0.045)) > 0.12 ? 1 : 0.08; /* pausas entre frases */
      var h = Math.min(15, Math.abs(seed) * 11 * gate + 1);
      d += ' L' + i + ' ' + (17 - h) + ' L' + i + ' ' + (17 + h);
    }
    wave.setAttribute('d', d);
  }

  /* ---------- vídeo: agulha da timeline + transcrição ---------- */
  var v = document.getElementById('reel');
  var ph = document.getElementById('playhead');
  var words = Array.prototype.slice.call(document.querySelectorAll('#transcricao .w')).map(function (el) {
    return { el: el, s: parseFloat(el.dataset.s), e: parseFloat(el.dataset.e) };
  });
  var last = -1;
  function sync() {
    var dur = v.duration || 29.9;
    var t = v.currentTime;
    ph.style.left = Math.min(100, (t / dur) * 100) + '%';
    var cur = -1;
    for (var i = 0; i < words.length; i++) {
      if (t >= words[i].s - 0.02) cur = i; else break;
    }
    if (cur === last) return;
    last = cur;
    words.forEach(function (w, i) {
      w.el.classList.toggle('on', i === cur && t <= w.e + 0.4);
      w.el.classList.toggle('done', i < cur);
    });
  }
  if (v) {
    ['timeupdate', 'seeked', 'play', 'loadedmetadata'].forEach(function (ev) { v.addEventListener(ev, sync); });
    var raf;
    v.addEventListener('play', function () {
      if (reduce) return;
      (function loop() { sync(); raf = requestAnimationFrame(loop); })();
    });
    ['pause', 'ended'].forEach(function (ev) { v.addEventListener(ev, function () { cancelAnimationFrame(raf); sync(); }); });
    words.forEach(function (w) {
      w.el.addEventListener('click', function () { v.currentTime = w.s; });
    });
  }

  /* ---------- revelar seções ao rolar ---------- */
  var rv = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    rv.forEach(function (n) { io.observe(n); });
  } else {
    rv.forEach(function (n) { n.classList.add('in'); });
  }
})();
