/**
 * CreepyCute Studio — Interactive Investor Experience Controller
 * - Optional Web Audio API soft 8-bit music-box chimes (muted by default)
 * - Live Mood Switcher (twilight / bloodmoon / ghosthour)
 * - Studio Explorer Curiosity Tracker (0/5 -> Honorary Spirit Scout badge)
 * - Scope Cartridge Console (4 transmedia horizons)
 * - Wax-Sealed Vault interaction
 * - Overworld Roadmap hopping owl scout
 * - Investor Inquiry Forms + Pitch Deck Modal (zero backend required)
 */

const CONFIG = {
  studioName: "CreepyCute Studio",
  studioEmail: "founders@creepycute.games",
  // Optional: paste a Formspree URL like "https://formspree.io/f/xxxxxxxx"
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
      case "chime":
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
     Explorer Curiosity Tracker (0/5 -> Honorary Spirit Scout!)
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
      showToast("5/5! Honorary Spirit Scout unlocked!");
      window.setTimeout(openScoutModal, 550);
    }
  }

  // Expose tiny safe bridge for pixel-art.js
  window.CreepyCuteApp = { playSfx, unlockCuriosity };

  // Wire Hero Diorama quick-trigger pills (desktop & mobile)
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
     Live Lighting Mood Switcher (twilight / bloodmoon / ghosthour)
     ------------------------------------------------------------------------ */
  const moodBtns = Array.from(document.querySelectorAll("[data-mood-btn]"));
  const MOOD_NAMES = {
    twilight: "Twilight Rose",
    bloodmoon: "Blood Moon",
    ghosthour: "Ghost Hour"
  };

  moodBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const mood = btn.getAttribute("data-mood-btn");
      if (!mood) return;
      document.documentElement.setAttribute("data-mood", mood);
      moodBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
      document.dispatchEvent(new CustomEvent("creepycute:mood", { detail: { mood } }));
      playSfx("lamp");
      showToast(`Mood: ${MOOD_NAMES[mood] || mood}`);
    });
  });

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
      showToast("Copy unavailable — select email manually");
    }
  }

  document.querySelectorAll("[data-copy-email]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const email = btn.getAttribute("data-copy-email") || CONFIG.studioEmail;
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
     Room 03: Scope Cartridge Console (Studio Reach)
     ------------------------------------------------------------------------ */
  const CARTRIDGES = {
    games: {
      code: "LOADED // CARTRIDGE 01 OF 04",
      horizon: "PORTFOLIO STRATEGY",
      title: "Dual-Cadence Portfolio",
      desc: "Rather than risking everything on one multi-year bet, CreepyCute pairs rapid indie launches for fast validation and community growth with periodic flagship worlds designed for deeper margin and back-catalog longevity.",
      bars: [
        { label: "Production Velocity", tag: "AI-ACCELERATED", val: 92 },
        { label: "Portfolio Balance", tag: "HIGH DIVERSITY", val: 96 },
        { label: "Back-Catalog Value", tag: "COMPOUNDING", val: 88 }
      ],
      note: "Private financial projections & release cadence shared in our investor deck."
    },
    merch: {
      code: "LOADED // CARTRIDGE 02 OF 04",
      horizon: "PRODUCTION ENGINE",
      title: "Human Craft + AI Stack",
      desc: "Human creative authorship leads every frame and line of architecture while integrated AI and Blender/Python automation compress iteration cycles, prototyping, and localization with clear IP disclosure.",
      bars: [
        { label: "Creative Direction", tag: "HUMAN-AUTHORED", val: 100 },
        { label: "Native Engineering", tag: "UE5 & UNITY", val: 95 },
        { label: "Workflow Clarity", tag: "TRANSPARENT", val: 94 }
      ],
      note: "Designed for Steam transparency guidelines and clean copyright ownership."
    },
    audio: {
      code: "LOADED // CARTRIDGE 03 OF 04",
      horizon: "PLAYER ACQUISITION",
      title: "Accessible Pricing Edge",
      desc: "By building leanly without bloated legacy overhead, CreepyCute brings handcrafted atmosphere and distinct original worlds to players at accessible price points that reduce purchase friction.",
      bars: [
        { label: "Buyer Friction", tag: "LOW FRICTION", val: 93 },
        { label: "Shareable Identity", tag: "ORGANIC REACH", val: 96 },
        { label: "Platform Reach", tag: "MULTI-PLATFORM", val: 90 }
      ],
      note: "Full pricing tiers and scenario modeling are shared privately upon request."
    },
    community: {
      code: "LOADED // CARTRIDGE 04 OF 04",
      horizon: "DEAL FLEXIBILITY",
      title: "Seeking Pre-Seed or In-House Pod",
      desc: "We are actively raising Pre-Seed capital from Gaming & AI VCs, angels, accelerators, and Spanish public innovation programs—and we are equally open to joining a major tech platform or publisher as a dedicated two-person In-House AI Game Studio Pod.",
      bars: [
        { label: "Pre-Seed Raise", tag: "SEEKING BACKERS", val: 95 },
        { label: "In-House Game Pod", tag: "OPEN TO JOIN", val: 92 },
        { label: "Regional Advantage", tag: "SPAIN -> GLOBAL", val: 94 }
      ],
      note: "Let's align on the partnership model that best fits your thesis."
    }
  };

  const cartBtns = Array.from(document.querySelectorAll("[data-cartridge]"));
  cartBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-cartridge");
      const data = CARTRIDGES[key];
      if (!data) return;

      cartBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });

      document.getElementById("scope-code").textContent = data.code;
      document.getElementById("scope-horizon").textContent = data.horizon;
      document.getElementById("scope-title").textContent = data.title;
      document.getElementById("scope-desc").textContent = data.desc;
      document.getElementById("scope-note").textContent = data.note;

      data.bars.forEach((b, i) => {
        const idx = i + 1;
        document.getElementById(`bar-label-${idx}`).textContent = b.label;
        document.getElementById(`bar-val-${idx}`).textContent = b.tag;
        document.getElementById(`bar-fill-${idx}`).style.width = `${b.val}%`;
      });

      playSfx("cart");
      unlockCuriosity("scope");
    });
  });

  /* ------------------------------------------------------------------------
     Room 04: Wax-Sealed Vault (Confidential Slate)
     ------------------------------------------------------------------------ */
  const vaultCover = document.getElementById("vault-cover");
  const vaultDossier = document.getElementById("vault-dossier");
  const breakSealBtn = document.getElementById("break-seal-btn");
  const breakSealCta = document.getElementById("break-seal-cta");
  const resealBtn = document.getElementById("reseal-btn");

  function openVault() {
    if (!vaultCover || !vaultDossier) return;
    playSfx("crack");
    unlockCuriosity("vault");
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
     Room 05: Interactive Pixel Overworld Roadmap
     ------------------------------------------------------------------------ */
  const PHASES = [
    {
      status: "PHASE 01 // ACTIVE NOW",
      title: "Full-Time Transition & Studio Setup",
      desc: "Equipping the CreepyCute studio in Spain, transitioning both co-founders to full-time dedication, and formalizing strategic Pre-Seed, accelerator, or In-House Pod partnerships.",
      bullets: ["Dedicated UE5 & AI workstations", "Full-time co-founder commitment", "Aligned early partners"]
    },
    {
      status: "PHASE 02 // UPCOMING",
      title: "Debut Slate Delivery",
      desc: "Finalizing Liturgies of the Abyss (Unity) and advancing El Despertar del Abismo (UE5 C++) toward partner review, localization polish, and global PC storefront launch.",
      bullets: ["Unity debut completion", "UE5 vertical progression", "Transparent Steam readiness"]
    },
    {
      status: "PHASE 03 // PLANNED",
      title: "Dual-Cadence Portfolio Expansion",
      desc: "Activating our repeatable studio cadence—combining rapid indie experiments for community learning with periodic flagship original worlds across our unified pipeline.",
      bullets: ["Repeatable indie cadence", "Periodic flagship releases", "Growing back-catalog"]
    },
    {
      status: "PHASE 04 // PLANNED",
      title: "Multi-Platform & Franchise Scale",
      desc: "Extending proven original universes to console ecosystems alongside physical collectibles, soundtracks, artbooks, and long-term licensing collaborations.",
      bullets: ["Console platform ports", "Collectibles & audio", "Durable studio franchise"]
    }
  ];

  const mapNodes = Array.from(document.querySelectorAll("[data-phase]"));
  const owlRunner = document.getElementById("map-owl-runner");
  let activePhase = 0;

  function setPhase(index, fromUser = true) {
    activePhase = (index + PHASES.length) % PHASES.length;
    const p = PHASES[activePhase];
    mapNodes.forEach((node, i) => {
      const isAct = i === activePhase;
      node.classList.toggle("is-active", isAct);
      node.setAttribute("aria-selected", String(isAct));
    });
    if (owlRunner) {
      const positions = ["12.5%", "37.5%", "62.5%", "87.5%"];
      owlRunner.style.left = positions[activePhase];
    }
    document.getElementById("road-status").textContent = p.status;
    document.getElementById("road-title").textContent = p.title;
    document.getElementById("road-desc").textContent = p.desc;
    const bulletsEl = document.getElementById("road-bullets");
    if (bulletsEl) {
      bulletsEl.innerHTML = p.bullets.map((b) => `<li>${b}</li>`).join("");
    }
    if (fromUser) {
      playSfx("hop");
      unlockCuriosity("roadmap");
    }
  }

  mapNodes.forEach((node) => {
    node.addEventListener("click", () => {
      setPhase(Number(node.getAttribute("data-phase")), true);
    });
  });

  const roadPrev = document.getElementById("road-prev");
  const roadNext = document.getElementById("road-next");
  if (roadPrev) roadPrev.addEventListener("click", () => setPhase(activePhase - 1, true));
  if (roadNext) roadNext.addEventListener("click", () => setPhase(activePhase + 1, true));

  /* ------------------------------------------------------------------------
     Subtle Collectible Tilt on Founder Cards
     ------------------------------------------------------------------------ */
  if (!prefersReducedMotion) {
    document.querySelectorAll(".founder-card").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        const dx = (e.clientX - r.left) / r.width - 0.5;
        const dy = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(600px) rotateY(${dx * 8}deg) rotateX(${-dy * 8}deg) translateY(-4px)`;
      });
      card.addEventListener("pointerleave", () => {
        card.style.transform = "";
      });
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
     Pitch Deck Request Modal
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
      if (deckModal && deckModal.classList.contains("is-open")) closeDeckModal();
      else if (scoutModal && scoutModal.classList.contains("is-open")) closeScoutModal();
      else if (mobileNav && mobileNav.classList.contains("is-open")) setMobileMenu(false);
    }
  });

  /* ------------------------------------------------------------------------
     Investor Inquiry & Deck Form Handling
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
      `[Investor Inquiry] ${data.name}${data.firm ? ` — ${data.firm}` : ""}`
    );
    const bodyText = [
      "Hello CreepyCute Team,",
      "",
      "I explored the interactive CreepyCute studio dossier and would like to request the investor pitch deck.",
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
          <p>Your deck request has been sent. We typically reply to <strong>${escapeHtml(data.email)}</strong> within one business day.</p>
          <div class="confirmation-actions">
            <a href="${mailto}" class="px-btn px-btn--secondary px-btn--sm">Open Email Copy</a>
          </div>
          <button type="button" class="confirmation-reset">Send another inquiry</button>
        `
        : `
          <div class="form-confirmation__badge">&#9679; READY TO SEND</div>
          <h4>Post prepared for ${escapeHtml(data.name)}.</h4>
          <p>Open your email client below to deliver this directly to <strong>${escapeHtml(CONFIG.studioEmail)}</strong>, or copy the message text.</p>
          <div class="confirmation-actions">
            <a href="${mailto}" class="px-btn px-btn--primary px-btn--sm">Open Email Client</a>
            <button type="button" class="px-btn px-btn--secondary px-btn--sm" data-copy-summary>Copy Message</button>
          </div>
          <button type="button" class="confirmation-reset">Edit details</button>
        `;

    const copyBtn = container.querySelector("[data-copy-summary]");
    if (copyBtn) {
      copyBtn.addEventListener("click", () => copyText(bodyText, "Inquiry text copied!"));
    }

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
            body: JSON.stringify({ ...data, _subject: `[CreepyCute Investor] ${data.name}` })
          });
          if (!res.ok) throw new Error("Endpoint error");
          playSfx("badge");
          showToast("Deck request sent!");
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
      showToast("Investor inquiry ready to send");
      if (confirmEl) renderConfirm(confirmEl, form, data, "fallback");
    });
  });
})();
