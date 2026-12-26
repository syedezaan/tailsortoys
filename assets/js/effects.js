/**
 * Visual effects only. No data, filtering, or finder logic lives here.
 */
(function () {
  "use strict";
  var KEY = "tails_motion_off";
  var root = document.documentElement;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

  function store(value) {
    try {
      if (value === undefined) return localStorage.getItem(KEY) === "1";
      localStorage.setItem(KEY, value ? "1" : "0");
    } catch (e) { return false; }
  }
  if (store()) root.classList.add("motion-off");

  function init() {
    // Header shadow once the page scrolls
    var header = document.querySelector(".site-header");
    function onScroll() { if (header) header.classList.toggle("is-scrolled", window.scrollY > 10); }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // Pause / play button for the looping animations
    var bottom = document.querySelector(".site-footer__bottom");
    if (bottom) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "motion-toggle";
      function label() { btn.textContent = root.classList.contains("motion-off") ? "Play animations" : "Pause animations"; }
      btn.addEventListener("click", function () {
        store(root.classList.toggle("motion-off"));
        label();
      });
      label();
      bottom.appendChild(btn);
    }

    // Slide-in only when the gear finder moves to a different step
    var finder = document.getElementById("pet-gear-finder-app");
    if (finder) {
      var last = "";
      new MutationObserver(function () {
        var prompt = finder.querySelector(".gear-finder__prompt");
        var text = prompt ? prompt.textContent : "";
        var box = finder.querySelector(".gear-finder");
        if (box && last && text !== last) box.classList.add("step-enter");
        last = text;
      }).observe(finder, { childList: true, subtree: true });
      var first = finder.querySelector(".gear-finder__prompt");
      if (first) last = first.textContent;
    }

    // Little paw burst on main buttons and finder choices
    document.addEventListener("click", function (e) {
      if (reduced.matches || root.classList.contains("motion-off")) return;
      if (!e.target.closest || !e.target.closest(".btn-primary, .finder-option, .filter-btn, .topic-chip")) return;
      if (!e.clientX && !e.clientY) return; // keyboard activation
      for (var i = 0; i < 6; i++) {
        var p = document.createElement("span");
        var a = (Math.PI * 2 * i) / 6;
        p.className = "paw-pop";
        p.style.left = e.clientX + "px";
        p.style.top = e.clientY + "px";
        p.style.setProperty("--dx", Math.cos(a) * 46 + "px");
        p.style.setProperty("--dy", Math.sin(a) * 46 + "px");
        p.style.setProperty("--r", (i % 2 ? 90 : -90) + "deg");
        document.body.appendChild(p);
        setTimeout(p.remove.bind(p), 750);
      }
    }, true);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
