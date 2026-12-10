(() => {
  "use strict";

  const reduceMotion = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const targets = {
    // Kolom kiri dan kanan masuk dari sisi masing-masing.
    "fade-right": [
      ".section-head > div", ".steps > .step", ".impact-inner > div:first-child",
      ".review-head > div:first-child", ".admin-preview-intro-inner > div:first-child",
    ],
    "fade-left": [
      ".section-head > p", ".section-head > a", ".check-layout > .form-card",
      ".big-number", ".form-page > .helper-card", ".admin-preview-intro-links",
    ],
    "fade-up": [
      ".section > .wrap > .eyebrow", ".section > .wrap > .section-title",
      ".page-hero .eyebrow", ".page-hero h1", ".page-hero .wrap > p",
      ".article-breadcrumb", ".article-hero h1", ".article-hero-subtitle", ".article-hero-meta",
      ".index-grid > .index-card", ".articles-grid > .article-card", ".article-cover-banner",
      ".article-detail > :is(h2, h3, p, ol, ul, blockquote)",
      ".article-latest-title", ".article-latest-subtitle", ".article-latest-cta", ".latest-entry",
      ".faq-list > details", ".cta > div", ".cta > a", ".home-articles-more",
      ".form-page > .form-card", ".result-panel", ".result-grid > .result-tile",
      ".admin-review-hero h1", ".admin-review-hero .wrap > p", ".review-tabs", ".review-item",
      ".admin-preview-intro-inner > a", ".admin-preview-hero-inner > :is(p, h1)",
      ".admin-preview-cover", "#preview-body > :is(h1, h2, h3, p, ol, ul, blockquote)",
      ".inner-page > .wrap > :is(h2, p)", ".form-page > :is(h2, p)",
      ".article-main > :is(h2, p)", ".admin-preview-actions-inner > div > :is(h2, p)",
    ],
  };

  // Hero pertama: animasi sekali saat halaman benar-benar terbuka,
  // bukan ketika AOS mendeteksi hero yang tertutup layar loading.
  function introHeroOnce() {
    if (document.body.dataset.page !== "home") return;
    const html = document.documentElement;
    const hero = document.querySelector(".hero-content");
    if (!hero || html.classList.contains("tumbuh-hero-shown")) return;
    if (reduceMotion()) {
      html.classList.add("tumbuh-hero-shown");
      return;
    }
    html.classList.add("tumbuh-hero-prepared");
    let done = false;
    const reveal = () => {
      if (done) return;
      done = true;
      window.requestAnimationFrame(() => {
        html.classList.add("tumbuh-hero-shown");
      });
    };
    const splashIsVisible =
      html.classList.contains("tumbuh-is-loading") ||
      html.classList.contains("tumbuh-preload");
    if (splashIsVisible) {
      document.addEventListener("tumbuh:loader-dismissed", reveal, {
        once: true,
      });
      // Jika loader gagal ditutup, teks jangan tersembunyi terus.
      window.setTimeout(reveal, 6000);
    } else {
      window.requestAnimationFrame(() => window.requestAnimationFrame(reveal));
    }
  }

  function markTargets(main) {
    for (const [effect, selectors] of Object.entries(targets)) {
      for (const element of main.querySelectorAll(selectors.join(", "))) {
        if (!element.hasAttribute("data-aos") && !element.closest("[hidden]")) {
          element.dataset.aos = effect;
        }
      }
    }
  }

  function init() {
    introHeroOnce();
    const main = document.querySelector("main");
    if (!main || !window.AOS) return;
    markTargets(main);
    window.AOS.init();

    let frame = 0;
    function refresh() {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        markTargets(main);
        window.AOS.refreshHard();
      });
    }
    // Kartu hasil GET dan bagian yang baru ditampilkan perlu diukur ulang.
    new MutationObserver(refresh).observe(main, {
      childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"],
    });
    window.TumbuhAOS = { refresh };
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else init();
})();
