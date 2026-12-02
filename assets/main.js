(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var params = new URLSearchParams(window.location.search);

  /* ---------- bloco setorial (ativo só quando a <div class="sector"> não tiver "hidden") ---------- */
  var sector = document.querySelector("[data-sector]");
  if (sector && !sector.hidden) {
    var seg = (params.get("segmento") || params.get("utm_content") || "").toLowerCase()
      .normalize("NFD").replace(/[̀-ͯ]/g, "");
    var items = sector.querySelectorAll("[data-segment]");
    var match = Array.prototype.some.call(items, function (el) { return el.getAttribute("data-segment") === seg; });
    if (!match) seg = "industria";
    Array.prototype.forEach.call(items, function (el) { el.hidden = el.getAttribute("data-segment") !== seg; });
  }

  /* ---------- pop-up ---------- */
  var modal = document.querySelector("[data-modal]");
  var lastFocus = null;
  var openModal = function () {
    if (!modal) return;
    lastFocus = document.activeElement;
    modal.hidden = false;
    document.documentElement.classList.add("is-locked");
    void modal.offsetWidth;
    modal.classList.add("is-open");
    var first = modal.querySelector("[data-form-view]:not([hidden]) input[name=nome]") || modal.querySelector(".formcard__title");
    window.setTimeout(function () { if (first) first.focus({ preventScroll: true }); }, reduceMotion ? 0 : 120);
  };
  var closeModal = function () {
    if (!modal || modal.hidden) return;
    modal.classList.remove("is-open");
    document.documentElement.classList.remove("is-locked");
    window.setTimeout(function () { modal.hidden = true; }, reduceMotion ? 0 : 260);
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  };
  document.querySelectorAll("[data-open-modal]").forEach(function (b) {
    b.addEventListener("click", function (e) { e.preventDefault(); openModal(); });
  });
  if (modal) {
    modal.querySelectorAll("[data-close-modal]").forEach(function (b) { b.addEventListener("click", closeModal); });
    document.addEventListener("keydown", function (e) {
      if (modal.hidden) return;
      if (e.key === "Escape") { closeModal(); return; }
      if (e.key === "Tab") {
        var f = Array.prototype.filter.call(
          modal.querySelectorAll("a[href], button:not([disabled]), input:not([type=hidden]):not([tabindex='-1'])"),
          function (el) { return el.offsetParent !== null; }
        );
        if (!f.length) return;
        var a = f[0], z = f[f.length - 1];
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
        else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
      }
    });
  }

  /* ---------- CTA do hero leva ao formulário ao lado ---------- */
  var formCard = document.getElementById("diagnostico");
  var firstField = document.getElementById("hero-nome");
  document.querySelectorAll("[data-focus-form]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      formCard.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
      formCard.classList.remove("is-flash");
      void formCard.offsetWidth;
      formCard.classList.add("is-flash");
      window.setTimeout(function () {
        if (firstField && !formCard.querySelector("[data-form-done]:not([hidden])")) firstField.focus({ preventScroll: true });
      }, reduceMotion ? 0 : 550);
    });
  });

  /* ---------- barra fixa no celular ---------- */
  var dock = document.querySelector("[data-dock]");
  var finalSec = document.querySelector(".final");
  if (dock && formCard && "IntersectionObserver" in window) {
    var formVisible = true, finalVisible = false;
    var sync = function () {
      var show = !formVisible && !finalVisible && window.scrollY > window.innerHeight * 0.6;
      dock.classList.toggle("is-shown", show);
      dock.setAttribute("aria-hidden", show ? "false" : "true");
      dock.querySelector("button").tabIndex = show ? 0 : -1;
    };
    new IntersectionObserver(function (es) { formVisible = es[0].isIntersecting; sync(); }, { rootMargin: "0px 0px -10% 0px" }).observe(formCard);
    window.addEventListener("scroll", sync, { passive: true });
    if (finalSec) new IntersectionObserver(function (es) { finalVisible = es[0].isIntersecting; sync(); }).observe(finalSec);
  }

  /* ---------- anel da marca ---------- */
  document.querySelectorAll(".proof, .final").forEach(function (sec) {
    if ("IntersectionObserver" in window && !reduceMotion) {
      var io = new IntersectionObserver(function (es) {
        if (es[0].isIntersecting) { sec.classList.add("is-in"); io.disconnect(); }
      }, { threshold: 0.3 });
      io.observe(sec);
    } else {
      sec.classList.add("is-in");
    }
  });

  /* ---------- formulários (hero e pop-up) ---------- */
  var utm = {};
  ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "segmento"].forEach(function (k) {
    var v = params.get(k);
    try {
      if (v) sessionStorage.setItem("gr_" + k, v); else v = sessionStorage.getItem("gr_" + k);
    } catch (err) { /* armazenamento indisponível */ }
    if (v) utm[k] = v;
  });

  var digits = function (s) { return (s || "").replace(/\D/g, ""); };
  var validCnpj = function (v) {
    var c = digits(v);
    if (c.length !== 14 || /^(\d)\1+$/.test(c)) return false;
    var calc = function (len) {
      var sum = 0, pos = len - 7;
      for (var i = 0; i < len; i++) { sum += +c.charAt(i) * pos--; if (pos < 2) pos = 9; }
      var r = sum % 11;
      return r < 2 ? 0 : 11 - r;
    };
    return calc(12) === +c.charAt(12) && calc(13) === +c.charAt(13);
  };
  var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  var rules = {
    nome: { msg: "Informe seu nome.", ok: function (v) { return !!v; } },
    empresa: { msg: "Informe o nome da empresa.", ok: function (v) { return !!v; } },
    cnpj: { msg: "Informe um CNPJ válido, com 14 números.", ok: validCnpj },
    email: { msg: "Informe um e-mail válido, como voce@empresa.com.br.", ok: function (v) { return emailRe.test(v); } },
    telefone: { msg: "Informe um telefone com DDD.", ok: function (v) { var d = digits(v).length; return d >= 10 && d <= 11; } }
  };

  var getCookie = function (name) {
    var m = document.cookie.match(new RegExp("(?:^|; )" + name + "=([^;]*)"));
    return m ? decodeURIComponent(m[1]) : undefined;
  };

  var send = function (data) {
    var cfg = window.GROWNT_FORM || { provider: "none" };
    if (cfg.provider === "hubspot" && cfg.hubspot && cfg.hubspot.portalId && cfg.hubspot.formId) {
      var map = cfg.hubspot.fields || {};
      var fields = Object.keys(map).filter(function (k) { return data[k]; }).map(function (k) {
        return { objectTypeId: "0-1", name: map[k], value: data[k] };
      });
      var body = { fields: fields, context: { pageUri: data.pagina, pageName: document.title } };
      var hutk = getCookie("hubspotutk");
      if (hutk) body.context.hutk = hutk;
      return fetch("https://api.hsforms.com/submissions/v3/integration/submit/" + encodeURIComponent(cfg.hubspot.portalId) + "/" + encodeURIComponent(cfg.hubspot.formId), {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body)
      }).then(function (r) { if (!r.ok) throw new Error("hubspot " + r.status); });
    }
    if (cfg.provider === "webhook" && cfg.webhookUrl) {
      return fetch(cfg.webhookUrl, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.assign({ origem: "LP Lei do Bem", enviado_em: new Date().toISOString() }, data))
      }).then(function (r) { if (!r.ok) throw new Error("webhook " + r.status); });
    }
    if (window.console) console.warn("[Grownt] Formulário sem destino configurado (GROWNT_FORM). Dados:", data);
    return new Promise(function (res) { setTimeout(res, 600); });
  };

  var CTA = "Quero saber quanto minha empresa recupera";

  document.querySelectorAll("[data-lead-form]").forEach(function (form) {
    var scope = form.closest(".formcard, .modal__box");
    var status = form.querySelector(".form__status");
    var btn = form.querySelector('button[type="submit"]');

    var setErr = function (name, text) {
      var input = form.elements[name];
      var field = input.closest(".field");
      var err = form.querySelector('[data-err="' + name + '"]');
      err.id = err.id || input.id + "-err";
      field.classList.toggle("is-invalid", !!text);
      input.setAttribute("aria-invalid", text ? "true" : "false");
      if (text) { err.textContent = text; err.hidden = false; input.setAttribute("aria-describedby", err.id); }
      else { err.hidden = true; input.removeAttribute("aria-describedby"); }
    };
    var check = function (name) {
      var v = (form.elements[name].value || "").trim();
      var bad = !rules[name].ok(v);
      setErr(name, bad ? rules[name].msg : "");
      return !bad;
    };

    Object.keys(rules).forEach(function (name) {
      var el = form.elements[name];
      el.addEventListener("blur", function () { if (el.value) check(name); });
      el.addEventListener("input", function () { if (el.closest(".field").classList.contains("is-invalid")) check(name); });
    });

    form.elements.telefone.addEventListener("input", function (e) {
      var d = digits(e.target.value).slice(0, 11), out = d;
      if (d.length > 2) out = "(" + d.slice(0, 2) + ") " + d.slice(2);
      if (d.length > 6) out = "(" + d.slice(0, 2) + ") " + d.slice(2, d.length - 4) + "-" + d.slice(-4);
      e.target.value = out;
    });
    form.elements.cnpj.addEventListener("input", function (e) {
      e.target.value = digits(e.target.value).slice(0, 14)
        .replace(/^(\d{2})(\d)/, "$1.$2")
        .replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3")
        .replace(/\.(\d{3})(\d)/, ".$1/$2")
        .replace(/(\d{4})(\d)/, "$1-$2");
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      status.hidden = true;
      if (form.elements.website.value) return; // robô

      var firstBad = null;
      Object.keys(rules).forEach(function (name) { if (!check(name) && !firstBad) firstBad = form.elements[name]; });
      if (firstBad) { firstBad.focus(); return; }

      var data = { formulario: form.getAttribute("data-lead-form"), pagina: window.location.href.split("#")[0] };
      Object.keys(rules).forEach(function (k) { data[k] = form.elements[k].value.trim(); });
      Object.keys(utm).forEach(function (k) { data[k] = utm[k]; });

      btn.disabled = true; btn.classList.add("is-loading");
      btn.querySelector(".btn__label").textContent = "Enviando";

      send(data).then(function () {
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({ event: "generate_lead", form: "lei_do_bem_" + data.formulario });
        var cfg = window.GROWNT_FORM || {};
        if (cfg.redirectUrl) { window.location.href = cfg.redirectUrl; return; }
        scope.querySelector("[data-form-view]").hidden = true;
        var done = scope.querySelector("[data-form-done]");
        done.hidden = false;
        done.querySelector(".formcard__title").focus();
      }).catch(function () {
        btn.disabled = false; btn.classList.remove("is-loading");
        btn.querySelector(".btn__label").textContent = CTA;
        status.textContent = "Não conseguimos enviar agora. Tente de novo em instantes ou escreva para a Grownt em grownt.tech/contato.";
        status.hidden = false;
      });
    });
  });
})();
