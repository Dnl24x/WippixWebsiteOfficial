const GITHUB_REPO = "Dnl24x/WippixDesktop";
const RELEASES_PAGE_URL = `https://github.com/${GITHUB_REPO}/releases`;
const RELEASES_API_URL = `https://api.github.com/repos/${GITHUB_REPO}/releases?per_page=1`;

const LAUNCHER_REPO = "Dnl24x/Wippix-Launcher";
const LAUNCHER_RELEASES_PAGE_URL = `https://github.com/${LAUNCHER_REPO}/releases`;
const LAUNCHER_RELEASES_API_URL = `https://api.github.com/repos/${LAUNCHER_REPO}/releases?per_page=1`;

const DISCORD_URL = "https://discord.gg/yqVmWStJ64";

let latestDownloadUrl = RELEASES_PAGE_URL;
let latestLauncherDownloadUrl = LAUNCHER_RELEASES_PAGE_URL;

// Footer copyright year
const yearEl = document.getElementById("year");
if (yearEl) {
  yearEl.textContent = new Date().getFullYear();
}

// Scroll progress bar
const scrollProgress = document.getElementById("scroll-progress");
window.addEventListener(
  "scroll",
  () => {
    if (!scrollProgress) return;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = maxScroll > 0 ? (window.scrollY / maxScroll) * 100 : 0;
    scrollProgress.style.width = `${Math.min(100, Math.max(0, ratio))}%`;
  },
  { passive: true }
);

// Sector Switcher (Wippix Launcher vs Wippix Desktop — same page!)
const sectorPanels = {
  launcher: document.getElementById("sector-launcher"),
  desktop: document.getElementById("sector-desktop")
};

function switchSector(sectorKey, { scrollTop = true, updateHash = true } = {}) {
  const key = sectorPanels[sectorKey] ? sectorKey : "launcher";

  Object.entries(sectorPanels).forEach(([name, panel]) => {
    if (!panel) return;
    const isMatch = name === key;
    panel.hidden = !isMatch;
    panel.classList.toggle("active", isMatch);
    if (isMatch) {
      panel.querySelectorAll(".reveal").forEach((el) => el.classList.add("in-view"));
    }
  });

  document.querySelectorAll("[data-sector]").forEach((btn) => {
    const isMatch = btn.dataset.sector === key;
    btn.classList.toggle("active", isMatch);
    if (btn.getAttribute("role") === "tab") {
      btn.setAttribute("aria-selected", String(isMatch));
    }
  });

  if (updateHash) {
    try {
      history.replaceState(null, "", `#${key}`);
    } catch {}
  }

  if (scrollTop) {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

document.querySelectorAll("[data-sector]").forEach((btn) => {
  btn.addEventListener("click", () => {
    switchSector(btn.dataset.sector);
    if (mobileMenu && !mobileMenu.hidden) {
      mobileMenu.hidden = true;
      menuToggle?.setAttribute("aria-expanded", "false");
    }
  });
});

// Respect initial URL hash (#desktop or #launcher), defaulting to Wippix Launcher!
const initialHash = window.location.hash.replace("#", "").toLowerCase();
switchSector(initialHash === "desktop" ? "desktop" : "launcher", {
  scrollTop: false,
  updateHash: false
});

// Staggered Scroll Reveal
const revealEls = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
  );
  revealEls.forEach((el) => revealObserver.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add("in-view"));
}

// Cursor-tracking spotlight on glass cards
document.querySelectorAll(".spotlight-card").forEach((card) => {
  card.addEventListener("pointermove", (e) => {
    const rect = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    card.style.setProperty("--my", `${e.clientY - rect.top}px`);
  });
});

