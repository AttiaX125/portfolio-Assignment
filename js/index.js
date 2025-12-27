/* =========================================================
   GLOBAL SELECTORS
========================================================= */
var html = document.documentElement;

// Theme toggle (dark/light)
var themeToggeler =
  document.querySelector("#theme-toggle-button") ||
  document.querySelector("[data-theme-toggle]");

// Settings sidebar
var settingBtn = document.querySelector("#settings-toggle");
var settingSidebar = document.querySelector("#settings-sidebar");
var closeSetting = document.querySelector("#close-settings");

// Font switching
var fontBtns = document.querySelectorAll(".font-option");

// Carousel
var prevBtn = document.querySelector("#prev-testimonial");
var nextBtn = document.querySelector("#next-testimonial");
var track = document.querySelector("#testimonials-carousel");

// Contact form
var contactForm = document.querySelector("#contact form");
var contactName = document.querySelector("#contact-name");
var contactEmail = document.querySelector("#contact-email");
var contactPhone = document.querySelector("#contact-phone");
var contactMsg = document.querySelector("#contact-message");

// Accent theme buttons (IMPORTANT)
var accentBtns = document.querySelectorAll(".theme-option[data-accent]");
var resetAccentBtn =
  document.querySelector("#reset-theme") ||
  document.querySelector("[data-reset-theme]");

/* =========================================================
   SMALL UTIL: DEBOUNCE
========================================================= */
function debounce(fn, delay) {
  let t;
  return function () {
    const args = arguments;
    clearTimeout(t);
    t = setTimeout(() => fn.apply(this, args), delay);
  };
}

/* =========================================================
   THEME (DARK/LIGHT) - LOAD + TOGGLE
========================================================= */
function applySavedTheme() {
  const saved = localStorage.getItem("theme") || "dark";
  if (saved === "dark") html.classList.add("dark");
  else html.classList.remove("dark");
}

function toggleTheme() {
  html.classList.toggle("dark");
  localStorage.setItem("theme", html.classList.contains("dark") ? "dark" : "light");
}

applySavedTheme();
if (themeToggeler) themeToggeler.addEventListener("click", toggleTheme);

/* =========================================================
   ACCENT COLOR THEME (your “لون الثيم” buttons)
   Approach: switch a class on <html> مثل: theme-purple / theme-blue ...
========================================================= */
var ACCENT_CLASSES = ["theme-purple", "theme-blue", "theme-green", "theme-orange", "theme-rose"];

function applyAccent(accent) {
  // remove all
  ACCENT_CLASSES.forEach((c) => html.classList.remove(c));

  // apply new
  if (accent) html.classList.add(`theme-${accent}`);

  localStorage.setItem("accent", accent || "");
  updateAccentUI(accent);
}

function updateAccentUI(accent) {
  if (!accentBtns || !accentBtns.length) return;

  accentBtns.forEach((btn) => {
    const isActive = btn.dataset.accent === accent;
    btn.classList.toggle("active", isActive);
    btn.setAttribute("aria-pressed", isActive ? "true" : "false");
  });
}

function loadAccent() {
  const savedAccent = localStorage.getItem("accent") || "";
  if (savedAccent) applyAccent(savedAccent);
  else updateAccentUI("");
}

loadAccent();

if (accentBtns && accentBtns.length) {
  accentBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      applyAccent(btn.dataset.accent);
    });
  });
}

if (resetAccentBtn) {
  resetAccentBtn.addEventListener("click", () => {
    applyAccent("");
  });
}

/* =========================================================
   SETTINGS SIDEBAR OPEN/CLOSE
========================================================= */
function openSettings() {
  if (!settingSidebar || !settingBtn) return;

  // some browsers may not support inert; safe to keep but don’t rely on it
  settingSidebar.removeAttribute("inert");
  settingSidebar.classList.remove("translate-x-full");

  settingBtn.classList.remove("right-0");
  settingBtn.classList.add("right-80");
}

function closeSettings() {
  if (!settingSidebar || !settingBtn) return;

  settingBtn.focus();
  settingSidebar.setAttribute("inert", "");
  settingSidebar.classList.add("translate-x-full");

  settingBtn.classList.add("right-0");
  settingBtn.classList.remove("right-80");
}

if (settingBtn) settingBtn.addEventListener("click", openSettings);
if (closeSetting) closeSetting.addEventListener("click", closeSettings);

document.addEventListener("click", (e) => {
  if (!settingSidebar || !settingBtn) return;
  const isOpen = !settingSidebar.classList.contains("translate-x-full");
  if (!isOpen) return;

  if (!settingSidebar.contains(e.target) && !settingBtn.contains(e.target)) {
    closeSettings();
  }
});

/* =========================================================
   FONT SWITCHING
========================================================= */
if (fontBtns && fontBtns.length) {
  fontBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      fontBtns.forEach((b) => {
        b.setAttribute("aria-checked", "false");
        b.classList.remove("active", "ring-2", "ring-primary");
      });

      btn.setAttribute("aria-checked", "true");
      btn.classList.add("active", "ring-2", "ring-primary");

      var font = btn.dataset.font;
      html.classList.remove("font-alexandria", "font-tajawal", "font-cairo");
      if (font) html.classList.add(`font-${font}`);
      localStorage.setItem("font", font || "");
    });
  });

  // load saved font
  (function () {
    var savedFont = localStorage.getItem("font");
    if (!savedFont) return;
    html.classList.remove("font-alexandria", "font-tajawal", "font-cairo");
    html.classList.add(`font-${savedFont}`);
  })();
}

