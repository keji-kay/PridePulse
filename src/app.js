import "./styles.css";
import approvedSeed from "../supabase/seed_approved_projects.json";

const assetUrl = (path) => `${import.meta.env.BASE_URL}${path}`;

const app = document.querySelector("#app");
const themeStorageKey = "pridepulse-theme";
let storageNotice = "";

function readThemePreference() {
  try {
    return localStorage.getItem(themeStorageKey) === "light-purple" ? "light-purple" : "dark";
  } catch {
    storageNotice = "Theme preference could not be read or saved in this browser.";
    return "dark";
  }
}

let currentTheme = readThemePreference();

let projects = [];
let creators = [];
let communityUpdates = [];
let digestEditions = [];
let activeDomain = "All";
let activeCategory = "all";
let activeUpdateCategory = "All";
let activeSort = "seed";
let searchTerm = "";
let previousHash = window.location.hash || "#/";

const categoryFilters = [
  { value: "all", label: "All" },
  { value: "nfts", label: "NFTs" },
  { value: "gaming", label: "Gaming" },
  { value: "tokens", label: "Tokens" },
  { value: "community", label: "Community" },
  { value: "creators", label: "Creators" },
  { value: "tools", label: "Tools" },
  { value: "resources", label: "Resources" },
];

const categoryArtwork = {
  nfts: "◈",
  gaming: "♟",
  tokens: "◎",
  community: "◉",
  creators: "✦",
  tools: "⚙",
  resources: "▤",
  unclassified: "◇",
};

const quickCategories = [
  { label: "Projects", icon: "▦", href: "#/projects" },
  { label: "NFT Collections", icon: categoryArtwork.nfts, href: "#/explore?category=nfts" },
  { label: "Gaming", icon: categoryArtwork.gaming, href: "#/explore?category=gaming" },
  { label: "Creators", icon: categoryArtwork.creators, href: "#/creators" },
  { label: "Community", icon: categoryArtwork.community, href: "#/explore?category=community" },
  { label: "Tokens and Utility", icon: categoryArtwork.tokens, href: "#/explore?category=tokens" },
  { label: "Resources", icon: categoryArtwork.resources, href: "#/explore?category=resources" },
  { label: "Ecosystem Updates", icon: "↗", href: "#/updates" },
];

const ecosystemUpdateCategories = [
  "Official Announcements",
  "Project Updates",
  "Community Highlights",
  "Gaming Developments",
  "Ecosystem Milestones",
  "Educational Resources",
];

document.documentElement.dataset.theme = currentTheme;

const disclaimer =
  "PridePulse is an independent community platform and is not officially endorsed by Crypto.com or the Loaded Lions team.";

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function getDomain(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "Unknown source";
  }
}

function getPublishedProjects(seed) {
  return (Array.isArray(seed.approved_items) ? seed.approved_items : []).filter(
    (item) =>
      item.human_reviewed === true &&
      item.is_published === true &&
      item.approval_status === "Approved" &&
      item.verification_status === "Verified",
  );
}

function getPublishedCreators(seed) {
  return (Array.isArray(seed.creators) ? seed.creators : []).filter(
    (creator) =>
      creator.human_reviewed === true &&
      creator.is_published === true &&
      creator.consent_to_publish === true &&
      Boolean(getCreatorAttribution(creator)),
  );
}

function getPublishedUpdates(seed) {
  return (Array.isArray(seed.community_updates) ? seed.community_updates : []).filter(
    (update) =>
      update.human_reviewed === true &&
      update.is_published === true &&
      update.status === "published" &&
      Boolean(getSafeExternalUrl(update.source_url || update.website_url)),
  );
}

function getPublishedDigestEditions(seed) {
  return (Array.isArray(seed.digest_editions) ? seed.digest_editions : []).filter(
    (edition) =>
      edition.human_reviewed === true &&
      edition.is_published === true &&
      edition.status === "published" &&
      Boolean(edition.reviewed_by) &&
      Boolean(edition.reviewed_at) &&
      getDigestSources(edition).length > 0,
  );
}

function getCategoryKey(value) {
  const category = String(value || "").trim().toLowerCase();
  const aliases = {
    nft: "nfts",
    "nft collection": "nfts",
    "nft collections": "nfts",
    games: "gaming",
    "tokens and utility": "tokens",
    "token and utility": "tokens",
    "token utility": "tokens",
    "ecosystem resources": "resources",
  };
  const key = aliases[category] || category.replaceAll(/[^a-z0-9]+/g, "-");
  return categoryFilters.some((filter) => filter.value === key && key !== "all")
    ? key
    : "unclassified";
}

function navLink(path, label) {
  const hash = (window.location.hash || "#/").split("?")[0];
  const isActive = hash === path ||
    (["#/projects", "#/creators", "#/updates", "#/digest"].includes(path) && hash.startsWith(`${path}/`));
  return `<a class="nav-link ${isActive ? "is-active" : ""}" href="${path}"${isActive ? ' aria-current="page"' : ""}>${label}</a>`;
}

function layout(content) {
  app.innerHTML = `
    <a class="skip-link" href="#main-content">Skip to content</a>
    <header class="site-header">
      <nav class="nav-shell" aria-label="Primary navigation">
        <a class="brand" href="#/" aria-label="PRIDEPULSE home">
          <img class="brand-logo" src="${assetUrl("assets/pridepulse-header-logo.png")}" alt="PRIDEPULSE" />
        </a>
        <div class="nav-links" id="nav-links">
          ${navLink("#/", "Home")}
          ${navLink("#/explore", "Explore")}
          ${navLink("#/projects", "Projects")}
          ${navLink("#/creators", "Creators")}
          ${navLink("#/updates", "Ecosystem Updates")}
          ${navLink("#/digest", "Weekly Digest")}
          ${navLink("#/about", "About")}
          <button class="button button-primary" type="button" data-open-submission>Submit a Project</button>
        </div>
        <button class="search-trigger" type="button" data-open-global-search aria-label="Search projects, creators, resources, and ecosystem updates" title="Search">
          <svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="10.8" cy="10.8" r="6.8"></circle><path d="m16 16 5 5"></path></svg>
        </button>
        <button
          class="theme-toggle"
          type="button"
          aria-label="${currentTheme === "dark" ? "Switch to light purple mode" : "Switch to dark mode"}"
          aria-pressed="${currentTheme === "light-purple"}"
          title="${currentTheme === "dark" ? "Light purple mode" : "Dark mode"}"
        >
          <span aria-hidden="true">${currentTheme === "dark" ? "☀" : "☾"}</span>
        </button>
        <button class="nav-toggle" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="nav-links">
          <span aria-hidden="true">☰</span>
        </button>
      </nav>
    </header>
    <div class="storage-notice" role="status" aria-live="polite"${storageNotice ? "" : " hidden"}>${escapeHtml(storageNotice)}</div>
    <main class="main-content" id="main-content">${content}</main>
    <footer class="site-footer">
      <div class="container footer-inner">
        <div class="footer-brand">
          <img class="footer-mark" src="${assetUrl("assets/pridepulse-logo.png")}" alt="PRIDEPULSE" />
        </div>
        <nav class="footer-navigation" aria-label="Footer navigation">
          <div class="footer-link-group">
            <h2>Discover</h2>
            <a href="#/explore">Explore</a>
            <a href="#/projects">Projects</a>
          </div>
          <div class="footer-link-group">
            <h2>Community</h2>
            <a href="#/creators">Creators</a>
            <a href="#/updates">Ecosystem Updates</a>
            <a href="#/digest">Weekly Digest</a>
          </div>
          <div class="footer-link-group">
            <h2>Platform</h2>
            <a href="#/about">About</a>
            <a href="#/editorial-policy">Editorial Policy</a>
            <a href="#/verification-methodology">Verification Methodology</a>
            <a href="#/submission-guidelines">Submissions &amp; Corrections</a>
            <button type="button" data-open-submission>Submit a Project</button>
          </div>
        </nav>
        <div class="footer-attribution">
          <p class="footer-disclaimer">${escapeHtml(disclaimer)}</p>
          <p class="footer-copyright">&copy; 2026 PridePulse</p>
        </div>
      </div>
    </footer>
  `;

  bindNavigation();
  bindSubmissionTriggers();
  bindGlobalSearchTriggers();
  bindGlobalSearchInputs();
}

function bindNavigation() {
  const toggle = app.querySelector(".nav-toggle");
  const links = app.querySelector(".nav-links");
  const themeToggle = app.querySelector(".theme-toggle");
  const navShell = app.querySelector(".nav-shell");
  const searchTrigger = app.querySelector("[data-open-global-search]");

  themeToggle?.addEventListener("click", () => {
    currentTheme = currentTheme === "dark" ? "light-purple" : "dark";
    document.documentElement.dataset.theme = currentTheme;
    try {
      localStorage.setItem(themeStorageKey, currentTheme);
      storageNotice = "";
    } catch {
      storageNotice = "Theme changed for this visit, but this browser could not save your preference.";
    }
    updateStorageNotice();
    themeToggle.setAttribute("aria-label", currentTheme === "dark" ? "Switch to light purple mode" : "Switch to dark mode");
    themeToggle.setAttribute("aria-pressed", String(currentTheme === "light-purple"));
    themeToggle.title = currentTheme === "dark" ? "Light purple mode" : "Dark mode";
    themeToggle.querySelector("span").textContent = currentTheme === "dark" ? "☀" : "☾";
  });

  toggle?.addEventListener("click", () => {
    const isOpen = links.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(isOpen));
    toggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
    toggle.querySelector("span").textContent = isOpen ? "✕" : "☰";
  });

  navShell?.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !links.classList.contains("is-open")) return;
    links.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open menu");
    toggle.querySelector("span").textContent = "☰";
    toggle.focus();
  });

  searchTrigger?.addEventListener("click", () => {
    if (links.classList.contains("is-open")) {
      links.classList.remove("is-open");
      toggle?.setAttribute("aria-expanded", "false");
      toggle?.setAttribute("aria-label", "Open menu");
      const icon = toggle?.querySelector("span");
      if (icon) icon.textContent = "☰";
    }
    openGlobalSearch();
  });

  app.querySelectorAll(".nav-link").forEach((link) => {
    link.addEventListener("click", () => {
      links.classList.remove("is-open");
      toggle?.setAttribute("aria-expanded", "false");
      toggle?.setAttribute("aria-label", "Open menu");
      const icon = toggle?.querySelector("span");
      if (icon) icon.textContent = "☰";
    });
  });
}

function updateStorageNotice() {
  const notice = app.querySelector(".storage-notice");
  if (!notice) return;
  notice.textContent = storageNotice;
  notice.hidden = !storageNotice;
}

function projectCard(project) {
  const projectLogo = getProjectLogo(project.logo_url);
  const sourceUrl = getSafeExternalUrl(project.website_url);
  const categoryKey = getCategoryKey(project.category);
  const categoryLabel = project.category || "Category not supplied";
  const description = project.summary || project.description || "Description not supplied.";
  const tags = Array.isArray(project.tags) ? project.tags.filter(Boolean) : [];
  const verificationDate = project.verified_at || project.verification_date;
  return `
    <article class="project-card${project.is_featured === true ? " is-featured" : ""}">
      <div class="project-card-heading">
        <div class="project-card-art-slot${projectLogo ? "" : " category-art"}" data-category="${categoryKey}"${projectLogo ? "" : ' role="img" aria-label="Category-based placeholder artwork; no project artwork supplied"'}>
          ${projectLogo
            ? `<img class="project-card-logo" src="${escapeHtml(projectLogo)}" alt="Artwork supplied for ${escapeHtml(project.name)}" loading="lazy" decoding="async" data-fallback-icon="${categoryArtwork[categoryKey]}" />`
            : `<span aria-hidden="true">${categoryArtwork[categoryKey]}</span>`}
        </div>
        <div class="project-card-title">
          <h3><a class="project-card-link" href="#/projects/${encodeURIComponent(project.slug)}">${escapeHtml(project.name)}</a></h3>
          <div class="project-card-meta">
            <span class="status-pill">${escapeHtml(project.approval_status)}</span>
            <span class="status-pill">${escapeHtml(project.verification_status)}</span>
            ${project.is_featured === true ? `<span class="featured-pill">Featured</span>` : ""}
          </div>
        </div>
      </div>
      <p class="project-card-category">${escapeHtml(categoryLabel)}</p>
      <p class="project-card-description">${escapeHtml(description)}</p>
      ${tags.length
        ? `<ul class="project-card-tags" aria-label="Tags">${tags.map((tag) => `<li>${escapeHtml(tag)}</li>`).join("")}</ul>`
        : `<p class="project-card-missing-meta">Tags not supplied.</p>`}
      ${verificationDate ? `<p class="project-card-date">Verified ${escapeHtml(verificationDate)}</p>` : ""}
      ${project.approval_date ? `<p class="project-card-date">Approved ${escapeHtml(project.approval_date)}</p>` : ""}
      ${sourceUrl
        ? `<div class="project-card-actions"><a class="project-card-action" href="#/projects/${encodeURIComponent(project.slug)}">Explore Project</a><a class="project-card-source" href="${escapeHtml(sourceUrl)}" target="_blank" rel="noopener noreferrer">Visit source</a></div>`
        : `<div class="project-card-actions"><a class="project-card-action" href="#/projects/${encodeURIComponent(project.slug)}">Explore Project</a><span class="project-card-source-unavailable">Source link unavailable</span></div>`}
    </article>
  `;
}