// Subtle 3D tilt + glass sheen on Hero Showcase
const heroTilt = document.getElementById("hero-tilt");
if (heroTilt && window.matchMedia("(pointer: fine)").matches) {
  const showcaseBtn = heroTilt.querySelector(".hero-showcase");
  heroTilt.addEventListener("pointermove", (e) => {
    const rect = heroTilt.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const rotY = (x - 0.5) * 6;
    const rotX = (0.5 - y) * 5;
    heroTilt.style.transform = `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
    if (showcaseBtn) {
      showcaseBtn.style.setProperty("--sx", `${(x * 100).toFixed(1)}%`);
      showcaseBtn.style.setProperty("--sy", `${(y * 100).toFixed(1)}%`);
    }
  });
  heroTilt.addEventListener("pointerleave", () => {
    heroTilt.style.transform = "rotateX(0deg) rotateY(0deg)";
  });
}

// Live Dark Glass / Light Glass + 6 Accent Colours Switcher
const rootEl = document.documentElement;
const modeButtons = document.querySelectorAll("[data-set-theme]");
const accentButtons = document.querySelectorAll("[data-set-accent]");
const dockThemeBtn = document.getElementById("dock-theme-btn");

function setTheme(theme) {
  rootEl.setAttribute("data-theme", theme);
  modeButtons.forEach((btn) => btn.classList.toggle("active", btn.dataset.setTheme === theme));
  try {
    localStorage.setItem("wippix-theme", theme);
  } catch {}
}

function setAccent(accent) {
  rootEl.setAttribute("data-accent", accent);
  accentButtons.forEach((btn) => btn.classList.toggle("active", btn.dataset.setAccent === accent));
  try {
    localStorage.setItem("wippix-accent", accent);
  } catch {}
}

try {
  const savedTheme = localStorage.getItem("wippix-theme");
  const savedAccent = localStorage.getItem("wippix-accent");
  if (savedTheme === "dark" || savedTheme === "light") setTheme(savedTheme);
  if (savedAccent) setAccent(savedAccent);
} catch {}

modeButtons.forEach((btn) => btn.addEventListener("click", () => setTheme(btn.dataset.setTheme)));
accentButtons.forEach((btn) => btn.addEventListener("click", () => setAccent(btn.dataset.setAccent)));

if (dockThemeBtn) {
  dockThemeBtn.addEventListener("click", () => {
    const next = rootEl.getAttribute("data-theme") === "light" ? "dark" : "light";
    setTheme(next);
  });
}

// Mobile navigation drawer
const menuToggle = document.getElementById("menu-toggle");
const mobileMenu = document.getElementById("mobile-menu");

if (menuToggle && mobileMenu) {
  const closeMenu = () => {
    mobileMenu.hidden = true;
    menuToggle.setAttribute("aria-expanded", "false");
  };

  menuToggle.addEventListener("click", () => {
    const isOpen = !mobileMenu.hidden;
    mobileMenu.hidden = isOpen;
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
  });

  mobileMenu.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
}

// Gallery tabs
const previewTabs = document.querySelectorAll(".preview-tab");
const previewPanels = document.querySelectorAll(".preview-panel");

previewTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    const targetId = `panel-${tab.dataset.preview}`;
    previewTabs.forEach((btn) => {
      const active = btn === tab;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", String(active));
    });
    previewPanels.forEach((panel) => {
      const match = panel.id === targetId;
      panel.hidden = !match;
      panel.classList.toggle("active", match);
    });
  });
});

// Full-screen Lightbox with Prev / Next & Keyboard Navigation
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightbox-img");
const lightboxCaption = document.getElementById("lightbox-caption");
const lightboxCounter = document.getElementById("lightbox-counter");
const lightboxClose = document.getElementById("lightbox-close");
const lightboxPrev = document.getElementById("lightbox-prev");
const lightboxNext = document.getElementById("lightbox-next");

const uniqueSlides = [];
const seenSrcs = new Set();
document.querySelectorAll("[data-lightbox-src]").forEach((el) => {
  const src = el.dataset.lightboxSrc;
  if (src && !seenSrcs.has(src)) {
    seenSrcs.add(src);
    uniqueSlides.push({ src, caption: el.dataset.lightboxCaption || "" });
  }
});

let currentSlideIndex = 0;

function renderLightboxSlide(index) {
  if (!uniqueSlides.length || !lightboxImg) return;
  currentSlideIndex = (index + uniqueSlides.length) % uniqueSlides.length;
  const slide = uniqueSlides[currentSlideIndex];
  lightboxImg.src = slide.src;
  lightboxImg.alt = slide.caption || "Wippix Desktop screenshot";
  if (lightboxCaption) lightboxCaption.textContent = slide.caption;
  if (lightboxCounter) lightboxCounter.textContent = `${currentSlideIndex + 1} / ${uniqueSlides.length}`;
}

function openLightbox(src) {
  if (!lightbox) return;
  const foundIdx = uniqueSlides.findIndex((s) => s.src === src);
  renderLightboxSlide(foundIdx >= 0 ? foundIdx : 0);
  lightbox.hidden = false;
  document.body.style.overflow = "hidden";
}

function closeLightbox() {
  if (!lightbox) return;
  lightbox.hidden = true;
  document.body.style.overflow = "";
}

document.querySelectorAll("[data-lightbox-src]").forEach((trigger) => {
  trigger.addEventListener("click", () => openLightbox(trigger.dataset.lightboxSrc));
});

if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
if (lightboxPrev) lightboxPrev.addEventListener("click", () => renderLightboxSlide(currentSlideIndex - 1));
if (lightboxNext) lightboxNext.addEventListener("click", () => renderLightboxSlide(currentSlideIndex + 1));
if (lightbox) {
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });
}

// Interactive Wippix Intelligence Modal (Alt + Space or Button)
const intelModal = document.getElementById("intel-modal");
const intelInput = document.getElementById("intel-input");
const intelForm = document.getElementById("intel-form");
const intelResponse = document.getElementById("intel-response");
const intelClose = document.getElementById("intel-close");
const navIntelBtn = document.getElementById("nav-intel-btn");
const dockIntelBtn = document.getElementById("dock-intel-btn");

function openIntel() {
  if (!intelModal) return;
  intelModal.hidden = false;
  document.body.style.overflow = "hidden";
  if (intelResponse) intelResponse.textContent = "";
  if (intelInput) {
    intelInput.value = "";
    setTimeout(() => intelInput.focus(), 30);
  }
}

function closeIntel() {
  if (!intelModal) return;
  intelModal.hidden = true;
  document.body.style.overflow = "";
}

function runIntelCommand(raw) {
  const cmd = raw.trim().toLowerCase();
  if (!cmd) return;

  if (cmd.includes("light")) {
    setTheme("light");
    intelResponse.textContent = "Switched to Light Glass.";
  } else if (cmd.includes("dark")) {
    setTheme("dark");
    intelResponse.textContent = "Switched to Dark Glass.";
  } else if (cmd.includes("toggle") || cmd.includes("theme")) {
    const next = rootEl.getAttribute("data-theme") === "light" ? "dark" : "light";
    setTheme(next);
    intelResponse.textContent = `Switched to ${next === "light" ? "Light" : "Dark"} Glass.`;
  } else if (cmd.includes("apk") || cmd.includes("android")) {
    intelResponse.textContent = "Opening latest Wippix Launcher Android Beta APK...";
    window.open(latestLauncherDownloadUrl, "_blank", "noopener,noreferrer");
  } else if (cmd.includes("download") || cmd.includes("beta") || cmd.includes("setup")) {
    intelResponse.textContent = "Opening latest Wippix Desktop Beta download...";
    window.open(latestDownloadUrl, "_blank", "noopener,noreferrer");
  } else if (cmd.includes("discord") || cmd.includes("server")) {
    intelResponse.textContent = "Opening official Wippix Discord...";
    window.open(DISCORD_URL, "_blank", "noopener,noreferrer");
  } else if (cmd.includes("desktop") || cmd.includes("windows")) {
    closeIntel();
    switchSector("desktop");
  } else if (cmd.includes("launcher")) {
    closeIntel();
    switchSector("launcher");
  } else if (cmd.includes("gallery") || cmd.includes("screen")) {
    closeIntel();
    switchSector("desktop", { scrollTop: false });
    setTimeout(() => document.getElementById("preview")?.scrollIntoView({ behavior: "smooth" }), 60);
  } else {
    intelResponse.textContent = "Try 'launcher', 'desktop', 'apk', 'light', 'dark', 'gallery', or 'discord'.";
  }
}

if (navIntelBtn) navIntelBtn.addEventListener("click", openIntel);
if (dockIntelBtn) dockIntelBtn.addEventListener("click", openIntel);
if (intelClose) intelClose.addEventListener("click", closeIntel);
if (intelModal) {
  intelModal.addEventListener("click", (e) => {
    if (e.target === intelModal) closeIntel();
  });
}

document.querySelectorAll("[data-intel-action]").forEach((pill) => {
  pill.addEventListener("click", () => runIntelCommand(pill.dataset.intelAction));
});

if (intelForm && intelInput) {
  intelForm.addEventListener("submit", (e) => {
    e.preventDefault();
    runIntelCommand(intelInput.value);
    intelInput.value = "";
  });
}

// Global keyboard shortcuts (Alt+Space for Intelligence, Esc, Arrows for Lightbox)
document.addEventListener("keydown", (e) => {
  if (e.altKey && e.code === "Space") {
    e.preventDefault();
    if (intelModal && intelModal.hidden) openIntel();
    else closeIntel();
    return;
  }

  if (e.key === "Escape") {
    if (intelModal && !intelModal.hidden) closeIntel();
    if (lightbox && !lightbox.hidden) closeLightbox();
    if (mobileMenu && !mobileMenu.hidden) {
      mobileMenu.hidden = true;
      menuToggle?.setAttribute("aria-expanded", "false");
    }
  }

  if (lightbox && !lightbox.hidden) {
    if (e.key === "ArrowLeft") renderLightboxSlide(currentSlideIndex - 1);
    if (e.key === "ArrowRight") renderLightboxSlide(currentSlideIndex + 1);
  }
});

// Live GitHub Releases Integration
function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return "";
  const units = ["B", "KB", "MB", "GB"];
  let value = bytes;
  let unitIndex = 0;
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }
  return `${value.toFixed(unitIndex >= 2 ? 1 : 0)} ${units[unitIndex]}`;
}

function cleanMarkdown(text) {
  return text
    .replace(/^#+\s*/gm, "")
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .trim();
}

function pickWindowsAsset(assets) {
  if (!Array.isArray(assets) || assets.length === 0) return null;
  const preferred = [".exe", ".msi", ".msix", ".zip"];
  for (const ext of preferred) {
    const match = assets.find((a) => typeof a.name === "string" && a.name.toLowerCase().endsWith(ext));
    if (match) return match;
  }
  return assets[0];
}

async function loadLatestRelease() {
  const tagEl = document.getElementById("gh-release-tag");
  const statsEl = document.getElementById("gh-release-stats");
  const notesWrap = document.getElementById("gh-release-notes-wrap");
  const notesEl = document.getElementById("gh-release-notes");
  const heroMetaEl = document.getElementById("hero-release-meta");
  const downloadLabelEl = document.getElementById("desktop-download-label");
  const downloadFileEl = document.getElementById("desktop-download-file");
  const metricVersion = document.getElementById("metric-version");
  const metricSub = document.getElementById("metric-sub");

  try {
    const response = await fetch(RELEASES_API_URL, {
      headers: { Accept: "application/vnd.github+json" }
    });
    if (!response.ok) throw new Error(`GitHub API ${response.status}`);

    const releases = await response.json();
    const latest = Array.isArray(releases) ? releases[0] : null;
    if (!latest) {
      if (tagEl) tagEl.textContent = "Beta";
      return;
    }

    const version = latest.tag_name || latest.name || "Beta";
    const publishedDate = latest.published_at
      ? new Date(latest.published_at).toLocaleDateString(undefined, {
          year: "numeric",
          month: "short",
          day: "numeric"
        })
      : "";

    const asset = pickWindowsAsset(latest.assets);
    latestDownloadUrl = (asset && asset.browser_download_url) || latest.html_url || RELEASES_PAGE_URL;

    document.querySelectorAll("[data-gh-download]").forEach((el) => {
      el.href = latestDownloadUrl;
    });

    document.querySelectorAll("[data-gh-version]").forEach((el) => {
      el.textContent = version;
    });

    if (tagEl) tagEl.textContent = version;
    if (metricVersion) metricVersion.textContent = version;

    const statsParts = [];
    if (publishedDate) statsParts.push(`Updated ${publishedDate}`);
    if (asset && asset.size) statsParts.push(formatBytes(asset.size));
    if (asset && typeof asset.download_count === "number" && asset.download_count > 0) {
      statsParts.push(`${asset.download_count.toLocaleString()} downloads`);
      if (metricSub) metricSub.textContent = `${asset.download_count.toLocaleString()} beta downloads`;
    }
    if (statsEl && statsParts.length > 0) statsEl.textContent = statsParts.join(" · ");

    if (heroMetaEl) {
      heroMetaEl.textContent = `Latest build ${version}${publishedDate ? ` (${publishedDate})` : ""} on GitHub Releases`;
    }

    if (downloadLabelEl) downloadLabelEl.textContent = `Download ${version} Setup`;

    if (downloadFileEl && asset && asset.name) {
      downloadFileEl.textContent = `${asset.name}${asset.size ? ` · ${formatBytes(asset.size)}` : ""}`;
    }

    if (notesEl && latest.body) {
      const cleaned = cleanMarkdown(latest.body);
      if (cleaned) {
        notesEl.textContent = cleaned;
        notesEl.hidden = false;
        if (notesWrap) notesWrap.hidden = false;
      }
    }
  } catch {
    if (tagEl) tagEl.textContent = "Latest Beta";
    if (statsEl) statsEl.textContent = "Windows 10 / 11 · Hosted on GitHub Releases";
  }
}

loadLatestRelease();

// Live GitHub Releases Integration for Wippix Launcher (Android APK)
async function loadLatestLauncherRelease() {
  const tagEl = document.getElementById("gh-launcher-tag");
  const statsEl = document.getElementById("gh-launcher-stats");
  const notesWrap = document.getElementById("gh-launcher-notes-wrap");
  const notesEl = document.getElementById("gh-launcher-notes");
  const downloadLabelEl = document.getElementById("launcher-download-label");
  const downloadFileEl = document.getElementById("launcher-download-file");
  const wnTagEl = document.getElementById("wn-launcher-tag");
  const wnBtnLabel = document.getElementById("wn-launcher-btn-label");
  const metricVersion = document.getElementById("metric-launcher-version");
  const metricSub = document.getElementById("metric-launcher-sub");

  try {
    const response = await fetch(LAUNCHER_RELEASES_API_URL, {
      headers: { Accept: "application/vnd.github+json" }
    });
    if (!response.ok) throw new Error(`GitHub API ${response.status}`);

    const releases = await response.json();
    const latest = Array.isArray(releases) ? releases[0] : null;
    if (!latest) return;

    const version = latest.tag_name || latest.name || "Beta";
    const shortVersion = version.replace(/-build-\d+$/i, "");
    const publishedDate = latest.published_at
      ? new Date(latest.published_at).toLocaleDateString(undefined, {
          year: "numeric",
          month: "short",
          day: "numeric"
        })
      : "";

    const assets = Array.isArray(latest.assets) ? latest.assets : [];
    const apk = assets.find((a) => typeof a.name === "string" && a.name.toLowerCase().endsWith(".apk")) || assets[0];
    latestLauncherDownloadUrl = (apk && apk.browser_download_url) || latest.html_url || LAUNCHER_RELEASES_PAGE_URL;

    document.querySelectorAll("[data-gh-launcher-download]").forEach((el) => {
      el.href = latestLauncherDownloadUrl;
    });

    document.querySelectorAll("[data-gh-launcher-version]").forEach((el) => {
      el.textContent = shortVersion;
    });

    if (tagEl) tagEl.textContent = version;
    if (wnTagEl) wnTagEl.textContent = version;
    if (metricVersion) metricVersion.textContent = shortVersion;

    const statsParts = [];
    if (publishedDate) statsParts.push(`Updated ${publishedDate}`);
    if (apk && apk.size) statsParts.push(formatBytes(apk.size));
    if (apk && typeof apk.download_count === "number" && apk.download_count > 0) {
      statsParts.push(`${apk.download_count.toLocaleString()} downloads`);
      if (metricSub) metricSub.textContent = `Launcher · ${apk.download_count.toLocaleString()} downloads`;
    }
    if (statsEl && statsParts.length > 0) statsEl.textContent = statsParts.join(" · ");

    if (downloadLabelEl) downloadLabelEl.textContent = `Download ${shortVersion} APK`;
    const heroLauncherBtn = document.getElementById("hero-launcher-btn-label");
    if (heroLauncherBtn) heroLauncherBtn.textContent = `Download ${shortVersion} APK`;
    const heroLauncherMeta = document.getElementById("hero-launcher-meta");
    if (heroLauncherMeta) {
      heroLauncherMeta.textContent = `Latest build ${version}${publishedDate ? ` (${publishedDate})` : ""} on GitHub Releases`;
    }
    if (wnBtnLabel) wnBtnLabel.textContent = `Download ${shortVersion} APK`;
    if (downloadFileEl && apk && apk.name) {
      downloadFileEl.textContent = `${apk.name}${apk.size ? ` · ${formatBytes(apk.size)}` : ""}`;
    }

    if (notesEl && latest.body) {
      const cleaned = cleanMarkdown(latest.body);
      if (cleaned) {
        notesEl.textContent = cleaned;
        notesEl.hidden = false;
        if (notesWrap) notesWrap.hidden = false;
      }
    }
  } catch {
    if (tagEl) tagEl.textContent = "Beta Live";
    if (statsEl) statsEl.textContent = "Android APK · Hosted on GitHub Releases";
  }
}

loadLatestLauncherRelease();
