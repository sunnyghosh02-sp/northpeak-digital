(() => {
  "use strict";

  // Year in footer
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Mobile nav
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("site-nav");

  const setNavOpen = (open) => {
    if (!toggle || !nav) return;
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    nav.classList.toggle("is-open", open);
    document.body.style.overflow = open ? "hidden" : "";
  };

  toggle?.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") === "true";
    setNavOpen(!open);
  });

  nav?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setNavOpen(false));
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setNavOpen(false);
  });

  // Prefill plan from pricing CTAs
  document.querySelectorAll("[data-plan]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const plan = btn.getAttribute("data-plan");
      const select = document.getElementById("plan");
      if (plan && select) select.value = plan;
    });
  });

  // Message counter
  const message = document.getElementById("message");
  const messageCount = document.getElementById("message-count");
  message?.addEventListener("input", () => {
    if (messageCount) messageCount.textContent = String(message.value.length);
  });

  // ---------- Validation ----------
  const form = document.getElementById("contact-form");
  if (!form) return;

  const fields = {
    name: form.querySelector("#name"),
    email: form.querySelector("#email"),
    company: form.querySelector("#company"),
    message: form.querySelector("#message"),
    consent: form.querySelector("#consent"),
  };

  const emailPattern =
    /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

  const showError = (el, messageText) => {
    if (!el) return;
    const errorEl = document.getElementById(`${el.id}-error`);
    el.setAttribute("aria-invalid", "true");
    if (errorEl) {
      errorEl.hidden = false;
      errorEl.textContent = messageText;
    }
  };

  const clearError = (el) => {
    if (!el) return;
    const errorEl = document.getElementById(`${el.id}-error`);
    el.removeAttribute("aria-invalid");
    if (errorEl) {
      errorEl.hidden = true;
      errorEl.textContent = "";
    }
  };

  const validators = {
    name: (el) => {
      const v = el.value.trim();
      if (!v) return "Please enter your full name.";
      if (v.length < 2) return "Name must be at least 2 characters.";
      if (!/^[\p{L}\p{M}'’ .\-]+$/u.test(v)) return "Use letters, spaces, hyphens, or apostrophes only.";
      return "";
    },
    email: (el) => {
      const v = el.value.trim();
      if (!v) return "Please enter your work email.";
      if (!emailPattern.test(v)) return "Enter a valid email address (e.g. you@company.com).";
      return "";
    },
    company: (el) => {
      // optional
      if (el.value.trim().length > 100) return "Company name is too long.";
      return "";
    },
    message: (el) => {
      const v = el.value.trim();
      if (!v) return "Please describe your project.";
      if (v.length < 20) return "Add a bit more detail (at least 20 characters).";
      if (v.length > 2000) return "Message must be 2000 characters or fewer.";
      return "";
    },
    consent: (el) => {
      if (!el.checked) return "Please confirm we can contact you.";
      return "";
    },
  };

  const validateField = (key) => {
    const el = fields[key];
    if (!el) return true;
    const error = validators[key](el);
    if (error) {
      showError(el, error);
      return false;
    }
    clearError(el);
    return true;
  };

  Object.keys(fields).forEach((key) => {
    const el = fields[key];
    if (!el) return;
    const eventName = el.type === "checkbox" ? "change" : "blur";
    el.addEventListener(eventName, () => validateField(key));
    if (el.tagName === "TEXTAREA" || el.type === "text" || el.type === "email") {
      el.addEventListener("input", () => {
        if (el.getAttribute("aria-invalid") === "true") validateField(key);
      });
    }
  });

  const statusEl = document.getElementById("form-status");
  const submitBtn = document.getElementById("submit-btn");

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const order = ["name", "email", "company", "message", "consent"];
    let firstInvalid = null;
    let ok = true;

    order.forEach((key) => {
      const valid = validateField(key);
      if (!valid && !firstInvalid) firstInvalid = fields[key];
      ok = ok && valid;
    });

    if (!ok) {
      firstInvalid?.focus();
      if (statusEl) {
        statusEl.hidden = false;
        statusEl.className = "form-status is-error";
        statusEl.textContent = "Please fix the highlighted fields and try again.";
      }
      return;
    }

    // Demo success — swap for Formspree / Netlify Forms / API in production
    submitBtn.disabled = true;
    submitBtn.textContent = "Sending…";

    window.setTimeout(() => {
      form.reset();
      if (messageCount) messageCount.textContent = "0";
      Object.values(fields).forEach(clearError);

      if (statusEl) {
        statusEl.hidden = false;
        statusEl.className = "form-status is-success";
        statusEl.textContent =
          "Thanks — your message is in. We’ll reply within one business day.";
      }

      submitBtn.disabled = false;
      submitBtn.textContent = "Send message";
    }, 700);
  });
})();