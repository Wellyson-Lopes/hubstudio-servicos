/* HubStudio - Aplicativos mobile */
(function () {
  'use strict';
  var cfg = window.HUB_CONFIG || {};
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- contato: tudo lido de js/config.js ---------- */
  var wa = String(cfg.whatsapp || '').replace(/\D/g, '');
  var ig = String(cfg.instagram || '').replace(/^@/, '').trim();
  var mail = String(cfg.email || '').trim();
  var msg = (cfg.mensagem ? cfg.mensagem + ' ' : '') + 'Tenho interesse em um aplicativo mobile.';

  var links = {
    whatsapp: wa ? 'https://wa.me/' + wa + '?text=' + encodeURIComponent(msg) : '',
    email: mail ? 'mailto:' + mail + '?subject=' + encodeURIComponent('Orçamento de aplicativo mobile') + '&body=' + encodeURIComponent(msg) : '',
    instagram: ig ? 'https://instagram.com/' + encodeURIComponent(ig) : ''
  };
  links.primary = links.whatsapp || links.email || links.instagram;

  var anyUnset = false;
  document.querySelectorAll('[data-contact]').forEach(function (el) {
    var url = links[el.getAttribute('data-contact')];
    if (url) {
      el.setAttribute('href', url);
      if (/^https?:/.test(url)) { el.setAttribute('target', '_blank'); el.setAttribute('rel', 'noopener noreferrer'); }
    } else {
      anyUnset = true;
      el.classList.add('is-unset');
      if (el.closest('#contato')) {
        // dentro da seção de contato não há para onde levar: vira controle desativado
        el.removeAttribute('href');
        el.setAttribute('role', 'link');
        el.setAttribute('aria-disabled', 'true');
        el.setAttribute('tabindex', '0');
        el.addEventListener('click', function (e) { e.preventDefault(); });
      } else {
        el.setAttribute('href', '#contato');
      }
    }
  });
  var status = document.getElementById('contact-status');
  if (status && anyUnset && !links.primary) status.hidden = false;
  else if (status && anyUnset) { status.textContent = 'Alguns canais de contato ainda não foram configurados em js/config.js. Use os botões ativos acima.'; status.hidden = false; }

  var year = document.getElementById('ano');
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- menu mobile ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('menu');
  if (toggle && nav) {
    var setMenu = function (open) {
      nav.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
    };
    toggle.addEventListener('click', function () { setMenu(toggle.getAttribute('aria-expanded') !== 'true'); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { setMenu(false); toggle.focus(); }
    });
  }

  /* ---------- celular: telas que alternam (toque, abas, deslize, automático) ---------- */
  var phone = document.getElementById('phone');
  if (!phone) return;
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.phone-tabs [role="tab"]'));
  var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute('aria-controls')); });
  var pauseBtn = document.getElementById('pause');
  var idx = 0, timer = null, userPaused = false;

  function show(i, moveFocus) {
    idx = (i + tabs.length) % tabs.length;
    tabs.forEach(function (t, n) {
      var on = n === idx;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      panels[n].classList.toggle('is-active', on);
      if (on) { panels[n].removeAttribute('inert'); panels[n].removeAttribute('aria-hidden'); }
      else { panels[n].setAttribute('inert', ''); panels[n].setAttribute('aria-hidden', 'true'); }
    });
    if (moveFocus) tabs[idx].focus();
  }
  show(0);

  tabs.forEach(function (t, n) {
    t.addEventListener('click', function () { stop(); show(n); });
    t.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (e.key === 'Home') { e.preventDefault(); stop(); show(0, true); }
      else if (e.key === 'End') { e.preventDefault(); stop(); show(tabs.length - 1, true); }
      else if (d) { e.preventDefault(); stop(); show(idx + d, true); }
    });
  });

  // toque no celular avança; deslize troca de tela
  var x0 = null;
  phone.addEventListener('pointerdown', function (e) { x0 = e.clientX; });
  phone.addEventListener('pointerup', function (e) {
    if (x0 === null) return;
    var dx = e.clientX - x0; x0 = null;
    stop();
    if (Math.abs(dx) > 40) show(idx + (dx < 0 ? 1 : -1)); else show(idx + 1);
  });
  phone.addEventListener('pointercancel', function () { x0 = null; });

  function play() { if (!timer && !reduce.matches && !userPaused && !document.hidden) timer = setInterval(function () { show(idx + 1); }, 4500); }
  function stop() { clearInterval(timer); timer = null; }
  function sync() {
    var can = !reduce.matches;
    pauseBtn.hidden = !can;
    if (!can) stop(); else play();
  }
  pauseBtn.addEventListener('click', function () {
    userPaused = !userPaused;
    pauseBtn.setAttribute('aria-pressed', String(userPaused));
    pauseBtn.textContent = userPaused ? 'Retomar' : 'Pausar';
    if (userPaused) stop(); else play();
  });
  // pausa enquanto o foco ou o mouse estão nos controles
  var stage = phone.closest('.stage');
  ['mouseenter', 'focusin'].forEach(function (ev) { stage.addEventListener(ev, stop); });
  ['mouseleave', 'focusout'].forEach(function (ev) { stage.addEventListener(ev, play); });
  document.addEventListener('visibilitychange', function () { document.hidden ? stop() : play(); });
  if (reduce.addEventListener) reduce.addEventListener('change', sync);
  // só anima quando visível
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { en[0].isIntersecting ? play() : stop(); }, { threshold: 0.3 }).observe(phone);
  }
  sync();
})();
