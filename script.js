const GITHUB_REPO = "Dnl24x/WippixDesktop";
const RELEASES_PAGE_URL = `https://github.com/${GITHUB_REPO}/releases`;
const RELEASES_API_URL = `https://api.github.com/repos/${GITHUB_REPO}/releases?per_page=1`;

// Footer copyright year
const yearEl = document.getElementById("year");
if (yearEl) {
  yearEl.textContent = new Date().getFullYear();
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

  mobileMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !mobileMenu.hidden) {
      closeMenu();
    }
  });
}

// Preview showcase tabs
const previewTabs = document.querySelectorAll(".preview-tab");
const previewPanels = document.querySelectorAll(".preview-panel");

previewTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    const targetId = `panel-${tab.dataset.preview}`;

    previewTabs.forEach((btn) => {
      const isActive = btn === tab;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-selected", String(isActive));
    });

    previewPanels.forEach((panel) => {
      const isMatch = panel.id === targetId;
      panel.hidden = !isMatch;
      panel.classList.toggle("active", isMatch);
    });
  });
});

// Full-screen screenshot lightbox
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightbox-img");
const lightboxCaption = document.getElementById("lightbox-caption");
const lightboxClose = document.getElementById("lightbox-close");

function openLightbox(src, caption) {
  if (!lightbox || !lightboxImg) return;
  lightboxImg.src = src;
  lightboxImg.alt = caption || "Wippix Desktop screenshot";
  if (lightboxCaption) {
    lightboxCaption.textContent = caption || "";
  }
  lightbox.hidden = false;
  document.body.style.overflow = "hidden";
}

function closeLightbox() {
  if (!lightbox) return;
  lightbox.hidden = true;
  document.body.style.overflow = "";
}

document.querySelectorAll("[data-lightbox-src]").forEach((trigger) => {
  trigger.addEventListener("click", () => {
    openLightbox(trigger.dataset.lightboxSrc, trigger.dataset.lightboxCaption);
  });
});

if (lightboxClose) {
  lightboxClose.addEventListener("click", closeLightbox);
}

if (lightbox) {
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) {
      closeLightbox();
    }
  });
}

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && lightbox && !lightbox.hidden) {
    closeLightbox();
  }
});

// Format file size nicely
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

// Strip basic markdown symbols for a clean short changelog preview
function cleanMarkdown(text) {
  return text
    .replace(/^#+\s*/gm, "")
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .trim();
}

// Pick the best Windows installer asset from a GitHub release
function pickWindowsAsset(assets) {
  if (!Array.isArray(assets) || assets.length === 0) return null;
  const preferred = [".exe", ".msi", ".msix", ".zip"];
  for (const ext of preferred) {
    const match = assets.find(
      (a) => typeof a.name === "string" && a.name.toLowerCase().endsWith(ext)
    );
    if (match) return match;
  }
  return assets[0];
}

// Fetch latest release (including pre-releases / betas) from GitHub API
async function loadLatestRelease() {
  const tagEl = document.getElementById("gh-release-tag");
  const statsEl = document.getElementById("gh-release-stats");
  const notesWrap = document.getElementById("gh-release-notes-wrap");
  const notesEl = document.getElementById("gh-release-notes");
  const heroMetaEl = document.getElementById("hero-release-meta");
  const downloadLabelEl = document.getElementById("desktop-download-label");
  const downloadFileEl = document.getElementById("desktop-download-file");

  try {
    const response = await fetch(RELEASES_API_URL, {
      headers: { Accept: "application/vnd.github+json" }
    });

    if (!response.ok) {
      throw new Error(`GitHub API ${response.status}`);
    }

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
    const downloadUrl =
      (asset && asset.browser_download_url) || latest.html_url || RELEASES_PAGE_URL;

    // Update all download links across the page
    document.querySelectorAll("[data-gh-download]").forEach((el) => {
      el.href = downloadUrl;
    });

    document.querySelectorAll("[data-gh-version]").forEach((el) => {
      el.textContent = version;
    });

    if (tagEl) {
      tagEl.textContent = version;
    }

    const statsParts = [];
    if (publishedDate) statsParts.push(`Updated ${publishedDate}`);
    if (asset && asset.size) statsParts.push(formatBytes(asset.size));
    if (asset && typeof asset.download_count === "number" && asset.download_count > 0) {
      statsParts.push(`${asset.download_count.toLocaleString()} downloads`);
    }
    if (statsEl && statsParts.length > 0) {
      statsEl.textContent = statsParts.join(" · ");
    }

    if (heroMetaEl) {
      heroMetaEl.textContent = `Latest build ${version}${publishedDate ? ` (${publishedDate})` : ""} on GitHub Releases`;
    }

    if (downloadLabelEl) {
      downloadLabelEl.textContent = `Download ${version} Setup`;
    }

    if (downloadFileEl && asset && asset.name) {
      downloadFileEl.textContent = `${asset.name}${asset.size ? ` · ${formatBytes(asset.size)}` : ""}`;
    }

    if (notesWrap && notesEl && latest.body) {
      const cleaned = cleanMarkdown(latest.body);
      if (cleaned) {
        notesEl.textContent = cleaned;
        notesWrap.hidden = false;
      }
    }
  } catch {
    // Graceful fallback if offline or rate-limited
    if (tagEl) tagEl.textContent = "Latest Beta";
    if (statsEl) statsEl.textContent = "Windows 10 / 11 · Hosted on GitHub Releases";
  }
}

loadLatestRelease();
