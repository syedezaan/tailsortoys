/**
 * Tails or Toys — Advanced Editorial Article Template Renderer
 * Features: Reading progress bar, sticky Table of Contents with active ScrollSpy,
 * Share/Copy-link button, pros & cons blocks, recommendation cards, FAQ accordion,
 * localStorage recently-viewed tracking, and same-animal related articles.
 */
(function () {
  "use strict";

  const RECENT_KEY = "tails_recently_viewed";

  function esc(v) { return window.TailsComponents.escapeHtml(v); }

  function slugify(str) {
    return String(str || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  }

  function recordRecentlyViewed(slug) {
    try {
      const current = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
      const next = [slug].concat(current.filter(function (s) { return s !== slug; })).slice(0, 6);
      localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    } catch (e) { /* storage disabled */ }
  }

  function renderBlock(block, tocEntries) {
    switch (block.type) {
      case "h2": {
        const id = "sec-" + slugify(block.text);
        tocEntries.push({ id: id, text: block.text });
        return '<h2 id="' + id + '">' + esc(block.text) + "</h2>";
      }
      case "h3":
        return "<h3>" + esc(block.text) + "</h3>";
      case "p":
        return "<p>" + (block.html ? block.html : esc(block.text)) + "</p>";
      case "ul":
        return "<ul>" + (block.items || []).map(function (li) { return "<li>" + (typeof li === "object" && li.html ? li.html : esc(li)) + "</li>"; }).join("") + "</ul>";
      case "ol":
        return "<ol>" + (block.items || []).map(function (li) { return "<li>" + (typeof li === "object" && li.html ? li.html : esc(li)) + "</li>"; }).join("") + "</ol>";
      case "note":
        return '<aside class="callout"><div class="callout__title">' + esc(block.title || "Note") + "</div><p>" + esc(block.text) + "</p></aside>";
      case "tip":
        return '<aside class="callout callout--tip"><div class="callout__title">' + esc(block.title || "Practical Tip") + "</div><p>" + esc(block.text) + "</p></aside>";
      case "pros-cons":
        return (
          '<div class="pros-cons">' +
          '<div class="pros-box"><h3>Strengths</h3><ul>' + (block.pros || []).map(function (p) { return "<li>" + esc(p) + "</li>"; }).join("") + "</ul></div>" +
          '<div class="cons-box"><h3>Watch-Outs</h3><ul>' + (block.cons || []).map(function (c) { return "<li>" + esc(c) + "</li>"; }).join("") + "</ul></div>" +
          "</div>"
        );
      case "table": {
        const ths = (block.headers || []).map(function (h) { return '<th scope="col">' + esc(h) + "</th>"; }).join("");
        const trs = (block.rows || []).map(function (r) {
          return "<tr>" + r.map(function (c) { return "<td>" + esc(c) + "</td>"; }).join("") + "</tr>";
        }).join("");
        return '<div class="table-wrap"><table class="data-table"><thead><tr>' + ths + "</tr></thead><tbody>" + trs + "</tbody></table></div>";
      }
      case "figure":
        return "<figure><img src=\"" + esc(block.src) + "\" alt=\"" + esc(block.alt || "") + "\" loading=\"lazy\">" + (block.caption ? "<figcaption>" + esc(block.caption) + "</figcaption>" : "") + "</figure>";
      default:
        return "";
    }
  }

  function wireProgressAndToc(tocLinks) {
    const fill = document.getElementById("reading-progress-fill");
    const body = document.querySelector(".article-body");
    if (fill && body) {
      window.addEventListener("scroll", function () {
        const rect = body.getBoundingClientRect();
        const total = Math.max(1, body.offsetHeight - window.innerHeight * 0.5);
        const passed = Math.min(total, Math.max(0, -rect.top));
        fill.style.width = Math.round((passed / total) * 100) + "%";
      }, { passive: true });
    }

    if (!tocLinks.length || !("IntersectionObserver" in window)) return;
    const map = {};
    tocLinks.forEach(function (a) { map[a.getAttribute("href").slice(1)] = a; });

    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          tocLinks.forEach(function (a) { a.classList.remove("is-active"); });
          const link = map[entry.target.id];
          if (link) link.classList.add("is-active");
        }
      });
    }, { rootMargin: "-15% 0px -70% 0px" });

    Object.keys(map).forEach(function (id) {
      const target = document.getElementById(id);
      if (target) io.observe(target);
    });
  }

  function wireShareButton(article) {
    const btn = document.getElementById("share-article-btn");
    if (!btn) return;
    btn.addEventListener("click", async function () {
      const shareUrl = window.location.href;
      if (navigator.share) {
        try {
          await navigator.share({ title: article.title, text: article.description, url: shareUrl });
          return;
        } catch (e) { /* fallback to copy */ }
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        try {
          await navigator.clipboard.writeText(shareUrl);
          btn.textContent = "Link Copied";
          setTimeout(function () { btn.textContent = "Share Article"; }, 2200);
          return;
        } catch (e) { /* ignore */ }
      }
      btn.textContent = "Copy URL from bar";
    });
  }

  function injectJsonLd(article) {
    const old = document.getElementById("article-jsonld");
    if (old) old.remove();
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.id = "article-jsonld";
    script.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Article",
      headline: article.title,
      description: article.description,
      datePublished: article.publishedDate,
      dateModified: article.updatedDate || article.publishedDate,
      author: { "@type": "Organization", name: article.author || "Tails or Toys Editorial Team" },
      publisher: { "@type": "Organization", name: "Tails or Toys", url: "https://tailsortoys.com" }
    });
    document.head.appendChild(script);
  }

  async function init() {
    const mount = document.getElementById("article-root");
    if (!mount) return;
    const articles = await window.TailsData.loadArticles();
    const slug = new URLSearchParams(window.location.search).get("slug");
    const article = slug ? articles.find(function (a) { return a.slug === slug; }) : articles[0];

    if (!article) {
      mount.innerHTML = '<div class="container"><div class="article-error"><h1>Article not found</h1><p>Return to our care guide directory to browse all published articles.</p><a class="btn btn-primary" href="care-guides.html">Browse Care Guides</a></div></div>';
      return;
    }

    recordRecentlyViewed(article.slug);

    const C = window.TailsComponents;
    const animalMeta = C.ANIMAL_META[article.animal] || { label: article.animal, hub: "care-guides.html", care: "care-guides.html", best: "care-guides.html" };
    const catMeta = C.CATEGORY_META[article.category] || { cls: "category-badge--care" };

    document.title = article.title + " | Tails or Toys";
    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta) descMeta.setAttribute("content", article.description);
    injectJsonLd(article);

    const tocEntries = [];
    const bodyHtml = (article.content || []).map(function (b) { return renderBlock(b, tocEntries); }).join("");

    const tocHtml = tocEntries.length
      ? '<aside class="article-toc" aria-label="Table of contents"><div class="article-toc__title">In This Guide</div><ul>' +
        tocEntries.map(function (t, i) { return '<li><a href="#' + t.id + '"' + (i === 0 ? ' class="is-active"' : "") + ">" + esc(t.text) + "</a></li>"; }).join("") +
        "</ul></aside>"
      : '<aside class="article-toc"><div class="article-toc__title">Quick Summary</div><p style="font-size:0.84rem;color:var(--ink-muted);margin:0">' + esc(article.description) + "</p></aside>";

    const recsHtml = Array.isArray(article.recommendations) && article.recommendations.length
      ? '<section class="rec-section" aria-labelledby="recs-heading"><h2 class="rec-section__heading" id="recs-heading">What to Look For &amp; Recommended Options</h2><p class="rec-section__note">Tails or Toys does not manufacture or sell these products. Retailer links are clearly marked.</p>' +
        article.recommendations.map(C.renderRecommendationCard).join("") + "</section>"
      : "";

    const faqHtml = Array.isArray(article.faqs) && article.faqs.length
      ? '<section class="faq-section" aria-labelledby="faq-heading"><h2 class="faq-section__heading" id="faq-heading">Frequently Asked Questions</h2>' + C.renderFaqAccordion(article.faqs) + "</section>"
      : "";

    let related = [];
    if (Array.isArray(article.relatedArticles)) {
      related = article.relatedArticles.map(function (s) {
        return articles.find(function (a) { return a.slug === s && a.animal === article.animal; });
      }).filter(Boolean);
    }
    if (related.length < 3) {
      related = related.concat(articles.filter(function (a) {
        return a.animal === article.animal && a.slug !== article.slug && !related.some(function (r) { return r.slug === a.slug; });
      })).slice(0, 3);
    }

    const sectionHref = article.category === "Care Guide" ? animalMeta.care : animalMeta.best;
    const sectionLabel = article.category === "Care Guide" ? "Care Guides" : "Best Lists & Reviews";
    const readTime = C.estimateReadTime(article);

    mount.innerHTML =
      '<div class="reading-progress" aria-hidden="true"><div class="reading-progress__fill" id="reading-progress-fill"></div></div>' +
      '<div class="container">' +
      '<div class="article-hero-wrap">' +
      C.renderBreadcrumbs([
        { label: "Home", href: "index.html" },
        { label: animalMeta.label, href: animalMeta.hub },
        { label: sectionLabel, href: sectionHref },
        { label: article.title }
      ]) +
      '<aside class="affiliate-disclosure-box" role="note"><strong>Affiliate Disclosure:</strong> This article may contain affiliate links. If you purchase through these links, we may earn a commission at no additional cost to you. <a href="disclaimer.html">Read full disclaimer</a>.</aside>' +
      '<header class="article-header">' +
      '<div class="article-header__meta-top">' +
      '<span class="category-badge ' + catMeta.cls + '">' + esc(article.category) + "</span>" +
      '<span class="article-card__animal">' + esc(animalMeta.label) + "</span>" +
      "</div>" +
      '<h1 class="article-header__title">' + esc(article.title) + "</h1>" +
      '<p class="article-header__intro">' + esc(article.introduction || article.description) + "</p>" +
      '<div class="article-byline-row">' +
      '<div class="article-byline">' +
      "<span>By <strong>" + esc(article.author || "Tails or Toys Editorial Team") + "</strong></span>" +
      "<span>Published: " + esc(window.TailsData.formatDate(article.publishedDate)) + "</span>" +
      (article.updatedDate && article.updatedDate !== article.publishedDate ? "<span>Updated: " + esc(window.TailsData.formatDate(article.updatedDate)) + "</span>" : "") +
      "<span>" + esc(readTime) + "</span>" +
      "</div>" +
      '<button type="button" class="share-btn" id="share-article-btn">Share Article</button>' +
      "</div>" +
      "</header>" +
      '<figure class="article-featured-media">' +
      '<div class="article-featured-media__frame"><img src="' + esc(article.image) + '" alt="' + esc(article.imageAlt || article.title) + '" width="980" height="551"></div>' +
      (article.imageCaption ? "<figcaption>" + esc(article.imageCaption) + "</figcaption>" : "") +
      "</figure>" +
      "</div>" +
      '<div class="article-layout">' +
      tocHtml +
      '<div class="article-main-col">' +
      '<article class="article-body">' + bodyHtml + "</article>" +
      recsHtml +
      faqHtml +
      "</div>" +
      "</div>" +
      "</div>" +
      '<section class="related-section" aria-labelledby="related-heading">' +
      '<div class="container">' +
      '<div class="section-header">' +
      '<div><span class="eyebrow">Next Reading</span><h2 class="section-header__title" id="related-heading">More ' + esc(animalMeta.label) + " Guides</h2></div>" +
      '<a class="btn btn-outline btn-sm" href="' + esc(animalMeta.hub) + '">All ' + esc(animalMeta.label) + " Articles</a>" +
      "</div>" +
      '<div class="articles-grid">' +
      related.map(function (r) { return C.renderArticleCard(r, { showAnimal: false, linkLabel: "Read Guide" }); }).join("") +
      "</div></div></section>";

    C.wireFaqAccordion(mount.querySelector(".faq-list"));
    wireProgressAndToc(mount.querySelectorAll(".article-toc a"));
    wireShareButton(article);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
