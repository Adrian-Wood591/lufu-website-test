(function () {
  "use strict";

  var prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 1. Floating Back-to-Top Medallion */
  var topBtn = document.createElement("button");
  topBtn.type = "button";
  topBtn.className = "lufu-top-btn";
  topBtn.setAttribute("aria-label", "Back to top");
  topBtn.innerHTML =
    '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">' +
    '<path d="M10 15V5M5.5 9.5L10 5l4.5 4.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>' +
    "</svg>";
  topBtn.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: prefersReduced ? "auto" : "smooth" });
  });
  document.body.appendChild(topBtn);

  function syncTopBtn() {
    topBtn.classList.toggle("show", window.scrollY > 420);
  }
  window.addEventListener("scroll", syncTopBtn, { passive: true });
  syncTopBtn();

  /* 2. Smooth Scroll Reveal (respects reduced motion + works with SPA route switches) */
  if (prefersReduced || !("IntersectionObserver" in window)) return;

  document.documentElement.classList.add("js-reveal");

  var io = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.01, rootMargin: "0px 0px 40px 0px" }
  );

  var revealSelector =
    "main:not([hidden]) .sec-head, main:not([hidden]) .art-band, main:not([hidden]) .path, main:not([hidden]) .product, " +
    "main:not([hidden]) .variety, main:not([hidden]) .why-row, main:not([hidden]) .application, " +
    "main:not([hidden]) .step-card, main:not([hidden]) .scope-box, main:not([hidden]) .resource, " +
    "main:not([hidden]) .level, main:not([hidden]) .mini-card, main:not([hidden]) .cta-band";

  function bindReveals() {
    var vh = window.innerHeight || 900;
    var nodes = document.querySelectorAll(revealSelector);
    nodes.forEach(function (el, idx) {
      if (el.hasAttribute("data-reveal")) return;
      el.setAttribute("data-reveal", "");
      el.style.transitionDelay = Math.min((idx % 4) * 55, 165) + "ms";
      if (el.getBoundingClientRect().top < vh + 40) {
        el.classList.add("is-visible");
      } else {
        io.observe(el);
      }
    });
  }

  bindReveals();
  window.addEventListener("hashchange", function () {
    setTimeout(bindReveals, 60);
  });
  window.addEventListener("popstate", function () {
    setTimeout(bindReveals, 60);
  });
})();
