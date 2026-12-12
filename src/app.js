import "./styles.css";

const seedUrl = "/supabase/seed_approved_projects.json";
const defaultProjectLogo = "/assets/lion-p-icon.png";

const app = document.querySelector("#app");
const themeStorageKey = "pridepulse-theme";
let currentTheme = localStorage.getItem(themeStorageKey) === "light-purple"
  ? "light-purple"
  : "dark";

let projects = [];
let activeDomain = "All";
let searchTerm = "";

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
  return seed.approved_items.filter(
    (item) =>
      item.human_reviewed === true &&
      item.is_published === true &&
      item.approval_status === "Approved" &&
      item.verification_status === "Verified",
  );
}

function navLink(path, label) {
  const isActive = window.location.hash === path;
  return `<a class="nav-link ${isActive ? "is-active" : ""}" href="${path}">${label}</a>`;
}

function layout(content) {
  app.innerHTML = `
    <a class="skip-link" href="#main-content">Skip to content</a>
    <header class="site-header">
      <nav class="nav-shell" aria-label="Primary navigation">
        <a class="brand" href="#/" aria-label="PRIDEPULSE home">
          <img class="brand-logo" src="/assets/pridepulse-header-logo.png" alt="PRIDEPULSE" />
        </a>
        <div class="nav-links" id="nav-links">
          ${navLink("#/", "Home")}
          ${navLink("#/explore", "Explore")}
          ${navLink("#/projects", "Projects")}
          ${navLink("#/creators", "Creators")}
          ${navLink("#/updates", "Updates")}
          ${navLink("#/digest", "Weekly Digest")}
          ${navLink("#/about", "About")}
          <button class="button button-primary" type="button" data-open-submission>Submit a Project</button>
        </div>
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
    <main class="main-content" id="main-content">${content}</main>
    <footer class="site-footer">
      <div class="container footer-inner">
        <div class="footer-brand">
          <img class="footer-mark" src="/assets/pridepulse-logo.png" alt="PRIDEPULSE" />
        </div>
        <div class="footer-attribution">
          <p class="footer-disclaimer">${escapeHtml(disclaimer)}</p>
          <p class="footer-copyright">&copy; 2026 PridePulse</p>
        </div>
      </div>
    </footer>
  `;

  bindNavigation();
  bindSubmissionTriggers();
}

