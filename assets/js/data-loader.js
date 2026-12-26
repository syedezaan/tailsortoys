/**
 * Tails or Toys — Article Data Loader
 * Attempts to fetch data/articles.json first; falls back seamlessly to
 * window.TAILS_ARTICLES_FALLBACK when viewed via file:// or offline.
 */
window.TailsData = (function () {
  "use strict";

  let cachedArticles = null;

  async function loadArticles() {
    if (cachedArticles) return cachedArticles;

    if (window.location.protocol !== "file:") {
      try {
        const response = await fetch("data/articles.json", { cache: "no-cache" });
        if (response.ok) {
          const payload = await response.json();
          if (Array.isArray(payload.articles)) {
            cachedArticles = payload.articles;
            return cachedArticles;
          }
        }
      } catch (err) {
        // Fall through to embedded static fallback
      }
    }

    if (Array.isArray(window.TAILS_ARTICLES_FALLBACK)) {
      cachedArticles = window.TAILS_ARTICLES_FALLBACK;
      return cachedArticles;
    }

    return [];
  }

  function formatDate(isoDate) {
    if (!isoDate) return "";
    const parsed = new Date(isoDate + "T00:00:00");
    if (Number.isNaN(parsed.getTime())) return isoDate;
    return parsed.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric"
    });
  }

  return {
    loadArticles: loadArticles,
    formatDate: formatDate
  };
})();