function getSafeExternalUrl(value) {
  if (typeof value !== "string") return "";
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:" ? url.href : "";
  } catch {
    return "";
  }
}

function getProjectLogo(logoUrl) {
  if (typeof logoUrl !== "string" || !logoUrl.trim()) return "";

  try {
    const parsedUrl = new URL(logoUrl, window.location.origin);
    if (parsedUrl.protocol === "http:" || parsedUrl.protocol === "https:") {
      return parsedUrl.href;
    }
  } catch {
    return "";
  }

  return "";
}

function getCreatorAttribution(creator) {
  const rawAttribution = String(creator.attribution_source || "").trim();
  const url = getSafeExternalUrl(creator.source_url || creator.attribution_url || rawAttribution);
  if (url) {
    return {
      label: rawAttribution && !getSafeExternalUrl(rawAttribution) ? rawAttribution : getDomain(url),
      url,
    };
  }
  return rawAttribution ? { label: rawAttribution, url: "" } : null;
}

function getCreatorSocialLinks(creator) {
  const links = creator.social_links || creator.links || {};
  const entries = Array.isArray(links)
    ? links.map((link) => [link.label || link.platform, link.url])
    : Object.entries(links);
  return entries
    .map(([label, value]) => ({
      label: String(label || "Social profile")
        .replaceAll(/[-_]+/g, " ")
        .replace(/\b\w/g, (letter) => letter.toUpperCase()),
      url: getSafeExternalUrl(value),
    }))
    .filter((link) => link.url);
}

function getCreatorProjects(creator) {
  const references = creator.associated_project_slugs ||
    creator.associated_projects ||
    creator.project_slugs ||
    [];
  if (!Array.isArray(references)) return [];
  return references
    .map((reference) => {
      const key = typeof reference === "string"
        ? reference
        : reference?.slug || reference?.project_slug || reference?.project_id;
      return projects.find((project) => project.slug === key || project.id === key);
    })
    .filter(Boolean);
}

function getUpdateTitle(update) {
  return update.title || update.name || "Ecosystem update";
}

function getUpdateRouteKey(update) {
  return update.slug || update.id || update.title || update.name || "";
}

function getUpdateHref(update) {
  const key = getUpdateRouteKey(update);
  return key ? `#/updates/${encodeURIComponent(key)}` : "#/updates";
}

function getUpdateDate(update) {
  return update.published_at || update.publication_date || update.date || "";
}

function getUpdateCategoryLabel(update) {
  const category = String(update.category || "").trim();
  if (!category) return "Category not supplied";
  const normalized = category.toLowerCase().replaceAll(/[^a-z0-9]+/g, "-");
  return ecosystemUpdateCategories.find(
    (label) => label.toLowerCase().replaceAll(/[^a-z0-9]+/g, "-") === normalized,
  ) || category;
}

function getUpdateProjects(update) {
  const references = update.related_project_slugs ||
    update.related_projects ||
    [update.project_slug || update.project_id].filter(Boolean);
  if (!Array.isArray(references)) return [];
  return references
    .map((reference) => {
      const key = typeof reference === "string"
        ? reference
        : reference?.slug || reference?.project_slug || reference?.project_id;
      return projects.find((project) => project.slug === key || project.id === key);
    })
    .filter(Boolean);
}

function getUpdateImage(update) {
  return update.image_permitted === true
    ? getProjectLogo(update.image_url || update.cover_image_url)
    : "";
}

function getCreatorImage(creator) {
  return creator.image_consent === true
    ? getProjectLogo(creator.avatar_url || creator.image_url)
    : "";
}

function getDigestDate(edition) {
  return edition.edition_date || edition.period_end || edition.published_at || "";
}

function getDigestSources(edition) {
  const references = Array.isArray(edition.source_references)
    ? edition.source_references
    : Array.isArray(edition.sources)
      ? edition.sources
      : [];
  return references
    .map((reference) => {
      const rawUrl = typeof reference === "string"
        ? reference
        : reference?.url || reference?.source_url || reference?.href;
      const url = getSafeExternalUrl(rawUrl);
      if (!url) return null;
      const label = typeof reference === "object"
        ? reference.title || reference.label || reference.name || getDomain(url)
        : getDomain(url);
      return { label, url };
    })
    .filter(Boolean);
}

function getDigestHighlights(edition) {
  return Array.isArray(edition.highlights) ? edition.highlights : [];
}

function getDigestProjects(edition) {
  const references = edition.related_project_slugs ||
    edition.related_projects ||
    edition.related_project_ids ||
    [];
  if (!Array.isArray(references)) return [];
  return references
    .map((reference) => {
      const key = typeof reference === "string"
        ? reference
        : reference?.slug || reference?.project_slug || reference?.project_id;
      return projects.find((project) => project.slug === key || project.id === key);
    })
    .filter(Boolean);
}

function getDigestHighlightText(highlight) {
  return typeof highlight === "string"
    ? highlight
    : highlight?.title || highlight?.summary || highlight?.text || "";
}

function getDigestEdition(editionKey) {
  return digestEditions.find((edition) =>
    edition.slug === editionKey ||
    edition.id === editionKey ||
    (!edition.slug && !edition.id && edition.title === editionKey),
  );
}

function getDigestHref(edition) {
  const key = edition.slug || edition.id || edition.title || "";
  return key ? `#/digest/${encodeURIComponent(key)}` : "#/digest";
}

function getOrderedDigestEditions() {
  return digestEditions
    .map((edition, index) => {
      const timestamp = Date.parse(getDigestDate(edition));
      return { edition, index, timestamp: Number.isNaN(timestamp) ? null : timestamp };
    })
    .sort((a, b) => {
      if (a.timestamp === null && b.timestamp === null) return a.index - b.index;
      if (a.timestamp === null) return 1;
      if (b.timestamp === null) return -1;
      return b.timestamp - a.timestamp || a.index - b.index;
    })
    .map(({ edition }) => edition);
}

function getProjectSearchFields(project) {
  return [
    project.name,
    project.title,
    project.resource_title,
    project.summary,
    project.description,
    project.category,
    project.website_url,
    getDomain(project.website_url),
    ...(Array.isArray(project.tags) ? project.tags : []),
  ];
}

function filteredProjects() {
  return projects.filter((project) => {
    const query = searchTerm.trim().toLowerCase();
    const matchesSearch = !query || getProjectSearchFields(project).some(
      (field) => String(field || "").toLowerCase().includes(query),
    );
    const matchesDomain =
      activeDomain === "All" || getDomain(project.website_url) === activeDomain;
    const matchesCategory =
      activeCategory === "all" || getCategoryKey(project.category) === activeCategory;
    return matchesSearch && matchesDomain && matchesCategory;
  });
}

function directoryMarkup(limit = null) {
  const domains = ["All", ...new Set(projects.map((project) => getDomain(project.website_url)))];

  return `
    <div class="directory-controls">
      <label>
        <span class="eyebrow">Search the approved directory</span>
        <input class="search-input" type="search" placeholder="Search project or source" value="${escapeHtml(searchTerm)}" aria-label="Search approved projects by name, details, or source" />
      </label>
      <label class="directory-sort">
        <span class="eyebrow">Sort results</span>
        <select class="project-sort" aria-label="Sort approved projects">
          <option value="seed"${activeSort === "seed" ? " selected" : ""}>Provided order</option>
          <option value="name-asc"${activeSort === "name-asc" ? " selected" : ""}>Name A–Z</option>
          <option value="name-desc"${activeSort === "name-desc" ? " selected" : ""}>Name Z–A</option>
        </select>
      </label>
    </div>
    <p class="directory-note">Artwork appears only when supplied. Category artwork is a branded placeholder and is not a project logo.</p>
    <div class="filter-row" role="group" aria-label="Filter by source domain">
      ${domains
        .map(
          (domain) =>
            `<button class="filter-chip ${domain === activeDomain ? "is-active" : ""}" type="button" data-filter-type="domain" data-filter-value="${escapeHtml(domain)}" aria-pressed="${domain === activeDomain}">${escapeHtml(domain)}</button>`,
        )
        .join("")}
    </div>
    <div class="filter-row category-filter-row" role="group" aria-label="Filter by category">
      ${categoryFilters.map((category) =>
          `<button class="filter-chip ${category.value === activeCategory ? "is-active" : ""}" type="button" data-filter-type="category" data-filter-value="${category.value}" aria-pressed="${category.value === activeCategory}">${category.label}</button>`,
        ).join("")}
    </div>
    <div data-directory-results data-limit="${limit || ""}">${directoryResultsMarkup(limit)}</div>
  `;
}

function directoryResultsMarkup(limit = null) {
  const filtered = filteredProjects();
  if (activeSort === "name-asc") {
    filtered.sort((a, b) => a.name.localeCompare(b.name));
  } else if (activeSort === "name-desc") {
    filtered.sort((a, b) => b.name.localeCompare(a.name));
  }
  const shown = limit ? filtered.slice(0, limit) : filtered;
  const summary = limit && filtered.length > shown.length
    ? `Showing ${shown.length} of ${filtered.length} matching approved projects.`
    : `${filtered.length} matching approved project${filtered.length === 1 ? "" : "s"}.`;

  if (!shown.length) {
    const categoryLabel = activeCategory === "all"
      ? ""
      : categoryFilters.find((category) => category.value === activeCategory)?.label;
    const message = categoryLabel
      ? `No approved projects have been assigned the supplied category "${categoryLabel}". Categories are not inferred from project names.`
      : "No approved projects match these search and filter settings.";
    return `
      <p class="visually-hidden" role="status" aria-live="polite">${summary}</p>
      <div class="empty-state">
        <p>${escapeHtml(message)}</p>
        <button class="button button-secondary" type="button" data-clear-directory>Clear search and filters</button>
      </div>
    `;
  }

  return `
    <p class="visually-hidden" role="status" aria-live="polite">${summary}</p>
    <div class="project-grid">${shown.map(projectCard).join("")}</div>
  `;
}

function bindDirectory() {
  bindProjectArtwork(app);

  const search = app.querySelector(".search-input");
  search?.addEventListener("input", (event) => {
    searchTerm = event.target.value;
    syncGlobalSearchInputs();
    renderDirectoryResults();
  });

  app.querySelector(".project-sort")?.addEventListener("change", (event) => {
    activeSort = event.currentTarget.value;
    renderDirectoryResults();
  });

  app.querySelectorAll(".filter-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      if (chip.dataset.filterType === "category") {
        activeCategory = chip.dataset.filterValue;
      } else {
        activeDomain = chip.dataset.filterValue;
      }
      updateDirectoryControls();
      renderDirectoryResults();
    });
  });

  app.querySelector("[data-clear-directory]")?.addEventListener("click", clearDirectoryFilters);
}

