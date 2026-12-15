(() => {
  const BENGALI_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

  const CATEGORY_THEMES = {
    "west-bengal": { bg1: "#7f1d1d", bg2: "#1e293b", label: "পশ্চিমবঙ্গ", image: "assets/west-bengal.jpg" },
    india: { bg1: "#1e3a8a", bg2: "#0f172a", label: "ভারত", image: "assets/india.jpg" },
    world: { bg1: "#0f766e", bg2: "#0f172a", label: "বিশ্ব", image: "assets/world.jpg" },
    sports: { bg1: "#15803d", bg2: "#0f172a", label: "খেলা", image: "assets/sports.jpg" },
    entertainment: { bg1: "#7e22ce", bg2: "#1e1b4b", label: "বিনোদন", image: "assets/entertainment.jpg" },
    "business-tech": { bg1: "#0369a1", bg2: "#0f172a", label: "ব্যবসা ও প্রযুক্তি", image: "assets/business-tech.jpg" },
  };

  const state = {
    config: null,
    articles: [],
    breaking: [],
    sources: [],
    activeCategory: "all",
    activeSource: "all",
    searchQuery: "",
    activeModalArticle: null,
  };

  const els = {
    bengaliDate: document.getElementById("bengali-date"),
    lastUpdatedBadge: document.getElementById("last-updated-badge"),
    themeToggle: document.getElementById("theme-toggle"),
    themeIcon: document.getElementById("theme-icon"),
    themeLabel: document.getElementById("theme-label"),
    siteTitle: document.getElementById("site-title"),
    siteTagline: document.getElementById("site-tagline"),
    breakingLabel: document.getElementById("breaking-label"),
    breakingTrack: document.getElementById("breaking-track"),
    categoryTabs: document.getElementById("category-tabs"),
    sourcePills: document.getElementById("source-pills"),
    articleCount: document.getElementById("article-count"),
    heroSection: document.getElementById("hero-section"),
    heroCard: document.getElementById("hero-card"),
    topStoriesList: document.getElementById("top-stories-list"),
    gridHeading: document.getElementById("grid-heading"),
    newsGrid: document.getElementById("news-grid"),
    emptyState: document.getElementById("empty-state"),
    resetFiltersBtn: document.getElementById("reset-filters-btn"),
    searchInput: document.getElementById("search-input"),
    brandHome: document.getElementById("brand-home"),
    footerSiteName: document.getElementById("footer-site-name"),
    footerUpdated: document.getElementById("footer-updated"),
    modal: document.getElementById("article-modal"),
    modalBackdrop: document.getElementById("modal-backdrop"),
    modalClose: document.getElementById("modal-close"),
    modalMedia: document.getElementById("modal-media"),
    modalSource: document.getElementById("modal-source"),
    modalCategory: document.getElementById("modal-category"),
    modalTime: document.getElementById("modal-time"),
    modalTitle: document.getElementById("modal-title"),
    modalSummary: document.getElementById("modal-summary"),
    modalReadLink: document.getElementById("modal-read-link"),
    modalShareBtn: document.getElementById("modal-share-btn"),
    toast: document.getElementById("toast"),
  };

  function toBengaliNumber(num) {
    return String(num).replace(/\d/g, (d) => BENGALI_DIGITS[Number(d)]);
  }

  function escapeXml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;");
  }

  function getCategoryLabel(categoryId) {
    const categories = state.config?.categories || [];
    const found = categories.find((c) => c.id === categoryId);
    if (found) return found.label;
    return CATEGORY_THEMES[categoryId]?.label || "সংবাদ";
  }

  function buildEditorialFallbackSvg(article) {
    const theme = CATEGORY_THEMES[article.category] || {
      bg1: "#991b1b",
      bg2: "#0f172a",
      label: "সংবাদ",
    };
    const catLabel = escapeXml(getCategoryLabel(article.category));
    const sourceLabel = escapeXml(article.source || "সংবাদ");

    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450">
        <defs>
          <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="${theme.bg1}"/>
            <stop offset="100%" stop-color="${theme.bg2}"/>
          </linearGradient>
        </defs>
        <rect width="800" height="450" fill="url(#g)"/>
        <circle cx="690" cy="80" r="140" fill="rgba(255,255,255,0.06)"/>
        <circle cx="120" cy="390" r="110" fill="rgba(255,255,255,0.05)"/>
        <rect x="48" y="48" width="14" height="72" rx="4" fill="#ef4444"/>
        <text x="78" y="78" fill="rgba(255,255,255,0.8)" font-family="sans-serif" font-size="24" font-weight="700">${catLabel}</text>
        <text x="78" y="116" fill="#ffffff" font-family="sans-serif" font-size="38" font-weight="800">${sourceLabel}</text>
        <line x1="48" y1="360" x2="752" y2="360" stroke="rgba(255,255,255,0.18)" stroke-width="2"/>
        <text x="48" y="402" fill="rgba(255,255,255,0.75)" font-family="sans-serif" font-size="20">স্বয়ংক্রিয় সংবাদ সংস্করণ • মূল প্রতিবেদন পড়তে ক্লিক করুন</text>
      </svg>
    `.trim();

    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
  }

  function getArticleImageSrc(article) {
    if (article.image && (article.image.startsWith("http") || article.image.startsWith("assets/"))) {
      return article.image;
    }
    const categoryPhoto = CATEGORY_THEMES[article.category]?.image;
    if (categoryPhoto) {
      return categoryPhoto;
    }
    return buildEditorialFallbackSvg(article);
  }

  function formatRelativeTime(isoDate) {
    if (!isoDate) return "সদ্য প্রকাশিত";
    const diffMs = Date.now() - new Date(isoDate).getTime();
    if (Number.isNaN(diffMs) || diffMs < 0) return "সদ্য প্রকাশিত";

    const mins = Math.floor(diffMs / 60000);
    if (mins < 2) return "এইমাত্র";
    if (mins < 60) return `${toBengaliNumber(mins)} মিনিট আগে`;

    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${toBengaliNumber(hours)} ঘণ্টা আগে`;

    const days = Math.floor(hours / 24);
    return `${toBengaliNumber(days)} দিন আগে`;
  }

  function formatBengaliToday() {
    try {
      return new Intl.DateTimeFormat("bn-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(new Date());
    } catch {
      return "আজকের সংবাদ";
    }
  }

  function showToast(message) {
    els.toast.textContent = message;
    els.toast.classList.remove("hidden");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      els.toast.classList.add("hidden");
    }, 2400);
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("news-portal-theme", theme);
    if (theme === "dark") {
      els.themeIcon.textContent = "☀️";
      els.themeLabel.textContent = "লাইট মোড";
    } else {
      els.themeIcon.textContent = "🌙";
      els.themeLabel.textContent = "ডার্ক মোড";
    }
  }

  function initTheme() {
    const saved = localStorage.getItem("news-portal-theme") || "light";
    applyTheme(saved);
    els.themeToggle.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme");
      applyTheme(current === "dark" ? "light" : "dark");
    });
  }

  function renderBranding() {
    const cfg = state.config || {};
    const siteName = cfg.siteName || "বাংলা সংবাদ পোর্টাল";
    document.title = `${siteName} — সবার আগে সব খবর`;
    els.siteTitle.textContent = siteName;
    els.siteTagline.textContent = cfg.siteTagline || "";
    els.breakingLabel.textContent = cfg.breakingLabel || "ব্রেকিং নিউজ";
    els.footerSiteName.textContent = siteName;
    els.bengaliDate.textContent = formatBengaliToday();
  }

  function renderBreakingTicker() {
    const items = state.breaking.length ? state.breaking : state.articles.slice(0, 6);
    if (!items.length) return;

    const createItemNodes = (list) =>
      list
        .map(
          (item) => `
          <a class="ticker-item" href="${escapeXml(item.url)}" target="_blank" rel="noopener noreferrer">
            <span class="ticker-source">${escapeXml(item.source)}</span>
            <span>${escapeXml(item.title)}</span>
          </a>
        `
        )
        .join("");

    // Duplicate items so continuous CSS marquee loops seamlessly
    const markup = createItemNodes(items) + createItemNodes(items);
    els.breakingTrack.innerHTML = markup;
  }

  function renderCategories() {
    const categories = state.config?.categories || [{ id: "all", label: "সব খবর" }];
    els.categoryTabs.innerHTML = "";

    categories.forEach((cat) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `cat-tab${state.activeCategory === cat.id ? " active" : ""}`;
      btn.textContent = cat.label;
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", String(state.activeCategory === cat.id));
      btn.addEventListener("click", () => {
        state.activeCategory = cat.id;
        renderCategories();
        renderNewsView();
      });
      els.categoryTabs.appendChild(btn);
    });
  }

  function renderSourcePills() {
    els.sourcePills.innerHTML = "";
    const allSources = ["all", ...state.sources];

    allSources.forEach((src) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `source-pill${state.activeSource === src ? " active" : ""}`;
      btn.textContent = src === "all" ? "সব পত্রিকা" : src;
      btn.addEventListener("click", () => {
        state.activeSource = src;
        renderSourcePills();
        renderNewsView();
      });
      els.sourcePills.appendChild(btn);
    });
  }

  function getFilteredArticles() {
    const q = state.searchQuery.trim().toLowerCase();
    return state.articles.filter((art) => {
      const matchCat = state.activeCategory === "all" || art.category === state.activeCategory;
      const matchSrc = state.activeSource === "all" || art.source === state.activeSource;
      const matchQuery =
        !q ||
        art.title.toLowerCase().includes(q) ||
        (art.summary || "").toLowerCase().includes(q) ||
        (art.source || "").toLowerCase().includes(q);
      return matchCat && matchSrc && matchQuery;
    });
  }

  function createSafeImage(article, altText) {
    const img = document.createElement("img");
    img.loading = "lazy";
    img.alt = altText;
    img.src = getArticleImageSrc(article);
    img.addEventListener("error", () => {
      if (!img.dataset.fallbackApplied) {
        img.dataset.fallbackApplied = "1";
        img.src = buildEditorialFallbackSvg(article);
      }
    });
    return img;
  }

  function openModal(article) {
    state.activeModalArticle = article;
    els.modalMedia.innerHTML = "";
    els.modalMedia.appendChild(createSafeImage(article, article.title));
    els.modalSource.textContent = article.source;
    els.modalCategory.textContent = getCategoryLabel(article.category);
    els.modalTime.textContent = formatRelativeTime(article.publishedAt);
    els.modalTitle.textContent = article.title;
    els.modalSummary.textContent = article.summary || "";
    els.modalReadLink.href = article.url;
    els.modal.classList.remove("hidden");
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    els.modal.classList.add("hidden");
    document.body.style.overflow = "";
    state.activeModalArticle = null;
  }

  async function copyArticleLink(article) {
    try {
      await navigator.clipboard.writeText(article.url);
      showToast("খবরের লিঙ্ক কপি করা হয়েছে!");
    } catch {
      showToast("লিঙ্ক কপি করা যায়নি, মূল পত্রিকায় খুলে দেখুন।");
    }
  }

  function renderHeroAndSidebar(filtered) {
    if (!filtered.length) {
      els.heroSection.classList.add("hidden");
      return;
    }

    els.heroSection.classList.remove("hidden");
    const hero = filtered[0];

    els.heroCard.innerHTML = "";
    const media = document.createElement("div");
    media.className = "hero-media";
    media.appendChild(createSafeImage(hero, hero.title));

    const overlay = document.createElement("div");
    overlay.className = "media-overlay-badges";
    overlay.innerHTML = `
      <span class="badge-featured">প্রধান শিরোনাম</span>
      <span class="badge-source-dark">${escapeXml(hero.source)}</span>
    `;
    media.appendChild(overlay);

    const content = document.createElement("div");
    content.className = "hero-content";
    content.innerHTML = `
      <div class="hero-meta">
        <span class="category-chip">${escapeXml(getCategoryLabel(hero.category))}</span>
        <span class="source-chip">${escapeXml(hero.source)}</span>
        <span class="time-text">${escapeXml(formatRelativeTime(hero.publishedAt))}</span>
      </div>
      <h2 class="hero-title">${escapeXml(hero.title)}</h2>
      <p class="hero-summary">${escapeXml(hero.summary)}</p>
      <div class="hero-footer">
        <span class="read-more-link">বিস্তারিত পড়ুন ↗</span>
        <button class="share-mini-btn" type="button">শেয়ার</button>
      </div>
    `;

    content.querySelector(".share-mini-btn").addEventListener("click", (e) => {
      e.stopPropagation();
      copyArticleLink(hero);
    });

    els.heroCard.onclick = () => openModal(hero);
    els.heroCard.append(media, content);

    // Top stories sidebar (next 5 items, or fallback from all articles)
    const sidebarItems = filtered.slice(1, 6);
    els.topStoriesList.innerHTML = "";

    if (!sidebarItems.length) {
      els.topStoriesList.innerHTML = `<p class="time-text">এই বিভাগে আরও কোনো খবর নেই।</p>`;
      return;
    }

    sidebarItems.forEach((item, idx) => {
      const row = document.createElement("article");
      row.className = "top-story-item";
      row.innerHTML = `
        <span class="story-rank">${toBengaliNumber(idx + 1)}</span>
        <div>
          <h3 class="top-story-title">${escapeXml(item.title)}</h3>
          <div class="top-story-meta">
            <span>${escapeXml(item.source)}</span>
            <span>•</span>
            <span>${escapeXml(formatRelativeTime(item.publishedAt))}</span>
          </div>
        </div>
      `;
      row.addEventListener("click", () => openModal(item));
      els.topStoriesList.appendChild(row);
    });
  }

  function renderGrid(filtered) {
    // Skip items already displayed in hero + sidebar when there are enough articles
    const gridArticles = filtered.length > 6 ? filtered.slice(6) : filtered.slice(1);
    els.newsGrid.innerHTML = "";

    if (!filtered.length) {
      els.emptyState.classList.remove("hidden");
      return;
    }
    els.emptyState.classList.add("hidden");

    const cardsToShow = gridArticles.length ? gridArticles : filtered;
    cardsToShow.forEach((article) => {
      const card = document.createElement("article");
      card.className = "news-card";

      const media = document.createElement("div");
      media.className = "card-media";
      media.appendChild(createSafeImage(article, article.title));

      const overlay = document.createElement("div");
      overlay.className = "media-overlay-badges";
      overlay.innerHTML = `<span></span><span class="badge-source-dark">${escapeXml(article.source)}</span>`;
      media.appendChild(overlay);

      const body = document.createElement("div");
      body.className = "card-body";
      body.innerHTML = `
        <div class="card-meta">
          <span class="category-chip">${escapeXml(getCategoryLabel(article.category))}</span>
          <span class="time-text">${escapeXml(formatRelativeTime(article.publishedAt))}</span>
        </div>
        <h3 class="card-title">${escapeXml(article.title)}</h3>
        <p class="card-summary">${escapeXml(article.summary)}</p>
        <div class="card-footer">
          <span class="read-more-link">বিস্তারিত পড়ুন ↗</span>
          <button class="share-mini-btn" type="button">শেয়ার</button>
        </div>
      `;

      body.querySelector(".share-mini-btn").addEventListener("click", (e) => {
        e.stopPropagation();
        copyArticleLink(article);
      });

      card.addEventListener("click", () => openModal(article));
      card.append(media, body);
      els.newsGrid.appendChild(card);
    });
  }

  function renderNewsView() {
    const filtered = getFilteredArticles();
    els.articleCount.textContent = `${toBengaliNumber(filtered.length)}টি খবর`;
    const activeCatLabel = getCategoryLabel(state.activeCategory);
    els.gridHeading.textContent =
      state.activeCategory === "all" ? "সকল সংবাদ কার্ড" : `${activeCatLabel} — সংবাদ কার্ড`;

    renderHeroAndSidebar(filtered);
    renderGrid(filtered);
  }

  function resetFilters() {
    state.activeCategory = "all";
    state.activeSource = "all";
    state.searchQuery = "";
    els.searchInput.value = "";
    renderCategories();
    renderSourcePills();
    renderNewsView();
  }

  function bindEvents() {
    els.searchInput.addEventListener("input", (e) => {
      state.searchQuery = e.target.value;
      renderNewsView();
    });

    els.resetFiltersBtn.addEventListener("click", resetFilters);
    els.brandHome.addEventListener("click", (e) => {
      e.preventDefault();
      resetFilters();
    });

    els.modalClose.addEventListener("click", closeModal);
    els.modalBackdrop.addEventListener("click", closeModal);
    els.modalShareBtn.addEventListener("click", () => {
      if (state.activeModalArticle) copyArticleLink(state.activeModalArticle);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !els.modal.classList.contains("hidden")) {
        closeModal();
      }
    });
  }

  async function init() {
    initTheme();
    bindEvents();

    try {
      let newsData = null;

      try {
        const [cfgRes, newsRes] = await Promise.all([
          fetch("config.json", { cache: "no-store" }),
          fetch("data/news.json", { cache: "no-store" }),
        ]);
        if (!cfgRes.ok || !newsRes.ok) {
          throw new Error("HTTP fetch error");
        }
        state.config = await cfgRes.json();
        newsData = await newsRes.json();
      } catch (fetchErr) {
        if (window.__NEWS_PORTAL_FALLBACK__) {
          state.config = window.__NEWS_PORTAL_FALLBACK__.config;
          newsData = window.__NEWS_PORTAL_FALLBACK__.news;
        } else {
          throw fetchErr;
        }
      }

      state.articles = Array.isArray(newsData.articles) ? newsData.articles : [];
      state.breaking = Array.isArray(newsData.breaking) ? newsData.breaking : [];
      state.sources = Array.isArray(newsData.sources)
        ? newsData.sources
        : [...new Set(state.articles.map((a) => a.source))];

      const updatedText = newsData.updatedAtIST || "সদ্য আপডেট";
      els.lastUpdatedBadge.textContent = `আপডেট: ${updatedText}`;
      els.footerUpdated.textContent = `সর্বশেষ আপডেট: ${updatedText}`;

      renderBranding();
      renderBreakingTicker();
      renderCategories();
      renderSourcePills();
      renderNewsView();
    } catch (err) {
      console.error("Failed to load news portal data:", err);
      els.lastUpdatedBadge.textContent = "ডেটা লোড ব্যর্থ হয়েছে";
      els.emptyState.classList.remove("hidden");
    }
  }

  init();
})();
