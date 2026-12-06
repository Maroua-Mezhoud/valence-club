/* Visual effects only: scroll reveal, floating bubbles, scroll progress bar, header shadow.
   Pure decoration: the site works the same if this file is removed. */
(function () {
  "use strict";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- Scroll progress bar + header shadow ---- */
  var bar = document.createElement("div");
  bar.className = "progress";
  bar.setAttribute("aria-hidden", "true");
  document.body.appendChild(bar);
  var header = document.querySelector("header");
  var ticking = false;
  function paint() {
    var d = document.documentElement;
    var max = d.scrollHeight - d.clientHeight;
    var y = window.pageYOffset || d.scrollTop || 0;
    bar.style.transform = "scaleX(" + (max > 0 ? Math.min(1, y / max) : 0) + ")";
    if (header) header.classList.toggle("scrolled", y > 8);
    ticking = false;
  }
  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; window.requestAnimationFrame(paint); }
  }, { passive: true });
  window.addEventListener("resize", paint);
  paint();

  if (reduce) return;   // no moving decoration for people who asked for less motion

  /* ---- Floating bubbles behind the hero and the join page ---- */
  var hosts = document.querySelectorAll(".hero, .join");
  Array.prototype.forEach.call(hosts, function (host) {
    var box = document.createElement("div");
    box.className = "bubbles";
    box.setAttribute("aria-hidden", "true");
    for (var i = 0; i < 14; i++) {
      var b = document.createElement("i");
      var size = 6 + Math.random() * 16;
      b.style.cssText = "left:" + (Math.random() * 100).toFixed(1) + "%;" +
        "width:" + size.toFixed(1) + "px;height:" + size.toFixed(1) + "px;" +
        "animation-duration:" + (9 + Math.random() * 10).toFixed(1) + "s;" +
        "animation-delay:-" + (Math.random() * 18).toFixed(1) + "s;" +
        "--dx:" + ((Math.random() - 0.5) * 90).toFixed(0) + "px";
      box.appendChild(b);
    }
    host.insertBefore(box, host.firstChild);
    var setRise = function () { box.style.setProperty("--rise", (host.offsetHeight + 60) + "px"); };
    setRise();
    window.addEventListener("load", setRise);
    window.addEventListener("resize", setRise);
  });

  /* ---- Reveal on scroll ---- */
  if (!("IntersectionObserver" in window)) return;
  var targets = document.querySelectorAll(
    "main section:not(.hero) h2, .join h2, .text, .card, .item, .contact a, .join form, footer .quote, footer .social, footer .aff-foot"
  );
  var perParent = new Map();
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      var el = e.target;
      io.unobserve(el);
      el.classList.add("in");
      settle(el);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });

  /* After the reveal finishes, drop the helper classes so hover effects work normally. */
  function settle(el) {
    function cleanup(ev) {
      if (ev && (ev.target !== el || ev.propertyName !== "transform")) return;
      el.removeEventListener("transitionend", cleanup);
      el.classList.remove("rv", "in");
      el.classList.add("seen");
      el.style.removeProperty("--d");
    }
    el.addEventListener("transitionend", cleanup);
    setTimeout(function () { cleanup(); }, 1800);
  }

  Array.prototype.forEach.call(targets, function (el) {
    var p = el.parentElement;
    var n = perParent.get(p) || 0;
    perParent.set(p, n + 1);
    el.style.setProperty("--d", Math.min(n * 0.12, 0.48).toFixed(2) + "s");
    el.classList.add("rv");
    io.observe(el);
  });
})();