function bindProjectArtwork(root) {
  root.querySelectorAll(".project-card-logo").forEach((image) => {
    image.addEventListener("error", () => {
      if (image.dataset.fallbackApplied) return;
      image.dataset.fallbackApplied = "true";
      const slot = image.closest(".project-card-art-slot");
      if (!slot) return;
      slot.classList.add("category-art");
      slot.setAttribute("role", "img");
      slot.setAttribute("aria-label", "Category-based placeholder artwork; supplied artwork could not be loaded");
      const icon = document.createElement("span");
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = image.dataset.fallbackIcon || categoryArtwork.unclassified;
      slot.replaceChildren(icon);
    });
  });
}

function renderDirectoryResults() {
  const mount = app.querySelector("[data-directory-results]");
  if (!mount) return;
  const limit = Number(mount.dataset.limit) || null;
  mount.innerHTML = directoryResultsMarkup(limit);
  bindProjectArtwork(mount);
  app.querySelector("[data-clear-directory]")?.addEventListener("click", clearDirectoryFilters);
}

function updateDirectoryControls() {
  const search = app.querySelector(".search-input");
  if (search && search.value !== searchTerm) search.value = searchTerm;
  const sort = app.querySelector(".project-sort");
  if (sort) sort.value = activeSort;
  app.querySelectorAll(".filter-chip").forEach((chip) => {
    const isActive = chip.dataset.filterType === "category"
      ? chip.dataset.filterValue === activeCategory
      : chip.dataset.filterValue === activeDomain;
    chip.classList.toggle("is-active", isActive);
    chip.setAttribute("aria-pressed", String(isActive));
  });
}

function clearDirectoryFilters() {
  searchTerm = "";
  activeDomain = "All";
  activeCategory = "all";
  activeSort = "seed";
  updateDirectoryControls();
  syncGlobalSearchInputs();
  renderDirectoryResults();
}

function getGlobalSearchRecords(query) {
  const searchFields = (record, fields) => [
    ...fields,
    ...(Array.isArray(record.tags) ? record.tags : []),
    ...Object.values(record.social_links || record.links || {}),
  ].map((value) => String(value || "").toLowerCase());
  const normalizedQuery = query.trim().toLowerCase();
  const records = [
    ...projects.map((project) => ({
      title: project.resource_title || project.title || project.name,
      type: "Approved project",
      details: project.category || "Category not supplied",
      description: project.summary || project.description || "Description not supplied.",
      action: "Explore Project",
      href: `#/projects/${encodeURIComponent(project.slug)}`,
      fields: getProjectSearchFields(project).map((field) => String(field || "").toLowerCase()),
    })),
    ...creators.map((creator) => ({
      title: creator.display_name || creator.name,
      type: "Published creator",
      details: creator.contribution_category || creator.category || "Creator profile",
      description: creator.bio || creator.description || "Creator profile description not supplied.",
      action: "View Creator",
      href: `#/creators/${encodeURIComponent(creator.slug)}`,
      fields: searchFields(creator, [
        creator.display_name, creator.name, creator.title, creator.category, creator.contribution_category,
        creator.bio, creator.description, creator.website_url, creator.url,
        creator.attribution_source, creator.source_url, creator.attribution_url,
        ...getCreatorProjects(creator).map((project) => project.name),
      ]),
    })),
    ...communityUpdates.map((update) => ({
      title: getUpdateTitle(update),
      type: "Published ecosystem update",
      details: update.category || "Community update",
      description: update.summary || update.body || update.description || "Update description not supplied.",
      action: "View Update",
      href: getUpdateHref(update),
      fields: searchFields(update, [
        update.title, update.name, update.category, update.summary, update.body,
        update.description, update.source_url, update.website_url,
      ]),
    })),
    ...digestEditions.map((edition) => ({
      title: edition.title,
      type: "Published Weekly Roar edition",
      details: "Weekly Digest",
      description: edition.intro || edition.body || "Digest introduction not supplied.",
      action: "Read Edition",
      href: getDigestHref(edition),
      fields: searchFields(edition, [
        edition.title, edition.intro, edition.body,
        ...getDigestHighlights(edition).map((highlight) =>
          typeof highlight === "string"
            ? highlight
            : `${highlight.title || ""} ${highlight.summary || ""} ${highlight.text || ""}`,
        ),
        ...getDigestSources(edition).map((source) => `${source.label} ${source.url}`),
        ...getDigestProjects(edition).map((project) => project.name),
      ]),
    })),
  ];

  return records.filter((record) =>
    record.title && record.fields.some((field) => field.includes(normalizedQuery)),
  );
}

function globalSearchMarkup(id, dialog = false) {
  return `
    <form class="global-search-form${dialog ? " is-dialog-search" : ""}" role="search" data-global-search-form>
      <label class="visually-hidden" for="${id}">Search projects, creators, resources, and ecosystem updates</label>
      <div class="global-search-control">
        <svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="10.8" cy="10.8" r="6.8"></circle><path d="m16 16 5 5"></path></svg>
        <input
          id="${id}"
          class="global-search-input"
          type="search"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded="false"
          aria-controls="${id}-suggestions"
          autocomplete="off"
          placeholder="Search projects, creators, resources, and ecosystem updates..."
          value="${escapeHtml(searchTerm)}"
          data-global-search-input
        />
        <button class="global-search-submit" type="submit">Search</button>
      </div>
      <ul class="global-search-suggestions" id="${id}-suggestions" role="listbox" aria-label="Search suggestions" hidden></ul>
      <p class="global-search-empty" data-global-search-empty role="status" hidden></p>
    </form>
  `;
}

function renderGlobalSearchResults(input, suggestions, emptyMessage) {
  const query = input.value.trim();
  input.removeAttribute("aria-activedescendant");
  input.dataset.activeIndex = "-1";
  if (!query) {
    suggestions.replaceChildren();
    suggestions.hidden = true;
    emptyMessage.hidden = true;
    input.setAttribute("aria-expanded", "false");
    return;
  }

  const records = getGlobalSearchRecords(query).slice(0, 6);
  if (!records.length) {
    suggestions.replaceChildren();
    suggestions.hidden = true;
    emptyMessage.textContent = "No matching published records. Creator and update entries will appear here only after they are supplied and reviewed.";
    emptyMessage.hidden = false;
    input.setAttribute("aria-expanded", "false");
    return;
  }

  emptyMessage.hidden = true;
  suggestions.innerHTML = records.map((record, index) => `
    <li class="global-search-option" role="option" aria-selected="false" tabindex="-1" id="${input.id}-option-${index}" data-search-href="${escapeHtml(record.href)}">
      <span class="global-search-option-title">${escapeHtml(record.title)}</span>
      <span class="global-search-option-meta">${escapeHtml(record.type)} · ${escapeHtml(record.details)}</span>
    </li>
  `).join("");
  suggestions.hidden = false;
  input.setAttribute("aria-expanded", "true");
}

function syncGlobalSearchInputs(sourceInput) {
  app.querySelectorAll(".search-input").forEach((input) => {
    if (input !== sourceInput) input.value = searchTerm;
  });
  app.querySelectorAll("[data-global-search-input]").forEach((input) => {
    if (input !== sourceInput) input.value = searchTerm;
    renderGlobalSearchResults(
      input,
      app.querySelector(`#${CSS.escape(input.getAttribute("aria-controls"))}`),
      input.closest("[data-global-search-form]").querySelector("[data-global-search-empty]"),
    );
  });
}

function renderAllSearchResults() {
  app.querySelectorAll("[data-global-search-input]").forEach((input) => {
    renderGlobalSearchResults(
      input,
      app.querySelector(`#${CSS.escape(input.getAttribute("aria-controls"))}`),
      input.closest("[data-global-search-form]").querySelector("[data-global-search-empty]"),
    );
  });
  renderDirectoryResults();
}

function goToGlobalSearch(input, closeDialog) {
  searchTerm = input.value.trim();
  activeDomain = "All";
  activeCategory = "all";
  activeSort = "seed";
  if (closeDialog) closeDialog();
  const query = searchTerm ? `?q=${encodeURIComponent(searchTerm)}` : "";
  window.location.hash = `#/search${query}`;
}

function bindGlobalSearchInputs(root = app, closeDialog = null) {
  root.querySelectorAll("[data-global-search-input]").forEach((input) => {
    const suggestions = root.querySelector(`#${CSS.escape(input.getAttribute("aria-controls"))}`);
    const emptyMessage = input.closest("[data-global-search-form]").querySelector("[data-global-search-empty]");

    input.addEventListener("input", () => {
      searchTerm = input.value;
      input.dataset.activeIndex = "-1";
      syncGlobalSearchInputs(input);
      renderAllSearchResults();
    });

    input.addEventListener("keydown", (event) => {
      const options = [...suggestions.querySelectorAll('[role="option"]')];
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        if (!options.length) return;
        event.preventDefault();
        const direction = event.key === "ArrowDown" ? 1 : -1;
        const activeIndex = Number(input.dataset.activeIndex);
        const nextIndex = activeIndex < 0
          ? (direction > 0 ? 0 : options.length - 1)
          : (activeIndex + direction + options.length) % options.length;
        input.dataset.activeIndex = String(nextIndex);
        options.forEach((option, index) => {
          option.setAttribute("aria-selected", String(index === nextIndex));
          option.classList.toggle("is-active", index === nextIndex);
        });
        input.setAttribute("aria-activedescendant", options[nextIndex].id);
      } else if (event.key === "Enter" && Number(input.dataset.activeIndex) >= 0) {
        event.preventDefault();
        options[Number(input.dataset.activeIndex)]?.click();
      } else if (event.key === "Escape" && !closeDialog) {
        searchTerm = "";
        input.value = "";
        syncGlobalSearchInputs(input);
        renderAllSearchResults();
      }
    });

    input.closest("[data-global-search-form]").addEventListener("submit", (event) => {
      event.preventDefault();
      goToGlobalSearch(input, closeDialog);
    });

    suggestions.addEventListener("click", (event) => {
      const option = event.target.closest("[data-search-href]");
      if (!option) return;
      event.preventDefault();
      const href = option.dataset.searchHref;
      if (closeDialog) closeDialog();
      window.location.hash = href;
    });
  });
}

function bindGlobalSearchTriggers() {
  app.querySelectorAll("[data-open-global-search]").forEach((button) => {
    button.addEventListener("click", openGlobalSearch);
  });
}

function openGlobalSearch() {
  if (app.querySelector("[data-global-search-dialog]")) return;
  const previouslyFocused = document.activeElement;
  const previousBodyOverflow = document.body.style.overflow;
  const backdrop = document.createElement("div");
  backdrop.className = "global-search-backdrop";
  backdrop.dataset.globalSearchDialog = "";
  backdrop.innerHTML = `
    <section class="global-search-dialog" role="dialog" aria-modal="true" aria-labelledby="global-search-title">
      <div class="global-search-dialog-header">
        <div>
          <p class="eyebrow">PridePulse discovery</p>
          <h2 id="global-search-title">Search the ecosystem</h2>
        </div>
        <button class="icon-button" type="button" data-close-global-search aria-label="Close search">✕</button>
      </div>
      ${globalSearchMarkup("global-search-dialog-input", true)}
    </section>
  `;
  app.appendChild(backdrop);
  document.body.style.overflow = "hidden";

  const dialog = backdrop.querySelector(".global-search-dialog");
  let removeKeyboardHandler = () => {};
  const close = () => {
    if (!backdrop.isConnected) return;
    removeKeyboardHandler();
    backdrop.remove();
    document.body.style.overflow = previousBodyOverflow;
    if (previouslyFocused && previouslyFocused.isConnected) previouslyFocused.focus();
  };
  removeKeyboardHandler = bindDialogKeyboard(dialog, close);
  backdrop.querySelector("[data-close-global-search]").addEventListener("click", close);
  backdrop.addEventListener("click", (event) => {
    if (event.target === backdrop) close();
  });
  bindGlobalSearchInputs(backdrop, close);
  const input = backdrop.querySelector("[data-global-search-input]");
  renderGlobalSearchResults(
    input,
    backdrop.querySelector(`#${CSS.escape(input.getAttribute("aria-controls"))}`),
    input.closest("[data-global-search-form]").querySelector("[data-global-search-empty]"),
  );
  input.focus();
}

