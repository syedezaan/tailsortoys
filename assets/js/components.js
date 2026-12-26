/**
 * Tails or Toys — Reusable Editorial UI Components
 */
window.TailsComponents = (function () {
  "use strict";

  const CATEGORY_META = {
    "Care Guide": { cls: "category-badge--care" },
    "Best List": { cls: "category-badge--best" },
    Review: { cls: "category-badge--review" }
  };

  const ANIMAL_META = {
    rabbits: { label: "Rabbits", hub: "rabbits.html", care: "rabbits-care-guides.html", best: "rabbits-best-lists.html" },
    "guinea-pigs": { label: "Guinea Pigs", hub: "guinea-pigs.html", care: "guinea-pigs-care-guides.html", best: "guinea-pigs-best-lists.html" },
    chinchillas: { label: "Chinchillas", hub: "chinchillas.html", care: "chinchillas-care-guides.html", best: "chinchillas-best-lists.html" },
    hedgehogs: { label: "Hedgehogs", hub: "hedgehogs.html", care: "hedgehogs-care-guides.html", best: "hedgehogs-best-lists.html" }
  };

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function clockIcon() {
    return '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>';
  }

  function arrowRightIcon() {
    return '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>';
  }

  function chevronDownIcon() {
    return '<svg class="faq-trigger__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"></polyline></svg>';
  }

  function getArticleUrl(article) {
    return "article-template.html?slug=" + encodeURIComponent(article.slug);
  }

  function isLiveAffiliateUrl(url) {
    if (!url || typeof url !== "string") return false;
    const trimmed = url.trim();
    if (!trimmed || trimmed.indexOf("PLACEHOLDER") !== -1 || trimmed.indexOf("YOUR_") !== -1) return false;
    return /^https?:\/\//i.test(trimmed);
  }

  function renderArticleCard(article, options) {
    const opts = options || {};
    const catMeta = CATEGORY_META[article.category] || { cls: "category-badge--care" };
    const animalMeta = ANIMAL_META[article.animal] || { label: article.animal };
    const url = getArticleUrl(article);
    const linkLabel = opts.linkLabel || "Open Guide";

    return (
      '<article class="article-card" data-animal="' + escapeHtml(article.animal) + '" data-category="' + escapeHtml(article.category) + '">' +
      '<a class="article-card__media" href="' + url + '" tabindex="-1" aria-hidden="true">' +
      '<img src="' + escapeHtml(article.image) + '" alt="' + escapeHtml(article.imageAlt || article.title) + '" loading="lazy" width="640" height="400">' +
      "</a>" +
      '<div class="article-card__body">' +
      '<div class="article-card__meta-top">' +
      '<span class="category-badge ' + catMeta.cls + '">' + escapeHtml(article.category) + "</span>" +
      (opts.showAnimal !== false ? '<span class="article-card__animal">' + escapeHtml(animalMeta.label) + "</span>" : "") +
      "</div>" +
      '<h3 class="article-card__title"><a href="' + url + '">' + escapeHtml(article.title) + "</a></h3>" +
      '<p class="article-card__desc">' + escapeHtml(article.description) + "</p>" +
      '<div class="article-card__footer">' +
      '<span class="article-card__time">' + clockIcon() + escapeHtml(article.readTime) + "</span>" +
      '<a class="article-card__link" href="' + url + '">' + escapeHtml(linkLabel) + arrowRightIcon() + "</a>" +
      "</div>" +
      "</div>" +
      "</article>"
    );
  }

  function renderLeadStory(article) {
    const catMeta = CATEGORY_META[article.category] || { cls: "category-badge--care" };
    const animalMeta = ANIMAL_META[article.animal] || { label: article.animal };
    const url = getArticleUrl(article);
    return (
      '<article class="lead-story">' +
      '<a class="lead-story__media" href="' + url + '" tabindex="-1" aria-hidden="true">' +
      '<img src="' + escapeHtml(article.image) + '" alt="' + escapeHtml(article.imageAlt || article.title) + '" width="800" height="500">' +
      "</a>" +
      '<div class="lead-story__body">' +
      '<div class="article-card__meta-top">' +
      '<span class="category-badge category-badge--featured">Featured</span>' +
      '<span class="category-badge ' + catMeta.cls + '">' + escapeHtml(article.category) + "</span>" +
      '<span class="article-card__animal">' + escapeHtml(animalMeta.label) + "</span>" +
      "</div>" +
      '<h3 class="lead-story__title"><a href="' + url + '">' + escapeHtml(article.title) + "</a></h3>" +
      '<p class="lead-story__desc">' + escapeHtml(article.introduction || article.description) + "</p>" +
      '<div class="article-card__footer">' +
      '<span class="article-card__time">' + clockIcon() + escapeHtml(article.readTime) + "</span>" +
      '<a class="article-card__link" href="' + url + '">Read Feature' + arrowRightIcon() + "</a>" +
      "</div></div></article>"
    );
  }

  function renderSupportStory(article) {
    const catMeta = CATEGORY_META[article.category] || { cls: "category-badge--care" };
    const animalMeta = ANIMAL_META[article.animal] || { label: article.animal };
    const url = getArticleUrl(article);
    return (
      '<article class="support-story">' +
      '<a class="support-story__media" href="' + url + '" tabindex="-1" aria-hidden="true">' +
      '<img src="' + escapeHtml(article.image) + '" alt="' + escapeHtml(article.imageAlt || article.title) + '" loading="lazy" width="480" height="270">' +
      "</a>" +
      '<div class="support-story__body">' +
      '<div class="article-card__meta-top">' +
      '<span class="category-badge ' + catMeta.cls + '">' + escapeHtml(article.category) + "</span>" +
      '<span class="article-card__animal">' + escapeHtml(animalMeta.label) + "</span>" +
      "</div>" +
      '<h3 class="support-story__title"><a href="' + url + '">' + escapeHtml(article.title) + "</a></h3>" +
      '<p class="support-story__desc">' + escapeHtml(article.description) + "</p>" +
      '<div class="article-card__footer">' +
      '<span class="article-card__time">' + clockIcon() + escapeHtml(article.readTime) + "</span>" +
      '<a class="article-card__link" href="' + url + '">Read' + arrowRightIcon() + "</a>" +
      "</div></div></article>"
    );
  }

  function renderCompactItem(article) {
    const animalMeta = ANIMAL_META[article.animal] || { label: article.animal };
    const url = getArticleUrl(article);
    return (
      '<article class="compact-item">' +
      '<a class="compact-item__media" href="' + url + '" tabindex="-1" aria-hidden="true">' +
      '<img src="' + escapeHtml(article.image) + '" alt="' + escapeHtml(article.imageAlt || article.title) + '" loading="lazy" width="96" height="72">' +
      "</a>" +
      "<div>" +
      '<span class="article-card__animal">' + escapeHtml(animalMeta.label) + " · " + escapeHtml(article.category) + "</span>" +
      '<h3 class="compact-item__title"><a href="' + url + '">' + escapeHtml(article.title) + "</a></h3>" +
      '<span class="compact-item__meta">' + escapeHtml(article.readTime) + "</span>" +
      "</div></article>"
    );
  }

  function renderSplitFeature(article) {
    const catMeta = CATEGORY_META[article.category] || { cls: "category-badge--care" };
    const url = getArticleUrl(article);
    return (
      '<article class="split-feature">' +
      '<a class="split-feature__media" href="' + url + '" tabindex="-1" aria-hidden="true">' +
      '<img src="' + escapeHtml(article.image) + '" alt="' + escapeHtml(article.imageAlt || article.title) + '" width="720" height="480">' +
      "</a>" +
      '<div class="split-feature__body">' +
      '<div class="article-card__meta-top">' +
      '<span class="category-badge category-badge--featured">Featured Guide</span>' +
      '<span class="category-badge ' + catMeta.cls + '">' + escapeHtml(article.category) + "</span>" +
      "</div>" +
      '<h2 class="split-feature__title"><a href="' + url + '">' + escapeHtml(article.title) + "</a></h2>" +
      '<p class="split-feature__desc">' + escapeHtml(article.introduction || article.description) + "</p>" +
      '<div style="display:flex;align-items:center;gap:1.25rem;flex-wrap:wrap">' +
      '<a class="btn btn-primary btn-sm" href="' + url + '">Read Full Guide</a>' +
      '<span class="article-card__time">' + clockIcon() + escapeHtml(article.readTime) + "</span>" +
      "</div></div></article>"
    );
  }

  function renderComparisonTable(rows) {
    if (!Array.isArray(rows) || !rows.length) return "";
    const trs = rows.map(function (r) {
      const hasUrl = isLiveAffiliateUrl(r.affiliateUrl);
      const priceLabel = r.price && r.price.trim() ? escapeHtml(r.price) : "See retailer";
      const action = hasUrl
        ? '<a class="btn btn-primary btn-sm" href="' + escapeHtml(r.affiliateUrl) + '" target="_blank" rel="nofollow sponsored noopener">Check Price</a>'
        : '<a class="btn btn-outline btn-sm" href="article-template.html?slug=' + encodeURIComponent(r.guideSlug || "") + '">Read Guide</a>';
      return (
        "<tr>" +
        '<td class="compare-cell-product"><strong>' + escapeHtml(r.product) + "</strong><span>" + escapeHtml(r.animal) + "</span></td>" +
        "<td>" + escapeHtml(r.bestFor) + "</td>" +
        "<td>" + escapeHtml(r.keyFeatures) + "</td>" +
        '<td class="compare-price">' + priceLabel + "</td>" +
        "<td>" + action + "</td>" +
        "</tr>"
      );
    }).join("");
    return (
      '<div class="table-wrap"><table class="data-table">' +
      "<thead><tr><th>Product Type</th><th>Best For</th><th>Key Features</th><th>Price</th><th>Details</th></tr></thead>" +
      "<tbody>" + trs + "</tbody></table></div>"
    );
  }

  function renderBreadcrumbs(items, onDark) {
    const cls = onDark ? "breadcrumbs breadcrumbs--on-dark" : "breadcrumbs";
    const listHtml = items.map(function (item, idx) {
      if (idx === items.length - 1 || !item.href) {
        return '<li class="breadcrumbs__item" aria-current="page"><span>' + escapeHtml(item.label) + "</span></li>";
      }
      return '<li class="breadcrumbs__item"><a class="breadcrumbs__link" href="' + escapeHtml(item.href) + '">' + escapeHtml(item.label) + "</a></li>";
    }).join("");
    return '<nav class="' + cls + '" aria-label="Breadcrumb"><ol class="breadcrumbs__list">' + listHtml + "</ol></nav>";
  }

  function renderRecommendationCard(item) {
    const benefitsHtml = (item.benefits || []).map(function (b) { return "<li>" + escapeHtml(b) + "</li>"; }).join("");
    const hasRealUrl = isLiveAffiliateUrl(item.affiliateUrl);
    const actionHtml = hasRealUrl
      ? '<a class="btn btn-primary btn-sm" href="' + escapeHtml(item.affiliateUrl) + '" target="_blank" rel="nofollow sponsored noopener">Check Price</a>'
      : '<span class="btn btn-placeholder btn-sm" aria-disabled="true">Check Price — Link Pending</span>' +
        '<span class="rec-card__placeholder-note">Add approved retailer URL in data/articles.json</span>';
    return (
      '<div class="rec-card">' +
      '<div class="rec-card__media"><img src="' + escapeHtml(item.image) + '" alt="' + escapeHtml(item.imageAlt || item.name) + '" loading="lazy" width="400" height="300"></div>' +
      "<div>" +
      (item.badge ? '<span class="rec-card__badge">' + escapeHtml(item.badge) + "</span>" : "") +
      '<h3 class="rec-card__title">' + escapeHtml(item.name) + "</h3>" +
      '<p class="rec-card__desc">' + escapeHtml(item.description) + "</p>" +
      (benefitsHtml ? '<ul class="rec-card__benefits">' + benefitsHtml + "</ul>" : "") +
      '<div class="rec-card__actions">' + actionHtml + "</div>" +
      "</div></div>"
    );
  }

  function renderFaqAccordion(faqs) {
    if (!Array.isArray(faqs) || !faqs.length) return "";
    const itemsHtml = faqs.map(function (faq, idx) {
      const btnId = "faq-trigger-" + idx;
      const panelId = "faq-panel-" + idx;
      const expanded = idx === 0;
      return (
        '<div class="faq-item">' +
        '<h3><button type="button" class="faq-trigger" id="' + btnId + '" aria-expanded="' + String(expanded) + '" aria-controls="' + panelId + '">' +
        "<span>" + escapeHtml(faq.question) + "</span>" + chevronDownIcon() +
        "</button></h3>" +
        '<div class="faq-panel" id="' + panelId + '" role="region" aria-labelledby="' + btnId + '"' + (expanded ? "" : " hidden") + ">" +
        "<p>" + escapeHtml(faq.answer) + "</p></div></div>"
      );
    }).join("");
    return '<div class="faq-list">' + itemsHtml + "</div>";
  }

  function wireFaqAccordion(container) {
    if (!container) return;
    container.addEventListener("click", function (event) {
      const btn = event.target.closest(".faq-trigger");
      if (!btn || !container.contains(btn)) return;
      const expanded = btn.getAttribute("aria-expanded") === "true";
      const panel = document.getElementById(btn.getAttribute("aria-controls"));
      btn.setAttribute("aria-expanded", String(!expanded));
      if (panel) panel.hidden = expanded;
    });
  }

  function estimateReadTime(article) {
    if (article.readTime) return article.readTime;
    let words = ((article.introduction || "") + " " + (article.description || "")).split(/\s+/).length;
    (article.content || []).forEach(function (b) {
      if (b.text) words += b.text.split(/\s+/).length;
      if (b.items) words += b.items.join(" ").split(/\s+/).length;
    });
    return Math.max(2, Math.round(words / 200)) + " min read";
  }

  return {
    ANIMAL_META: ANIMAL_META,
    CATEGORY_META: CATEGORY_META,
    escapeHtml: escapeHtml,
    getArticleUrl: getArticleUrl,
    renderArticleCard: renderArticleCard,
    renderLeadStory: renderLeadStory,
    renderSupportStory: renderSupportStory,
    renderCompactItem: renderCompactItem,
    renderSplitFeature: renderSplitFeature,
    renderComparisonTable: renderComparisonTable,
    renderBreadcrumbs: renderBreadcrumbs,
    renderRecommendationCard: renderRecommendationCard,
    renderFaqAccordion: renderFaqAccordion,
    wireFaqAccordion: wireFaqAccordion,
    estimateReadTime: estimateReadTime
  };
})();
