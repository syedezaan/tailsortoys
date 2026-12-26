/**
 * Tails or Toys — Interactive Multi-Step Pet Gear Finder
 * Matches visitors strictly to real guides and buying checklists in data/articles.json.
 * Zero fabricated ratings, lab scores, or invented affiliate links.
 */
(function () {
  "use strict";

  const ANIMALS = [
    { key: "rabbits", label: "Rabbits", sub: "Pens, hay & litter stations" },
    { key: "guinea-pigs", label: "Guinea Pigs", sub: "C&C cages, fleece & water" },
    { key: "chinchillas", label: "Chinchillas", sub: "Tall cages, dust & chews" },
    { key: "hedgehogs", label: "Hedgehogs", sub: "Warmth, wheels & hideouts" }
  ];

  const CATEGORIES = [
    { key: "housing", label: "Housing", sub: "Cages, pens & room setup", keywords: ["housing", "cage", "habitat", "pen", "setup"] },
    { key: "bedding", label: "Bedding & Litter", sub: "Liners, paper & litter boxes", keywords: ["bedding", "litter", "fleece", "liner"] },
    { key: "feeding", label: "Feeding & Water", sub: "Hay, racks & water bottles", keywords: ["hay", "feeding", "water", "bottle", "rack"] },
    { key: "enrichment", label: "Enrichment & Toys", sub: "Chews, tunnels & hideouts", keywords: ["enrichment", "toy", "chew", "hideout", "wheel", "dust", "bath"] },
    { key: "comfort", label: "Temperature & Care", sub: "Cooling slabs & heat basics", keywords: ["temperature", "comfort", "cooling", "slab", "wheel"] },
    { key: "all", label: "Show Everything", sub: "All guides for this pet", keywords: [] }
  ];

  const PREFS = [
    { key: "any", label: "Any Format", sub: "Care guides, best lists & reviews" },
    { key: "Care Guide", label: "Care Guides First", sub: "Step-by-step setup advice" },
    { key: "buying", label: "Best Lists & Reviews", sub: "Compare features before buying" }
  ];

  function esc(s) {
    return window.TailsComponents.escapeHtml(s);
  }

  async function initFinder() {
    const root = document.getElementById("pet-gear-finder-app");
    if (!root) return;

    const articles = await window.TailsData.loadArticles();
    const state = { step: 1, animal: "rabbits", category: "housing", pref: "any" };

    function renderDots() {
      return [1, 2, 3, 4].map(function (n) {
        const cls = n === state.step ? "is-active" : n < state.step ? "is-done" : "";
        return '<span class="gear-finder__dot ' + cls + '"></span>';
      }).join("");
    }

    function getMatches() {
      const cat = CATEGORIES.find(function (c) { return c.key === state.category; }) || CATEGORIES[0];
      let pool = articles.filter(function (a) { return a.animal === state.animal; });

      if (state.pref === "Care Guide") {
        pool = pool.filter(function (a) { return a.category === "Care Guide"; });
      } else if (state.pref === "buying") {
        pool = pool.filter(function (a) { return a.category === "Best List" || a.category === "Review"; });
      }

      if (cat.keywords.length) {
        const narrowed = pool.filter(function (a) {
          const text = (a.title + " " + a.description).toLowerCase();
          return cat.keywords.some(function (k) { return text.indexOf(k) !== -1; });
        });
        if (narrowed.length) pool = narrowed;
      }

      return pool.slice(0, 4);
    }

    function render() {
      let body = "";
      if (state.step === 1) {
        body =
          '<h3 class="gear-finder__prompt">Step 1: Which small pet are you shopping or setting up for?</h3>' +
          '<p class="gear-finder__hint">Choose a species to filter our real care guides and product roundups.</p>' +
          '<div class="finder-options">' +
          ANIMALS.map(function (a) {
            return '<button type="button" class="finder-option' + (state.animal === a.key ? " is-selected" : "") + '" data-pick-animal="' + a.key + '">' + esc(a.label) + "<span>" + esc(a.sub) + "</span></button>";
          }).join("") +
          "</div>" +
          '<div class="gear-finder__nav"><span></span><button type="button" class="btn btn-primary btn-sm" data-next="true">Next Step →</button></div>';
      } else if (state.step === 2) {
        body =
          '<h3 class="gear-finder__prompt">Step 2: What do you need help with today?</h3>' +
          '<p class="gear-finder__hint">Pick a category to narrow matching guides for your ' + esc(state.animal.replace("-", " ")) + ".</p>" +
          '<div class="finder-options finder-options--three">' +
          CATEGORIES.map(function (c) {
            return '<button type="button" class="finder-option' + (state.category === c.key ? " is-selected" : "") + '" data-pick-cat="' + c.key + '">' + esc(c.label) + "<span>" + esc(c.sub) + "</span></button>";
          }).join("") +
          "</div>" +
          '<div class="gear-finder__nav"><button type="button" class="btn btn-outline btn-sm" data-back="true">← Back</button><button type="button" class="btn btn-primary btn-sm" data-next="true">Next Step →</button></div>';
      } else if (state.step === 3) {
        body =
          '<h3 class="gear-finder__prompt">Step 3: What format helps you most?</h3>' +
          '<p class="gear-finder__hint">Switch between foundational setup advice and buying checklists.</p>' +
          '<div class="finder-options finder-options--three">' +
          PREFS.map(function (p) {
            return '<button type="button" class="finder-option' + (state.pref === p.key ? " is-selected" : "") + '" data-pick-pref="' + p.key + '">' + esc(p.label) + "<span>" + esc(p.sub) + "</span></button>";
          }).join("") +
          "</div>" +
          '<div class="gear-finder__nav"><button type="button" class="btn btn-outline btn-sm" data-back="true">← Back</button><button type="button" class="btn btn-primary btn-sm" data-next="true">Show Matching Guides →</button></div>';
      } else {
        const matches = getMatches();
        const animalMeta = window.TailsComponents.ANIMAL_META[state.animal];
        body =
          '<h3 class="gear-finder__prompt">Matching Guides for ' + esc(animalMeta ? animalMeta.label : state.animal) + "</h3>" +
          '<p class="gear-finder__hint">Results are pulled directly from published Tails or Toys guides — no fake quiz scores or sponsored placements.</p>' +
          '<div class="finder-results-grid">' +
          matches.map(function (m) {
            const badgeCls = (window.TailsComponents.CATEGORY_META[m.category] || { cls: "category-badge--care" }).cls;
            return (
              '<div class="finder-result-card">' +
              '<img src="' + esc(m.image) + '" alt="' + esc(m.imageAlt || m.title) + '" width="112" height="86">' +
              "<div>" +
              '<span class="category-badge ' + badgeCls + '">' + esc(m.category) + "</span>" +
              '<h4><a href="' + window.TailsComponents.getArticleUrl(m) + '">' + esc(m.title) + "</a></h4>" +
              "<p>" + esc(m.description) + "</p>" +
              '<a class="text-link" href="' + window.TailsComponents.getArticleUrl(m) + '">Open Guide →</a>' +
              "</div></div>"
            );
          }).join("") +
          "</div>" +
          '<div class="gear-finder__nav">' +
          '<button type="button" class="btn btn-outline btn-sm" data-restart="true">Start Over</button>' +
          '<a class="btn btn-navy btn-sm" href="' + esc(animalMeta ? animalMeta.hub : "care-guides.html") + '">Browse All ' + esc(animalMeta ? animalMeta.label : "") + " Articles</a>" +
          "</div>";
      }

      root.innerHTML =
        '<div class="gear-finder">' +
        '<div class="gear-finder__top">' +
        "<h2>Interactive Pet Gear Finder</h2>" +
        '<div class="gear-finder__progress">' +
        "<span>Step " + state.step + " of 4</span>" +
        '<div class="gear-finder__dots">' + renderDots() + "</div>" +
        "</div></div>" +
        '<div class="gear-finder__body">' + body + "</div></div>";
    }

    root.addEventListener("click", function (e) {
      const animalBtn = e.target.closest("[data-pick-animal]");
      if (animalBtn) { state.animal = animalBtn.getAttribute("data-pick-animal"); render(); return; }
      const catBtn = e.target.closest("[data-pick-cat]");
      if (catBtn) { state.category = catBtn.getAttribute("data-pick-cat"); render(); return; }
      const prefBtn = e.target.closest("[data-pick-pref]");
      if (prefBtn) { state.pref = prefBtn.getAttribute("data-pick-pref"); render(); return; }
      if (e.target.closest("[data-next]")) { state.step = Math.min(4, state.step + 1); render(); return; }
      if (e.target.closest("[data-back]")) { state.step = Math.max(1, state.step - 1); render(); return; }
      if (e.target.closest("[data-restart]")) { state.step = 1; render(); }
    });

    render();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initFinder);
  } else {
    initFinder();
  }
})();
