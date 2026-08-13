/* =========================================================
   EDIT THIS SECTION to point each tile at your real page/URL.
   Keys must match the data-key attributes in kiosk.html
   ========================================================= */

// Detect AppSpace environment
const IS_APPSPACE_KIOSK = window.location.hostname.includes('appspace') || 
                          window.location.href.includes('appspace') ||
                          window.parent !== window;  // Running in iframe

const LINKS = {
  faculty:      "https://cheryljoehub.github.io/facultydataweb/",
  careerFinder: "career.html",       // the career finder quiz page
  jobs:         "https://cheryljoehub.github.io/finaleposting/",
  wouldYouRather: "wyr.html",
  events:       "https://cheryljoehub.github.io/finalevepage/",
  programs:     "degree.html"
};

if (IS_APPSPACE_KIOSK) {
  console.log('[Kiosk] Running in AppSpace card environment');
}

/* ========================================================= */

function goBack() {
  window.history.back();
}

document.querySelectorAll(".tile").forEach(tile => {
  tile.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    const key = tile.dataset.key;
    const url = LINKS[key];

    if (!url) {
      console.warn(`No link set for "${key}" yet. Edit LINKS in kiosk-script.js.`);
      return;
    }

    // Navigate directly - AppSpace handles card context
    console.log(`[Kiosk] Navigating to ${key}: ${url}`);
    window.location.href = url;
  });
});

/* Lock the device to portrait when supported (skip in AppSpace iframe) */
function lockPortraitOrientation() {
  // Don't attempt orientation lock in AppSpace iframe - it may not be allowed
  if (IS_APPSPACE_KIOSK && window.parent !== window) {
    return;
  }
  if (window.screen?.orientation?.lock) {
    window.screen.orientation.lock("portrait-primary").catch(() => {});
  }
}

// Only lock orientation on initial load if not in AppSpace
if (!IS_APPSPACE_KIOSK) {
  document.addEventListener("DOMContentLoaded", lockPortraitOrientation);
  document.addEventListener("touchstart", lockPortraitOrientation, { once: true });
  window.addEventListener("resize", lockPortraitOrientation);
}

/* Simple live clock and date in the footer */
function updateClock() {
  const el = document.getElementById("clock");
  if (!el) return;
  const now = new Date();
  const time = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  const date = now.toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" });
  el.textContent = `${time} • ${date}`;
}
updateClock();
setInterval(updateClock, 15000);
