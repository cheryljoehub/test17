/* ============================================================
   IDLE SCREENSAVER SETTINGS
   Tweak these two numbers to change behavior.
   ============================================================ */

const IDLE_TIMEOUT_MS = 45000;   // how long with no touch before it appears (45s)
const SLIDE_INTERVAL_MS = 7000;  // how long each slide stays up (7s)

// Detect AppSpace environment
const IS_APPSPACE = window.location.hostname.includes('appspace') || 
                    window.location.href.includes('appspace') ||
                    window.parent !== window;  // Running in iframe

// Detect if running in a locked kiosk mode (AppSpace or similar)
const IS_LOCKED_KIOSK = IS_APPSPACE || 
                        navigator.userAgent.includes('AppSpace') ||
                        window.name === 'appspace';

if (IS_APPSPACE) {
  console.log('[Kiosk] Running in AppSpace card environment');
  console.log('[Kiosk] Screensaver will start after ' + IDLE_TIMEOUT_MS + 'ms of inactivity');
}

/* ============================================================
   CONTENT BANK
   Mix of quotes, fun facts, and calls-to-action. Add, remove, or
   edit freely — the rotation adjusts automatically.
   Each item is one of:
     { type: "quote", text, author }
     { type: "fact",  text }
     { type: "cta",   title, sub }
   ============================================================ */

const SLIDES = [
  { type: "cta", title: "Tap a Tile to Get Started", sub: "Career Finder, Job Postings, Faculty, and more" },
  { type: "quote", text: "Culture eats strategy for breakfast.", author: "Peter Drucker" },
  { type: "fact", text: "The average successful founder is 45 years old when starting their breakout company — not in their early 20s." },
  { type: "quote", text: "It is not the strongest that survive, but those most responsive to change.", author: "Often attributed to Charles Darwin" },
  { type: "fact", text: "There are over 200 distinct career paths within a typical College of Business — far more than finance, marketing, and accounting alone." },
  { type: "quote", text: "The best way to predict the future is to create it.", author: "Peter Drucker" },
  { type: "fact", text: "Most students change their intended major at least once before graduating — exploring is part of the process." },
  { type: "quote", text: "Price is what you pay. Value is what you get.", author: "Warren Buffett" },
  { type: "cta", title: "Try Today's Would You Rather", sub: "A new business dilemma every day — tap the tile to vote" },
  { type: "fact", text: "Supply chain roles are among the fastest-growing career paths in business — often overlooked by students." },
  { type: "quote", text: "Innovation distinguishes between a leader and a follower.", author: "Steve Jobs" },
  { type: "cta", title: "New Jobs Posted Every Monday", sub: "Check the Job Opportunities tile for this week's openings" }
];

/* ============================================================
   RENDER + IDLE-DETECTION LOGIC — no need to touch below this line
   ============================================================ */

let idleTimer = null;
let slideTimer = null;
let currentSlide = 0;
let overlay, contentEl, dotsEl;

function buildSlideHTML(slide) {
  if (slide.type === "quote") {
    return `
      <p class="ss-quote">&ldquo;${slide.text}&rdquo;</p>
      <p class="ss-author">&mdash; ${slide.author}</p>
    `;
  }
  if (slide.type === "fact") {
    return `
      <p class="ss-fact-label">Did You Know</p>
      <p class="ss-quote">${slide.text}</p>
    `;
  }
  // cta
  return `
    <p class="ss-cta-title">${slide.title}</p>
    <p class="ss-cta-sub">${slide.sub}</p>
  `;
}

function buildDots() {
  dotsEl.innerHTML = SLIDES.map((_, i) =>
    `<span class="ss-dot${i === currentSlide ? " active" : ""}"></span>`
  ).join("");
}

function showSlide(index) {
  currentSlide = index;
  contentEl.classList.remove("in");
  setTimeout(() => {
    contentEl.innerHTML = buildSlideHTML(SLIDES[currentSlide]);
    buildDots();
    // force reflow so the transition replays
    void contentEl.offsetWidth;
    contentEl.classList.add("in");
  }, 250);
}

function startSlideshow() {
  showSlide(0);
  slideTimer = setInterval(() => {
    const next = (currentSlide + 1) % SLIDES.length;
    showSlide(next);
  }, SLIDE_INTERVAL_MS);
}

function stopSlideshow() {
  clearInterval(slideTimer);
  slideTimer = null;
}

function showScreensaver() {
  overlay.classList.add("visible");
  overlay.setAttribute("aria-hidden", "false");
  startSlideshow();
}

function hideScreensaver() {
  overlay.classList.remove("visible");
  overlay.setAttribute("aria-hidden", "true");
  stopSlideshow();
}

function resetIdleTimer() {
  clearTimeout(idleTimer);
  if (overlay && overlay.classList.contains("visible")) {
    hideScreensaver();
  }
  idleTimer = setTimeout(showScreensaver, IDLE_TIMEOUT_MS);
}

function init() {
  overlay = document.getElementById("screensaver");
  contentEl = document.getElementById("ss-content");
  dotsEl = document.getElementById("ss-dots");

  if (!overlay) {
    console.error('[Kiosk] Screensaver element not found - retrying in 500ms');
    setTimeout(init, 500);  // Retry if DOM not ready
    return;
  }

  console.log('[Kiosk] Screensaver initialized successfully');

  // Prevent any default back/refresh behavior in AppSpace
  if (IS_APPSPACE) {
    document.addEventListener('backbutton', function(e) {
      e.preventDefault();
      console.log('[Kiosk] Back button disabled in AppSpace');
    }, false);
  }

  // any interaction resets the idle clock and dismisses the screensaver
  ["touchstart", "mousedown", "mousemove", "keydown", "click"].forEach(evt => {
    document.addEventListener(evt, resetIdleTimer, { passive: true });
  });

  // Prevent accidental page navigation via browser back button
  window.addEventListener('beforeunload', function(e) {
    if (IS_APPSPACE) {
      e.preventDefault();
      console.log('[Kiosk] Prevented navigation away from AppSpace card');
      return false;
    }
  });

  resetIdleTimer();
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  // DOM already loaded
  init();
}

// Re-initialize if page visibility changes or becomes active again
document.addEventListener('visibilitychange', function() {
  if (document.visibilityState === 'visible') {
    console.log('[Kiosk] Page became visible, reinitializing screensaver');
    // Make sure overlay still exists and reinitialize
    if (!overlay) {
      init();
    } else {
      resetIdleTimer();
    }
  }
});

// Add click listener to screensaver overlay to dismiss it
document.addEventListener('DOMContentLoaded', function() {
  const ssOverlay = document.getElementById("screensaver");
  if (ssOverlay) {
    ssOverlay.addEventListener('click', function(e) {
      e.preventDefault();
      e.stopPropagation();
      console.log('[Kiosk] Screensaver dismissed by tap');
      if (overlay) {
        hideScreensaver();
        resetIdleTimer();
      }
    });
    console.log('[Kiosk] Screensaver click handler attached');
  }
});
