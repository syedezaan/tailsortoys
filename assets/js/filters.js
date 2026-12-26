/**
 * Tails or Toys — Magazine Feed, Directory Search, Topic Filters & Recently Viewed
 */
(function () {
  "use strict";

  const RECENT_KEY = "tails_recently_viewed";

  function renderEmptyState(container, title, message, showReset) {
    container.innerHTML =
      '<div class="empty-state">' +
      "<h3>" + window.TailsComponents.escapeHtml(title) + "</h3>" +
      "<p>" + window.TailsComponents.escapeHtml(message) + "</p>" +
      (showReset ? '<button type="button" class="btn btn-outline btn-sm" data-reset-filter="true">Reset Filters</button>' : "") +
      "</div>";
  }

  function buildComparisonData(articles) {
    return [
      {
        product: "36-Inch Foldable Steel Exercise Pen",
        animal: "Rabbits",
        bestFor: "Spacious indoor floor setups",
        keyFeatures: "Fold-flat frame, generous single-level area, easy cleaning",
        price: "See retailer",
        guideSlug: "indoor-rabbit-housing-essentials"
      },
      {
        product: "Expandable C&C Grid Cage Base",
        animal: "Guinea Pigs",
        bestFor: "Pairs needing wide flat space",
        keyFeatures: "Modular layouts, open-top access, fits washable liners",
        price: "See retailer",
        guideSlug: "guinea-pig-cage-setup"
      },
      {
        product: "Double-Unit Powder-Coated Steel Cage",
        animal: "Chinchillas",
        bestFor: "Vertical leaping & wood ledges",
        keyFeatures: "Double wide doors, durable steel frame, chew-conscious design",
        price: "See retailer",
        guideSlug: "best-chinchilla-cages"
      },
      {
        product: "12-Inch Solid-Surface Bucket Wheel",
        animal: "Hedgehogs",
        bestFor: "Safe, quiet nighttime running",
        keyFeatures: "No wire gaps, easy rinse track, adjustable stand height",
        price: "See retailer",
        guideSlug: "hedgehog-wheel-buying-guide"
      }
    ];
  }

  function renderRecentlyViewed(articles) {
    const mounts = document.querySelectorAll("[data-recently-viewed]");
    if (!mounts.length) return;
    let slugs = [];
    try {
      slugs = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
    } catch (e) { slugs = []; }
    if (!Array.isArray(slugs) || !slugs.length) return;

    const recent = slugs.map(function (s) {
      return articles.find(function (a) { return a.slug === s; });
    }).filter(Boolean).slice(0, 4);

    if (!recent.length) return;

    mounts.forEach(function (mount) {
      const section = mount.closest("section");
      if (section) section.hidden = false;
      mount.innerHTML = recent.map(function (a) {
        return window.TailsComponents.renderArticleCard(a, { linkLabel: "Revisit" });
      }).join("");
    });
  }

  async function initAll() {
    const articles = await window.TailsData.loadArticles();
    const C = window.TailsComponents;

    // 1. Homepage Magazine Featured (1 Large + 2 Supporting)
    const magMount = document.getElementById("featured-magazine-mount");
    if (magMount) {
      const featured = articles.filter(function (a) { return a.featured; });
      if (featured.length >= 3) {
        magMount.innerHTML =
          C.renderLeadStory(featured[0]) +
          '<div class="supporting-stack">' +
          C.renderSupportStory(featured[1]) +
          C.renderSupportStory(featured[2]) +
          "</div>";
      }
    }

    // 2. Homepage Compact Care List
    const compactMount = document.getElementById("latest-care-compact");
    if (compactMount) {
      const cares = articles.filter(function (a) { return a.category === "Care Guide"; }).slice(0, 5);
      compactMount.innerHTML = cares.map(C.renderCompactItem).join("");
    }

    // 3. Comparison Tables
    document.querySelectorAll("[data-comparison-table]").forEach(function (mount) {
      mount.innerHTML = C.renderComparisonTable(buildComparisonData(articles));
    });

    // 4. Animal Split Feature Story
    document.querySelectorAll("[data-split-feature]").forEach(function (mount) {
      const animal = mount.getAttribute("data-split-feature");
      const pick = articles.find(function (a) { return a.animal === animal && a.featured; }) ||
                   articles.find(function (a) { return a.animal === animal; });
      if (pick) mount.innerHTML = C.renderSplitFeature(pick);
    });

    // 5. Standard & Filtered Article Grids
    document.querySelectorAll("[data-article-grid]").forEach(function (grid) {
      const mode = grid.getAttribute("data-article-grid");
      const animal = grid.getAttribute("data-animal") || "";
      const limit = parseInt(grid.getAttribute("data-limit") || "0", 10);
      const pageSize = parseInt(grid.getAttribute("data-page-size") || "0", 10);
      const linkLabel = grid.getAttribute("data-link-label") || "Open Guide";
      const showAnimal = grid.getAttribute("data-show-animal") !== "false";

      let scoped = articles.slice();
      if (mode === "featured") scoped = scoped.filter(function (a) { return a.featured; });
      else if (mode === "best-and-reviews") scoped = scoped.filter(function (a) { return a.category === "Best List" || a.category === "Review"; });
      else if (mode === "animal-main" && animal) scoped = scoped.filter(function (a) { return a.animal === animal; });
      else if (mode === "animal-care" && animal) scoped = scoped.filter(function (a) { return a.animal === animal && a.category === "Care Guide"; });
      else if (mode === "animal-best" && animal) scoped = scoped.filter(function (a) { return a.animal === animal && (a.category === "Best List" || a.category === "Review"); });
      else if (mode === "all-care") scoped = scoped.filter(function (a) { return a.category === "Care Guide"; });

      if (limit > 0) scoped = scoped.slice(0, limit);

      const cardOpts = { linkLabel: linkLabel, showAnimal: showAnimal };
      const filterBar = document.querySelector('[data-filter-for="' + grid.id + '"]');
      const searchInput = document.querySelector('[data-search-for="' + grid.id + '"]');
      const statusEl = document.querySelector('[data-filter-status="' + grid.id + '"]');
      const loadMoreBtn = document.querySelector('[data-load-more="' + grid.id + '"]');
      const topicButtons = document.querySelectorAll('[data-topic-for="' + grid.id + '"]');

      let activeFilter = "all";
      let activeTopic = "all";
      let query = "";
      let visibleCount = pageSize > 0 ? pageSize : scoped.length;

      function getFiltered() {
        return scoped.filter(function (a) {
          const filterType = filterBar ? filterBar.getAttribute("data-filter-type") : "category";
          const matchesPrimary = activeFilter === "all" || (filterType === "animal" ? a.animal === activeFilter : a.category === activeFilter);
          const text = (a.title + " " + a.description + " " + a.animal + " " + a.category).toLowerCase();
          const matchesTopic = activeTopic === "all" || text.indexOf(activeTopic.toLowerCase()) !== -1;
          const matchesQuery = !query || text.indexOf(query) !== -1;
          return matchesPrimary && matchesTopic && matchesQuery;
        });
      }

      function renderGrid() {
        const list = getFiltered();
        const shown = list.slice(0, visibleCount);
        if (statusEl) {
          statusEl.textContent = "Showing " + shown.length + " of " + list.length + (list.length === 1 ? " guide" : " guides");
        }
        if (!shown.length) {
          renderEmptyState(grid, "No matching guides found", "Try clearing your search term or switching filters to explore more articles.", true);
        } else {
          grid.innerHTML = shown.map(function (a) { return C.renderArticleCard(a, cardOpts); }).join("");
        }
        if (loadMoreBtn) {
          loadMoreBtn.hidden = list.length <= visibleCount;
        }
      }

      if (filterBar) {
        const filterType = filterBar.getAttribute("data-filter-type") || "category";
        const buttons = filterBar.querySelectorAll("[data-filter-value]");
        buttons.forEach(function (btn) {
          const val = btn.getAttribute("data-filter-value");
          const countEl = btn.querySelector(".filter-btn__count");
          if (countEl) {
            const count = val === "all" ? scoped.length : scoped.filter(function (a) {
              return filterType === "animal" ? a.animal === val : a.category === val;
            }).length;
            countEl.textContent = String(count);
          }
          btn.addEventListener("click", function () {
            activeFilter = val;
            visibleCount = pageSize > 0 ? pageSize : scoped.length;
            buttons.forEach(function (b) {
              const match = b === btn;
              b.classList.toggle("is-active", match);
              b.setAttribute("aria-pressed", String(match));
            });
            grid.classList.add("is-filtering");
            setTimeout(function () { renderGrid(); grid.classList.remove("is-filtering"); }, 100);
          });
        });
      }

      topicButtons.forEach(function (tb) {
        tb.addEventListener("click", function () {
          activeTopic = tb.getAttribute("data-topic-value") || "all";
          visibleCount = pageSize > 0 ? pageSize : scoped.length;
          topicButtons.forEach(function (x) { x.classList.toggle("is-active", x === tb); });
          renderGrid();
        });
      });

      if (searchInput) {
        searchInput.addEventListener("input", function () {
          query = searchInput.value.trim().toLowerCase();
          visibleCount = pageSize > 0 ? pageSize : scoped.length;
          renderGrid();
        });
      }

      if (loadMoreBtn) {
        loadMoreBtn.addEventListener("click", function () {
          visibleCount += pageSize || 6;
          renderGrid();
        });
      }

      grid.addEventListener("click", function (e) {
        if (e.target.closest("[data-reset-filter]")) {
          activeFilter = "all";
          activeTopic = "all";
          query = "";
          if (searchInput) searchInput.value = "";
          topicButtons.forEach(function (x, i) { x.classList.toggle("is-active", i === 0); });
          if (filterBar) {
            filterBar.querySelectorAll("[data-filter-value]").forEach(function (b, i) {
              b.classList.toggle("is-active", i === 0);
              b.setAttribute("aria-pressed", String(i === 0));
            });
          }
          renderGrid();
        }
      });

      renderGrid();
    });

    // 6. Recently Viewed Strip
    renderRecentlyViewed(articles);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAll);
  } else {
    initAll();
  }
})();
