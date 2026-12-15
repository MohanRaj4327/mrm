(() => {
  const WHATSAPP_NUMBER = "919159122230";

  document.documentElement.classList.add("js-ready");

  // 1. Mobile navbar toggle
  const navToggle = document.getElementById("nav-toggle");
  const navMenu = document.getElementById("nav-menu");
  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      const expanded = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", String(!expanded));
      navMenu.classList.toggle("is-open", !expanded);
    });

    navMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navToggle.setAttribute("aria-expanded", "false");
        navMenu.classList.remove("is-open");
      });
    });
  }

  // 2. Live Open / Closed status in IST (Asia/Kolkata)
  // Store hours from Google Maps: Monday-Sunday 8:00 AM - 9:00 PM
  const STORE_OPEN_MIN = 8 * 60;
  const STORE_CLOSE_MIN = 21 * 60;

  function getIstParts(date = new Date()) {
    const formatter = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Kolkata",
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    const parts = Object.fromEntries(
      formatter.formatToParts(date).map((p) => [p.type, p.value])
    );
    const weekdayMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    const dayIndex = weekdayMap[parts.weekday] ?? 0;
    const hour = Number(parts.hour) % 24;
    const minute = Number(parts.minute);
    return {
      dayIndex,
      minutesOfDay: hour * 60 + minute,
      timeFormatted: new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      }).format(date),
    };
  }

  function updateHoursStatus() {
    const { dayIndex, minutesOfDay, timeFormatted } = getIstParts();
    const isOpen = minutesOfDay >= STORE_OPEN_MIN && minutesOfDay < STORE_CLOSE_MIN;

    const heroPill = document.getElementById("hero-status-pill");
    const statusBadge = document.getElementById("hours-status-badge");
    const statusDetail = document.getElementById("hours-status-detail");

    if (heroPill) {
      heroPill.textContent = isOpen ? "● Open now · Closes 9 PM" : "● Closed · Opens 8 AM";
      heroPill.classList.toggle("is-open", isOpen);
      heroPill.classList.toggle("is-closed", !isOpen);
    }

    if (statusBadge) {
      statusBadge.textContent = isOpen ? "Open now" : "Closed";
      statusBadge.classList.toggle("is-open", isOpen);
      statusBadge.classList.toggle("is-closed", !isOpen);
    }

    if (statusDetail) {
      statusDetail.textContent = isOpen
        ? `Local time in Sivakasi: ${timeFormatted} IST · Closes at 9:00 PM`
        : `Local time in Sivakasi: ${timeFormatted} IST · Opens at 8:00 AM`;
    }

    document
      .querySelectorAll("#store-hours-list li, #online-hours-list li")
      .forEach((item) => {
        item.classList.toggle("is-today", Number(item.dataset.day) === dayIndex);
      });
  }

  updateHoursStatus();
  setInterval(updateHoursStatus, 60000);

  // 3. WhatsApp Enquiry Form (no backend)
  const enquiryForm = document.getElementById("whatsapp-enquiry-form");
  const enquiryFeedback = document.getElementById("enquiry-feedback");

  if (enquiryForm) {
    enquiryForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const nameInput = document.getElementById("enquiry-name");
      const serviceInput = document.getElementById("enquiry-service");
      const messageInput = document.getElementById("enquiry-message");

      const name = nameInput ? nameInput.value.trim() : "";
      const service = serviceInput ? serviceInput.value.trim() : "";
      const message = messageInput ? messageInput.value.trim() : "";

      if (!name || !service || !message) {
        if (enquiryFeedback) {
          enquiryFeedback.textContent = "Please enter your name, select a category, and add your message.";
          enquiryFeedback.className = "form-feedback is-error";
        }
        return;
      }

      const prefilledText =
        `Hello MRM CRACKERS,\n` +
        `Name: ${name}\n` +
        `Interested in: ${service}\n` +
        `Message: ${message}`;

      const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(prefilledText)}`;
      window.open(whatsappUrl, "_blank", "noopener,noreferrer");

      if (enquiryFeedback) {
        enquiryFeedback.className = "form-feedback is-success";
        enquiryFeedback.replaceChildren(
          document.createTextNode("Opening WhatsApp with your enquiry… "),
        );
        const fallbackLink = document.createElement("a");
        fallbackLink.href = whatsappUrl;
        fallbackLink.target = "_blank";
        fallbackLink.rel = "noopener noreferrer";
        fallbackLink.textContent = "Click here if it didn't open";
        enquiryFeedback.appendChild(fallbackLink);
      }
    });
  }

  // 4. Gallery Lightbox
  const galleryItems = Array.from(document.querySelectorAll(".gallery-item"));
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const btnClose = document.getElementById("lightbox-close");
  const btnPrev = document.getElementById("lightbox-prev");
  const btnNext = document.getElementById("lightbox-next");
  let activeIndex = 0;

  function openLightbox(index) {
    if (!lightbox || !lightboxImg || !lightboxCaption || !galleryItems.length) return;
    activeIndex = (index + galleryItems.length) % galleryItems.length;
    const item = galleryItems[activeIndex];
    const img = item.querySelector("img");
    if (!img) return;
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    lightboxCaption.textContent = item.dataset.caption || img.alt;
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.style.overflow = "";
  }

  galleryItems.forEach((item, index) => {
    item.setAttribute("tabindex", "0");
    item.setAttribute("role", "button");
    item.addEventListener("click", () => openLightbox(index));
    item.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openLightbox(index);
      }
    });
  });

  if (btnClose) btnClose.addEventListener("click", closeLightbox);
  if (btnPrev) btnPrev.addEventListener("click", () => openLightbox(activeIndex - 1));
  if (btnNext) btnNext.addEventListener("click", () => openLightbox(activeIndex + 1));

  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener("keydown", (e) => {
    if (!lightbox || lightbox.hidden) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") openLightbox(activeIndex - 1);
    if (e.key === "ArrowRight") openLightbox(activeIndex + 1);
  });

  // 5. Reveal on scroll + Footer year
  const yearEl = document.getElementById("footer-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05, rootMargin: "0px 0px -10px 0px" }
    );
    reveals.forEach((el) => observer.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }
})();