function bindDialogKeyboard(dialog, close) {
  const handleKeydown = (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      close();
      return;
    }
    if (event.key !== "Tab") return;
    const focusable = [...dialog.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
    )].filter((element) => element.getClientRects().length > 0);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) {
      event.preventDefault();
      first.focus();
    }
  };
  document.addEventListener("keydown", handleKeydown);
  return () => document.removeEventListener("keydown", handleKeydown);
}

function homeRoute() {
  layout(`
    <section class="hero">
      <div class="container hero-inner">
        <div class="hero-content">
          <p class="eyebrow">Independent community platform</p>
          <h1>Beyond the Roar. Lots to Discover.</h1>
          <p class="hero-copy">Explore approved ecosystem resources and community discoveries around Loaded Lions—independently curated, with no official affiliation implied.</p>
          <div class="hero-actions">
            <a class="button button-primary" href="#/explore">Explore Ecosystem</a>
            <button class="button button-secondary" type="button" data-open-submission>Submit a Project</button>
          </div>
          <div class="hero-global-search">${globalSearchMarkup("home-global-search")}</div>
        </div>
        <div class="hero-visual" aria-hidden="true">
          <span class="hero-pulse"></span>
          <img src="${assetUrl("assets/lion-p-icon.png")}" alt="" />
        </div>
      </div>
    </section>
    <section class="section">
      <div class="container quick-discovery">
        <div class="section-heading">
          <div>
            <p class="eyebrow">Find your next path</p>
            <h2>Quick discovery</h2>
          </div>
        </div>
        <nav class="quick-category-grid" aria-label="Quick discovery categories">
          ${quickCategories.map((category) => `
            <a class="quick-category-card" href="${category.href}">
              <span class="quick-category-icon" aria-hidden="true">${category.icon}</span>
              <span>${category.label}</span>
            </a>
          `).join("")}
        </nav>
      </div>
    </section>
    <section class="section featured-section">
      <div class="container">
        <div class="section-heading">
          <div>
            <p class="eyebrow">Reviewed directory</p>
            <h2>Featured Projects</h2>
          </div>
        </div>
        ${projects.some((project) => project.is_featured === true)
          ? `<div class="project-grid">${projects.filter((project) => project.is_featured === true).map(projectCard).join("")}</div>`
          : `<p class="empty-state">No featured projects have been designated in the approved records yet.</p>`}
      </div>
    </section>
    <section class="section">
      <div class="container">
        <div class="section-heading">
          <div>
            <p class="eyebrow">Approved records</p>
            <h2>Explore the Ecosystem</h2>
          </div>
          <a class="project-card-link" href="#/explore">View all</a>
        </div>
        <div data-directory data-limit="6">${directoryMarkup(6)}</div>
      </div>
    </section>
    <section class="section home-feature-section">
      <div class="container">
        <div class="section-heading">
          <div>
            <p class="eyebrow">Source-backed updates</p>
            <h2>Ecosystem Pulse</h2>
          </div>
          <a class="project-card-link" href="#/updates">All updates</a>
        </div>
        ${ecosystemPulseMarkup(3)}
      </div>
    </section>
    <section class="section home-feature-section">
      <div class="container">
        <div class="section-heading">
          <div>
            <p class="eyebrow">People building with the community</p>
            <h2>Behind the Pride</h2>
          </div>
          <a class="project-card-link" href="#/creators">All spotlights</a>
        </div>
        ${creatorSpotlightMarkup(3)}
      </div>
    </section>
    <section class="section home-feature-section">
      <div class="container">
        ${weeklyRoarFeatureMarkup()}
      </div>
    </section>
  `);
  bindDirectory();
}

function directoryRoute() {
  layout(`
    <header class="page-header">
      <div class="container">
        <p class="eyebrow">Explore</p>
        <h1>Directory</h1>
        <p class="page-header-copy">Search approved ecosystem resources by name or supplied source domain.</p>
      </div>
    </header>
    <section class="section">
      <div class="container" data-directory>${directoryMarkup()}</div>
    </section>
  `);
  bindDirectory();
}

function searchRoute(query) {
  const searchQuery = query.trim();
  const records = searchQuery ? getGlobalSearchRecords(searchQuery) : [];
  const results = records.length
    ? `<div class="project-grid">${records.map((record) => `
        <article class="project-card">
          <p class="eyebrow">${escapeHtml(record.type)}</p>
          <h2><a class="project-card-link" href="${escapeHtml(record.href)}">${escapeHtml(record.title)}</a></h2>
          <p class="project-card-category">${escapeHtml(record.details)}</p>
          <p class="project-card-description">${escapeHtml(record.description)}</p>
          <a class="project-card-action" href="${escapeHtml(record.href)}">${escapeHtml(record.action)}</a>
        </article>
      `).join("")}</div>`
    : `<div class="empty-state">
        <p>${searchQuery
          ? "No published projects, creators, or updates match this search."
          : "Enter a search term to find approved projects and published community records."}</p>
        <a class="button button-secondary" href="#/explore">Browse approved projects</a>
      </div>`;

  layout(`
    <header class="page-header">
      <div class="container">
        <p class="eyebrow">Global search</p>
        <h1>Search results</h1>
        <p class="page-header-copy">${searchQuery
          ? `Results for “${escapeHtml(searchQuery)}”`
          : "Search projects, creators, resources, and ecosystem updates."}</p>
      </div>
    </header>
    <section class="section">
      <div class="container">
        ${searchQuery ? `<p class="visually-hidden" role="status" aria-live="polite">${records.length} matching published record${records.length === 1 ? "" : "s"}.</p>` : ""}
        ${results}
      </div>
    </section>
  `);
}

function projectDetailRoute(slug) {
  const project = projects.find((item) => item.slug === slug);
  if (!project) {
    notFoundRoute();
    return;
  }
  const tags = Array.isArray(project.tags) ? project.tags.filter(Boolean) : [];
  const verificationDate = project.verified_at || project.verification_date;
  const sourceUrl = getSafeExternalUrl(project.website_url);

  layout(`
    <header class="page-header">
      <div class="container">
        <p class="eyebrow">Approved project</p>
        <h1>${escapeHtml(project.name)}</h1>
      </div>
    </header>
    <section class="section">
      <div class="container detail-grid">
        <article class="content-panel">
          <h2>Overview</h2>
          <p>${escapeHtml(project.summary || project.description || "No project description has been supplied yet.")}</p>
          <p><strong>Category:</strong> ${escapeHtml(project.category || "Not supplied")}</p>
          <h3>Tags</h3>
          ${tags.length
            ? `<ul>${tags.map((tag) => `<li>${escapeHtml(tag)}</li>`).join("")}</ul>`
            : `<p>Tags have not been supplied.</p>`}
        </article>
        <aside class="content-panel">
          <h2>Source</h2>
          <p>Source links are listed for discovery; they do not imply affiliation or endorsement.</p>
          <p><strong>Domain:</strong> ${escapeHtml(getDomain(project.website_url))}</p>
          <p><strong>Approval status:</strong> ${escapeHtml(project.approval_status)}</p>
          <p><strong>Verification status:</strong> ${escapeHtml(project.verification_status)}</p>
          <p class="verification-disclosure">These statuses reflect the supplied approved seed data. “Verified” does not mean officially endorsed by Crypto.com or Loaded Lions.</p>
          ${verificationDate ? `<p><strong>Verified date:</strong> ${escapeHtml(verificationDate)}</p>` : ""}
          ${project.approval_date ? `<p><strong>Approval date:</strong> ${escapeHtml(project.approval_date)}</p>` : ""}
          ${sourceUrl
            ? `<a class="button button-primary" href="${escapeHtml(sourceUrl)}" target="_blank" rel="noopener noreferrer">Visit source</a>`
            : `<p class="project-card-source-unavailable">Source link unavailable.</p>`}
          <p class="project-attribution">Attribution: source address provided in PridePulse’s approved seed record.</p>
        </aside>
      </div>
    </section>
  `);
}

function simpleRoute(kind) {
  if (kind !== "/projects") {
    notFoundRoute();
    return;
  }
  layout(`
    <header class="page-header">
      <div class="container">
        <p class="eyebrow">Projects</p>
        <h1>Approved projects</h1>
        <p class="page-header-copy">Browse reviewed items from the current approved directory.</p>
      </div>
    </header>
    <section class="section">
      <div class="container">
        <div data-directory>${directoryMarkup()}</div>
      </div>
    </section>
  `);
  bindDirectory();
}

function updateCategoryFiltersMarkup() {
  const supplied = [...new Set(communityUpdates.map(getUpdateCategoryLabel))]
    .filter((category) => category !== "Category not supplied");
  const categories = [
    ...ecosystemUpdateCategories.filter((category) => supplied.includes(category)),
    ...supplied.filter((category) => !ecosystemUpdateCategories.includes(category)),
  ];
  return `
    <div class="filter-row update-category-filters" role="group" aria-label="Filter ecosystem updates by category">
      ${["All", ...categories].map((category) => `
        <button class="filter-chip ${activeUpdateCategory === category ? "is-active" : ""}" type="button" data-update-category="${escapeHtml(category)}" aria-pressed="${activeUpdateCategory === category}">
          ${escapeHtml(category)}
        </button>
      `).join("")}
    </div>
  `;
}

function communityUpdateResultsMarkup() {
  const matching = communityUpdates.filter((update) =>
    activeUpdateCategory === "All" || getUpdateCategoryLabel(update) === activeUpdateCategory,
  );
  if (!matching.length) {
    return `<div class="empty-state"><p>No published ecosystem updates match this category.</p><button class="button button-secondary" type="button" data-reset-update-category>Show all updates</button></div>`;
  }
  return `<div class="project-grid">${matching.map(updateCard).join("")}</div>`;
}

function communityUpdatesRoute() {
  activeUpdateCategory = "All";
  layout(`
    <header class="page-header">
      <div class="container">
        <p class="eyebrow">Ecosystem Pulse</p>
        <h1>Ecosystem Updates</h1>
        <p class="page-header-copy">Source-linked developments appear here only after human review and publication.</p>
      </div>
    </header>
    <section class="section">
      <div class="container">
        ${communityUpdates.length
          ? `${updateCategoryFiltersMarkup()}<div data-update-results>${communityUpdateResultsMarkup()}</div>`
          : `<div class="empty-state"><p>No approved ecosystem updates are published yet.</p><p>Updates will appear after a human reviewer confirms the source, content, and publication permission.</p></div>`}
      </div>
    </section>
  `);
  app.querySelectorAll("[data-update-category]").forEach((button) => {
    button.addEventListener("click", () => {
      activeUpdateCategory = button.dataset.updateCategory;
      app.querySelectorAll("[data-update-category]").forEach((filter) => {
        const isActive = filter.dataset.updateCategory === activeUpdateCategory;
        filter.classList.toggle("is-active", isActive);
        filter.setAttribute("aria-pressed", String(isActive));
      });
      renderCommunityUpdateResults();
    });
  });
  app.querySelector("[data-reset-update-category]")?.addEventListener("click", () => {
    activeUpdateCategory = "All";
    communityUpdatesRoute();
  });
}

function renderCommunityUpdateResults() {
  const results = app.querySelector("[data-update-results]");
  if (!results) return;
  results.innerHTML = communityUpdateResultsMarkup();
  app.querySelector("[data-reset-update-category]")?.addEventListener("click", () => {
    activeUpdateCategory = "All";
    communityUpdatesRoute();
  });
}

function creatorSpotlightMarkup(limit = null) {
  if (!creators.length) {
    return `<div class="empty-state"><p>No consented creator spotlights are published yet.</p><p>Profiles are shown only with explicit permission, human review, and source attribution.</p></div>`;
  }
  const shown = limit ? creators.slice(0, limit) : creators;
  return `<div class="project-grid">${shown.map(creatorCard).join("")}</div>`;
}

function creatorsRoute() {
  layout(`
    <header class="page-header">
      <div class="container">
        <p class="eyebrow">Behind the Pride</p>
        <h1>Creators &amp; Builders</h1>
        <p class="page-header-copy">Community spotlights feature only public or explicitly permitted profiles, with source attribution.</p>
      </div>
    </header>
    <section class="section">
      <div class="container">${creatorSpotlightMarkup()}</div>
    </section>
  `);
}