function bindNavigation() {
  const toggle = app.querySelector(".nav-toggle");
  const links = app.querySelector(".nav-links");
  const themeToggle = app.querySelector(".theme-toggle");

  themeToggle?.addEventListener("click", () => {
    currentTheme = currentTheme === "dark" ? "light-purple" : "dark";
    document.documentElement.dataset.theme = currentTheme;
    localStorage.setItem(themeStorageKey, currentTheme);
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

function projectCard(project) {
  const projectLogo = getProjectLogo(project.logo_url);
  return `
    <article class="project-card">
      <div class="project-card-heading">
        <div class="project-card-logo-slot">
          <img class="project-card-logo" src="${escapeHtml(projectLogo)}" alt="" loading="lazy" decoding="async" />
        </div>
        <div class="project-card-title">
          <h3><a class="project-card-link" href="#/projects/${encodeURIComponent(project.slug)}">${escapeHtml(project.name)}</a></h3>
          <div class="project-card-meta">
            <span class="status-pill">${escapeHtml(project.approval_status)}</span>
            <span class="status-pill">${escapeHtml(project.verification_status)}</span>
          </div>
        </div>
      </div>
      <a class="project-card-link" href="${escapeHtml(project.website_url)}" target="_blank" rel="noopener noreferrer">
        Visit source
      </a>
    </article>
  `;
}

function getProjectLogo(logoUrl) {
  if (typeof logoUrl !== "string" || !logoUrl.trim()) return defaultProjectLogo;

  try {
    const parsedUrl = new URL(logoUrl, window.location.origin);
    if (parsedUrl.protocol === "http:" || parsedUrl.protocol === "https:") {
      return parsedUrl.href;
    }
  } catch {
    return defaultProjectLogo;
  }

  return defaultProjectLogo;
}

function filteredProjects() {
  return projects.filter((project) => {
    const matchesSearch =
      !searchTerm ||
      project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      getDomain(project.website_url).toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDomain =
      activeDomain === "All" || getDomain(project.website_url) === activeDomain;
    return matchesSearch && matchesDomain;
  });
}

function directoryMarkup(limit = null) {
  const filtered = filteredProjects();
  const shown = limit ? filtered.slice(0, limit) : filtered;
  const domains = ["All", ...new Set(projects.map((project) => getDomain(project.website_url)))];

  return `
    <div class="directory-controls">
      <label>
        <span class="eyebrow">Search the approved directory</span>
        <input class="search-input" type="search" placeholder="Search project or source" value="${escapeHtml(searchTerm)}" />
      </label>
    </div>
    <div class="filter-row" aria-label="Filter by source domain">
      ${domains
        .map(
          (domain) =>
            `<button class="filter-chip ${domain === activeDomain ? "is-active" : ""}" type="button" data-domain="${escapeHtml(domain)}">${escapeHtml(domain)}</button>`,
        )
        .join("")}
    </div>
    ${shown.length ? `<div class="project-grid">${shown.map(projectCard).join("")}</div>` : `<div class="empty-state">No approved projects match this search.</div>`}
  `;
}

function bindDirectory() {
  app.querySelectorAll(".project-card-logo").forEach((image) => {
    image.addEventListener("error", () => {
      if (image.dataset.fallbackApplied) return;
      image.dataset.fallbackApplied = "true";
      image.src = defaultProjectLogo;
    });
  });

  const search = app.querySelector(".search-input");
  search?.addEventListener("input", (event) => {
    searchTerm = event.target.value;
    renderDirectoryResults();
  });

  app.querySelectorAll(".filter-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      activeDomain = chip.dataset.domain;
      renderDirectoryResults();
    });
  });
}

function renderDirectoryResults() {
  const mount = app.querySelector("[data-directory]");
  if (!mount) return;
  mount.innerHTML = directoryMarkup();
  bindDirectory();
}

function homeRoute() {
  layout(`
    <section class="hero">
      <div class="container hero-inner">
        <div>
          <p class="eyebrow">Independent community discovery</p>
          <h1>Beyond the Roar. Lots to Discover.</h1>
          <p class="hero-copy">Explore approved ecosystem resources, community updates, and projects around Loaded Lions.</p>
          <div class="hero-actions">
            <a class="button button-primary" href="#/explore">Explore</a>
            <button class="button button-secondary" type="button" data-open-submission>Submit a Project</button>
          </div>
        </div>
        <div class="hero-visual" aria-hidden="true">
          <span class="hero-pulse"></span>
          <img src="/assets/lion-p-icon.png" alt="" />
        </div>
      </div>
    </section>
    <section class="section">
      <div class="container">
        <div class="section-heading">
          <h2>Approved directory</h2>
          <a class="project-card-link" href="#/explore">View all</a>
        </div>
        <div data-directory>${directoryMarkup(6)}</div>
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

function projectDetailRoute(slug) {
  const project = projects.find((item) => item.slug === slug);
  if (!project) {
    notFoundRoute();
    return;
  }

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
          <p>Approved ecosystem resource from the PridePulse Content Pipeline.</p>
          <p>Visit the supplied external source for full information.</p>
        </article>
        <aside class="content-panel">
          <h2>Source</h2>
          <p><strong>Domain:</strong> ${escapeHtml(getDomain(project.website_url))}</p>
          <p><strong>Status:</strong> ${escapeHtml(project.approval_status)}</p>
          <p><strong>Verification:</strong> ${escapeHtml(project.verification_status)}</p>
          <p><strong>Approved:</strong> ${escapeHtml(project.approval_date)}</p>
          <a class="button button-primary" href="${escapeHtml(project.website_url)}" target="_blank" rel="noopener noreferrer">Visit source</a>
        </aside>
      </div>
    </section>
  `);
}

