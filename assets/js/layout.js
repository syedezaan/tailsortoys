/**
 * Tails or Toys — Global Editorial Shell
 * Thin orange affiliate disclosure bar, sticky header with accessible dropdowns
 * and live global search, subtle scroll reveal, back-to-top button, and navy footer.
 */
(function () {
  "use strict";

  const DROPDOWNS = {
    animals: {
      label: "Animals",
      keys: ["rabbits", "guinea-pigs", "chinchillas", "hedgehogs"],
      items: [
        { label: "Rabbits", desc: "Housing, hay, litter & enrichment", href: "rabbits.html" },
        { label: "Guinea Pigs", desc: "C&C setups, fleece & feeding", href: "guinea-pigs.html" },
        { label: "Chinchillas", desc: "Multi-level cages & dust baths", href: "chinchillas.html" },
        { label: "Hedgehogs", desc: "Warm habitats, wheels & hideouts", href: "hedgehogs.html" }
      ]
    },
    best: {
      label: "Best Lists",
      keys: ["best-lists"],
      items: [
        { label: "Rabbit Best Lists", desc: "Litter boxes & hay stations", href: "rabbits-best-lists.html" },
        { label: "Guinea Pig Best Lists", desc: "Water bottles & washable liners", href: "guinea-pigs-best-lists.html" },
        { label: "Chinchilla Best Lists", desc: "Steel cages & cooling slabs", href: "chinchillas-best-lists.html" },
        { label: "Hedgehog Best Lists", desc: "Hideouts & silent wheels", href: "hedgehogs-best-lists.html" }
      ]
    },
    about: {
      label: "About",
      keys: ["about"],
      items: [
        { label: "Affiliate & Care Disclaimer", desc: "Editorial & veterinary notice", href: "disclaimer.html" },
        { label: "Privacy Policy", desc: "Cookies, tracking & US rights", href: "privacy-policy.html" },
        { label: "Terms of Use", desc: "Site usage & external retailers", href: "terms-of-use.html" }
      ]
    }
  };

  function brandMarkSvg() {
    return (
      '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
      '<path d="M12 13.5c-2.6 0-4.8 1.9-5.1 4.4-.1 1 .7 1.9 1.7 1.9h6.8c1 0 1.8-.9 1.7-1.9-.3-2.5-2.5-4.4-5.1-4.4Z" fill="currentColor"/>' +
      '<circle cx="6.2" cy="9.8" r="2.1" fill="#F26522"/>' +
      '<circle cx="10.1" cy="6.6" r="2.1" fill="#F26522"/>' +
      '<circle cx="14.9" cy="6.6" r="2.1" fill="#F26522"/>' +
      '<circle cx="18.2" cy="10.2" r="2.1" fill="#F26522"/>' +
      "</svg>"
    );
  }

  function chevronSvg() {
    return '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"></polyline></svg>';
  }

  function renderDropdown(id, cfg, activeKey) {
    const isActive = cfg.keys.indexOf(activeKey) !== -1;
    const links = cfg.items
      .map(function (it) {
        return (
          '<li><a href="' + it.href + '">' +
          it.label +
          "<span>" + it.desc + "</span></a></li>"
        );
      })
      .join("");
    return (
      '<li class="nav-item" data-dropdown="' + id + '">' +
      '<button type="button" class="nav-dropdown-trigger' + (isActive ? " is-active" : "") + '" aria-expanded="false" aria-haspopup="true" aria-controls="dd-' + id + '">' +
      cfg.label + chevronSvg() +
      "</button>" +
      '<ul class="nav-dropdown-menu" id="dd-' + id + '">' + links + "</ul>" +
      "</li>"
    );
  }

  function renderDisclosure() {
    return (
      '<div class="disclosure-bar" role="region" aria-label="Affiliate disclosure">' +
      '<div class="container disclosure-bar__inner">' +
      "<span><strong>Affiliate Disclosure:</strong> Tails or Toys is reader-supported. We may earn a commission when you buy through external retailer links, at no extra cost to you. " +
      '<a href="disclaimer.html">Learn more</a></span>' +
      "</div>" +
      "</div>"
    );
  }

  function renderHeader(activeKey) {
    return (
      '<header class="site-header">' +
      '<div class="container site-header__inner">' +
      '<a class="brand-logo" href="index.html" aria-label="Tails or Toys home">' +
      '<span class="brand-logo__mark">' + brandMarkSvg() + "</span>" +
      '<span>Tails <span class="brand-logo__accent">or</span> Toys</span>' +
      "</a>" +
      '<button type="button" class="nav-toggle" aria-expanded="false" aria-controls="primary-navigation" aria-label="Toggle navigation menu">' +
      '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">' +
      '<line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="18" x2="21" y2="18"></line>' +
      "</svg></button>" +
      '<nav id="primary-navigation" class="primary-nav" aria-label="Primary">' +
      '<ul class="primary-nav__list">' +
      '<li class="nav-item"><a class="primary-nav__link' + (activeKey === "home" ? " is-active" : "") + '" href="index.html"' + (activeKey === "home" ? ' aria-current="page"' : "") + ">Home</a></li>" +
      renderDropdown("animals", DROPDOWNS.animals, activeKey) +
      '<li class="nav-item"><a class="primary-nav__link' + (activeKey === "care-guides" ? " is-active" : "") + '" href="care-guides.html"' + (activeKey === "care-guides" ? ' aria-current="page"' : "") + ">Care Guides</a></li>" +
      renderDropdown("best", DROPDOWNS.best, activeKey) +
      '<li class="nav-item"><a class="primary-nav__link" href="rabbits-best-lists.html">Reviews</a></li>' +
      renderDropdown("about", DROPDOWNS.about, activeKey) +
      "</ul>" +
      '<div class="header-search" role="search">' +
      '<label for="global-search-input" class="sr-only">Search guides and gear</label>' +
      '<input id="global-search-input" class="header-search__input" type="search" placeholder="Search guides &amp; gear…" autocomplete="off" aria-controls="global-search-results">' +
      '<svg class="header-search__icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>' +
      '<div id="global-search-results" class="search-results" hidden aria-live="polite"></div>' +
      "</div>" +
      '<a class="header-cta" href="index.html#pet-gear-finder">Gear Finder</a>' +
      "</nav>" +
      "</div>" +
      "</header>"
    );
  }

  function renderFooter() {
    const year = new Date().getFullYear();
    return (
      '<footer class="site-footer">' +
      '<div class="container">' +
      '<div class="site-footer__grid">' +
      "<div>" +
      '<a class="brand-logo site-footer__brand" href="index.html">' +
      '<span class="brand-logo__mark">' + brandMarkSvg() + "</span>" +
      "<span>Tails or Toys</span>" +
      "</a>" +
      '<p class="site-footer__desc">An independent small-pet editorial guide and affiliate discovery platform for US owners of rabbits, guinea pigs, chinchillas, and hedgehogs. We do not manufacture or sell products.</p>' +
      '<p class="site-footer__desc" style="font-size:0.8rem;margin-top:0.75rem">Contact: [INSERT CONTACT EMAIL]</p>' +
      "</div>" +
      "<div>" +
      '<h2 class="site-footer__heading">Animals</h2>' +
      '<ul class="site-footer__list">' +
      '<li><a href="rabbits.html">Rabbits</a></li>' +
      '<li><a href="guinea-pigs.html">Guinea Pigs</a></li>' +
      '<li><a href="chinchillas.html">Chinchillas</a></li>' +
      '<li><a href="hedgehogs.html">Hedgehogs</a></li>' +
      "</ul>" +
      "</div>" +
      "<div>" +
      '<h2 class="site-footer__heading">Explore</h2>' +
      '<ul class="site-footer__list">' +
      '<li><a href="care-guides.html">All Care Guides</a></li>' +
      '<li><a href="rabbits-best-lists.html">Rabbit Best Lists</a></li>' +
      '<li><a href="guinea-pigs-best-lists.html">Guinea Pig Best Lists</a></li>' +
      '<li><a href="chinchillas-best-lists.html">Chinchilla Best Lists</a></li>' +
      '<li><a href="hedgehogs-best-lists.html">Hedgehog Best Lists</a></li>' +
      '<li><a href="index.html#pet-gear-finder">Pet Gear Finder</a></li>' +
      "</ul>" +
      "</div>" +
      "<div>" +
      '<h2 class="site-footer__heading">Policies</h2>' +
      '<ul class="site-footer__list">' +
      '<li><a href="privacy-policy.html">Privacy Policy</a></li>' +
      '<li><a href="terms-of-use.html">Terms of Use</a></li>' +
      '<li><a href="disclaimer.html">Affiliate &amp; Care Disclaimer</a></li>' +
      "</ul>" +
      "</div>" +
      "</div>" +
      '<div class="site-footer__bottom">' +
      "<span>&copy; " + year + " Tails or Toys (tailsortoys.com). All rights reserved.</span>" +
      "<span>Educational content only — always consult a qualified exotic-animal veterinarian.</span>" +
      "</div>" +
      "</div>" +
      "</footer>" +
      '<button type="button" class="back-to-top" id="back-to-top" aria-label="Back to top">' +
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="18 15 12 9 6 15"></polyline></svg>' +
      "</button>"
    );
  }

  function closeAllDropdowns(exceptItem) {
    document.querySelectorAll(".nav-item.is-open").forEach(function (item) {
      if (item === exceptItem) return;
      item.classList.remove("is-open");
      const btn = item.querySelector(".nav-dropdown-trigger");
      if (btn) btn.setAttribute("aria-expanded", "false");
    });
  }

  function wireNavInteractions() {
    const toggle = document.querySelector(".nav-toggle");
    const nav = document.getElementById("primary-navigation");

    if (toggle && nav) {
      toggle.addEventListener("click", function () {
        const open = nav.classList.toggle("is-open");
        toggle.setAttribute("aria-expanded", String(open));
      });
    }

    document.querySelectorAll("[data-dropdown]").forEach(function (item) {
      const btn = item.querySelector(".nav-dropdown-trigger");
      if (!btn) return;
      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        const willOpen = !item.classList.contains("is-open");
        closeAllDropdowns(item);
        item.classList.toggle("is-open", willOpen);
        btn.setAttribute("aria-expanded", String(willOpen));
      });
    });

    document.addEventListener("click", function (e) {
      if (!e.target.closest("[data-dropdown]")) {
        closeAllDropdowns(null);
      }
      if (!e.target.closest(".header-search")) {
        const box = document.getElementById("global-search-results");
        if (box) box.hidden = true;
      }
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        closeAllDropdowns(null);
        const box = document.getElementById("global-search-results");
        if (box) box.hidden = true;
        if (nav && nav.classList.contains("is-open")) {
          nav.classList.remove("is-open");
          if (toggle) toggle.setAttribute("aria-expanded", "false");
        }
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 980 && nav && nav.classList.contains("is-open")) {
        nav.classList.remove("is-open");
        if (toggle) toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  function wireGlobalSearch() {
    const input = document.getElementById("global-search-input");
    const box = document.getElementById("global-search-results");
    if (!input || !box) return;

    function esc(s) {
      return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    }

    async function runSearch(query) {
      const q = query.trim().toLowerCase();
      if (q.length < 2) {
        box.hidden = true;
        box.innerHTML = "";
        return;
      }
      const articles = window.TailsData ? await window.TailsData.loadArticles() : [];
      const matches = articles.filter(function (a) {
        const hay = [a.title, a.description, a.animal, a.category, (a.tags || []).join(" ")].join(" ").toLowerCase();
        return hay.indexOf(q) !== -1;
      }).slice(0, 7);

      if (!matches.length) {
        box.innerHTML = '<div class="search-results__empty">No guides found for "' + esc(query) + '". Try another term like <em>hay</em>, <em>bedding</em>, or <em>wheel</em>.</div>';
        box.hidden = false;
        return;
      }

      box.innerHTML = matches.map(function (a) {
        return (
          '<a class="search-result-item" href="article-template.html?slug=' + encodeURIComponent(a.slug) + '">' +
          '<img src="' + esc(a.image) + '" alt="" width="54" height="42">' +
          '<span><span class="search-result-item__meta">' + esc(a.animal.replace("-", " ")) + " · " + esc(a.category) + '</span>' +
          '<span class="search-result-item__title">' + esc(a.title) + "</span></span></a>"
        );
      }).join("");
      box.hidden = false;
    }

    input.addEventListener("input", function () {
      runSearch(input.value);
    });
    input.addEventListener("focus", function () {
      if (input.value.trim().length >= 2) runSearch(input.value);
    });
  }

  function wireBackToTop() {
    const btn = document.getElementById("back-to-top");
    if (!btn) return;
    window.addEventListener("scroll", function () {
      btn.classList.toggle("is-visible", window.scrollY > 420);
    }, { passive: true });
    btn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  function wireRevealObserver() {
    const els = document.querySelectorAll(".reveal");
    if (!els.length) return;
    if (!("IntersectionObserver" in window)) {
      els.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    els.forEach(function (el) { io.observe(el); });
  }

  function init() {
    const active = document.body.getAttribute("data-nav") || "";
    const d = document.getElementById("site-disclosure");
    const h = document.getElementById("site-header");
    const f = document.getElementById("site-footer");
    if (d) d.innerHTML = renderDisclosure();
    if (h) h.innerHTML = renderHeader(active);
    if (f) f.innerHTML = renderFooter();

    wireNavInteractions();
    wireGlobalSearch();
    wireBackToTop();
    wireRevealObserver();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
