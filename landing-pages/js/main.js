(function () {
  "use strict";
  var cfg = window.HUB_CONFIG || {};
  var onlyDigits = function (v) { return String(v || "").replace(/\D/g, ""); };
  var wa = onlyDigits(cfg.whatsapp);
  var email = String(cfg.email || "").trim();
  var insta = String(cfg.instagram || "").trim().replace(/^@/, "");
  var msg = String(cfg.mensagem || "");

  var href = null, kind = null;
  if (wa) {
    href = "https://wa.me/" + wa + (msg ? "?text=" + encodeURIComponent(msg) : "");
    kind = "whatsapp";
  } else if (email) {
    href = "mailto:" + email + (msg ? "?subject=" + encodeURIComponent("Landing page") + "&body=" + encodeURIComponent(msg) : "");
    kind = "email";
  }

  var note = document.getElementById("contact-note");
  var NOTE_TXT = "O contato da HubStudio ainda não foi configurado neste site. Preencha o arquivo js/config.js (WhatsApp, e-mail ou Instagram) para ativar os botões.";

  document.querySelectorAll("[data-contact]").forEach(function (a) {
    if (href) {
      a.setAttribute("href", href);
      if (kind === "whatsapp") { a.target = "_blank"; a.rel = "noopener noreferrer"; }
      a.setAttribute("aria-label", (a.querySelector("[data-label]") || a).textContent + (kind === "whatsapp" ? " (abre o WhatsApp)" : " (abre seu e-mail)"));
    } else {
      a.removeAttribute("href");
      a.setAttribute("role", "button");
      a.setAttribute("tabindex", "0");
      a.setAttribute("aria-disabled", "true");
      var l = a.querySelector("[data-label]");
      if (l) l.textContent = "Contato ainda não configurado";
      var show = function (e) {
        if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        if (note) {
          note.textContent = NOTE_TXT;
          note.hidden = false;
          note.scrollIntoView({ block: "center", behavior: "auto" });
        }
      };
      a.addEventListener("click", show);
      a.addEventListener("keydown", show);
    }
  });

  var ft = document.getElementById("foot-ct");
  if (ft) {
    var parts = [];
    if (wa) parts.push('<a href="https://wa.me/' + wa + '" target="_blank" rel="noopener noreferrer">WhatsApp</a>');
    if (email) parts.push('<a href="mailto:' + email.replace(/"/g, "") + '">' + email.replace(/[<>&"]/g, "") + "</a>");
    if (insta) parts.push('<a href="https://instagram.com/' + encodeURIComponent(insta) + '" target="_blank" rel="noopener noreferrer">Instagram</a>');
    ft.innerHTML = parts.length ? parts.join(" &nbsp;|&nbsp; ") : "Contatos ainda não configurados.";
  }

  /* ===== Demo: página comum x landing page ===== */
  var range = document.getElementById("foco");
  var mock = document.getElementById("mock");
  if (!range || !mock) return;
  var items = Array.prototype.slice.call(mock.querySelectorAll("[data-d]"));
  var bAntes = document.getElementById("v-antes");
  var bDepois = document.getElementById("v-depois");
  var n = document.getElementById("m-n");
  var t = document.getElementById("m-t");
  var bar = document.getElementById("m-bar");
  var sOut = document.getElementById("foco-out");
  var MAX = items.length; // 7 distrações removíveis
  // Ações na amostra: itens do menu (5) + redes (3) + newsletter + links + janela + rodapé + CTA principal, contadas do DOM
  var total = mock.querySelectorAll(".mk--menu span, .mk--social span").length + mock.querySelectorAll(".mk--banner, .mk--news, .mk--links, .mk--pop, .mk--foot").length + 1;

  function render(v) {
    v = Math.max(0, Math.min(MAX, v));
    range.value = v;
    items.forEach(function (el) {
      var d = parseInt(el.getAttribute("data-d"), 10);
      if (d <= v) el.setAttribute("hidden-d", ""); else el.removeAttribute("hidden-d");
    });
    var left = total;
    items.forEach(function (el) {
      if (el.hasAttribute("hidden-d")) left -= el.querySelectorAll("span").length || 1;
    });
    n.textContent = left;
    t.textContent = left === 1 ? "ação: o seu contato" : "ações disputando a atenção";
    bar.style.transform = "scaleX(" + (left / total).toFixed(3) + ")";
    mock.classList.toggle("is-focused", left === 1);
    var full = v === MAX;
    bAntes.setAttribute("aria-pressed", String(v === 0));
    bDepois.setAttribute("aria-pressed", String(full));
    sOut.textContent = full
      ? "Sobrou um único caminho: o botão do contato. É essa a ideia de uma landing page."
      : "Na amostra ao lado, só um desses caminhos leva ao seu contato.";
  }
  range.addEventListener("input", function () { render(parseInt(range.value, 10)); });
  bAntes.addEventListener("click", function () { render(0); });
  bDepois.addEventListener("click", function () { render(MAX); });
  render(0);
})();