function simpleRoute(kind) {
  const pages = {
    "/projects": {
      eyebrow: "Projects",
      title: "Approved projects",
      copy: "Browse reviewed items from the current approved directory.",
    },
    "/creators": {
      eyebrow: "Creators",
      title: "Creators",
      copy: "Creator profiles will appear here only after they are supplied and human-reviewed.",
    },
    "/updates": {
      eyebrow: "Updates",
      title: "Community updates",
      copy: "Community updates will appear here only after editorial review.",
    },
    "/digest": {
      eyebrow: "Weekly Digest",
      title: "The weekly view",
      copy: "AI-assisted digests require human review before publication.",
    },
    "/about": {
      eyebrow: "About",
      title: "PridePulse",
      copy: disclaimer,
    },
  };
  const page = pages[kind];

  layout(`
    <header class="page-header">
      <div class="container">
        <p class="eyebrow">${escapeHtml(page.eyebrow)}</p>
        <h1>${escapeHtml(page.title)}</h1>
        <p class="page-header-copy">${escapeHtml(page.copy)}</p>
      </div>
    </header>
    <section class="section">
      <div class="container">
        ${kind === "/projects" ? `<div data-directory>${directoryMarkup()}</div>` : `
          <div class="content-panel">
            <p>No content is published in this foundation section yet.</p>
          </div>
        `}
      </div>
    </section>
  `);
  if (kind === "/projects") bindDirectory();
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
        <button class="icon-button" type="button" data-close-submission aria-label="Close submission form">X</button>
      </div>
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
          <button class="button button-primary" type="submit">Submit for review</button>
          <button class="button button-secondary" type="button" data-close-submission>Cancel</button>
        </div>
      </form>
    </section>
  `;
  app.appendChild(backdrop);

  const close = () => backdrop.remove();
  backdrop.querySelectorAll("[data-close-submission]").forEach((button) =>
    button.addEventListener("click", close),
  );
  backdrop.addEventListener("click", (event) => {
    if (event.target === backdrop) close();
  });
  backdrop.querySelector("#project-name").focus();

  backdrop.querySelector("[data-submission-form]").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const pendingSubmission = {
      project_name: form.get("projectName"),
      website_url: form.get("projectUrl"),
      description: form.get("description"),
      review_status: "Pending Review",
      created_at: new Date().toISOString(),
    };
    const existing = JSON.parse(localStorage.getItem("pridepulse_pending_submissions") || "[]");
    existing.push(pendingSubmission);
    localStorage.setItem("pridepulse_pending_submissions", JSON.stringify(existing));

    event.currentTarget.replaceWith(`
      <div class="success-message" role="status">
        <h2>Submission received</h2>
        <p>Your project is saved as <strong>Pending Review</strong>. It will not appear publicly until reviewed and approved.</p>
        <button class="button button-primary" type="button" data-close-submission>Done</button>
      </div>
    `);
    backdrop.querySelector("[data-close-submission]").addEventListener("click", close);
  });
}

function bindSubmissionTriggers() {
  app.querySelectorAll("[data-open-submission]").forEach((button) => {
    button.addEventListener("click", openSubmissionModal);
  });
}

async function loadProjects() {
  const response = await fetch(seedUrl);
  if (!response.ok) throw new Error("Could not load approved project seed.");
  const seed = await response.json();
  projects = getPublishedProjects(seed);
}

function route() {
  const hash = window.location.hash || "#/";
  if (hash === "#/" || hash === "#") homeRoute();
  else if (hash === "#/explore") directoryRoute();
  else if (hash === "#/projects") simpleRoute("/projects");
  else if (hash.startsWith("#/projects/")) projectDetailRoute(decodeURIComponent(hash.slice("#/projects/".length)));
  else if (hash === "#/creators") simpleRoute("/creators");
  else if (hash === "#/updates") simpleRoute("/updates");
  else if (hash === "#/digest") simpleRoute("/digest");
  else if (hash === "#/about") simpleRoute("/about");
  else notFoundRoute();
  window.scrollTo(0, 0);
}

window.addEventListener("hashchange", route);

loadProjects()
  .then(route)
  .catch(() => {
    layout(`
      <section class="section">
        <div class="container">
          <div class="empty-state">The approved project directory could not be loaded.</div>
        </div>
      </section>
    `);
  });
