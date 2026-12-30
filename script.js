/**
 * Creepycute Games — Interactive Pre-Seed Dossier Controller
 * - Optional Web Audio API soft 8-bit chimes (muted by default)
 * - Live Mood Switcher (twilight / bloodmoon / ghosthour)
 * - Explorer Curiosity Tracker (0/5 -> Honorary Owl Scout badge)
 * - Room 02: Legacy vs. Creepycute Model Simulator
 * - Room 03: 3-Layer Production Engine + Run Pipeline animation
 * - Room 04: Dual-World Art Switcher + Wax-Sealed Vault
 * - Room 05: Post-Funding Overworld Roadmap with hopping owl
 * - Room 06: Path A / Path B pre-filled inquiry triggers
 * - Room 07: Async-First Investor Contact & Pitch Deck Modal
 */

const CONFIG = {
  studioName: "Creepycute Games",
  studioEmail: "founders@creepycute.games",
  gaMeasurementId: "G-NGPPXHV9C3",
  // Optional: paste a Formspree endpoint URL like "https://formspree.io/f/xxxxxxxx"
  formspreeEndpoint: ""
};

(function initApp() {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------------
     Toast Notification
     ------------------------------------------------------------------------ */
  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove("is-visible");
    }, 2600);
  }

  /* ------------------------------------------------------------------------
     Soft 8-Bit Music-Box Web Audio Engine (MUTED BY DEFAULT)
     ------------------------------------------------------------------------ */
  let sfxEnabled = false;
  let audioCtx = null;

  function ensureAudio() {
    if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
      const AC = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function tone(freq, duration, type = "triangle", gainAmt = 0.045, delay = 0) {
    if (!sfxEnabled) return;
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainAmt, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playSfx(name) {
    if (!sfxEnabled) return;
    switch (name) {
      case "purr":
        tone(523.25, 0.11, "triangle", 0.045, 0);
        tone(659.25, 0.13, "triangle", 0.04, 0.07);
        tone(783.99, 0.18, "sine", 0.04, 0.14);
        break;
      case "lamp":
        tone(440, 0.09, "square", 0.022, 0);
        tone(660, 0.14, "triangle", 0.04, 0.06);
        break;
      case "spark":
        tone(880, 0.09, "sine", 0.03, 0);
        tone(1174.66, 0.12, "sine", 0.025, 0.05);
        break;
      case "tick":
        tone(587.33, 0.06, "triangle", 0.03, 0);
        break;
      case "cart":
        tone(392, 0.08, "square", 0.022, 0);
        tone(523.25, 0.12, "triangle", 0.04, 0.06);
        break;
      case "crack":
        tone(220, 0.1, "sawtooth", 0.03, 0);
        tone(330, 0.12, "triangle", 0.04, 0.08);
        tone(523.25, 0.2, "triangle", 0.045, 0.16);
        tone(659.25, 0.28, "sine", 0.04, 0.24);
        break;
      case "hop":
        tone(349.23, 0.08, "triangle", 0.04, 0);
        tone(523.25, 0.12, "triangle", 0.04, 0.05);
        break;
      case "badge":
        [523.25, 659.25, 783.99, 1046.5].forEach((n, i) => {
          tone(n, 0.26, "triangle", 0.045, i * 0.09);
        });
        break;
      default:
        tone(659.25, 0.11, "triangle", 0.035, 0);
        tone(880, 0.16, "sine", 0.035, 0.07);
        break;
    }
  }

  const sfxBtn = document.getElementById("sfx-toggle");
  if (sfxBtn) {
    sfxBtn.addEventListener("click", () => {
      sfxEnabled = !sfxEnabled;
      sfxBtn.textContent = sfxEnabled ? "SFX: ON" : "SFX: OFF";
      sfxBtn.setAttribute("aria-pressed", String(sfxEnabled));
      sfxBtn.classList.toggle("is-on", sfxEnabled);
      if (sfxEnabled) {
        ensureAudio();
        playSfx("chime");
        showToast("Soft 8-bit chimes enabled");
      } else {
        showToast("Sound muted");
      }
    });
  }

  /* ------------------------------------------------------------------------
     Explorer Curiosity Tracker (0/5 -> Honorary Owl Scout!)
     ------------------------------------------------------------------------ */
  const TOTAL_CURIOSITIES = 5;
  const found = new Set();
  const countEl = document.getElementById("explorer-count");
  let scoutShown = false;

  const scoutModal = document.getElementById("scout-modal");
  function openScoutModal() {
    if (!scoutModal) return;
    scoutModal.classList.add("is-open");
    scoutModal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
  }
  function closeScoutModal() {
    if (!scoutModal) return;
    scoutModal.classList.remove("is-open");
    scoutModal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
  }
  document.querySelectorAll("[data-close-scout-modal]").forEach((el) => {
    el.addEventListener("click", closeScoutModal);
  });

  function unlockCuriosity(id) {
    if (found.has(id)) return;
    found.add(id);
    const pip = document.querySelector(`[data-pip="${id}"]`);
    if (pip) pip.classList.add("is-found");
    if (countEl) countEl.textContent = `${found.size}/${TOTAL_CURIOSITIES} CURIOSITIES`;

    if (found.size === TOTAL_CURIOSITIES && !scoutShown) {
      scoutShown = true;
      playSfx("badge");
      showToast("5/5! Honorary Owl Scout unlocked!");
      window.setTimeout(openScoutModal, 550);
    }
  }

  window.CreepyCuteApp = { playSfx, unlockCuriosity };

  // Hero Diorama Quick-Trigger Pills
  document.querySelectorAll("[data-diorama-trigger]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const api = window.CreepyCuteDiorama;
      if (!api) return;
      const action = btn.getAttribute("data-diorama-trigger");
      if (action === "owl" && api.triggerOwl) api.triggerOwl();
      else if (action === "cottage" && api.triggerCottage) api.triggerCottage();
      else if (action === "moon" && api.triggerMoon) api.triggerMoon();
    });
  });

  /* ------------------------------------------------------------------------
     Privacy Preferences, GPC Signal & Cookie Banner (GDPR / LSSI-CE / CCPA)
     ------------------------------------------------------------------------ */
  const PREFS_KEY = "cc_privacy_prefs";
  const MOOD_KEY = "cc_mood";
  const gpcActive = navigator.globalPrivacyControl === true;

  function loadPrefs() {
    try {
      const raw = window.localStorage.getItem(PREFS_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  /* ------------------------------------------------------------------------
     Optional Opt-In Google Analytics 4 (GDPR / AEPD / PECR / CCPA / GPC)
     NEVER loads gtag.js until the visitor explicitly enables Analytics.
     ------------------------------------------------------------------------ */
  let gaLoaded = false;

  function expireGaCookies() {
    const hostParts = window.location.hostname.split(".");
    const domains = ["", window.location.hostname];
    if (hostParts.length >= 2) {
      domains.push("." + hostParts.slice(-2).join("."));
    }
    document.cookie.split(";").forEach((pair) => {
      const name = pair.split("=")[0].trim();
      if (name === "_ga" || name.startsWith("_ga_")) {
        domains.forEach((d) => {
          const domAttr = d ? `; domain=${d}` : "";
          document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domAttr}`;
        });
      }
    });
  }

  function enableGA4() {
    const id = CONFIG.gaMeasurementId;
    if (!id) return;
    window[`ga-disable-${id}`] = false;
    if (gaLoaded) return;
    gaLoaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", id, {
      anonymize_ip: true,
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });
    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
    document.head.appendChild(script);
  }

  function disableGA4() {
    const id = CONFIG.gaMeasurementId;
    if (id) window[`ga-disable-${id}`] = true;
    expireGaCookies();
  }

  function hasAnalyticsConsent() {
    const prefs = loadPrefs();
    return Boolean(prefs && prefs.analytics && !gpcActive);
  }

  function trackEvent(eventName, params = {}) {
    if (!hasAnalyticsConsent() || typeof window.gtag !== "function") return;
    try {
      window.gtag("event", eventName, params);
    } catch {}
  }

  function savePrefs(functional, analytics) {
    const allowAnalytics = Boolean(analytics) && !gpcActive;
    const record = {
      necessary: true,
      functional: Boolean(functional),
      analytics: allowAnalytics,
      gpc: gpcActive,
      updatedAt: new Date().toISOString()
    };
    try {
      window.localStorage.setItem(PREFS_KEY, JSON.stringify(record));
      if (!record.functional) {
        window.localStorage.removeItem(MOOD_KEY);
      } else {
        const curMood = document.documentElement.getAttribute("data-mood") || "twilight";
        window.localStorage.setItem(MOOD_KEY, curMood);
      }
    } catch {
      // Storage unavailable (private mode); silently continue
    }
    if (allowAnalytics) enableGA4();
    else disableGA4();
    return record;
  }

  function canStoreMood() {
    const prefs = loadPrefs();
    return Boolean(prefs && prefs.functional);
  }

  const moodBtns = Array.from(document.querySelectorAll("[data-mood-btn]"));
  const MOOD_NAMES = {
    twilight: "Twilight Rose",
    bloodmoon: "Blood Moon",
    ghosthour: "Ghost Hour"
  };

  function applyMood(mood, persist) {
    if (!mood || !MOOD_NAMES[mood]) return;
    document.documentElement.setAttribute("data-mood", mood);
    moodBtns.forEach((b) => b.classList.toggle("is-active", b.getAttribute("data-mood-btn") === mood));
    document.dispatchEvent(new CustomEvent("creepycute:mood", { detail: { mood } }));
    if (persist && canStoreMood()) {
      try {
        window.localStorage.setItem(MOOD_KEY, mood);
      } catch {}
    }
  }

  // Restore mood only when visitor opted in to functional preferences (and GPC is not blocking)
  if (!gpcActive && canStoreMood()) {
    try {
      const savedMood = window.localStorage.getItem(MOOD_KEY);
      if (savedMood && MOOD_NAMES[savedMood]) applyMood(savedMood, false);
    } catch {}
  }

  moodBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const mood = btn.getAttribute("data-mood-btn");
      if (!mood) return;
      applyMood(mood, true);
      playSfx("lamp");
      showToast(`Mood: ${MOOD_NAMES[mood] || mood}`);
    });
  });

  const cookieBanner = document.getElementById("cookie-banner");
  const privacyModal = document.getElementById("privacy-modal");
  const prefFunctional = document.getElementById("pref-functional");
  const prefAnalytics = document.getElementById("pref-analytics");
  const gpcStatusEl = document.getElementById("gpc-status");

  if (gpcStatusEl && gpcActive) {
    gpcStatusEl.hidden = false;
  }

  // Load GA4 ONLY if visitor already granted analytics consent (and GPC is inactive)
  const initialPrefs = loadPrefs();
  if (initialPrefs && initialPrefs.analytics && !gpcActive) {
    enableGA4();
  }

  if (cookieBanner) {
    if (!initialPrefs && !gpcActive) {
      cookieBanner.hidden = false;
    } else if (!initialPrefs && gpcActive) {
      savePrefs(false, false);
    }
  }

  function openPrivacyModal() {
    if (!privacyModal) return;
    const prefs = loadPrefs();
    if (prefFunctional) {
      prefFunctional.checked = prefs ? Boolean(prefs.functional) : false;
    }
    if (prefAnalytics) {
      prefAnalytics.checked = prefs ? Boolean(prefs.analytics && !gpcActive) : false;
      prefAnalytics.disabled = gpcActive;
    }
    privacyModal.classList.add("is-open");
    privacyModal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    playSfx("chime");
  }

  function closePrivacyModal() {
    if (!privacyModal) return;
    privacyModal.classList.remove("is-open");
    privacyModal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
  }

  document.querySelectorAll("[data-open-privacy-modal]").forEach((btn) => {
    btn.addEventListener("click", openPrivacyModal);
  });
  document.querySelectorAll("[data-close-privacy-modal]").forEach((btn) => {
    btn.addEventListener("click", closePrivacyModal);
  });

  const cookieAcceptBtn = document.getElementById("cookie-accept-btn");
  if (cookieAcceptBtn) {
    cookieAcceptBtn.addEventListener("click", () => {
      savePrefs(true, true);
      if (cookieBanner) cookieBanner.hidden = true;
      playSfx("chime");
      showToast("All optional preferences enabled");
    });
  }

  const cookieEssentialBtn = document.getElementById("cookie-essential-btn");
  if (cookieEssentialBtn) {
    cookieEssentialBtn.addEventListener("click", () => {
      savePrefs(false, false);
      if (cookieBanner) cookieBanner.hidden = true;
      playSfx("tick");
      showToast("Preferences saved: Essential only");
    });
  }

  const prefEssentialBtn = document.getElementById("pref-essential-btn");
  if (prefEssentialBtn) {
    prefEssentialBtn.addEventListener("click", () => {
      savePrefs(false, false);
      if (prefFunctional) prefFunctional.checked = false;
      if (prefAnalytics) prefAnalytics.checked = false;
      if (cookieBanner) cookieBanner.hidden = true;
      closePrivacyModal();
      playSfx("tick");
      showToast("Essential storage only saved");
    });
  }

  const prefSaveBtn = document.getElementById("pref-save-btn");
  if (prefSaveBtn) {
    prefSaveBtn.addEventListener("click", () => {
      const funcOn = prefFunctional ? prefFunctional.checked : false;
      const anaOn = prefAnalytics ? prefAnalytics.checked : false;
      savePrefs(funcOn, anaOn);
      if (cookieBanner) cookieBanner.hidden = true;
      closePrivacyModal();
      playSfx("chime");
      showToast(anaOn || funcOn ? "Privacy preferences saved" : "Essential storage only saved");
    });
  }

  /* ------------------------------------------------------------------------
     Clipboard Helper
     ------------------------------------------------------------------------ */
  async function copyText(text, msg) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const temp = document.createElement("textarea");
        temp.value = text;
        temp.setAttribute("readonly", "");
        temp.style.position = "fixed";
        temp.style.left = "-9999px";
        document.body.appendChild(temp);
        temp.select();
        document.execCommand("copy");
        temp.remove();
      }
      playSfx("chime");
      showToast(msg);
    } catch {
      showToast("Copy unavailable — please select email manually");
    }
  }

  document.querySelectorAll("[data-copy-email]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const email = btn.getAttribute("data-copy-email") || CONFIG.studioEmail;
      trackEvent("copy_email", { target: email });
      copyText(email, `Copied ${email}`);
    });
  });

  /* ------------------------------------------------------------------------
     Sticky Header, Active Nav & Current Room Label
     ------------------------------------------------------------------------ */
  const header = document.getElementById("site-header");
  const navLinks = Array.from(document.querySelectorAll(".nav-links a[href^='#']"));
  const roomSections = Array.from(document.querySelectorAll("[data-room-label]"));
  const roomLabelEl = document.getElementById("explorer-room");

  function onScroll() {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 24);
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  if ("IntersectionObserver" in window && roomSections.length) {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const label = entry.target.getAttribute("data-room-label");
            if (roomLabelEl && label) roomLabelEl.textContent = label;
            const id = `#${entry.target.id}`;
            navLinks.forEach((link) => {
              link.classList.toggle("is-active", link.getAttribute("href") === id);
            });
          }
        });
      },
      { rootMargin: "-40% 0px -48% 0px", threshold: 0 }
    );
    roomSections.forEach((sec) => obs.observe(sec));
  }

  /* ------------------------------------------------------------------------
     Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const menuToggle = document.getElementById("menu-toggle");
  const mobileNav = document.getElementById("mobile-nav");

  function setMobileMenu(open) {
    if (!menuToggle || !mobileNav) return;
    menuToggle.setAttribute("aria-expanded", String(open));
    mobileNav.setAttribute("aria-hidden", String(!open));
    mobileNav.classList.toggle("is-open", open);
    document.body.classList.toggle("menu-open", open);
  }
  if (menuToggle && mobileNav) {
    menuToggle.addEventListener("click", () => {
      setMobileMenu(menuToggle.getAttribute("aria-expanded") !== "true");
    });
    mobileNav.querySelectorAll("a, button").forEach((el) => {
      el.addEventListener("click", () => setMobileMenu(false));
    });
  }

  /* ------------------------------------------------------------------------
     Room 02: Studio Economics Simulator (Legacy vs. Creepycute)
     ------------------------------------------------------------------------ */
  const MODELS = {
    creepycute: {
      canvasLabel: "DUAL-CADENCE OWL STUDIO",
      canvasStatus: "AGILE • LEAN",
      code: "MODEL // CREEPYCUTE",
      badge: "SOFTWARE-LIKE MARGINS",
      title: "High Craft, Lean Portfolio Velocity",
      legacy: false,
      points: [
        "<strong>Two-founder full-stack core:</strong> Native UE5 C++ / Unity engineering paired with bespoke human Art Direction.",
        "<strong>AI as force multiplier, not crutch:</strong> Accelerates boilerplate, Blender-to-UE5 Python tooling, shader iteration, and localization.",
        "<strong>Portfolio velocity:</strong> Frequent indie releases build community and cash flow while periodic flagship titles drive IP upside.",
        "<strong>Accessible pricing &amp; low recoup:</strong> Impulse-friendly player pricing designed to reach sustainability at modest Steam and console volumes."
      ]
    },
    legacy: {
      canvasLabel: "HEAVY LEGACY FORTRESS",
      canvasStatus: "HIGH BURN • SLOW",
      code: "MODEL // LEGACY STUDIO",
      badge: "SINGLE-BET FRAGILITY",
      title: "High Overhead, Slow Feedback Loops",
      legacy: true,
      points: [
        "<strong>Massive upfront spend:</strong> Heavy capital burned over long silent cycles before receiving real player feedback.",
        "<strong>Bloated headcount:</strong> Large teams create communication drag and steep fixed monthly overhead.",
        "<strong>Price-barrier friction:</strong> High retail prices raise acquisition costs and limit organic impulse discovery.",
        "<strong>All-or-nothing risk:</strong> One underperforming launch can wipe out years of runway and sink the studio."
      ]
    }
  };

  const modelTabs = Array.from(document.querySelectorAll("[data-model-mode]"));
  modelTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const key = tab.getAttribute("data-model-mode");
      const data = MODELS[key];
      if (!data) return;

      modelTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", String(active));
      });

      document.getElementById("model-canvas-label").textContent = data.canvasLabel;
      document.getElementById("model-canvas-status").textContent = data.canvasStatus;
      document.getElementById("model-code").textContent = data.code;
      document.getElementById("model-badge").textContent = data.badge;
      document.getElementById("model-title").textContent = data.title;

      const listEl = document.getElementById("model-points");
      if (listEl) {
        listEl.classList.toggle("is-legacy", data.legacy);
        listEl.innerHTML = data.points
          .map((pt) => `<li><span class="dot" aria-hidden="true"></span><span>${pt}</span></li>`)
          .join("");
      }

      if (window.CreepyCuteModel && window.CreepyCuteModel.setMode) {
        window.CreepyCuteModel.setMode(key);
      }

      playSfx(key === "legacy" ? "tick" : "cart");
      trackEvent("model_switch", { mode: key });
      unlockCuriosity("model-sim");
    });
  });

  /* ------------------------------------------------------------------------
     Room 03: Interactive 3-Layer Production Engine
     ------------------------------------------------------------------------ */
  const LAYERS = {
    human: {
      code: "ACTIVE // LAYER 01 OF 03",
      badge: "HUMAN AUTHORSHIP",
      title: "Creative & Technical Ownership",
      items: [
        "Art direction, silhouettes, color palettes, and custom stylized shaders crafted under Jessica's direction.",
        "Native Unreal Engine 5 C++ and Unity C# architecture, systems design, and responsive feel engineered by Felipe.",
        "Original narrative themes, IP design, transparent Steam disclosure practices, and final human QA sign-off."
      ]
    },
    ai: {
      code: "ACTIVE // LAYER 02 OF 03",
      badge: "FORCE MULTIPLIER",
      title: "AI-Accelerated Tooling & Automation",
      items: [
        "Code scaffolding, refactoring, and custom Blender-to-UE5 Python editor automation scripts.",
        "Rapid look-dev prototyping, modular environment variations, and DataAsset pipeline acceleration.",
        "Multi-language localization (EN / ES / Latin+), audio prototyping, and automated QA testing."
      ]
    },
    catalog: {
      code: "ACTIVE // LAYER 03 OF 03",
      badge: "DUAL OUTPUT",
      title: "Compounding Multi-Title IP Catalog",
      items: [
        "Rapid Indie Track: frequent, high-hook original releases for fast audience feedback and cash flow.",
        "Flagship Track: periodic deeper worlds scaling standout concepts into lasting PC and console IPs.",
        "Shared C++ and Unity engineering libraries make every subsequent release faster and stronger."
      ]
    }
  };

  const layerOrder = ["human", "ai", "catalog"];
  const layerCards = Array.from(document.querySelectorAll("[data-layer]"));
  let pipelineTimer = null;

  function setLayer(key, fromUser = true) {
    const data = LAYERS[key];
    if (!data) return;
    layerCards.forEach((card) => {
      const act = card.getAttribute("data-layer") === key;
      card.classList.toggle("is-active", act);
      card.setAttribute("aria-selected", String(act));
    });
    document.getElementById("engine-code").textContent = data.code;
    document.getElementById("engine-badge").textContent = data.badge;
    document.getElementById("engine-title").textContent = data.title;
    const listEl = document.getElementById("engine-list");
    if (listEl) {
      listEl.innerHTML = data.items.map((txt) => `<div class="engine-point">${txt}</div>`).join("");
    }
    if (fromUser) {
      playSfx("cart");
      trackEvent("pipeline_layer", { layer: key });
      unlockCuriosity("engine-flow");
    }
  }

  layerCards.forEach((card) => {
    card.addEventListener("click", () => {
      window.clearInterval(pipelineTimer);
      setLayer(card.getAttribute("data-layer"), true);
    });
  });

  const runPipelineBtn = document.getElementById("run-pipeline-btn");
  if (runPipelineBtn) {
    runPipelineBtn.addEventListener("click", () => {
      window.clearInterval(pipelineTimer);
      let step = 0;
      setLayer(layerOrder[step], true);
      showToast("Running production pipeline...");
      pipelineTimer = window.setInterval(() => {
        step += 1;
        if (step >= layerOrder.length) {
          window.clearInterval(pipelineTimer);
          playSfx("chime");
          showToast("Pipeline complete: Dual Catalog ready!");
          return;
        }
        setLayer(layerOrder[step], false);
        playSfx("hop");
      }, 1150);
    });
  }

  /* ------------------------------------------------------------------------
     Room 04: Dual-World Art Switcher & Wax-Sealed Vault
     ------------------------------------------------------------------------ */
  const WORLDS = {
    liturgies: {
      title: "Liturgies of the Abyss",
      desc: "Atmospheric gothic maritime horror framed around fog, flickering lantern light, and a striking nocturnal mood built for near-term Steam release.",
      tags: ["UNITY C#", "NEAR-COMPLETE", "EN / ES / LATIN", "NEAR-TERM LAUNCH"]
    },
    despertar: {
      title: "El Despertar del Abismo",
      desc: "A warm, hand-painted watercolor reef diorama celebrating emotional storytelling, cozy village charm, and vibrant underwater atmosphere.",
      tags: ["UE5 C++", "ACTIVE FLAGSHIP", "WATERCOLOR DIORAMA", "STEAM NEXT FEST TARGET"]
    }
  };

  const worldTabs = Array.from(document.querySelectorAll("[data-world]"));
  worldTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const key = tab.getAttribute("data-world");
      const data = WORLDS[key];
      if (!data) return;

      worldTabs.forEach((t) => {
        const act = t === tab;
        t.classList.toggle("is-active", act);
        t.setAttribute("aria-selected", String(act));
      });

      document.getElementById("world-title").textContent = data.title;
      document.getElementById("world-desc").textContent = data.desc;
      const tagsEl = document.getElementById("world-tags");
      if (tagsEl) tagsEl.innerHTML = data.tags.map((tg) => `<span>${tg}</span>`).join("");

      if (window.CreepyCuteWorlds && window.CreepyCuteWorlds.setWorld) {
        window.CreepyCuteWorlds.setWorld(key);
      }

      playSfx("lamp");
      trackEvent("world_switch", { world: key });
      unlockCuriosity("worlds-vault");
    });
  });

  const vaultCover = document.getElementById("vault-cover");
  const vaultDossier = document.getElementById("vault-dossier");
  const breakSealBtn = document.getElementById("break-seal-btn");
  const breakSealCta = document.getElementById("break-seal-cta");
  const resealBtn = document.getElementById("reseal-btn");

  function openVault() {
    if (!vaultCover || !vaultDossier) return;
    playSfx("crack");
    trackEvent("wax_seal_open");
    unlockCuriosity("worlds-vault");
    if (breakSealBtn) breakSealBtn.classList.add("is-cracking");
    window.setTimeout(() => {
      vaultCover.hidden = true;
      vaultDossier.hidden = false;
      if (breakSealBtn) breakSealBtn.classList.remove("is-cracking");
    }, prefersReducedMotion ? 0 : 320);
  }
  if (breakSealBtn) breakSealBtn.addEventListener("click", openVault);
  if (breakSealCta) breakSealCta.addEventListener("click", openVault);
  if (resealBtn) {
    resealBtn.addEventListener("click", () => {
      vaultDossier.hidden = true;
      vaultCover.hidden = false;
      playSfx("tick");
    });
  }

  /* ------------------------------------------------------------------------
     Room 05: Post-Funding Execution Overworld Roadmap
     ------------------------------------------------------------------------ */
  const PHASES = [
    {
      status: "STAGE 01 // LAUNCH",
      title: "Full-Time & First Revenue",
      desc: "Studio workstation setup, Spanish S.L. incorporation, commercial Steam launch of Liturgies of the Abyss, and our opening wave of rapid indie releases.",
      bullets: ["Studio hardware setup", "Spanish S.L. incorporation", "Liturgies of the Abyss launch", "Opening indie releases"]
    },
    {
      status: "STAGE 02 // SHOWCASE",
      title: "Steam Next Fest & Grants",
      desc: "Public showcase and Steam Next Fest for El Despertar del Abismo, Epic MegaGrants and Spanish / EU non-dilutive grant milestones, plus ongoing indie drops.",
      bullets: ["Steam Next Fest showcase", "Epic MegaGrants milestone", "Spain / EU grant applications", "Ongoing indie cadence"]
    },
    {
      status: "STAGE 03 // SCALE",
      title: "Flagship Launch & Consoles",
      desc: "Full PC launch of El Despertar del Abismo, Xbox / ID@Xbox, Switch and PlayStation porting, and follow-up flagship worlds entering active production.",
      bullets: ["El Despertar PC launch", "Xbox / Switch / PS porting", "Next flagship titles"]
    },
    {
      status: "STAGE 04 // COMPOUND",
      title: "Self-Sustaining Catalog",
      desc: "A multi-title indie and flagship catalog generating recurring Steam and console back-catalog revenue—positioned for Seed expansion or profitable independence.",
      bullets: ["Recurring back-catalog", "Console expansion", "Seed or independence optionality"]
    }
  ];

  const mapNodes = Array.from(document.querySelectorAll("[data-phase]"));
  const owlRunner = document.getElementById("map-owl-runner");
  let activePhase = 0;

  function setPhase(index, fromUser = true) {
    activePhase = (index + PHASES.length) % PHASES.length;
    const p = PHASES[activePhase];
    mapNodes.forEach((node, i) => {
      const act = i === activePhase;
      node.classList.toggle("is-active", act);
      node.setAttribute("aria-selected", String(act));
    });
    if (owlRunner) {
      owlRunner.style.left = ["12.5%", "37.5%", "62.5%", "87.5%"][activePhase];
    }
    document.getElementById("road-status").textContent = p.status;
    document.getElementById("road-title").textContent = p.title;
    document.getElementById("road-desc").textContent = p.desc;
    const bulletsEl = document.getElementById("road-bullets");
    if (bulletsEl) bulletsEl.innerHTML = p.bullets.map((b) => `<li>${b}</li>`).join("");
    if (fromUser) {
      playSfx("hop");
      trackEvent("roadmap_step", { stage: activePhase + 1 });
      unlockCuriosity("roadmap");
    }
  }

  mapNodes.forEach((node) => {
    node.addEventListener("click", () => setPhase(Number(node.getAttribute("data-phase")), true));
  });
  const roadPrev = document.getElementById("road-prev");
  const roadNext = document.getElementById("road-next");
  if (roadPrev) roadPrev.addEventListener("click", () => setPhase(activePhase - 1, true));
  if (roadNext) roadNext.addEventListener("click", () => setPhase(activePhase + 1, true));

  /* ------------------------------------------------------------------------
     Room 06: Path A / Path B Quick-Fill Triggers
     ------------------------------------------------------------------------ */
  document.querySelectorAll("[data-select-path]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const pathKey = btn.getAttribute("data-select-path");
      const roleSel = document.getElementById("inv-role");
      const msgArea = document.getElementById("inv-message");
      if (pathKey === "path-a") {
        if (roleSel) roleSel.value = "Venture Capital";
        if (msgArea) msgArea.value = "Hi Felipe & Jessica — I'd love to discuss Path A (Pre-Seed / publishing) and review your full pitch deck and private materials.";
      } else {
        if (roleSel) roleSel.value = "Tech Platform / In-House Pod";
        if (msgArea) msgArea.value = "Hi Felipe & Jessica — I'd love to discuss Path B (dedicated In-House AI Game Studio Pod) and review your private materials.";
      }
      playSfx("chime");
      trackEvent("path_select", { path: pathKey });
      const target = document.getElementById("investors");
      if (target) target.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
      window.setTimeout(() => {
        const nameInput = document.getElementById("inv-name");
        if (nameInput) nameInput.focus();
      }, 450);
    });
  });

  /* ------------------------------------------------------------------------
     Collectible Tilt on Founder Cards
     ------------------------------------------------------------------------ */
  if (!prefersReducedMotion) {
    document.querySelectorAll(".founder-card").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        const dx = (e.clientX - r.left) / r.width - 0.5;
        const dy = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(600px) rotateY(${dx * 7}deg) rotateX(${-dy * 7}deg) translateY(-4px)`;
      });
      card.addEventListener("pointerleave", () => { card.style.transform = ""; });
    });
  }

  /* ------------------------------------------------------------------------
     Scroll Reveal Observer
     ------------------------------------------------------------------------ */
  const reveals = document.querySelectorAll("[data-reveal]");
  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    reveals.forEach((el) => el.classList.add("is-visible"));
  } else {
    const revObs = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    reveals.forEach((el) => revObs.observe(el));
  }

  /* ------------------------------------------------------------------------
     Pitch Deck Modal
     ------------------------------------------------------------------------ */
  const deckModal = document.getElementById("deck-modal");
  let lastTrigger = null;

  function openDeckModal(trigger) {
    if (!deckModal) return;
    lastTrigger = trigger || document.activeElement;
    deckModal.classList.add("is-open");
    deckModal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    playSfx("chime");
    trackEvent("deck_modal_open");
    window.setTimeout(() => {
      const inp = deckModal.querySelector("input");
      if (inp) inp.focus();
    }, 60);
  }
  function closeDeckModal() {
    if (!deckModal) return;
    deckModal.classList.remove("is-open");
    deckModal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    if (lastTrigger && typeof lastTrigger.focus === "function") lastTrigger.focus();
  }

  document.querySelectorAll("[data-open-deck-modal]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      openDeckModal(btn);
    });
  });
  document.querySelectorAll("[data-close-deck-modal]").forEach((btn) => {
    btn.addEventListener("click", closeDeckModal);
  });

  const scoutOpenDeck = document.getElementById("scout-open-deck");
  if (scoutOpenDeck) {
    scoutOpenDeck.addEventListener("click", () => {
      closeScoutModal();
      openDeckModal(scoutOpenDeck);
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (privacyModal && privacyModal.classList.contains("is-open")) closePrivacyModal();
      else if (deckModal && deckModal.classList.contains("is-open")) closeDeckModal();
      else if (scoutModal && scoutModal.classList.contains("is-open")) closeScoutModal();
      else if (mobileNav && mobileNav.classList.contains("is-open")) setMobileMenu(false);
    }
  });

  /* ------------------------------------------------------------------------
     Investor Inquiry & Deck Request Form Handling
     ------------------------------------------------------------------------ */
  function isValidEmail(val) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val.trim());
  }
  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }
  function clearErr(input) {
    const field = input.closest(".field");
    if (!field) return;
    field.classList.remove("has-error");
    const err = field.querySelector(".field-error");
    if (err) err.textContent = "";
  }
  function setErr(input, msg) {
    const field = input.closest(".field");
    if (!field) return;
    field.classList.add("has-error");
    const err = field.querySelector(".field-error");
    if (err) err.textContent = msg;
  }

  function renderConfirm(container, form, data, mode) {
    const subject = encodeURIComponent(
      `[Creepycute Games Inquiry] ${data.name}${data.firm ? ` — ${data.firm}` : ""}`
    );
    const bodyText = [
      "Hello Felipe & Jessica,",
      "",
      "I explored creepycute.games and would like to request your private Pre-Seed pitch deck and materials.",
      "",
      `Name: ${data.name}`,
      data.firm ? `Firm / Fund: ${data.firm}` : null,
      `Email: ${data.email}`,
      `Organization Type: ${data.role}`,
      data.message ? `Message: ${data.message}` : null
    ].filter((l) => l !== null).join("\n");

    const mailto = `mailto:${CONFIG.studioEmail}?subject=${subject}&body=${encodeURIComponent(bodyText)}`;

    container.innerHTML =
      mode === "sent"
        ? `
          <div class="form-confirmation__badge">&#9679; REQUEST RECEIVED</div>
          <h4>Thank you, ${escapeHtml(data.name)}.</h4>
          <p>Your request has been sent to Felipe &amp; Jessica. We typically reply to <strong>${escapeHtml(data.email)}</strong> promptly.</p>
          <div class="confirmation-actions">
            <a href="${mailto}" class="px-btn px-btn--secondary px-btn--sm">Open Email Copy</a>
          </div>
          <button type="button" class="confirmation-reset">Send another inquiry</button>
        `
        : `
          <div class="form-confirmation__badge">&#9679; READY TO SEND</div>
          <h4>Note prepared for ${escapeHtml(data.name)}.</h4>
          <p>Open your email client below to send directly to <strong>${escapeHtml(CONFIG.studioEmail)}</strong>, or copy the message text.</p>
          <div class="confirmation-actions">
            <a href="${mailto}" class="px-btn px-btn--primary px-btn--sm">Open Email Client</a>
            <button type="button" class="px-btn px-btn--secondary px-btn--sm" data-copy-summary>Copy Message</button>
          </div>
          <button type="button" class="confirmation-reset">Edit details</button>
        `;

    const copyBtn = container.querySelector("[data-copy-summary]");
    if (copyBtn) copyBtn.addEventListener("click", () => copyText(bodyText, "Message copied!"));
    const resetBtn = container.querySelector(".confirmation-reset");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        container.hidden = true;
        container.innerHTML = "";
        form.hidden = false;
        if (mode === "sent") form.reset();
      });
    }
    form.hidden = true;
    container.hidden = false;
  }

  document.querySelectorAll("[data-inquiry-form]").forEach((form) => {
    const confirmEl =
      form.id === "modal-deck-form"
        ? document.getElementById("modal-deck-confirmation")
        : document.getElementById("investor-form-confirmation");

    form.querySelectorAll("input, select, textarea").forEach((c) => {
      c.addEventListener("input", () => clearErr(c));
      c.addEventListener("change", () => clearErr(c));
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const nameIn = form.querySelector("[name='name']");
      const firmIn = form.querySelector("[name='firm']");
      const emailIn = form.querySelector("[name='email']");
      const roleIn = form.querySelector("[name='role']");
      const msgIn = form.querySelector("[name='message']");
      const consentIn = form.querySelector("[name='consent']");
      const submitBtn = form.querySelector("button[type='submit']");

      let ok = true;
      if (!nameIn.value.trim()) { setErr(nameIn, "Please enter your name."); ok = false; }
      if (!emailIn.value.trim()) { setErr(emailIn, "Please enter your email."); ok = false; }
      else if (!isValidEmail(emailIn.value)) { setErr(emailIn, "Invalid email address."); ok = false; }
      if (!roleIn.value) { setErr(roleIn, "Select an organization type."); ok = false; }
      if (msgIn && msgIn.hasAttribute("required") && !msgIn.value.trim()) {
        setErr(msgIn, "Please include a short note.");
        ok = false;
      }
      if (consentIn && !consentIn.checked) {
        setErr(consentIn, "Please accept the Privacy Policy and Terms to continue.");
        ok = false;
      }
      if (!ok) return;

      const data = {
        name: nameIn.value.trim(),
        firm: firmIn ? firmIn.value.trim() : "",
        email: emailIn.value.trim(),
        role: roleIn.value,
        message: msgIn ? msgIn.value.trim() : ""
      };

      if (CONFIG.formspreeEndpoint) {
        const prev = submitBtn ? submitBtn.textContent : "";
        if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = "Sending..."; }
        try {
          const res = await fetch(CONFIG.formspreeEndpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json", Accept: "application/json" },
            body: JSON.stringify({ ...data, _subject: `[Creepycute Games Inquiry] ${data.name}` })
          });
          if (!res.ok) throw new Error("Endpoint error");
          playSfx("badge");
          showToast("Request sent to Felipe & Jessica!");
          if (confirmEl) renderConfirm(confirmEl, form, data, "sent");
        } catch {
          playSfx("chime");
          showToast("Email client fallback ready");
          if (confirmEl) renderConfirm(confirmEl, form, data, "fallback");
        } finally {
          if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = prev; }
        }
        return;
      }

      playSfx("chime");
      trackEvent("inquiry_submit", { org_type: data.role, form_id: form.id });
      showToast("Inquiry ready to send");
      if (confirmEl) renderConfirm(confirmEl, form, data, "fallback");
    });
  });

  /* ------------------------------------------------------------------------
     Player Data & Account Deletion Request Form (account-deletion.html)
     ------------------------------------------------------------------------ */
  document.querySelectorAll("[data-deletion-form]").forEach((form) => {
    const confirmEl = document.getElementById("deletion-form-confirmation");

    form.querySelectorAll("input, select, textarea").forEach((c) => {
      c.addEventListener("input", () => clearErr(c));
      c.addEventListener("change", () => clearErr(c));
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const gameIn = form.querySelector("[name='game']");
      const platformIn = form.querySelector("[name='platform']");
      const emailIn = form.querySelector("[name='email']");
      const idIn = form.querySelector("[name='playerId']");
      const typeIn = form.querySelector("[name='requestType']");
      const consentIn = form.querySelector("[name='consent']");

      let ok = true;
      if (!gameIn.value.trim()) { setErr(gameIn, "Please enter the game title."); ok = false; }
      if (!platformIn.value) { setErr(platformIn, "Please select a platform."); ok = false; }
      if (!emailIn.value.trim()) { setErr(emailIn, "Please enter your email address."); ok = false; }
      else if (!isValidEmail(emailIn.value)) { setErr(emailIn, "Please enter a valid email address."); ok = false; }
      if (!typeIn.value) { setErr(typeIn, "Please select a request type."); ok = false; }
      if (consentIn && !consentIn.checked) {
        setErr(consentIn, "Please confirm ownership and consent to proceed.");
        ok = false;
      }
      if (!ok) return;

      const game = gameIn.value.trim();
      const platform = platformIn.value;
      const email = emailIn.value.trim();
      const playerId = idIn ? idIn.value.trim() : "";
      const requestType = typeIn.value;

      const bodyText = [
        "Hello Creepycute Games Privacy Desk,",
        "",
        `I am submitting the following player privacy request under the Games Privacy Policy:`,
        "",
        `Request Type: ${requestType}`,
        `Game Title: ${game}`,
        `Platform: ${platform}`,
        `Contact Email: ${email}`,
        playerId ? `Player / Support ID: ${playerId}` : null,
        "",
        "Please confirm receipt and next steps."
      ].filter((l) => l !== null).join("\n");

      const subject = encodeURIComponent(`[Data Deletion Request] ${game} (${platform})`);
      const mailto = `mailto:${CONFIG.studioEmail}?subject=${subject}&body=${encodeURIComponent(bodyText)}`;

      if (confirmEl) {
        confirmEl.innerHTML = `
          <div class="form-confirmation__badge">&#9679; REQUEST PREPARED</div>
          <h4>Ready to send for ${escapeHtml(game)}.</h4>
          <p>Open your email client below to submit this request directly to <strong>${escapeHtml(CONFIG.studioEmail)}</strong>, or copy the formatted text.</p>
          <div class="confirmation-actions">
            <a href="${mailto}" class="px-btn px-btn--primary px-btn--sm">Open Email Client</a>
            <button type="button" class="px-btn px-btn--secondary px-btn--sm" data-copy-del-summary>Copy Request</button>
          </div>
          <button type="button" class="confirmation-reset">Edit request</button>
        `;
        const copyBtn = confirmEl.querySelector("[data-copy-del-summary]");
        if (copyBtn) copyBtn.addEventListener("click", () => copyText(bodyText, "Deletion request copied!"));
        const resetBtn = confirmEl.querySelector(".confirmation-reset");
        if (resetBtn) {
          resetBtn.addEventListener("click", () => {
            confirmEl.hidden = true;
            confirmEl.innerHTML = "";
            form.hidden = false;
          });
        }
        form.hidden = true;
        confirmEl.hidden = false;
      }

      playSfx("chime");
      showToast("Data request ready to send");
    });
  });

  /* ------------------------------------------------------------------------
     Game Catalog Cards -> Trigger Interactive World Preview & Smooth Scroll
     ------------------------------------------------------------------------ */
  document.querySelectorAll("[data-preview-world]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const worldKey = btn.getAttribute("data-preview-world");
      const targetTab = document.querySelector(`.world-tab[data-world="${worldKey}"]`);
      if (targetTab) targetTab.click();
      const previewEl = document.getElementById("worlds");
      if (previewEl) previewEl.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
})();
