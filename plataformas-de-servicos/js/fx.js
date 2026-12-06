/* HubStudio fx — estilo e efeitos inspirados no Ecossistema Paperlex. */
(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;


  /* 0) Menu: botão que vira X, painel com transição, link da seção atual */
  (function menu() {
    var header = document.querySelector('body > header, header');
    var nav = header && header.querySelector('nav');
    if (!header || !nav) return;
    var toggle = header.querySelector('.nav-toggle, .menu-btn');
    var injected = false;
    if (!toggle) {
      injected = true;
      if (!nav.id) nav.id = 'fx-menu';
      toggle = document.createElement('button');
      toggle.type = 'button'; toggle.className = 'fx-menu-toggle';
      toggle.setAttribute('aria-expanded', 'false'); toggle.setAttribute('aria-controls', nav.id);
      toggle.innerHTML = '<span class="fx-lines" aria-hidden="true"><i></i><i></i></span><span class="fx-menu-label">Menu</span>';
      (nav.parentElement || header).appendChild(toggle);
      nav.classList.add('fx-nav');
      var cta = document.createElement('a'); cta.className = 'fx-nav-cta'; cta.href = '#contato'; cta.textContent = 'Pedir orçamento';
      nav.appendChild(cta);
      header.classList.add('fx-has-toggle');
    }
    var label = toggle.querySelector('.fx-menu-label');
    var isOpen = function () { return toggle.getAttribute('aria-expanded') === 'true'; };
    var setMenu = function (open) {
      toggle.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('is-open', open);
      header.classList.toggle('fx-menu-open', open);
      if (label) label.textContent = open ? 'Fechar' : 'Menu';
    };
    if (injected) {
      var bg = getComputedStyle(header).backgroundColor.match(/[\d.]+/g) || [];
      var base = bg.length >= 3 && (bg[3] === undefined || +bg[3] > 0.3) ? 'rgb(' + bg.slice(0, 3).join(',') + ')' : getComputedStyle(document.body).backgroundColor;
      header.style.setProperty('--fx-panel-bg', base);
      var mode = function () {
        if (isOpen()) return;
        header.classList.toggle('fx-mobile', getComputedStyle(nav).display === 'none');
      };
      mode(); addEventListener('resize', mode, { passive: true });
      /* se a tela alargar com o menu aberto, fecha */
      addEventListener('resize', function () { if (isOpen() && innerWidth > 1100) setMenu(false); }, { passive: true });
    }
    /* só liga os eventos no botão criado aqui; os sites que já tinham menu usam o próprio */
    if (injected) {
      toggle.addEventListener('click', function () { setMenu(!isOpen()); });
      nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && isOpen()) { setMenu(false); toggle.focus(); } });
    }
    /* cabeçalho ganha sombra ao rolar */
    var onScroll = function () { header.classList.toggle('fx-scrolled', scrollY > 8); };
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
    /* link da seção atual fica destacado */
    if ('IntersectionObserver' in window) {
      var links = [].slice.call(nav.querySelectorAll('a[href^="#"]')).filter(function (a) { return a.getAttribute('href').length > 1 && !a.classList.contains('btn') && !a.classList.contains('fx-nav-cta'); });
      var spy = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          links.forEach(function (a) { if (a.getAttribute('href') === '#' + e.target.id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
        });
      }, { rootMargin: '-45% 0px -50% 0px' });
      links.forEach(function (a) { var s = document.getElementById(a.getAttribute('href').slice(1)); if (s) spy.observe(s); });
    }
  })();

  /* 1) Moldura de janela nas prévias desktop dos projetos */
  document.querySelectorAll('img[src*="desktop"]').forEach(function (img) {
    if (img.closest('.fx-browser, .frame, .phone')) return;
    var nome = /aura/.test(img.src) ? 'aura-cosmeticos' : /noah/.test(img.src) ? 'noah-construcoes' : 'projeto';
    var box = document.createElement('span'); box.className = 'fx-browser';
    box.innerHTML = '<span class="fx-browser__bar" aria-hidden="true"><i></i><i></i><i></i><span class="fx-browser__url">' + nome + ' · projeto entregue</span></span>';
    img.parentNode.insertBefore(box, img); box.appendChild(img);
  });

  if (reduce || !('IntersectionObserver' in window)) return;
  root.classList.add('fx-on');

  /* 2) Hero: título revela com recorte; resto sobe em cascata, ao carregar */
  var h1 = document.querySelector('main h1, h1');
  if (h1) {
    h1.classList.add('fx-line', 'fx-in');
    var d = 0.28;
    var parent = h1.parentElement;
    [].slice.call(parent.children).forEach(function (el) {
      if (el === h1) { d = 0.28; return; }
      el.classList.add('fx-up'); el.style.setProperty('--fx-d', (d += 0.12) + 's');
    });
    var col = parent.nextElementSibling || (parent.parentElement && parent.parentElement.nextElementSibling);
    if (col && col.closest('.hero, [class*="hero"]')) { col.classList.add('fx-up'); col.style.setProperty('--fx-d', '.75s'); }
  }

  /* 3) Ao rolar: títulos com recorte e prévias que "assentam" */
  var heads = [].slice.call(document.querySelectorAll('main h2'));
  var shots = [].slice.call(document.querySelectorAll('.fx-browser, img[src*="mobile.png"]'))
    .filter(function (i) { return !i.closest('#topo, .hero, header'); });
  var all = heads.concat(shots);
  heads.forEach(function (el) { el.classList.add('fx-line'); });
  shots.forEach(function (el, i) { el.classList.add('fx-settle'); el.style.setProperty('--fx-d', (i % 2) * 0.12 + 's'); });
  var show = function (el) { el.classList.add('fx-in'); };
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  all.forEach(function (el) { io.observe(el); });
  setTimeout(function () { all.forEach(show); }, 6000);
})();
