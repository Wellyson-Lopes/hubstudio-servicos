(function () {
  'use strict';
  var cfg = window.HUB_CONFIG || {};
  var digits = function (v) { return String(v || '').replace(/\D/g, ''); };
  var clean = function (v) { return String(v || '').trim(); };

  var wa = digits(cfg.whatsapp);
  var email = clean(cfg.email);
  var insta = clean(cfg.instagram).replace(/^@/, '');
  var msg = clean(cfg.mensagem);

  var urls = {
    whatsapp: wa ? 'https://wa.me/' + wa + (msg ? '?text=' + encodeURIComponent(msg) : '') : '',
    email: email ? 'mailto:' + email + (msg ? '?subject=' + encodeURIComponent('Contato pelo site') + '&body=' + encodeURIComponent(msg) : '') : '',
    instagram: insta ? 'https://instagram.com/' + encodeURIComponent(insta) : ''
  };

  var pendingLabel = {
    whatsapp: 'WhatsApp ainda não configurado',
    email: 'E-mail ainda não configurado',
    instagram: 'Instagram ainda não configurado'
  };

  document.querySelectorAll('[data-contact]').forEach(function (el) {
    var kind = el.getAttribute('data-contact');
    var url = urls[kind];
    if (url) {
      el.hidden = false;
      el.setAttribute('href', url);
      if (kind !== 'email') { el.setAttribute('target', '_blank'); el.setAttribute('rel', 'noopener noreferrer'); }
      el.classList.remove('is-pending');
      el.removeAttribute('aria-disabled');
    } else if (kind === 'whatsapp') {
      /* Sem número: o botão deixa de ser link e avisa claramente. */
      el.removeAttribute('href');
      el.removeAttribute('target');
      el.setAttribute('role', 'link');
      el.setAttribute('aria-disabled', 'true');
      el.setAttribute('tabindex', '0');
      el.classList.add('is-pending');
      el.setAttribute('title', pendingLabel[kind] + '. Preencha js/config.js.');
      var shortLabel = el.classList.contains('btn--small');
      el.textContent = shortLabel ? 'Contato não configurado' : pendingLabel[kind];
      el.addEventListener('click', function (e) { e.preventDefault(); showNote(); });
      el.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); showNote(); }
      });
    } else {
      el.hidden = true;
    }
  });

  var anyConfigured = !!(urls.whatsapp || urls.email || urls.instagram);
  var note = document.getElementById('contato-aviso');
  function showNote() {
    if (!note) return;
    note.hidden = false;
    var target = document.getElementById('contato');
    if (target) target.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
  }
  if (note && !anyConfigured) note.hidden = false;

  /* Cabeçalho: sombra sutil após rolar */
  var head = document.querySelector('.masthead');
  if (head) {
    var onScroll = function () { head.classList.toggle('is-stuck', window.scrollY > 8); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }
})();
