(function () {
  'use strict';

  /* ---------- Contato (lê js/config.js) ---------- */
  var cfg = window.HUB_CONFIG || {};
  var digits = function (s) { return String(s || '').replace(/\D/g, ''); };
  var wa = digits(cfg.whatsapp);
  var ig = String(cfg.instagram || '').replace(/^@/, '').trim();
  var mail = String(cfg.email || '').trim();
  var msg = String(cfg.mensagem || '').trim();

  var urls = {
    whatsapp: wa ? 'https://wa.me/' + wa + (msg ? '?text=' + encodeURIComponent(msg) : '') : '',
    instagram: ig ? 'https://instagram.com/' + encodeURIComponent(ig) : '',
    email: mail ? 'mailto:' + mail + (msg ? '?subject=' + encodeURIComponent('Orçamento de plataforma de serviços') + '&body=' + encodeURIComponent(msg) : '') : ''
  };
  var names = { whatsapp: 'WhatsApp', instagram: 'Instagram', email: 'E-mail' };
  var anyMissing = false;

  document.querySelectorAll('[data-contact]').forEach(function (el) {
    var kind = el.getAttribute('data-contact');
    var url = urls[kind];
    var textEl = el.querySelector('[data-text]') || el;
    if (url) {
      el.setAttribute('href', url);
      if (kind !== 'email') { el.setAttribute('target', '_blank'); el.setAttribute('rel', 'noopener noreferrer'); }
      el.removeAttribute('aria-disabled');
    } else {
      anyMissing = true;
      el.removeAttribute('href');
      el.setAttribute('role', 'link');
      el.setAttribute('aria-disabled', 'true');
      el.setAttribute('tabindex', '0');
      var label = (el.getAttribute('data-label') || names[kind]);
      if (textEl.firstChild && textEl === el) {
        // botão sem <span data-text>: troca apenas o nó de texto
        var nodes = Array.prototype.slice.call(el.childNodes).filter(function (n) { return n.nodeType === 3 && n.textContent.trim(); });
        if (nodes[0]) nodes[0].textContent = 'Contato não configurado ';
      } else {
        textEl.textContent = names[kind] + ' não configurado';
      }
      var go = function (e) {
        if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        var m = document.getElementById('contact-missing');
        if (m) { m.hidden = false; document.getElementById('contato').scrollIntoView({ behavior: 'smooth', block: 'center' }); }
      };
      el.addEventListener('click', go);
      el.addEventListener('keydown', go);
    }
  });
  var missing = document.getElementById('contact-missing');
  if (missing && anyMissing) missing.hidden = false;

  /* ---------- Menu mobile ---------- */
  var btn = document.querySelector('.menu-btn');
  var nav = document.getElementById('nav-principal');
  if (btn && nav) {
    var setMenu = function (open) {
      nav.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
      btn.querySelector('use').setAttribute('href', open ? '#i-close' : '#i-menu');
      btn.querySelector('.sr').textContent = open ? 'Fechar menu' : 'Abrir menu';
    };
    btn.addEventListener('click', function () { setMenu(!nav.classList.contains('is-open')); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); btn.focus(); }
    });
  }

  /* ---------- Painel demo: abas ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.app__tabs [role="tab"]'));
  function selectTab(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { selectTab(t); });
    t.addEventListener('keydown', function (e) {
      var n = null;
      if (e.key === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
      else if (e.key === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
      else if (e.key === 'Home') n = tabs[0];
      else if (e.key === 'End') n = tabs[tabs.length - 1];
      if (n) { e.preventDefault(); selectTab(n, true); }
    });
  });

  /* ---------- Toast ---------- */
  var toast = document.getElementById('toast');
  var toastT;
  function say(text) {
    toast.textContent = text;
    toast.classList.add('is-on');
    clearTimeout(toastT);
    toastT = setTimeout(function () { toast.classList.remove('is-on'); }, 2600);
  }

  /* ---------- Agenda de exemplo (mês fictício de 30 dias, começa numa quarta) ---------- */
  var DAYS = 30, START = 3; // 0 = domingo
  var TIMES = ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00', '17:00'];
  var NAMES = ['Cliente A', 'Cliente B', 'Cliente C', 'Cliente D', 'Cliente E'];
  var state = {}; // dia -> [{t, status, who}]
  function buildDay(d) {
    var dow = (START + d - 1) % 7;
    if (dow === 0) return null; // domingo fechado
    var slots = TIMES.map(function (t, i) {
      var h = (d * 7 + i * 5) % 11;
      var busy = h < 4 + (dow === 6 ? 2 : 0) || (d % 9 === 0);
      if (d % 9 === 0 || h < 3) busy = true;
      return { t: t, status: busy ? 'ocupado' : 'livre', who: busy ? NAMES[(d + i) % NAMES.length] : '' };
    });
    if (d % 11 === 0) slots.forEach(function (s, i) { s.status = 'ocupado'; s.who = NAMES[(d + i) % NAMES.length]; });
    return slots;
  }
  for (var d = 1; d <= DAYS; d++) state[d] = buildDay(d);

  var grid = document.getElementById('cal-grid');
  var slotList = document.getElementById('slot-list');
  var slotNote = document.getElementById('slot-note');
  var slotTitle = document.getElementById('slots-title');
  var dayBtns = {};
  var selected = null;
  var focusDay = null;

  function freeCount(d) { return state[d] ? state[d].filter(function (s) { return s.status === 'livre'; }).length : 0; }
  function dayClass(d) { return !state[d] ? 'off' : (freeCount(d) ? 'free' : 'full'); }
  function dayLabel(d) {
    if (!state[d]) return 'Dia ' + d + ', fechado';
    var n = freeCount(d);
    return 'Dia ' + d + ', ' + (n ? n + (n === 1 ? ' horário livre' : ' horários livres') : 'lotado');
  }
  function refreshDay(d) {
    var b = dayBtns[d];
    b.className = 'day day--' + dayClass(d);
    b.setAttribute('aria-label', dayLabel(d));
    b.querySelector('small').textContent = state[d] ? (freeCount(d) ? String(freeCount(d)) : 'lotado') : 'fechado';
  }

  for (var i = 0; i < START; i++) { var blank = document.createElement('span'); blank.className = 'day day--blank'; blank.setAttribute('aria-hidden', 'true'); grid.appendChild(blank); }
  for (var n = 1; n <= DAYS; n++) {
    (function (d) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-pressed', 'false');
      b.dataset.day = d;
      b.tabIndex = -1;
      b.innerHTML = '<span>' + d + '</span><small></small>';
      dayBtns[d] = b;
      grid.appendChild(b);
      refreshDay(d);
      b.addEventListener('click', function () { chooseDay(d); });
    })(n);
  }

  function setRoving(d) {
    if (focusDay) dayBtns[focusDay].tabIndex = -1;
    focusDay = d;
    dayBtns[d].tabIndex = 0;
  }
  function chooseDay(d) {
    if (!state[d]) {
      setRoving(d);
      renderSlots(null, d);
      return;
    }
    if (selected) dayBtns[selected].setAttribute('aria-pressed', 'false');
    selected = d;
    dayBtns[d].setAttribute('aria-pressed', 'true');
    setRoving(d);
    renderSlots(d);
  }
  grid.addEventListener('keydown', function (e) {
    var cur = Number(document.activeElement && document.activeElement.dataset.day);
    if (!cur) return;
    var step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    var next = null;
    if (step) next = cur + step;
    else if (e.key === 'Home') next = 1;
    else if (e.key === 'End') next = DAYS;
    if (next !== null) {
      e.preventDefault();
      if (next >= 1 && next <= DAYS) { setRoving(next); dayBtns[next].focus(); }
    }
  });

  function renderSlots(d, closedDay) {
    slotList.innerHTML = '';
    if (!d) {
      slotTitle.textContent = 'Dia ' + closedDay;
      slotNote.textContent = 'Fechado neste dia. No sistema real, você define os dias e horários de funcionamento.';
      return;
    }
    slotTitle.textContent = 'Horários do dia ' + d;
    state[d].forEach(function (s, idx) {
      var li = document.createElement('li');
      if (s.status === 'livre') {
        li.innerHTML = '<button type="button" class="slot" data-i="' + idx + '"><span>' + s.t + '</span><span class="tag tag--teal">livre · reservar</span></button>';
      } else {
        var cls = s.status === 'reservado' ? 'tag--blue' : 'tag--amber';
        var who = s.who ? '<span class="who">' + s.who + ' (exemplo)</span>' : '';
        li.innerHTML = '<div class="slot"><span>' + s.t + '</span>' + who + '<span class="tag ' + cls + '">' + s.status + '</span></div>';
      }
      slotList.appendChild(li);
    });
    var free = freeCount(d);
    slotNote.textContent = free ? 'Clique em um horário livre para simular uma reserva.' : 'Dia lotado. No sistema real, o cliente poderia entrar em lista de espera.';
  }

  slotList.addEventListener('click', function (e) {
    var b = e.target.closest('button.slot');
    if (!b || !selected) return;
    var s = state[selected][Number(b.dataset.i)];
    s.status = 'reservado';
    s.who = 'Você';
    refreshDay(selected);
    renderSlots(selected);
    say('Reservado: dia ' + selected + ', ' + s.t + ' (simulação).');
  });

  // dia inicial: primeiro dia com horários livres a partir do 4
  setRoving(1);
  for (var k = 4; k <= DAYS; k++) { if (freeCount(k)) { setRoving(k); chooseDay(k); break; } }
  // chooseDay não move o foco; só marca o dia

  /* ---------- Clientes de exemplo ---------- */
  var CLIENTS = [
    { n: 'Ana Exemplo', s: 'Consulta de retorno', p: 'Dia 12 · 14:00', st: 'ativo' },
    { n: 'Bruno Exemplo', s: 'Avaliação inicial', p: 'Dia 13 · 09:00', st: 'pendente' },
    { n: 'Carla Exemplo', s: 'Sessão avulsa', p: 'Dia 15 · 16:00', st: 'ativo' },
    { n: 'Diego Exemplo', s: 'Pacote mensal', p: 'Dia 18 · 10:00', st: 'ativo' },
    { n: 'Elisa Exemplo', s: 'Orçamento de serviço', p: '-', st: 'pendente' },
    { n: 'Fábio Exemplo', s: 'Visita técnica', p: '-', st: 'inativo' },
    { n: 'Gabriela Exemplo', s: 'Sessão avulsa', p: 'Dia 22 · 15:00', st: 'ativo' },
    { n: 'Hugo Exemplo', s: 'Avaliação inicial', p: '-', st: 'inativo' }
  ];
  var TAGCLS = { ativo: 'tag--teal', pendente: 'tag--amber', inativo: '' };
  var body = document.getElementById('cli-body');
  var count = document.getElementById('cli-count');
  var q = document.getElementById('cli-q');
  var chips = Array.prototype.slice.call(document.querySelectorAll('.chip'));
  var filter = 'todos';
  var norm = function (s) { return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); };

  function renderClients() {
    var term = norm(q.value.trim());
    var rows = CLIENTS.filter(function (c) {
      return (filter === 'todos' || c.st === filter) && (!term || norm(c.n + ' ' + c.s).indexOf(term) > -1);
    });
    body.innerHTML = '';
    if (!rows.length) {
      body.innerHTML = '<tr class="empty"><td colspan="4">Nenhum cliente encontrado. Limpe a busca ou troque o filtro.</td></tr>';
    }
    rows.forEach(function (c) {
      var tr = document.createElement('tr');
      tr.innerHTML = '<td class="nm">' + c.n + '</td><td>' + c.s + '</td><td class="mono">' + c.p + '</td><td><span class="tag ' + TAGCLS[c.st] + '">' + c.st + '</span></td>';
      body.appendChild(tr);
    });
    count.textContent = rows.length + ' de ' + CLIENTS.length + ' clientes de exemplo exibidos.';
  }
  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      filter = c.dataset.f;
      chips.forEach(function (x) { x.setAttribute('aria-pressed', String(x === c)); });
      renderClients();
    });
  });
  q.addEventListener('input', renderClients);
  renderClients();
})();