/* =========================================================
   CAROUSEL
========================================================= */
function initTestimonialsCarousel() {
  if (!track) return;

  const trackEl = track;
  const cardsArr = Array.from(document.querySelectorAll(".testimonial-card"));
  const dots = Array.from(document.querySelectorAll(".carousel-indicator"));

  if (!cardsArr.length) return;

  trackEl.style.transition = "transform 0.5s ease";
  let idx = 0;

  function cardsPerView() {
    if (window.innerWidth < 640) return 1;
    if (window.innerWidth < 1024) return 2;
    return 3;
  }

  function clampIndex() {
    const per = cardsPerView();
    const max = Math.max(0, cardsArr.length - per);
    if (idx > max) idx = max;
    if (idx < 0) idx = 0;
    return { per, max };
  }

  function updateDots() {
    if (!dots.length) return;
    dots.forEach((dot, i) => {
      const active = i === idx;
      dot.classList.toggle("active", active);
      dot.setAttribute("aria-selected", active ? "true" : "false");
    });
  }

  function render() {
    const { per } = clampIndex();

    // Most carousels move LEFT when idx increases => negative
    const step = 100 / per;
    const p = idx * step;
    trackEl.style.transform = `translateX(-${p}%)`;

    updateDots();
  }

  function next() {
    const { max } = clampIndex();
    idx = idx < max ? idx + 1 : 0;
    render();
  }

  function prev() {
    const { max } = clampIndex();
    idx = idx > 0 ? idx - 1 : max;
    render();
  }

  if (nextBtn) nextBtn.addEventListener("click", next);
  if (prevBtn) prevBtn.addEventListener("click", prev);

  if (dots.length) {
    dots.forEach((dot, i) => {
      dot.addEventListener("click", () => {
        idx = i;
        render();
      });
    });
  }

  window.addEventListener("resize", debounce(render, 150));
  render();
}

/* =========================================================
   REGEX + VALIDATION
========================================================= */
const regex = {
  phone: /^(01)[0125]\d{8}$/,
  email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
  password: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/,
};

function setError(el, msg) {
  if (!el) return;
  clearError(el);

  el.classList.add("border-red-500");

  const p = document.createElement("p");
  p.className = "error-message text-red-400 text-sm mt-1";
  p.textContent = msg;

  (el.parentElement || el).appendChild(p);
}

function clearError(el) {
  if (!el) return;
  el.classList.remove("border-red-500");

  const wrap = el.parentElement || document;
  const old = wrap.querySelector(".error-message");
  if (old) old.remove();
}

function matchRegex(value, re) {
  return re.test(String(value || "").trim());
}

function validateContactForm() {
  if (!contactForm) return true;

  let ok = true;

  [contactName, contactEmail, contactPhone, contactMsg].forEach(
    (el) => el && clearError(el)
  );

  if (contactName && !contactName.value.trim()) {
    setError(contactName, "يرجى إدخال الاسم الكامل");
    ok = false;
  }

  if (contactEmail) {
    if (!contactEmail.value.trim()) {
      setError(contactEmail, "يرجى إدخال البريد الإلكتروني");
      ok = false;
    } else if (!matchRegex(contactEmail.value, regex.email)) {
      setError(contactEmail, "يرجى إدخال بريد إلكتروني صحيح");
      ok = false;
    }
  }

  if (contactPhone && contactPhone.value.trim()) {
    if (!matchRegex(contactPhone.value.replace(/\s/g, ""), regex.phone)) {
      setError(contactPhone, "يرجى إدخال رقم هاتف صحيح");
      ok = false;
    }
  }

  if (contactMsg) {
    const v = contactMsg.value.trim();
    if (!v) {
      setError(contactMsg, "يرجى إدخال تفاصيل المشروع");
      ok = false;
    } else if (v.length < 10) {
      setError(contactMsg, "يرجى إدخال المزيد من التفاصيل");
      ok = false;
    }
  }

  return ok;
}

function wireLiveValidation() {
  [contactName, contactEmail, contactPhone, contactMsg].forEach((el) => {
    if (!el) return;
    el.addEventListener("input", function () {
      clearError(this);
    });
  });
}

if (contactForm) {
  contactForm.addEventListener("submit", function (e) {
    e.preventDefault();
    const ok = validateContactForm();
    if (!ok) return;
    contactForm.reset();
  });

  wireLiveValidation();
}

/* =========================================================
   NAV ACTIVE SECTION (IntersectionObserver) - SAFE GUARDS
========================================================= */
var sections = document.querySelectorAll("section[id]");
var navLinksParent = document.querySelector(".nav-links");
var navLinks = navLinksParent ? navLinksParent.querySelectorAll("a") : [];

if (sections.length && navLinks.length) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;

        navLinks.forEach((link) => {
          link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
        });
      });
    },
    { root: null, threshold: 0.6 }
  );

  sections.forEach((section) => observer.observe(section));
}

/* =========================================================
   BOOT
========================================================= */
document.addEventListener("DOMContentLoaded", function () {
  initTestimonialsCarousel();
});