function digestEditionCard(edition) {
  const date = getDigestDate(edition);
  const href = getDigestHref(edition);
  return `
    <article class="project-card digest-edition-card">
      <p class="eyebrow">The Weekly Roar</p>
      <h2><a class="project-card-link" href="${escapeHtml(href)}">${escapeHtml(edition.title)}</a></h2>
      ${date ? `<p class="project-card-date"><time>${escapeHtml(date)}</time></p>` : ""}
      <p class="project-card-description">${escapeHtml(edition.intro || "Edition introduction not supplied.")}</p>
      <p class="editorial-statement">AI-assisted. Human-reviewed. Source-backed.</p>
      <a class="project-card-action" href="${escapeHtml(href)}">Read edition</a>
    </article>
  `;
}

function digestHighlightsMarkup(edition, limit = null) {
  const highlights = getDigestHighlights(edition);
  const shown = limit ? highlights.slice(0, limit) : highlights;
  if (!shown.length) return `<p class="project-card-missing-meta">Highlights have not been supplied for this edition.</p>`;
  return `
    <ul class="digest-highlights">
      ${shown.map((highlight) => {
        const text = getDigestHighlightText(highlight);
        const url = typeof highlight === "object"
          ? getSafeExternalUrl(highlight.source_url || highlight.url)
          : "";
        return `<li>${escapeHtml(text)}${url ? ` <a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">Source</a>` : ""}</li>`;
      }).join("")}
    </ul>
  `;
}

function weeklyRoarFeatureMarkup() {
  const edition = getOrderedDigestEditions()[0];
  if (!edition) {
    return `
      <div class="section-heading">
        <div>
          <p class="eyebrow">Weekly Digest</p>
          <h2>The Weekly Roar</h2>
        </div>
        <a class="project-card-link" href="#/digest">Digest archive</a>
      </div>
      <p class="weekly-roar-tagline">Everything happening across the Pride, curated into one weekly digest.</p>
      <p class="editorial-statement">AI-assisted. Human-reviewed. Source-backed.</p>
      <div class="empty-state"><p>No human-reviewed Weekly Roar edition has been published yet. Drafts remain hidden until a reviewer approves them.</p></div>
    `;
  }
  const date = getDigestDate(edition);
  const sources = getDigestSources(edition);
  const relatedProjects = getDigestProjects(edition);
  return `
    <div class="section-heading">
      <div>
        <p class="eyebrow">Weekly Digest</p>
        <h2>The Weekly Roar</h2>
      </div>
      <a class="project-card-link" href="#/digest">Digest archive</a>
    </div>
    <p class="weekly-roar-tagline">Everything happening across the Pride, curated into one weekly digest.</p>
    <article class="content-panel weekly-roar-feature">
      <h3><a class="project-card-link" href="${escapeHtml(getDigestHref(edition))}">${escapeHtml(edition.title)}</a></h3>
      ${date ? `<p class="project-card-date"><time>${escapeHtml(date)}</time></p>` : ""}
      <p>${escapeHtml(edition.intro || "Edition introduction not supplied.")}</p>
      ${digestHighlightsMarkup(edition, 3)}
      ${sources.length
        ? `<p class="digest-feature-sources"><strong>Sources:</strong> ${sources.map((source) => `<a href="${escapeHtml(source.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(source.label)}</a>`).join(" · ")}</p>`
        : ""}
      ${relatedProjects.length
        ? `<p class="digest-feature-projects"><strong>Related projects:</strong> ${relatedProjects.map((project) => `<a href="#/projects/${encodeURIComponent(project.slug)}">${escapeHtml(project.name)}</a>`).join(", ")}</p>`
        : ""}
      <p class="editorial-statement">AI-assisted. Human-reviewed. Source-backed.</p>
      <a class="button button-primary" href="${escapeHtml(getDigestHref(edition))}">Read The Weekly Roar</a>
    </article>
  `;
}

function weeklyDigestRoute() {
  const editions = getOrderedDigestEditions();
  layout(`
    <header class="page-header">
      <div class="container">
        <p class="eyebrow">Weekly Digest</p>
        <h1>The Weekly Roar</h1>
        <p class="page-header-copy">Everything happening across the Pride, curated into one weekly digest.</p>
        <p class="editorial-statement">AI-assisted. Human-reviewed. Source-backed.</p>
      </div>
    </header>
    <section class="section">
      <div class="container digest-archive">
        <h2>Digest archive</h2>
        ${editions.length
          ? `<div class="project-grid">${editions.map(digestEditionCard).join("")}</div>`
          : `<div class="empty-state"><p>No reviewed Weekly Roar edition is published yet.</p><p>AI-assisted drafts are not public until a human reviewer approves the content and its sources.</p></div>`}
      </div>
    </section>
  `);
}

function digestEditionRoute(editionKey) {
  const edition = getDigestEdition(editionKey);
  if (!edition) {
    notFoundRoute();
    return;
  }
  const date = getDigestDate(edition);
  const editions = getOrderedDigestEditions();
  const index = editions.indexOf(edition);
  const newer = index > 0 ? editions[index - 1] : null;
  const older = index >= 0 && index < editions.length - 1 ? editions[index + 1] : null;
  const sources = getDigestSources(edition);
  const relatedProjects = getDigestProjects(edition);
  layout(`
    <header class="page-header">
      <div class="container">
        <p class="eyebrow">The Weekly Roar</p>
        <h1>${escapeHtml(edition.title)}</h1>
        ${date ? `<p class="page-header-copy"><time>${escapeHtml(date)}</time></p>` : ""}
        ${edition.period_start || edition.period_end
          ? `<p class="page-header-copy">Coverage period: ${escapeHtml(edition.period_start || "Not supplied")} – ${escapeHtml(edition.period_end || "Not supplied")}</p>`
          : ""}
        <p class="editorial-statement">AI-assisted. Human-reviewed. Source-backed.</p>
      </div>
    </header>
    <section class="section">
      <div class="container digest-detail">
        <article class="content-panel">
          <h2>Introduction</h2>
          <p>${escapeHtml(edition.intro || "Introduction not supplied.")}</p>
          ${edition.body ? `<div class="digest-body">${escapeHtml(edition.body)}</div>` : ""}
          <h2>Highlights</h2>
          ${digestHighlightsMarkup(edition)}
          <h2>Source references</h2>
          ${sources.length
            ? `<ul class="digest-sources">${sources.map((source) => `<li><a href="${escapeHtml(source.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(source.label)}</a></li>`).join("")}</ul>`
            : `<p>Source references have not been supplied.</p>`}
          <h2>Related approved projects</h2>
          ${relatedProjects.length
            ? `<ul class="digest-related-projects">${relatedProjects.map((project) => `<li><a href="#/projects/${encodeURIComponent(project.slug)}">${escapeHtml(project.name)}</a></li>`).join("")}</ul>`
            : `<p>No related approved projects are listed for this edition.</p>`}
        </article>
        <nav class="digest-edition-navigation" aria-label="Digest edition navigation">
          <a class="button button-secondary" href="#/digest">Back to archive</a>
          ${newer ? `<a class="digest-nav-link" href="${escapeHtml(getDigestHref(newer))}">Newer edition: ${escapeHtml(newer.title)}</a>` : ""}
          ${older ? `<a class="digest-nav-link" href="${escapeHtml(getDigestHref(older))}">Older edition: ${escapeHtml(older.title)}</a>` : ""}
        </nav>
      </div>
    </section>
  `);
}

function creatorCard(creator) {
  const name = creator.display_name || creator.name || "Creator";
  const image = getCreatorImage(creator);
  const category = creator.contribution_category || creator.category || "Contribution category not supplied";
  const attribution = getCreatorAttribution(creator);
  const associatedProjects = getCreatorProjects(creator);
  const socialLinks = getCreatorSocialLinks(creator);
  const href = `#/creators/${encodeURIComponent(creator.slug)}`;
  return `
    <article class="project-card creator-card">
      <div class="creator-card-heading">
        ${image
          ? `<img class="creator-image" src="${escapeHtml(image)}" alt="Approved portrait of ${escapeHtml(name)}" loading="lazy" decoding="async" />`
          : `<span class="creator-image-fallback" aria-hidden="true">${categoryArtwork[getCategoryKey(category)]}</span>`}
        <div>
          <p class="project-card-category">${escapeHtml(category)}</p>
          <h2><a class="project-card-link" href="${escapeHtml(href)}">${escapeHtml(name)}</a></h2>
        </div>
      </div>
      <p class="project-card-description">${escapeHtml(creator.bio || creator.description || "Creator profile description not supplied.")}</p>
      ${associatedProjects.length
        ? `<p class="creator-associated-projects"><strong>Associated projects:</strong> ${associatedProjects.map((project) => `<a href="#/projects/${encodeURIComponent(project.slug)}">${escapeHtml(project.name)}</a>`).join(", ")}</p>`
        : ""}
      ${socialLinksMarkup(socialLinks)}
      ${attribution ? `<p class="project-attribution">Source attribution: ${attribution.url
        ? `<a href="${escapeHtml(attribution.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(attribution.label)}</a>`
        : escapeHtml(attribution.label)}</p>` : ""}
      <a class="project-card-action" href="${escapeHtml(href)}">View Profile</a>
    </article>
  `;
}

