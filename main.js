/* Richard Wang · small site script: theme, splash intro, scroll reveal. No libraries. */
(function () {
  var root = document.documentElement;
  root.classList.remove("no-js");

  /* theme: remember choice, else follow the system */
  var saved = null;
  try { saved = localStorage.getItem("theme"); } catch (e) {}
  var dark = saved ? saved === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
  root.setAttribute("data-theme", dark ? "dark" : "light");

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* splash: home page only, once per visit, tap to skip */
  var wantSplash = root.hasAttribute("data-splash") && !reduce;
  try { if (sessionStorage.getItem("splashSeen")) wantSplash = false; } catch (e) {}
  if (wantSplash) {
    root.classList.add("splash-on");
    var s = document.createElement("div");
    s.className = "splash";
    s.setAttribute("aria-hidden", "true");
    s.innerHTML =
      '<div class="inner">' +
      '<svg class="word" viewBox="0 0 400 150"><text x="200" y="118" text-anchor="middle">Ciao!</text></svg>' +
      '<div class="tri"><i></i><i></i><i></i></div>' +
      '<div class="name">RICHARD WANG</div>' +
      "</div>" +
      '<div class="skip">点一下跳过</div>';
    var done = false;
    function close() {
      if (done) return;
      done = true;
      s.classList.add("out");
      root.classList.remove("splash-on");
      try { sessionStorage.setItem("splashSeen", "1"); } catch (e) {}
      setTimeout(function () { if (s.parentNode) s.parentNode.removeChild(s); }, 1000);
    }
    s.addEventListener("click", close);
    var mount = function () { document.body.appendChild(s); setTimeout(close, 2300); };
    if (document.body) mount(); else document.addEventListener("DOMContentLoaded", mount);
  }

  document.addEventListener("DOMContentLoaded", function () {
    /* theme button */
    var btn = document.querySelector(".theme-btn");
    if (btn) btn.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("theme", next); } catch (e) {}
    });

    /* header line after scrolling */
    var head = document.querySelector(".site-head");
    var onScroll = function () { if (head) head.classList.toggle("scrolled", window.scrollY > 8); };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    /* reveal on scroll, with a small stagger */
    var items = document.querySelectorAll(".reveal");
    if (reduce || !("IntersectionObserver" in window)) {
      items.forEach(function (el) { el.classList.add("in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target;
        var delay = parseInt(el.getAttribute("data-delay") || "0", 10);
        setTimeout(function () { el.classList.add("in"); }, delay);
        io.unobserve(el);
      });
    }, { threshold: 0.12 });
    items.forEach(function (el, i) {
      if (!el.hasAttribute("data-delay")) el.setAttribute("data-delay", String((i % 4) * 90));
      io.observe(el);
    });
  });
})();
