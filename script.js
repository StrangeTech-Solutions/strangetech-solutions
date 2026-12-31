/* =========================================================
   CONFIGURATION — EDIT THESE TWO VALUES BEFORE LAUNCH
   ========================================================= */
const WHATSAPP = ""; // Optional: country code + number, digits only, e.g. "919876543210"
const EMAIL = "";    // Optional: e.g. "hello@strangetech.store"
const FORMSPREE_ENDPOINT = "https://formspree.io/f/moewbljg";

/* =========================================================
   DO NOT NEED TO EDIT BELOW UNLESS CUSTOMIZING BEHAVIOUR
   ========================================================= */
(() => {
  "use strict";

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cleanWhatsApp = WHATSAPP.replace(/\D/g, "");
  const cleanEmail = EMAIL.trim();

  /* ---------------------------------------------------------
     1. Contact config (email, direct WhatsApp, floating button)
     --------------------------------------------------------- */
  const mailEl = document.getElementById("mail");
  const waDirectEl = document.getElementById("whatsapp-direct");
  const fabWhatsApp = document.getElementById("fab-whatsapp");

  if (cleanEmail && mailEl) {
    mailEl.hidden = false;
    mailEl.textContent = "Or email us: ";
    const mailLink = document.createElement("a");
    mailLink.href = "mailto:" + cleanEmail;
    mailLink.textContent = cleanEmail;
    mailEl.appendChild(mailLink);
  }

  if (cleanWhatsApp && waDirectEl) {
    waDirectEl.hidden = false;
    waDirectEl.textContent = "Or message directly on ";
    const waLink = document.createElement("a");
    waLink.href = "https://wa.me/" + cleanWhatsApp;
    waLink.target = "_blank";
    waLink.rel = "noopener noreferrer";
    waLink.textContent = "WhatsApp";
    waDirectEl.appendChild(waLink);
  }

  if (fabWhatsApp && cleanWhatsApp) {
    const greeting = "Hi StrangeTech Solutions, I'd like to ask about a free quote.";
    fabWhatsApp.href = "https://wa.me/" + cleanWhatsApp + "?text=" + encodeURIComponent(greeting);
    fabWhatsApp.target = "_blank";
    fabWhatsApp.rel = "noopener noreferrer";
    fabWhatsApp.setAttribute("aria-label", "Chat with StrangeTech Solutions on WhatsApp");
    fabWhatsApp.title = "Chat on WhatsApp";
  }

  /* ---------------------------------------------------------
     2. Sticky header state + mobile hamburger menu
     --------------------------------------------------------- */
  const header = document.getElementById("site-header");
  const navToggle = document.getElementById("nav-toggle");
  const navMenu = document.getElementById("nav-menu");
  const navAnchors = Array.from(document.querySelectorAll(".nav-menu a[data-section]"));

  function setMenuOpen(open) {
    if (!navToggle || !navMenu) return;
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
    navMenu.classList.toggle("is-open", open);
  }

  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      const isOpen = navToggle.getAttribute("aria-expanded") === "true";
      setMenuOpen(!isOpen);
    });

    navMenu.addEventListener("click", (e) => {
      if (e.target.closest("a")) {
        setMenuOpen(false);
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && navToggle.getAttribute("aria-expanded") === "true") {
        setMenuOpen(false);
        navToggle.focus();
      }
    });

    document.addEventListener("click", (e) => {
      if (
        navToggle.getAttribute("aria-expanded") === "true" &&
        !navMenu.contains(e.target) &&
        !navToggle.contains(e.target)
      ) {
        setMenuOpen(false);
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth >= 900) {
        setMenuOpen(false);
      }
    });
  }

  /* ---------------------------------------------------------
     3. Active navbar section highlighting
     --------------------------------------------------------- */
  const trackedSections = ["services", "work", "process", "about", "faq", "contact"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  function updateActiveSection() {
    const markerY = window.scrollY + (header ? header.offsetHeight : 68) + Math.min(180, window.innerHeight * 0.25);
    let activeId = "";

    for (const sec of trackedSections) {
      if (sec.offsetTop <= markerY) {
        activeId = sec.id;
      }
    }

    // If user is near the very bottom, highlight contact
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40) {
      activeId = "contact";
    }

    for (const link of navAnchors) {
      const isActive = link.dataset.section === activeId;
      link.classList.toggle("is-active", isActive);
      if (isActive) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    }
  }

  /* ---------------------------------------------------------
     4. Scroll reveal for sections & cards
     --------------------------------------------------------- */
  const revealItems = Array.from(document.querySelectorAll(".reveal"));

  // Add subtle stagger inside grids
  document.querySelectorAll(".services-grid, .work-grid, .process-list").forEach((group) => {
    group.querySelectorAll(".reveal").forEach((item, index) => {
      item.style.setProperty("--reveal-delay", Math.min(index * 65, 320) + "ms");
    });
  });

  if (reducedMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach((el) => el.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -36px 0px" }
    );

    revealItems.forEach((el) => revealObserver.observe(el));
  }

  /* ---------------------------------------------------------
     4b. Work marquee: seamless infinite loop + arrow controls
     --------------------------------------------------------- */
  const workMarquee = document.getElementById("work-marquee");
  const workTrack = document.getElementById("work-track");
  const workPrev = document.getElementById("work-prev");
  const workNext = document.getElementById("work-next");

  if (workMarquee && workTrack && !reducedMotion) {
    const originals = Array.from(workTrack.children);
    originals.forEach((card) => {
      const clone = card.cloneNode(true);
      clone.setAttribute("aria-hidden", "true");
      clone.querySelectorAll("a, button").forEach((el) => {
        el.setAttribute("tabindex", "-1");
      });
      workTrack.appendChild(clone);
    });

    let manualOffset = 0;
    let resumeTimer = null;

    function getStepSize() {
      const first = workTrack.querySelector(".work-card");
      return first ? first.offsetWidth + 22 : 382;
    }

    function nudge(direction) {
      const half = workTrack.scrollWidth / 2;
      const computed = getComputedStyle(workTrack).transform;
      let currentX = 0;
      if (computed && computed !== "none") {
        const matrix = new DOMMatrixReadOnly(computed);
        currentX = matrix.m41;
      }

      manualOffset = currentX + direction * getStepSize();
      if (manualOffset <= -half) manualOffset += half;
      if (manualOffset > 0) manualOffset -= half;

      workMarquee.classList.add("is-paused");
      workTrack.style.animation = "none";
      workTrack.style.transition = "transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)";
      workTrack.style.transform = `translateX(${manualOffset}px)`;

      clearTimeout(resumeTimer);
      resumeTimer = window.setTimeout(() => {
        workTrack.style.transition = "";
        workTrack.style.transform = "";
        workTrack.style.animation = "";
        workMarquee.classList.remove("is-paused");
      }, 4500);
    }

    if (workPrev) workPrev.addEventListener("click", () => nudge(1));
    if (workNext) workNext.addEventListener("click", () => nudge(-1));
  }

  /* ---------------------------------------------------------
     5. Process line that fills on scroll
     --------------------------------------------------------- */
  const processWrap = document.getElementById("process-wrap");
  const processProgress = document.getElementById("process-progress");
  const processSteps = Array.from(document.querySelectorAll(".process-step"));

  function updateProcessLine() {
    if (!processWrap || !processProgress) return;

    if (reducedMotion) {
      processProgress.style.setProperty("--process-progress", "1");
      processSteps.forEach((step) => step.classList.add("is-active"));
      return;
    }

    const rect = processWrap.getBoundingClientRect();
    const vh = window.innerHeight;
    const start = vh * 0.82;
    const end = vh * 0.34;
    const raw = (start - rect.top) / Math.max(1, start - end + rect.height * 0.55);
    const progress = Math.max(0, Math.min(1, raw));

    processProgress.style.setProperty("--process-progress", progress.toFixed(4));

    const total = processSteps.length;
    processSteps.forEach((step, idx) => {
      const threshold = total > 1 ? idx / (total - 1) : 0;
      step.classList.toggle("is-active", progress >= Math.max(0.02, threshold * 0.96));
    });
  }

  /* ---------------------------------------------------------
     6. Back-to-top button & header scroll shadow
     --------------------------------------------------------- */
  const backToTopBtn = document.getElementById("back-to-top");

  function updateScrollUI() {
    const y = window.scrollY;

    if (header) {
      header.classList.toggle("is-scrolled", y > 12);
    }

    if (backToTopBtn) {
      const show = y > 420;
      if (show) {
        backToTopBtn.hidden = false;
        requestAnimationFrame(() => backToTopBtn.classList.add("is-visible"));
      } else {
        backToTopBtn.classList.remove("is-visible");
        if (reducedMotion) backToTopBtn.hidden = true;
      }
    }

    updateActiveSection();
    updateProcessLine();
  }

  if (backToTopBtn) {
    backToTopBtn.addEventListener("transitionend", () => {
      if (!backToTopBtn.classList.contains("is-visible")) {
        backToTopBtn.hidden = true;
      }
    });

    backToTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
    });
  }

  let ticking = false;
  function onScroll() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(() => {
        updateScrollUI();
        ticking = false;
      });
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  updateScrollUI();

  /* ---------------------------------------------------------
     7. Smooth FAQ accordion open and close
     --------------------------------------------------------- */
  const faqItems = Array.from(document.querySelectorAll(".faq-item"));

  faqItems.forEach((details) => {
    const summary = details.querySelector("summary");
    const answer = details.querySelector(".faq-answer");
    if (!summary || !answer) return;

    let animation = null;

    summary.addEventListener("click", (e) => {
      if (reducedMotion || typeof answer.animate !== "function") {
        return; // Native instant toggle
      }

      e.preventDefault();

      if (animation) {
        animation.cancel();
        animation = null;
      }

      if (details.open) {
        // Animate close
        const startHeight = answer.offsetHeight;
        animation = answer.animate(
          [
            { height: startHeight + "px", opacity: 1 },
            { height: "0px", opacity: 0 },
          ],
          { duration: 240, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
        );
        animation.onfinish = () => {
          details.open = false;
          animation = null;
        };
      } else {
        // Animate open
        details.open = true;
        const endHeight = answer.scrollHeight;
        animation = answer.animate(
          [
            { height: "0px", opacity: 0 },
            { height: endHeight + "px", opacity: 1 },
          ],
          { duration: 280, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
        );
        animation.onfinish = () => {
          animation = null;
        };
      }
    });
  });

  /* ---------------------------------------------------------
     8. Service cards: "Ask about this" fills the quote form
     --------------------------------------------------------- */
  const nameInput = document.getElementById("field-name");
  const phoneInput = document.getElementById("field-phone");
  const needInput = document.getElementById("field-need");
  const deadlineInput = document.getElementById("field-deadline");
  const budgetInput = document.getElementById("field-budget");
  const serviceChip = document.getElementById("service-chip");
  const serviceChipText = document.getElementById("service-chip-text");
  const serviceChipClear = document.getElementById("service-chip-clear");
  const contactSection = document.getElementById("contact");

  const serviceInput = document.getElementById("field-service");
  let selectedService = "";
  let lastAutoPrompt = "";

  function setSelectedService(service) {
    selectedService = service;
    if (serviceInput) serviceInput.value = service || "";
    if (serviceChip && serviceChipText) {
      if (service) {
        serviceChipText.textContent = service;
        serviceChip.hidden = false;
      } else {
        serviceChipText.textContent = "";
        serviceChip.hidden = true;
      }
    }
  }

  document.querySelectorAll(".service-ask[data-service]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const service = btn.dataset.service;
      setSelectedService(service);

      if (needInput) {
        const prompt = "I'm interested in " + service + ". ";
        const current = needInput.value.trim();
        if (!current || needInput.value === lastAutoPrompt) {
          needInput.value = prompt;
        } else if (!current.toLowerCase().includes(service.toLowerCase())) {
          needInput.value = prompt + "\n" + current;
        }
        lastAutoPrompt = prompt;
        clearFieldError(needInput, "error-need");
      }

      if (contactSection) {
        contactSection.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
      }

      // Focus Name (or Need if Name already entered) after scroll starts
      window.setTimeout(() => {
        const target = nameInput && !nameInput.value.trim() ? nameInput : needInput;
        if (target) target.focus({ preventScroll: true });
      }, reducedMotion ? 0 : 420);
    });
  });

  if (serviceChipClear) {
    serviceChipClear.addEventListener("click", () => {
      if (needInput && needInput.value === lastAutoPrompt) {
        needInput.value = "";
      }
      lastAutoPrompt = "";
      setSelectedService("");
    });
  }

  /* ---------------------------------------------------------
     9. Quote form validation & Formspree submission
     --------------------------------------------------------- */
  const form = document.getElementById("quote-form");
  const statusEl = document.getElementById("form-status");
  const submitBtn = document.getElementById("btn-submit");
  const submitBtnText = document.getElementById("btn-submit-text");

  function showFieldError(input, errorId, message) {
    const errEl = document.getElementById(errorId);
    if (input) input.setAttribute("aria-invalid", "true");
    if (errEl) {
      errEl.textContent = message;
      errEl.hidden = false;
    }
  }

  function clearFieldError(input, errorId) {
    const errEl = document.getElementById(errorId);
    if (input) input.removeAttribute("aria-invalid");
    if (errEl) {
      errEl.textContent = "";
      errEl.hidden = true;
    }
  }

  function setStatus(type, nodes) {
    if (!statusEl) return;
    statusEl.className = "form-status " + (type === "error" ? "is-error" : "is-success");
    statusEl.textContent = "";
    nodes.forEach((node) => statusEl.appendChild(node));
    statusEl.hidden = false;
  }

  function clearStatus() {
    if (!statusEl) return;
    statusEl.hidden = true;
    statusEl.textContent = "";
    statusEl.className = "form-status";
  }

  if (nameInput) {
    nameInput.addEventListener("input", () => clearFieldError(nameInput, "error-name"));
  }
  if (phoneInput) {
    phoneInput.addEventListener("input", () => clearFieldError(phoneInput, "error-phone"));
  }
  if (needInput) {
    needInput.addEventListener("input", () => clearFieldError(needInput, "error-need"));
  }

  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      clearStatus();

      const name = nameInput ? nameInput.value.trim() : "";
      const phone = phoneInput ? phoneInput.value.trim() : "";
      const phoneDigits = phone.replace(/\D/g, "");
      const need = needInput ? needInput.value.trim() : "";
      const deadline = deadlineInput ? deadlineInput.value.trim() : "";
      const budget = budgetInput ? budgetInput.value.trim() : "";

      let firstInvalid = null;

      if (name.length < 2) {
        showFieldError(nameInput, "error-name", "Please enter your name.");
        firstInvalid = firstInvalid || nameInput;
      } else {
        clearFieldError(nameInput, "error-name");
      }

      if (!phone) {
        showFieldError(phoneInput, "error-phone", "Please enter your phone number.");
        firstInvalid = firstInvalid || phoneInput;
      } else if (phoneDigits.length < 10 || phoneDigits.length > 15) {
        showFieldError(phoneInput, "error-phone", "Please enter a valid phone number (at least 10 digits).");
        firstInvalid = firstInvalid || phoneInput;
      } else {
        clearFieldError(phoneInput, "error-phone");
      }

      if (need.length < 5) {
        showFieldError(needInput, "error-need", "Please tell us briefly what you need.");
        firstInvalid = firstInvalid || needInput;
      } else {
        clearFieldError(needInput, "error-need");
      }

      if (firstInvalid) {
        firstInvalid.focus();
        setStatus("error", [document.createTextNode("Please fix the highlighted fields before sending.")]);
        return;
      }

      if (serviceInput) serviceInput.value = selectedService || "";

      const endpoint = form.getAttribute("action") || FORMSPREE_ENDPOINT;
      const formData = new FormData(form);

      if (submitBtn) submitBtn.disabled = true;
      if (submitBtnText) submitBtnText.textContent = "Sending...";

      fetch(endpoint, {
        method: "POST",
        body: formData,
        headers: { Accept: "application/json" }
      })
        .then(async (res) => {
          if (res.ok) {
            form.reset();
            lastAutoPrompt = "";
            setSelectedService("");
            setStatus("success", [
              document.createTextNode("Thanks! Your quote request has been sent. We'll get back to you soon.")
            ]);
          } else {
            let errMsg = "Something went wrong while sending your request. Please try again.";
            try {
              const data = await res.json();
              if (data && Array.isArray(data.errors) && data.errors.length) {
                errMsg = data.errors.map((err) => err.message).join(" ");
              }
            } catch (_) {
              // Keep default message
            }
            setStatus("error", [document.createTextNode(errMsg)]);
          }
        })
        .catch(() => {
          setStatus("error", [
            document.createTextNode("Network error. Please check your connection and try again.")
          ]);
        })
        .finally(() => {
          if (submitBtn) submitBtn.disabled = false;
          if (submitBtnText) submitBtnText.textContent = "Send request";
        });
    });
  }
})();
