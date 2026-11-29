/* Kariya Food — menu, composeur de tacos avec prix, commande WhatsApp */
(function () {
  "use strict";
  document.documentElement.classList.add("js");

  var WA = "22377771335";
  var header = document.querySelector(".header");
  var burger = document.querySelector(".burger");
  var nav = document.getElementById("nav");
  var fab = document.querySelector(".fab");
  var compose = document.getElementById("compose");

  function onScroll() {
    var y = window.scrollY;
    header.classList.toggle("is-scrolled", y > 30);
    var r = compose.getBoundingClientRect();
    fab.classList.toggle("is-visible", y > window.innerHeight * 0.7 && !(r.top < window.innerHeight * 0.8 && r.bottom > 0));
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  function setMenu(open) {
    header.classList.toggle("is-open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
    document.body.style.overflow = open ? "hidden" : "";
  }
  burger.addEventListener("click", function () { setMenu(!header.classList.contains("is-open")); });
  nav.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });

  function openWA(msg) { window.open("https://wa.me/" + WA + "?text=" + encodeURIComponent(msg), "_blank", "noopener"); }
  function fcfa(n) { return n.toLocaleString("fr-FR").replace(/ | /g, " ") + " F"; }

  /* Composeur */
  var form = document.getElementById("tacos");
  var rSize = document.getElementById("r-size");
  var rLines = document.getElementById("r-lines");
  var rTotal = document.getElementById("r-total");
  var rErr = document.getElementById("r-error");
  var qVal = document.getElementById("q-val");
  var gratinePrice = document.querySelector("[data-gratine-price]");
  var qty = 1;

  function checked(name) { return Array.prototype.slice.call(form.querySelectorAll('input[name="' + name + '"]:checked')); }
  function vals(name) { return checked(name).map(function (i) { return i.value; }); }

  /* Limite de 2 sauces */
  function limitSauces() {
    var boxes = form.querySelectorAll('input[name="sauce"]');
    var n = checked("sauce").length;
    boxes.forEach(function (b) { b.disabled = !b.checked && n >= 2; });
  }

  function compute() {
    var size = form.querySelector('input[name="size"]:checked');
    var base = Number(size.getAttribute("data-price"));
    var viandes = vals("viande"), extras = vals("extra"), sauces = vals("sauce");
    var gratine = form.elements.gratine.checked, menu = form.elements.menu.checked;
    var gPrice = size.value === "XL" ? 1500 : 1000;
    gratinePrice.textContent = "+" + fcfa(gPrice);
    var lines = [["Tacos " + size.value, base]];
    if (viandes.length) lines.push([viandes[0], 0]);
    viandes.slice(1).forEach(function (v) { lines.push([v, 1000]); });
    if (sauces.length) lines.push(["Sauces : " + sauces.join(", "), 0]);
    extras.forEach(function (x) { lines.push([x, 500]); });
    if (gratine) lines.push(["Gratiné", gPrice]);
    if (menu) lines.push(["Formule menu", 1500]);
    var unit = lines.reduce(function (s, l) { return s + l[1]; }, 0);
    return { size: size.value, viandes: viandes, sauces: sauces, extras: extras, gratine: gratine, menu: menu, lines: lines, unit: unit };
  }

  function render() {
    limitSauces();
    var c = compute();
    rSize.textContent = "Tacos " + c.size + (qty > 1 ? " × " + qty : "");
    rLines.innerHTML = "";
    c.lines.slice(1).forEach(function (l) {
      var li = document.createElement("li");
      var a = document.createElement("span"); a.textContent = l[0];
      var b = document.createElement("span"); b.textContent = l[1] ? "+" + fcfa(l[1]) : "inclus";
      li.appendChild(a); li.appendChild(b); rLines.appendChild(li);
    });
    rTotal.textContent = fcfa(c.unit * qty);
    qVal.textContent = qty;
  }
  form.addEventListener("change", function () { rErr.textContent = ""; render(); });
  document.getElementById("q-minus").addEventListener("click", function () { qty = Math.max(1, qty - 1); render(); });
  document.getElementById("q-plus").addEventListener("click", function () { qty = Math.min(20, qty + 1); render(); });
  render();

  document.getElementById("r-send").addEventListener("click", function () {
    var c = compute();
    if (!c.viandes.length) { rErr.textContent = "Choisis au moins une viande."; return; }
    if (!c.sauces.length) { rErr.textContent = "Choisis au moins une sauce."; return; }
    var msg = "Salut Kariya ! Je veux " + qty + " tacos " + c.size + " : " + c.viandes.join(" + ") + ", sauces " + c.sauces.join(" et ");
    if (c.extras.length) msg += ", extras " + c.extras.join(", ");
    if (c.gratine) msg += ", gratiné";
    if (c.menu) msg += ", en menu";
    msg += ". Je viens " + document.getElementById("mode").value + ". Total estimé : " + fcfa(c.unit * qty) + ".";
    openWA(msg);
  });

  /* Signatures */
  document.querySelectorAll("[data-sig]").forEach(function (b) {
    b.addEventListener("click", function () { openWA("Salut Kariya ! Je veux un menu tacos " + b.getAttribute("data-sig") + ", s'il vous plaît."); });
  });

  /* Apparitions */
  var items = document.querySelectorAll(".reveal");
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
    items.forEach(function (el) { el.classList.add("is-in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add("is-in"); io.unobserve(entry.target); }
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -6% 0px" });
    items.forEach(function (el) {
      var i = Array.prototype.indexOf.call(el.parentElement.children, el);
      el.style.transitionDelay = Math.min(i, 4) * 80 + "ms";
      io.observe(el);
    });
  }
  document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
