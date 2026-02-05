/**
 * main.js
 * - Mobile navigation (hamburger) toggle with a11y states
 * - Close nav on link click / outside click / Escape
 * - Reveal-on-scroll animation using IntersectionObserver
 * - Contact form validation (simple, fast, no dependencies)
 * - Auto-update footer year
 */

(function init() {
  const navToggleButton = document.querySelector("[data-nav-toggle]");
  const nav = document.querySelector("[data-nav]");
  const header = document.querySelector("[data-header]");
  const yearEl = document.querySelector("[data-year]");
  const contactForm = document.querySelector("[data-contact-form]");
  const formStatus = document.querySelector("[data-form-status]");

  // ---------- Footer year ----------
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // ---------- Mobile navigation ----------
  function isNavOpen() {
    return nav?.classList.contains("is-open");
  }

  function openNav() {
    if (!nav || !navToggleButton) return;
    nav.classList.add("is-open");
    navToggleButton.setAttribute("aria-expanded", "true");
    navToggleButton.setAttribute("aria-label", "Close menu");
    document.body.style.overflow = "hidden"; // prevent background scroll
  }

  function closeNav() {
    if (!nav || !navToggleButton) return;
    nav.classList.remove("is-open");
    navToggleButton.setAttribute("aria-expanded", "false");
    navToggleButton.setAttribute("aria-label", "Open menu");
    document.body.style.overflow = "";
  }

  function toggleNav() {
    if (isNavOpen()) closeNav();
    else openNav();
  }

  navToggleButton?.addEventListener("click", toggleNav);

  // Close on nav link click (mobile)
  nav?.addEventListener("click", (e) => {
    const target = e.target;
    if (!(target instanceof HTMLElement)) return;

    if (target.matches("a.nav-link") || target.closest("a.nav-link")) {
      closeNav();
    }
  });

  // Close on outside click (mobile only)
  document.addEventListener("click", (e) => {
    if (!nav || !header || !isNavOpen()) return;
    const target = e.target;
    if (!(target instanceof Node)) return;

    const clickedInsideNav = nav.contains(target);
    const clickedToggle = navToggleButton?.contains(target) ?? false;

    if (!clickedInsideNav && !clickedToggle) closeNav();
  });

  // Close on Escape
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && isNavOpen()) closeNav();
  });

  // Close nav if resizing to desktop
  window.addEventListener("resize", () => {
    if (window.innerWidth >= 860 && isNavOpen()) closeNav();
  });

  // ---------- Reveal-on-scroll animation ----------
  const animated = document.querySelectorAll("[data-animate]");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12 }
    );

    animated.forEach((el) => io.observe(el));
  } else {
    // Fallback for very old browsers
    animated.forEach((el) => el.classList.add("is-visible"));
  }

  // ---------- Contact form validation ----------
  function setFieldError(fieldName, message) {
    const el = document.querySelector(`[data-error-for="${fieldName}"]`);
    if (el) el.textContent = message || "";
  }

  function validateEmail(value) {
    // Practical email validation (not perfect, but good UX)
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  function validateForm(form) {
    const name = form.elements.namedItem("name");
    const email = form.elements.namedItem("email");
    const message = form.elements.namedItem("message");

    // Reset errors
    setFieldError("name", "");
    setFieldError("email", "");
    setFieldError("message", "");
    if (formStatus) formStatus.textContent = "";

    let ok = true;

    if (name instanceof HTMLInputElement) {
      const v = name.value.trim();
      if (v.length < 2) {
        setFieldError("name", "Please enter your name (at least 2 characters).");
        ok = false;
      }
    }

    if (email instanceof HTMLInputElement) {
      const v = email.value.trim();
      if (!validateEmail(v)) {
        setFieldError("email", "Please enter a valid email address.");
        ok = false;
      }
    }

    if (message instanceof HTMLTextAreaElement) {
      const v = message.value.trim();
      if (v.length < 10) {
        setFieldError("message", "Please write a short message (at least 10 characters).");
        ok = false;
      }
    }

    return ok;
  }

  contactForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!(contactForm instanceof HTMLFormElement)) return;

    const ok = validateForm(contactForm);
    if (!ok) {
      formStatus && (formStatus.textContent = "Please fix the highlighted fields.");
      return;
    }

    // This is a static site template: show success without sending.
    // Replace this section with a real endpoint (Formspree, Netlify Forms, your API).
    formStatus && (formStatus.textContent = "Thanks! Your message is ready to be sent (connect a backend to deliver it).");
    contactForm.reset();
  });
})();

