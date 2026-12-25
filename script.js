/**
 * CreepyCute Studio — Investor Landing Page Interactions
 * Zero backend required out of the box.
 * To enable direct silent form submission (e.g. Formspree), paste your endpoint below.
 */

const CONFIG = {
  studioName: "CreepyCute Studio",
  studioEmail: "investors@creepycute.studio",
  // Optional: Paste a Formspree URL like "https://formspree.io/f/xxxxxxxx"
  // Leave empty to use the built-in instant email client (mailto) + copy summary fallback.
  formspreeEndpoint: ""
};

(function initCreepyCute() {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------------
     Toast Feedback
     ------------------------------------------------------------------------ */
  const toastEl = document.getElementById("toast");
  const toastTextEl = document.getElementById("toast-text");
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl || !toastTextEl) return;
    toastTextEl.textContent = message;
    toastEl.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove("is-visible");
    }, 2800);
  }

  /* ------------------------------------------------------------------------
     Clipboard Helper
     ------------------------------------------------------------------------ */
  async function copyText(text, successMessage) {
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
      showToast(successMessage);
    } catch {
      showToast("Copy unavailable — please select manually");
    }
  }

  document.querySelectorAll("[data-copy-email]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const email = btn.getAttribute("data-copy-email") || CONFIG.studioEmail;
      copyText(email, `Copied ${email}`);
    });
  });

  /* ------------------------------------------------------------------------
     Sticky Header & Active Nav Link Highlighting
     ------------------------------------------------------------------------ */
  const header = document.getElementById("site-header");
  const navLinks = Array.from(document.querySelectorAll(".nav-links a[href^='#']"));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  function updateHeaderState() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 24);
  }

  updateHeaderState();
  window.addEventListener("scroll", updateHeaderState, { passive: true });

  if ("IntersectionObserver" in window && sections.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = `#${entry.target.id}`;
            navLinks.forEach((link) => {
              link.classList.toggle("is-active", link.getAttribute("href") === id);
            });
          }
        });
      },
      { rootMargin: "-42% 0px -48% 0px", threshold: 0 }
    );
    sections.forEach((sec) => navObserver.observe(sec));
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
      const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
      setMobileMenu(!isOpen);
    });

    mobileNav.querySelectorAll("a, button[data-open-deck-modal]").forEach((el) => {
      el.addEventListener("click", () => setMobileMenu(false));
    });
  }

  /* ------------------------------------------------------------------------
     Scroll Reveal Observer
     ------------------------------------------------------------------------ */
  const revealEls = document.querySelectorAll("[data-reveal]");
  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  }

  /* ------------------------------------------------------------------------
     Accessible "Request Pitch Deck" Modal
     ------------------------------------------------------------------------ */
  const modal = document.getElementById("deck-modal");
  const modalDialog = modal ? modal.querySelector(".modal__dialog") : null;
  let lastFocusedTrigger = null;

  function openModal(triggerEl) {
    if (!modal) return;
    lastFocusedTrigger = triggerEl || document.activeElement;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");

    window.setTimeout(() => {
      const firstInput = modal.querySelector("input:not([hidden])");
      if (firstInput) firstInput.focus();
      else if (modalDialog) modalDialog.focus();
    }, 60);
  }

  function closeModal() {
    if (!modal || !modal.classList.contains("is-open")) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");

    if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === "function") {
      lastFocusedTrigger.focus();
    }
  }

  document.querySelectorAll("[data-open-deck-modal]").forEach((trigger) => {
    trigger.addEventListener("click", (event) => {
      event.preventDefault();
      openModal(trigger);
    });
  });

  document.querySelectorAll("[data-close-deck-modal]").forEach((closer) => {
    closer.addEventListener("click", closeModal);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (modal && modal.classList.contains("is-open")) {
        closeModal();
      } else if (mobileNav && mobileNav.classList.contains("is-open")) {
        setMobileMenu(false);
      }
    }

    // Focus trap while modal is open
    if (event.key === "Tab" && modal && modal.classList.contains("is-open")) {
      const focusable = Array.from(
        modal.querySelectorAll(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => el.offsetParent !== null);

      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  /* ------------------------------------------------------------------------
     Investor Inquiry & Deck Request Form Handling
     ------------------------------------------------------------------------ */
  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
  }

  function clearFieldError(input) {
    const field = input.closest(".field");
    if (!field) return;
    field.classList.remove("has-error");
    const err = field.querySelector(".field-error");
    if (err) err.textContent = "";
  }

  function setFieldError(input, message) {
    const field = input.closest(".field");
    if (!field) return;
    field.classList.add("has-error");
    const err = field.querySelector(".field-error");
    if (err) err.textContent = message;
  }

  function buildInquirySummary(data) {
    const lines = [
      `Hello CreepyCute Team,`,
      ``,
      `I would like to request access to the investor pitch deck and schedule an introductory briefing.`,
      ``,
      `Name: ${data.name}`,
      data.firm ? `Firm / Fund: ${data.firm}` : null,
      `Email: ${data.email}`,
      `Organization Type: ${data.role}`,
      data.message ? `Message: ${data.message}` : null
    ].filter((line) => line !== null);

    return lines.join("\n");
  }

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  function renderConfirmation(container, form, data, mode) {
    const subject = encodeURIComponent(
      `[Investor Inquiry] ${data.name}${data.firm ? ` — ${data.firm}` : ""}`
    );
    const summaryText = buildInquirySummary(data);
    const mailtoHref = `mailto:${CONFIG.studioEmail}?subject=${subject}&body=${encodeURIComponent(summaryText)}`;

    if (mode === "sent") {
      container.innerHTML = `
        <div class="form-confirmation__badge">&#9679; Request Received</div>
        <h4>Thank you, ${escapeHtml(data.name)}.</h4>
        <p>
          Your request for the ${escapeHtml(CONFIG.studioName)} pitch deck has been sent to our founding team. We typically follow up at <strong>${escapeHtml(data.email)}</strong> within one business day.
        </p>
        <div class="confirmation-actions">
          <a href="${mailtoHref}" class="btn btn--secondary btn--sm">Open Email Copy</a>
        </div>
        <button type="button" class="confirmation-reset">Send another inquiry</button>
      `;
    } else {
      container.innerHTML = `
        <div class="form-confirmation__badge">&#9679; Ready to Send</div>
        <h4>Inquiry prepared for ${escapeHtml(data.name)}.</h4>
        <p>
          Click below to send this pre-filled request directly from your email client to <strong>${escapeHtml(CONFIG.studioEmail)}</strong>, or copy the formatted message.
        </p>
        <div class="confirmation-actions">
          <a href="${mailtoHref}" class="btn btn--primary btn--sm">Open in Email Client</a>
          <button type="button" class="btn btn--secondary btn--sm" data-copy-summary>Copy Inquiry Text</button>
        </div>
        <button type="button" class="confirmation-reset">Edit details</button>
      `;

      const copyBtn = container.querySelector("[data-copy-summary]");
      if (copyBtn) {
        copyBtn.addEventListener("click", () => {
          copyText(summaryText, "Inquiry text copied to clipboard");
        });
      }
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
    const confirmationEl =
      form.id === "modal-deck-form"
        ? document.getElementById("modal-deck-confirmation")
        : document.getElementById("investor-form-confirmation");

    form.querySelectorAll("input, select, textarea").forEach((control) => {
      control.addEventListener("input", () => clearFieldError(control));
      control.addEventListener("change", () => clearFieldError(control));
    });

    form.addEventListener("submit", async (event) => {
      event.preventDefault();

      const nameInput = form.querySelector("[name='name']");
      const firmInput = form.querySelector("[name='firm']");
      const emailInput = form.querySelector("[name='email']");
      const roleInput = form.querySelector("[name='role']");
      const messageInput = form.querySelector("[name='message']");
      const submitBtn = form.querySelector("button[type='submit']");

      let isValid = true;

      if (!nameInput.value.trim()) {
        setFieldError(nameInput, "Please enter your name.");
        isValid = false;
      }

      if (!emailInput.value.trim()) {
        setFieldError(emailInput, "Please enter your email address.");
        isValid = false;
      } else if (!isValidEmail(emailInput.value)) {
        setFieldError(emailInput, "Please enter a valid email address.");
        isValid = false;
      }

      if (!roleInput.value) {
        setFieldError(roleInput, "Please select your organization type.");
        isValid = false;
      }

      if (messageInput && messageInput.hasAttribute("required") && !messageInput.value.trim()) {
        setFieldError(messageInput, "Please include a short message.");
        isValid = false;
      }

      if (!isValid) {
        const firstInvalid = form.querySelector(".has-error input, .has-error select, .has-error textarea");
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const data = {
        name: nameInput.value.trim(),
        firm: firmInput ? firmInput.value.trim() : "",
        email: emailInput.value.trim(),
        role: roleInput.value,
        message: messageInput ? messageInput.value.trim() : ""
      };

      // If Formspree endpoint is configured, attempt real POST submission
      if (CONFIG.formspreeEndpoint) {
        const originalLabel = submitBtn ? submitBtn.innerHTML : "";
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = "Sending...";
        }

        try {
          const response = await fetch(CONFIG.formspreeEndpoint, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json"
            },
            body: JSON.stringify({
              ...data,
              _subject: `[CreepyCute Investor Inquiry] ${data.name}`
            })
          });

          if (!response.ok) throw new Error("Form endpoint returned non-OK status");
          showToast("Deck request sent successfully");
          if (confirmationEl) renderConfirmation(confirmationEl, form, data, "sent");
        } catch {
          showToast("Fallback ready — open email client to send");
          if (confirmationEl) renderConfirmation(confirmationEl, form, data, "fallback");
        } finally {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalLabel;
          }
        }
        return;
      }

      // Default zero-backend mode: polished confirmation with mailto + copy summary
      showToast("Investor inquiry ready to send");
      if (confirmationEl) renderConfirmation(confirmationEl, form, data, "fallback");
    });
  });

  /* ------------------------------------------------------------------------
     Subtle Ambient Twilight Motes on Hero Canvas
     ------------------------------------------------------------------------ */
  const canvas = document.getElementById("hero-motes");
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let rafId = null;

    const palette = [
      "rgba(249, 223, 184, 0.55)",
      "rgba(244, 167, 195, 0.5)",
      "rgba(247, 241, 235, 0.35)"
    ];

    const motes = [];
    const MOTE_COUNT = 26;

    function resizeCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function createMote() {
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        radius: 0.9 + Math.random() * 2.1,
        vx: (Math.random() - 0.5) * 0.16,
        vy: -0.08 - Math.random() * 0.18,
        phase: Math.random() * Math.PI * 2,
        speed: 0.008 + Math.random() * 0.012,
        color: palette[Math.floor(Math.random() * palette.length)]
      };
    }

    resizeCanvas();
    for (let i = 0; i < MOTE_COUNT; i += 1) {
      motes.push(createMote());
    }

    window.addEventListener("resize", resizeCanvas, { passive: true });

    function drawFrame() {
      ctx.clearRect(0, 0, width, height);
      for (const m of motes) {
        m.x += m.vx + Math.sin(m.phase) * 0.1;
        m.y += m.vy;
        m.phase += m.speed;

        if (m.y < -10) {
          m.y = height + 10;
          m.x = Math.random() * width;
        }
        if (m.x < -10) m.x = width + 10;
        if (m.x > width + 10) m.x = -10;

        const alpha = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(m.phase));
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = m.color;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      rafId = window.requestAnimationFrame(drawFrame);
    }

    drawFrame();

    document.addEventListener("visibilitychange", () => {
      if (document.hidden && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!document.hidden && !rafId) {
        drawFrame();
      }
    });
  }
})();