function socialLinksMarkup(links) {
  if (!links.length) return "";
  return `<ul class="social-link-list" aria-label="Public social links">${links.map((link) =>
    `<li><a href="${escapeHtml(link.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(link.label)}</a></li>`,
  ).join("")}</ul>`;
}

function creatorDetailRoute(slug) {
  const creator = creators.find((item) => item.slug === slug);
  if (!creator) {
    notFoundRoute();
    return;
  }
  const name = creator.display_name || creator.name || "Creator";
  const category = creator.contribution_category || creator.category || "Contribution category not supplied";
  const profileUrl = getSafeExternalUrl(creator.website_url || creator.url);
  const image = getCreatorImage(creator);
  const attribution = getCreatorAttribution(creator);
  const associatedProjects = getCreatorProjects(creator);
  const socialLinks = getCreatorSocialLinks(creator);
  layout(`
    <header class="page-header">
      <div class="container"><p class="eyebrow">Behind the Pride</p><h1>${escapeHtml(name)}</h1></div>
    </header>
    <section class="section">
      <div class="container detail-grid">
        <article class="content-panel creator-profile">
          ${image ? `<img class="creator-detail-image" src="${escapeHtml(image)}" alt="Approved portrait of ${escapeHtml(name)}" />` : ""}
          <h2>About</h2>
          <p>${escapeHtml(creator.bio || creator.description || "Creator profile description not supplied.")}</p>
          <p><strong>Contribution:</strong> ${escapeHtml(category)}</p>
          <h2>Associated approved projects</h2>
          ${associatedProjects.length
            ? `<ul>${associatedProjects.map((project) => `<li><a href="#/projects/${encodeURIComponent(project.slug)}">${escapeHtml(project.name)}</a></li>`).join("")}</ul>`
            : `<p>No associated approved projects are listed.</p>`}
          <h2>Public social links</h2>
          ${socialLinks.length ? socialLinksMarkup(socialLinks) : `<p>No public social links have been supplied.</p>`}
        </article>
        <aside class="content-panel">
          <h2>Attribution</h2>
          ${attribution
            ? `<p>${attribution.url ? `<a href="${escapeHtml(attribution.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(attribution.label)}</a>` : escapeHtml(attribution.label)}</p>`
            : `<p>Source attribution not supplied.</p>`}
          ${profileUrl ? `<a class="button button-primary" href="${escapeHtml(profileUrl)}" target="_blank" rel="noopener noreferrer">Visit supplied profile</a>` : ""}
          <p class="verification-disclosure">This spotlight is published with recorded consent and human review. It does not imply official affiliation or endorsement.</p>
        </aside>
      </div>
    </section>
  `);
}

function updateCard(update) {
  const title = getUpdateTitle(update);
  const sourceUrl = getSafeExternalUrl(update.source_url || update.website_url);
  const image = getUpdateImage(update);
  const date = getUpdateDate(update);
  const relatedProjects = getUpdateProjects(update);
  return `
    <article class="project-card update-card">
      ${image ? `<img class="update-card-image" src="${escapeHtml(image)}" alt="Approved image for ${escapeHtml(title)}" loading="lazy" decoding="async" />` : ""}
      <p class="project-card-category">${escapeHtml(getUpdateCategoryLabel(update))}</p>
      <h2><a class="project-card-link" href="${escapeHtml(getUpdateHref(update))}">${escapeHtml(title)}</a></h2>
      <p class="project-card-description">${escapeHtml(update.summary || update.description || update.body || "Update description not supplied.")}</p>
      ${date ? `<p class="project-card-date"><time>${escapeHtml(date)}</time></p>` : ""}
      ${relatedProjects.length
        ? `<p class="creator-associated-projects"><strong>Related projects:</strong> ${relatedProjects.map((project) => `<a href="#/projects/${encodeURIComponent(project.slug)}">${escapeHtml(project.name)}</a>`).join(", ")}</p>`
        : ""}
      <div class="project-card-actions">
        <a class="project-card-action" href="${escapeHtml(getUpdateHref(update))}">Read More</a>
        <a class="project-card-source" href="${escapeHtml(sourceUrl)}" target="_blank" rel="noopener noreferrer">Source</a>
      </div>
    </article>
  `;
}

function ecosystemPulseMarkup(limit = null) {
  if (!communityUpdates.length) {
    return `<div class="empty-state"><p>No approved ecosystem updates are published yet.</p><p>Only source-linked developments that pass human review appear in this feed.</p></div>`;
  }
  const updates = limit ? communityUpdates.slice(0, limit) : communityUpdates;
  return `<div class="project-grid">${updates.map(updateCard).join("")}</div>`;
}

function updateDetailRoute(slug) {
  const update = communityUpdates.find((item) =>
    item.slug === slug ||
    item.id === slug ||
    (!item.slug && !item.id && (item.title || item.name) === slug),
  );
  if (!update) {
    notFoundRoute();
    return;
  }
  const sourceUrl = getSafeExternalUrl(update.source_url || update.website_url);
  const image = getUpdateImage(update);
  const relatedProjects = getUpdateProjects(update);
  const date = getUpdateDate(update);
  const title = getUpdateTitle(update);
  layout(`
    <header class="page-header">
      <div class="container">
        <p class="eyebrow">${escapeHtml(getUpdateCategoryLabel(update))}</p>
        <h1>${escapeHtml(title)}</h1>
        ${date ? `<p class="page-header-copy"><time>${escapeHtml(date)}</time></p>` : ""}
      </div>
    </header>
    <section class="section">
      <div class="container content-panel">
        ${image ? `<img class="update-detail-image" src="${escapeHtml(image)}" alt="Approved image for ${escapeHtml(title)}" />` : ""}
        <p>${escapeHtml(update.body || update.description || update.summary || "Update details not supplied.")}</p>
        ${relatedProjects.length
          ? `<h2>Related approved projects</h2><ul>${relatedProjects.map((project) => `<li><a href="#/projects/${encodeURIComponent(project.slug)}">${escapeHtml(project.name)}</a></li>`).join("")}</ul>`
          : ""}
        <p class="verification-disclosure">This update is published by PridePulse and does not imply official affiliation or endorsement.</p>
        ${sourceUrl ? `<a class="button button-primary" href="${escapeHtml(sourceUrl)}" target="_blank" rel="noopener noreferrer">Visit source</a>` : ""}
        <p><a href="#/updates">Back to Ecosystem Pulse</a></p>
      </div>
    </section>
  `);
}

function aboutRoute() {
  const capabilities = [
    { title: "Project Discovery", description: "A reviewed directory for discovering approved ecosystem projects and resources.", href: "#/explore", icon: "◈", featured: true },
    { title: "AI-Assisted Intelligence", description: "A developing editorial workflow for organizing source-backed information with human review.", href: "#/digest", icon: "✦", featured: true },
    { title: "Creator Discovery", description: "Consented creator spotlights with attribution and public links.", href: "#/creators", icon: "✧" },
    { title: "Ecosystem Updates", description: "Source-linked developments shown after human review.", href: "#/updates", icon: "↗" },
    { title: "Weekly Digest", description: "The Weekly Roar: a planned digest format for reviewed, source-backed highlights.", href: "#/digest", icon: "▤" },
    { title: "Community Spotlights", description: "A place for permitted community contributions and builder stories.", href: "#/creators", icon: "◉" },
    { title: "Project Submissions", description: "Share a project for consideration through the current local draft flow.", href: "#/explore", icon: "+" },
  ];
  const cohortProjects = [
    ["Wild Rally", "Racing Game"],
    ["NFT Hotel", "Social Game"],
    ["Pride Chronicles", "Card Game"],
    ["Mane Royale", "Battle Royale · Working Title"],
    ["ManeFrame", "Comic Series"],
    ["Kendt Band", "Music"],
    ["Pride Studio", "AI Film App"],
    ["PridePulse", "Community Hub"],
    ["Lion Summit", "Holder Summit"],
    ["RawrPod", "Hardware"],
  ];
  const audiences = [
    ["Holders", "Find projects, experiences, and community resources across the ecosystem."],
    ["Creators", "Make your work easier to discover and connect it with interested communities."],
    ["Developers & Builders", "Explore projects, share what you are building, and find adjacent ideas."],
    ["Newcomers", "Get a clearer starting point, with source links and plain-language context."],
    ["Community Members", "Follow reviewed developments and discover ways to participate."],
  ];
  const principles = [
    ["01", "Community First", "Build for the people who make the ecosystem meaningful."],
    ["02", "Discovery Without Barriers", "Keep information approachable and easy to explore."],
    ["03", "Accuracy Over Hype", "Prefer attributable sources and human review over unsupported claims."],
    ["04", "Creator Empowerment", "Respect contributor consent, attribution, and permission."],
    ["05", "Responsible AI", "Use AI as assistance, never as a replacement for human editorial judgment."],
    ["06", "Collaboration Over Competition", "Help people find the work builders are already doing."],
    ["07", "Independence & Transparency", "Be clear about our independent status, methods, and limitations."],
  ];
  const cohortNodes = [
    ["gaming", "Gaming", 150, 100, "Discover gaming projects and experiences."],
    ["music", "Music", 365, 72, "Find music and audio contributions."],
    ["art", "Art", 585, 100, "Explore art and creative projects."],
    ["entertainment", "Entertainment", 770, 186, "Explore entertainment across the community."],
    ["technology", "Technology", 660, 350, "Discover technology and tools."],
    ["creators", "Creators", 420, 390, "Meet creators who have opted into a spotlight."],
    ["community", "Community", 180, 335, "Find community activity and resources."],
    ["events", "Events", 70, 210, "Discover shared events and experiences."],
  ];

  layout(`
    <div class="about-page">
      <section class="about-hero" aria-labelledby="about-hero-title">
        <div class="container about-hero-inner">
          <div class="about-hero-copy">
            <p class="about-cohort-label">Loaded Lions Grants — Cohort 1</p>
            <h1 id="about-hero-title">Beyond the Roar.<br /><span>Lots to Discover.</span></h1>
            <p class="about-hero-description">PridePulse is an independent discovery platform being developed to connect the Loaded Lions ecosystem in one searchable hub. Our goal is to help people find projects, creators, and community developments, with source-backed information and human review.</p>
            <div class="about-hero-actions">
              <a class="button button-primary" href="#/explore">Explore the Ecosystem</a>
              <button class="button button-secondary" type="button" data-about-scroll="about-story">Discover Our Story</button>
            </div>
            <p class="about-hero-independence">Independent community platform · Not an official Crypto.com or Loaded Lions product</p>
          </div>
          <div class="about-hero-art" aria-label="PridePulse connects discovery across the community">
            <div class="about-orbit about-orbit-outer"></div>
            <div class="about-orbit about-orbit-inner"></div>
            <span class="about-orbit-line about-orbit-line-one"></span>
            <span class="about-orbit-line about-orbit-line-two"></span>
            <span class="about-orbit-line about-orbit-line-three"></span>
            <div class="about-hero-logo-node">
              <img src="${assetUrl("assets/pridepulse-header-logo.png")}" alt="PridePulse" />
            </div>
            <span class="about-orbit-tag about-tag-projects">Projects</span>
            <span class="about-orbit-tag about-tag-creators">Creators</span>
            <span class="about-orbit-tag about-tag-gaming">Gaming</span>
            <span class="about-orbit-tag about-tag-community">Community</span>
            <span class="about-orbit-tag about-tag-technology">Technology</span>
            <span class="about-orbit-tag about-tag-intelligence">Intelligence</span>
            <span class="about-node about-node-a"></span>
            <span class="about-node about-node-b"></span>
            <span class="about-node about-node-c"></span>
          </div>
        </div>
      </section>

      <section class="about-cohort-strip" aria-label="Loaded Lions Grants Cohort 1 recognition">
        <div class="container">
          <div class="about-cohort-metrics">
            <article><strong>01</strong><span>Inaugural Cohort</span></article>
            <article><strong>10</strong><span>Selected Projects</span></article>
            <article><strong>60</strong><span>Days to Build</span></article>
          </div>
          <p>Proudly selected for Loaded Lions Grants — Cohort 1. These figures describe the cohort and build window, not PridePulse platform usage.</p>
        </div>
      </section>

      <section class="section about-story" id="about-story" aria-labelledby="about-story-title">
        <div class="container about-story-layout">
          <div class="about-story-heading">
            <p class="eyebrow">Who We Are</p>
            <h2 id="about-story-title">More Than a Platform.<br /><span>A Gateway to the Pride.</span></h2>
          </div>
          <div class="about-story-copy">
            <p>Ideas, projects, creators, and community activity can be difficult to follow when discovery is scattered across many sources. PridePulse is being built to make that landscape easier to explore—without claiming ownership of the work or speaking on behalf of the community.</p>
            <p>Our role is to organize discovery, point back to sources, and give people a clearer path from curiosity to participation. Public records are gated by review; creator spotlights require consent and attribution.</p>
            <blockquote>Every great ecosystem deserves to be discovered.</blockquote>
          </div>
        </div>
        <div class="container about-discovery-flow" aria-label="Scattered projects, creator updates, and community activity lead to organized discovery through PridePulse">
          <div class="about-flow-items">
            <span>Scattered Projects</span><b aria-hidden="true">+</b><span>Creator Updates</span><b aria-hidden="true">+</b><span>Community Activity</span>
          </div>
          <span class="about-flow-arrow" aria-hidden="true">↓</span>
          <div class="about-flow-result"><span class="about-flow-mark">P</span><strong>PridePulse</strong><span aria-hidden="true">→</span><strong>Organized Discovery</strong></div>
        </div>
      </section>

      <section class="section about-mission-section" aria-labelledby="about-mission-title">
        <div class="container">
          <div class="about-section-heading">
            <p class="eyebrow">Why We Exist</p>
            <h2 id="about-mission-title">Mission, Vision &amp; Purpose</h2>
          </div>
          <div class="about-mission-grid">
            <article class="about-mission-card"><span class="about-card-index">01 / MISSION</span><h3>Make discovery easier.</h3><p>To make the Loaded Lions ecosystem easier to discover, understand, and participate in.</p></article>
            <article class="about-mission-card"><span class="about-card-index">02 / VISION</span><h3>Make innovation visible.</h3><p>To become a trusted discovery and intelligence hub where innovation is visible, creators are recognized, and everyone can participate.</p></article>
            <article class="about-mission-card"><span class="about-card-index">03 / PURPOSE</span><h3>Bridge the discovery gap.</h3><p>To bridge the gap between what the community is building and the people who want to discover it.</p></article>
          </div>
        </div>
      </section>

      <section class="section about-capabilities-section" aria-labelledby="about-capabilities-title">
        <div class="container">
          <div class="about-section-heading">
            <p class="eyebrow">What We Do</p>
            <h2 id="about-capabilities-title">A clearer path into the ecosystem.</h2>
            <p>Capabilities are being developed in stages. Published content remains subject to review and permission.</p>
          </div>
          <div class="about-capability-grid">
            ${capabilities.map((item, index) => `
              <article class="about-capability-card ${item.featured ? "is-featured" : ""}">
                <span class="about-capability-icon" aria-hidden="true">${item.icon}</span>
                <span class="about-card-index">0${index + 1}</span>
                <h3>${escapeHtml(item.title)}</h3>
                <p>${escapeHtml(item.description)}</p>
                <div class="about-capability-actions">
                  <a href="${item.href}">Explore <span aria-hidden="true">↗</span></a>
                  ${item.title === "Project Submissions" ? '<button type="button" data-open-submission>Submit a Project</button>' : ""}
                </div>
              </article>
            `).join("")}
          </div>
        </div>
      </section>

      <section class="section about-difference-section" aria-labelledby="about-difference-title">
        <div class="container">
          <div class="about-section-heading">
            <p class="eyebrow">The PridePulse Difference</p>
            <h2 id="about-difference-title">We Don't Just Build Within the Ecosystem.<br /><span>We Help People Discover It.</span></h2>
          </div>
          <div class="about-difference-grid">
            ${[
              ["01", "Ecosystem-Wide Discovery", "Bring projects, resources, and developments into a more navigable discovery experience."],
              ["02", "Creator Amplification", "Give consented creators a place to share their work with proper attribution."],
              ["03", "AI-Assisted Community Intelligence", "Use AI to support organizing and drafting; keep source checking and publication decisions with people."],
              ["04", "Discovery Beyond Social Media", "Make room for durable listings and source links alongside fast-moving social channels."],
              ["05", "Accessibility for Newcomers", "Offer an approachable starting point without assuming prior ecosystem knowledge."],
              ["06", "Growth Alongside the Ecosystem", "Evolve with the community and its builders rather than claiming to represent them."],
            ].map(([number, title, copy]) => `
              <article class="about-difference-item"><span>${number}</span><div><h3>${escapeHtml(title)}</h3><p>${escapeHtml(copy)}</p></div></article>
            `).join("")}
          </div>
          <p class="about-difference-closer">We are not here to compete with the builders. We are here to help the world discover what they are building.</p>
        </div>
      </section>

      <section class="section about-network-section" aria-labelledby="about-network-title">
        <div class="container">
          <div class="about-section-heading">
            <p class="eyebrow">One Ecosystem, Many Paths</p>
            <h2 id="about-network-title">An interconnected community.</h2>
            <p>Focus or hover a node to explore its place in the network.</p>
          </div>
          <div class="about-network-frame">
            <svg class="about-network-map" viewBox="0 0 840 440" role="group" aria-labelledby="about-network-svg-title about-network-svg-description">
              <title id="about-network-svg-title">PridePulse ecosystem discovery network</title>
              <desc id="about-network-svg-description">PridePulse is shown at the center, connected to gaming, music, art, entertainment, technology, creators, community, and events.</desc>
              <g class="about-network-edges" aria-hidden="true">
                ${cohortNodes.map(([id, , x, y]) => `<line class="about-network-edge" data-node="${id}" x1="420" y1="220" x2="${x}" y2="${y}" />`).join("")}
              </g>
              <g class="about-network-center">
                <circle cx="420" cy="220" r="68"></circle>
                <image href="${assetUrl("assets/lion-p-icon.png")}" x="387" y="187" width="66" height="66" />
                <text x="420" y="305" text-anchor="middle">PridePulse</text>
              </g>
              ${cohortNodes.map(([id, label, x, y, tip]) => `
                <g class="about-network-node" data-node="${id}" tabindex="0" role="img" aria-label="${escapeHtml(label)}: ${escapeHtml(tip)}">
                  <title>${escapeHtml(label)} — ${escapeHtml(tip)}</title>
                  <circle cx="${x}" cy="${y}" r="38"></circle>
                  <text x="${x}" y="${y + 4}" text-anchor="middle">${escapeHtml(label)}</text>
                </g>
              `).join("")}
            </svg>
            <p class="about-network-tooltip" data-network-tooltip role="status" aria-live="polite">Hover or keyboard-focus a node to highlight its connection and read a short explainer.</p>
          </div>
          <p class="about-network-caption">Connecting people with the projects, creators, and experiences shaping the Loaded Lions ecosystem.</p>
        </div>
      </section>

      <section class="section about-grants-section" aria-labelledby="about-grants-title">
        <div class="container">
          <div class="about-grants-copy">
            <p class="eyebrow">Our Journey</p>
            <h2 id="about-grants-title">Proudly Part of Cohort 1.</h2>
            <p>PridePulse was selected as one of 10 inaugural grantees in the Community Hub category of Loaded Lions Grants — Cohort 1. The grant recognizes this project’s place in the cohort; it does not make PridePulse an official Crypto.com or Loaded Lions product.</p>
          </div>
          <figure class="about-cohort-graphic">
            <div class="about-cohort-graphic-inner">
              <span class="about-graphic-overline">LOADED LIONS GRANTS</span>
              <span class="about-graphic-number">COHORT <strong>01</strong></span>
              <span class="about-graphic-rule"></span>
              <span class="about-graphic-wordmark">PRIDEPULSE</span>
              <span class="about-graphic-category">COMMUNITY HUB</span>
              <span class="about-graphic-caption">10 PROJECTS <i>·</i> 60 DAYS <i>·</i> ONE GROWING ECOSYSTEM</span>
            </div>
            <figcaption>10 Projects. 60 Days to Build. One Growing Ecosystem.</figcaption>
          </figure>
        </div>
      </section>

      <section class="section about-cohort-projects-section" aria-labelledby="about-cohort-projects-title">
        <div class="container">
          <div class="about-section-heading">
            <p class="eyebrow">Meet the Cohort</p>
            <h2 id="about-cohort-projects-title">Different Visions. Shared Ecosystem.<br /><span>Endless Possibilities.</span></h2>
          </div>
          <div class="about-cohort-grid">
            ${cohortProjects.map(([name, category]) => {
              const isPridePulse = name === "PridePulse";
              return `<article class="about-cohort-project ${isPridePulse ? "is-pridepulse" : ""}"${isPridePulse ? ' aria-current="true"' : ""}>
                ${isPridePulse ? '<span class="about-you-are-here">You Are Here</span>' : ""}
                <span class="about-project-monogram" aria-hidden="true">${escapeHtml(name.slice(0, 1))}</span>
                <h3>${escapeHtml(name)}</h3>
                <p>${escapeHtml(category)}</p>
              </article>`;
            }).join("")}
          </div>
          <p class="about-cohort-footnote">Cohort names and project categories are presented as supplied. Mane Royale is a working title.</p>
        </div>
      </section>

      <section class="section about-audience-section" aria-labelledby="about-audience-title">
        <div class="container">
          <div class="about-section-heading">
            <p class="eyebrow">Built for the Entire Pride</p>
            <h2 id="about-audience-title">Wherever You Are in Your Journey,<br /><span>There Is Something to Discover.</span></h2>
          </div>
          <div class="about-audience-grid">
            ${audiences.map(([title, copy], index) => `<article class="about-audience-card"><span>0${index + 1}</span><h3>${escapeHtml(title)}</h3><p>${escapeHtml(copy)}</p></article>`).join("")}
          </div>
        </div>
      </section>

      <section class="section about-principles-section" aria-labelledby="about-principles-title">
        <div class="container about-principles-layout">
          <div class="about-section-heading">
            <p class="eyebrow">Our Core Principles</p>
            <h2 id="about-principles-title">The principles behind the pulse.</h2>
          </div>
          <ol class="about-principles-list">
            ${principles.map(([number, title, copy]) => `<li><span class="about-principle-number">${number}</span><span class="about-principle-star" aria-hidden="true">✦</span><div><h3>${escapeHtml(title)}</h3><p>${escapeHtml(copy)}</p></div></li>`).join("")}
          </ol>
        </div>
      </section>

      <section class="section about-roadmap-section" aria-labelledby="about-roadmap-title">
        <div class="container">
          <div class="about-section-heading">
            <p class="eyebrow">The Road Ahead</p>
            <h2 id="about-roadmap-title">Building Today. Discovering Tomorrow.</h2>
            <p>A staged direction, not a promise of shipped features or dates.</p>
          </div>
          <div class="about-roadmap">
            <article class="about-roadmap-stage"><span class="about-stage-number">STAGE 01</span><h3>Foundation</h3><ul><li>Searchable directory</li><li>Creator discovery</li><li>Project submissions</li></ul></article>
            <article class="about-roadmap-stage"><span class="about-stage-number">STAGE 02</span><h3>Intelligence</h3><ul><li>Curated updates</li><li>AI-assisted weekly digest</li><li>Community spotlights</li><li>Platform analytics</li></ul></article>
            <article class="about-roadmap-stage"><span class="about-stage-number">STAGE 03</span><h3>Evolution</h3><ul><li>Personalized discovery</li><li>Enhanced community intelligence</li><li>Ecosystem integrations</li></ul></article>
          </div>
        </div>
      </section>

      <section class="section about-final-cta" aria-labelledby="about-cta-title">
        <div class="container about-final-cta-inner">
          <p class="eyebrow">Beyond the Roar. Lots to Discover.</p>
          <h2 id="about-cta-title">The Next Great Discovery Could Be Yours.</h2>
          <p>Explore what has been reviewed, meet consented creators, or share a project draft for consideration.</p>
          <div class="about-final-actions">
            <a class="button button-primary" href="#/explore">Explore Projects</a>
            <a class="button button-secondary" href="#/creators">Discover Creators</a>
            <button class="button button-secondary" type="button" data-open-submission>Submit a Project</button>
          </div>
        </div>
      </section>

      <section class="section about-disclaimer-section" aria-labelledby="about-disclaimer-title">
        <div class="container about-disclaimer-panel">
          <span class="about-disclaimer-mark" aria-hidden="true">i</span>
          <div>
            <p class="eyebrow">Independence &amp; Transparency</p>
            <h2 id="about-disclaimer-title">An independent community platform.</h2>
            <p>PridePulse is an independently operated community discovery and intelligence platform selected for Loaded Lions Grants — Cohort 1. Participation in the grant program does not make PridePulse an official Crypto.com or Loaded Lions product. References to Loaded Lions projects, intellectual property, and creative assets are subject to applicable licensing terms. PridePulse uses AI-assisted tools to support information discovery, organization, and content preparation, with human review intended to maintain accuracy and reliability.</p>
            <p class="about-disclaimer-plain">${escapeHtml(disclaimer)}</p>
          </div>
        </div>
      </section>
    </div>
  `);
  app.querySelector("[data-about-scroll]")?.addEventListener("click", (event) => {
    const target = document.getElementById(event.currentTarget.dataset.aboutScroll);
    target?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    target?.setAttribute("tabindex", "-1");
    target?.focus({ preventScroll: true });
  });
  const networkTooltip = app.querySelector("[data-network-tooltip]");
  const defaultNetworkTooltip = networkTooltip?.textContent || "";
  app.querySelectorAll(".about-network-node").forEach((node) => {
    const showDescription = () => {
      if (networkTooltip) networkTooltip.textContent = node.getAttribute("aria-label") || defaultNetworkTooltip;
    };
    const hideDescription = () => {
      if (networkTooltip && document.activeElement !== node && !node.matches(":hover")) {
        networkTooltip.textContent = defaultNetworkTooltip;
      }
    };
    node.addEventListener("focus", showDescription);
    node.addEventListener("pointerenter", showDescription);
    node.addEventListener("blur", hideDescription);
    node.addEventListener("pointerleave", hideDescription);
  });
}

function editorialPolicyRoute() {
  layout(`
    <header class="page-header">
      <div class="container">
        <p class="eyebrow">Editorial standards</p>
        <h1>Editorial Policy</h1>
        <p class="page-header-copy">${escapeHtml(disclaimer)}</p>
      </div>
    </header>
    <section class="section">
      <article class="container content-panel policy-content">
        <h2>Source-backed publication</h2>
        <p>Project, update, and digest records must include source material that a human reviewer can check. Public records are shown only when their review and publication flags are set; pending submissions and drafts stay out of public listings.</p>
        <h2>Human review and AI assistance</h2>
        <p>AI may assist with research or drafting, but AI output is not an editorial approval. A human reviewer must check the claims, references, wording, and publication decision before an AI-assisted digest can appear publicly.</p>
        <h2>People, permissions, and imagery</h2>
        <p>Creator spotlights require explicit consent to publish and source attribution. Images are displayed only when their permission or approval is recorded. Do not submit material you do not have permission to share.</p>
        <h2>Corrections</h2>
        <p>Correction guidance is available on the <a href="#/submission-guidelines">Submissions &amp; Corrections</a> page. No live correction intake channel is connected in this prototype.</p>
      </article>
    </section>
  `);
}

function verificationMethodologyRoute() {
  layout(`
    <header class="page-header">
      <div class="container">
        <p class="eyebrow">Verification</p>
        <h1>Verification Methodology</h1>
        <p class="page-header-copy">Verification describes the scope of a reviewed PridePulse listing; it is not an endorsement.</p>
      </div>
    </header>
    <section class="section">
      <article class="container content-panel policy-content">
        <h2>What the current status means</h2>
        <p>The current project seed carries the supplied “Approved” and “Verified” statuses. This prototype filters on those fields together with human-review and publication flags. It does not independently certify every claim made by a source.</p>
        <h2>What it does not guarantee</h2>
        <p>A PridePulse verification label does not guarantee a project’s safety, quality, legal status, ongoing availability, financial outcome, ownership, or affiliation with Crypto.com or the Loaded Lions team. A source link is not an endorsement.</p>
        <h2>Future editorial checks</h2>
        <p>Before new records are published, reviewers should retain the supporting source, confirm that it supports the stated claim, record the review decision, and request a correction or reject the record when evidence is insufficient. Re-checks and publication logs require live editorial tooling, which is not connected yet.</p>
        <h2>Wallet ownership</h2>
        <p>Cronos Loaded Lions wallet ownership verification is not implemented. No wallet verification or ownership claim should be inferred from a directory listing.</p>
      </article>
    </section>
  `);
}

function submissionGuidelinesRoute() {
  layout(`
    <header class="page-header">
      <div class="container">
        <p class="eyebrow">Community submissions</p>
        <h1>Building something for the Pride?</h1>
        <p class="page-header-copy">Share a project source and an accurate description for consideration. Submission never means automatic approval or publication.</p>
      </div>
    </header>
    <section class="section">
      <div class="container policy-link-grid">
        <article class="content-panel policy-content">
          <h2>Submission guidelines</h2>
          <ul>
            <li>Provide a working public source URL and factual project details.</li>
            <li>Include only images and social links you are permitted to share.</li>
            <li>Identify any claims that need context and provide sources for them.</li>
            <li>Do not include private keys, passwords, wallet signatures, or other secrets.</li>
          </ul>
          <h2>Manual review process</h2>
          <p>In the planned live workflow, submissions remain pending while an editor checks the source, accuracy, permissions, and relevance. An editor may approve, request changes, or reject an item. Only explicitly reviewed and published records can appear in the public directory.</p>
          <p><strong>Prototype limitation:</strong> the current form saves a draft in this browser only. It is not delivered to PridePulse or placed in a shared moderation queue.</p>
          <button class="button button-primary" type="button" data-open-submission>Save a Project Draft</button>
        </article>
        <article class="content-panel policy-content">
          <h2>Corrections</h2>
          <p>For a correction, prepare the PridePulse listing URL, the specific text to correct, and a public source that supports the change. Include permission details if the correction involves an image or creator information.</p>
          <p>No live correction intake channel is configured yet. Do not treat the local project draft form as a correction submission or assume that a message has been received.</p>
          <p>See the <a href="#/editorial-policy">Editorial Policy</a> and <a href="#/verification-methodology">Verification Methodology</a> for publication and status details.</p>
        </article>
      </div>
    </section>
  `);
}

function notFoundRoute() {
  layout(`
    <header class="page-header">
      <div class="container">
        <p class="eyebrow">404</p>
        <h1>Page not found</h1>
        <p class="page-header-copy"><a href="#/">Return home</a></p>
      </div>
    </header>
  `);
}

function openSubmissionModal() {
  if (app.querySelector("[data-submission-modal]")) return;

  const previouslyFocused = document.activeElement;
  const previousBodyOverflow = document.body.style.overflow;
  const backdrop = document.createElement("div");
  backdrop.className = "modal-backdrop";
  backdrop.dataset.submissionModal = "";
  backdrop.innerHTML = `
    <section class="modal" role="dialog" aria-modal="true" aria-labelledby="submission-title">
      <div class="modal-header">
        <div>
          <p class="eyebrow">Community submission</p>
          <h2 id="submission-title">Submit a Project</h2>
        </div>
        <button class="icon-button" type="button" data-close-submission aria-label="Close submission form">✕</button>
      </div>
      <p class="modal-note" id="submission-note">Demo only: submissions are saved in this browser and are not sent to PridePulse for review.</p>
      <form class="submission-form" data-submission-form>
        <div class="form-field">
          <label for="project-name">Project name</label>
          <input id="project-name" name="projectName" required />
        </div>
        <div class="form-field">
          <label for="project-url">Website or source URL</label>
          <input id="project-url" name="projectUrl" type="url" required />
        </div>
        <div class="form-field form-field-full">
          <label for="project-description">Description</label>
          <textarea id="project-description" name="description"></textarea>
        </div>
        <div class="form-actions">
          <button class="button button-primary" type="submit">Save draft locally</button>
          <button class="button button-secondary" type="button" data-close-submission>Cancel</button>
        </div>
        <p class="submission-error" data-submission-error role="alert" hidden></p>
      </form>
    </section>
  `;
  backdrop.querySelector(".modal").setAttribute("aria-describedby", "submission-note");
  app.appendChild(backdrop);
  document.body.style.overflow = "hidden";

  const modal = backdrop.querySelector(".modal");
  const close = () => {
    if (!backdrop.isConnected) return;
    document.removeEventListener("keydown", handleModalKeydown);
    backdrop.remove();
    document.body.style.overflow = previousBodyOverflow;
    if (previouslyFocused && typeof previouslyFocused.focus === "function" && previouslyFocused.isConnected) {
      previouslyFocused.focus();
    }
  };
  backdrop.querySelectorAll("[data-close-submission]").forEach((button) =>
    button.addEventListener("click", close),
  );
  backdrop.addEventListener("click", (event) => {
    if (event.target === backdrop) close();
  });
  function handleModalKeydown(event) {
    if (event.key === "Escape") {
      event.preventDefault();
      close();
      return;
    }
    if (event.key !== "Tab") return;

    const focusable = [...modal.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
    )].filter((element) => element.getClientRects().length > 0);
    if (!focusable.length) {
      event.preventDefault();
      modal.focus();
      return;
    }

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && (document.activeElement === first || !modal.contains(document.activeElement))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (document.activeElement === last || !modal.contains(document.activeElement))) {
      event.preventDefault();
      first.focus();
    }
  }
  document.addEventListener("keydown", handleModalKeydown);
  backdrop.querySelector("#project-name").focus();

  backdrop.querySelector("[data-submission-form]").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const websiteUrl = getSafeExternalUrl(form.get("projectUrl"));
    if (!websiteUrl) {
      const error = backdrop.querySelector("[data-submission-error]");
      error.textContent = "Enter a valid website URL that starts with http:// or https://.";
      error.hidden = false;
      return;
    }
    const pendingSubmission = {
      project_name: form.get("projectName"),
      website_url: websiteUrl,
      description: form.get("description"),
      review_status: "Pending Review",
      created_at: new Date().toISOString(),
    };
    try {
      const saved = localStorage.getItem("pridepulse_pending_submissions") || "[]";
      const existing = JSON.parse(saved);
      if (!Array.isArray(existing)) throw new Error("Stored submissions are not a list.");
      existing.push(pendingSubmission);
      localStorage.setItem("pridepulse_pending_submissions", JSON.stringify(existing));
    } catch {
      const error = backdrop.querySelector("[data-submission-error]");
      error.textContent = "This browser could not save the submission. Check browser storage settings and try again.";
      error.hidden = false;
      return;
    }

    event.currentTarget.replaceWith(`
      <div class="success-message" role="status">
        <h2>Saved in this browser</h2>
        <p>This demo has not sent your project to PridePulse or received it for review.</p>
        <button class="button button-primary" type="button" data-close-submission>Done</button>
      </div>
    `);
    backdrop.querySelector("[data-close-submission]").addEventListener("click", close);
    backdrop.querySelector(".success-message button").focus();
  });
}

function bindSubmissionTriggers() {
  app.querySelectorAll("[data-open-submission]").forEach((button) => {
    button.addEventListener("click", () => {
      const links = app.querySelector(".nav-links");
      const toggle = app.querySelector(".nav-toggle");
      if (links?.classList.contains("is-open")) {
        links.classList.remove("is-open");
        toggle?.setAttribute("aria-expanded", "false");
        toggle?.setAttribute("aria-label", "Open menu");
        const icon = toggle?.querySelector("span");
        if (icon) icon.textContent = "☰";
        toggle?.focus();
      }
      openSubmissionModal();
    });
  });
}

async function loadProjects() {
  projects = getPublishedProjects(approvedSeed);
  creators = getPublishedCreators(approvedSeed);
  communityUpdates = getPublishedUpdates(approvedSeed);
  digestEditions = getPublishedDigestEditions(approvedSeed);
}

function route(focusHeading = false) {
  const hash = window.location.hash || "#/";
  const [routePath, queryString = ""] = hash.split("?");
  const query = new URLSearchParams(queryString);
  if (isDirectoryRoute(previousHash) && !isDirectoryRoute(routePath)) {
    searchTerm = "";
    activeDomain = "All";
    activeCategory = "all";
    activeSort = "seed";
  }
  previousHash = hash;

  if (routePath === "#/" || routePath === "#") {
    searchTerm = "";
    activeDomain = "All";
    activeCategory = "all";
    activeSort = "seed";
    homeRoute();
  }
  else if (routePath === "#/search") {
    searchTerm = query.get("q") || "";
    searchRoute(searchTerm);
  }
  else if (routePath === "#/explore" || routePath === "#/projects") {
    searchTerm = query.get("q") || "";
    activeCategory = categoryFilters.some((category) => category.value === query.get("category"))
      ? query.get("category")
      : "all";
    activeDomain = "All";
    activeSort = "seed";
    if (routePath === "#/explore") directoryRoute();
    else simpleRoute("/projects");
  }
  else if (routePath.startsWith("#/projects/")) {
    try {
      projectDetailRoute(decodeURIComponent(routePath.slice("#/projects/".length)));
    } catch {
      notFoundRoute();
    }
  }
  else if (routePath === "#/creators") creatorsRoute();
  else if (routePath.startsWith("#/creators/")) {
    try {
      creatorDetailRoute(decodeURIComponent(routePath.slice("#/creators/".length)));
    } catch {
      notFoundRoute();
    }
  }
  else if (routePath === "#/updates") communityUpdatesRoute();
  else if (routePath.startsWith("#/updates/")) {
    try {
      updateDetailRoute(decodeURIComponent(routePath.slice("#/updates/".length)));
    } catch {
      notFoundRoute();
    }
  }
  else if (routePath === "#/digest") weeklyDigestRoute();
  else if (routePath.startsWith("#/digest/")) {
    try {
      digestEditionRoute(decodeURIComponent(routePath.slice("#/digest/".length)));
    } catch {
      notFoundRoute();
    }
  }
  else if (routePath === "#/about") aboutRoute();
  else if (routePath === "#/editorial-policy") editorialPolicyRoute();
  else if (routePath === "#/verification-methodology") verificationMethodologyRoute();
  else if (routePath === "#/submission-guidelines") submissionGuidelinesRoute();
  else notFoundRoute();
  window.scrollTo(0, 0);
  if (focusHeading) {
    const heading = app.querySelector("main h1");
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
  }
}

function isDirectoryRoute(hash) {
  const routePath = hash.split("?")[0];
  return routePath === "#/" || routePath === "#" || routePath === "#/explore" ||
    routePath === "#/projects" || routePath.startsWith("#/projects/");
}

window.addEventListener("hashchange", () => route(true));

app.innerHTML = `<p class="app-loading" role="status">Loading approved ecosystem records…</p>`;
loadProjects()
  .then(() => {
    route();
  }, (error) => {
    console.error("Could not load approved project seed.", error);
    layout(`
      <section class="section">
        <div class="container">
          <div class="empty-state" role="alert">The approved project directory could not be loaded.</div>
        </div>
      </section>
    `);
  });
