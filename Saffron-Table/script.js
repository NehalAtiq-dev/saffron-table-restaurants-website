const header = document.querySelector(".site-header");
const menuToggle = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector(".primary-nav");
const navLinks = [...document.querySelectorAll(".primary-nav a")];
const backToTop = document.querySelector(".back-to-top");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const scrollBehavior = () => prefersReducedMotion.matches ? "auto" : "smooth";

function closeMobileMenu() {
  menuToggle.classList.remove("open");
  primaryNav.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open navigation");
}

menuToggle.addEventListener("click", () => {
  const open = !primaryNav.classList.contains("open");
  menuToggle.classList.toggle("open", open);
  primaryNav.classList.toggle("open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
});

document.addEventListener("click", (event) => {
  if (!event.target.closest(".nav-wrap")) closeMobileMenu();
});
navLinks.forEach((link) => link.addEventListener("click", closeMobileMenu));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && primaryNav.classList.contains("open")) {
    closeMobileMenu();
    menuToggle.focus();
  }
});

window.addEventListener("scroll", () => {
  header.classList.toggle("scrolled", window.scrollY > 20);
  backToTop.classList.toggle("visible", window.scrollY > 500);
}, { passive: true });
backToTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: scrollBehavior() }));

const sections = [...document.querySelectorAll("main section[id]")];
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    navLinks.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
    });
  });
}, { rootMargin: "-35% 0px -55% 0px", threshold: 0 });
sections.forEach((section) => observer.observe(section));

const revealElements = [...document.querySelectorAll(".reveal")];
if (prefersReducedMotion.matches) {
  revealElements.forEach((element) => element.classList.add("is-visible"));
} else {
  document.documentElement.classList.add("reveal-enabled");
  const revealObserver = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      currentObserver.unobserve(entry.target);
    });
  }, { threshold: 0.12 });
  revealElements.forEach((element) => revealObserver.observe(element));
}

const menuCards = [...document.querySelectorAll(".menu-card")];
const filters = [...document.querySelectorAll(".filter")];
let fullMenu = false;

function applyMenuFilter(category) {
  menuCards.forEach((card) => {
    const matches = category === "all" || card.dataset.category === category;
    card.hidden = !matches || (category === "all" && !fullMenu && !card.hasAttribute("data-featured"));
  });
}

function setActiveFilter(category) {
  filters.forEach((button) => {
    const active = button.dataset.filter === category;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });
}

function setMenuExpanded(expanded) {
  fullMenu = expanded;
  const showMoreButton = document.querySelector("[data-show-more]");
  const viewMenuButton = document.querySelector("[data-view-menu]");
  showMoreButton.textContent = expanded ? "Show Less" : "Show More";
  showMoreButton.setAttribute("aria-expanded", String(expanded));
  viewMenuButton.textContent = expanded ? "Show Less" : "View Full Menu";
  viewMenuButton.setAttribute("aria-pressed", String(expanded));
}

function showFullMenu() {
  setMenuExpanded(true);
  setActiveFilter("all");
  applyMenuFilter("all");
}

filters.forEach((button) => {
  button.addEventListener("click", () => {
    setActiveFilter(button.dataset.filter);
    applyMenuFilter(button.dataset.filter);
  });
});

document.querySelector("[data-view-menu]").addEventListener("click", () => {
  showFullMenu();
  document.querySelector("#menu").scrollIntoView({ behavior: scrollBehavior() });
});

document.querySelector("[data-show-more]").addEventListener("click", () => {
  setMenuExpanded(!fullMenu);
  setActiveFilter("all");
  applyMenuFilter("all");
});

document.querySelectorAll("[data-show-full-menu]").forEach((link) => {
  link.addEventListener("click", () => {
    showFullMenu();
  });
});

document.querySelectorAll("[data-offer-category]").forEach((button) => {
  button.addEventListener("click", () => {
    const category = button.dataset.offerCategory;
    setActiveFilter(category);
    applyMenuFilter(category);
    document.querySelector("#menu").scrollIntoView({ behavior: scrollBehavior() });
  });
});

const watchButton = document.querySelector("[data-watch]");
const videoModal = document.querySelector(".video-modal");
const restaurantVideo = document.querySelector(".restaurant-video");
const videoStatus = document.querySelector(".video-status");
let videoOpener = null;

function openVideoModal() {
  videoOpener = watchButton;
  videoModal.hidden = false;
  document.body.style.overflow = "hidden";
  videoModal.querySelector(".video-close").focus();
  restaurantVideo.load();
  restaurantVideo.play().catch(() => {
    if (!restaurantVideo.error) videoStatus.textContent = "Press play in the video controls to start.";
  });
}

function closeVideoModal() {
  restaurantVideo.pause();
  if (Number.isFinite(restaurantVideo.duration)) restaurantVideo.currentTime = 0;
  videoModal.hidden = true;
  videoStatus.textContent = "";
  document.body.style.overflow = "";
  (videoOpener || watchButton).focus();
}

watchButton.addEventListener("click", openVideoModal);
videoModal.querySelector(".video-close").addEventListener("click", closeVideoModal);
videoModal.addEventListener("click", (event) => {
  if (event.target === videoModal) closeVideoModal();
});
restaurantVideo.addEventListener("error", () => {
  videoStatus.textContent = "The video could not be loaded or played. Try a browser with MP4 (H.264) support.";
});
restaurantVideo.addEventListener("play", () => {
  videoStatus.textContent = "";
});

const cart = new Map();
const cartDrawer = document.querySelector(".cart-drawer");
const cartBackdrop = document.querySelector(".cart-backdrop");
const cartTrigger = document.querySelector(".cart-trigger");
const cartItems = document.querySelector(".cart-items");
let cartOpener = null;

function formatUsd(amount) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount);
}

function renderCart() {
  cartItems.replaceChildren();
  let itemCount = 0;
  let subtotal = 0;
  cart.forEach((item) => {
    itemCount += item.quantity;
    subtotal += item.price * item.quantity;
    const row = document.createElement("article");
    row.className = "cart-line";
    const details = document.createElement("div");
    details.className = "cart-line-details";
    const title = document.createElement("h3");
    title.textContent = item.name;
    const linePrice = document.createElement("p");
    linePrice.textContent = `${item.quantity} × ${formatUsd(item.price)}`;
    details.append(title, linePrice);
    const controls = document.createElement("div");
    controls.className = "cart-line-controls";
    const decrease = document.createElement("button");
    decrease.type = "button";
    decrease.textContent = "−";
    decrease.setAttribute("aria-label", `Decrease ${item.name} quantity`);
    decrease.dataset.cartQuantity = item.id;
    decrease.dataset.change = "-1";
    const quantity = document.createElement("span");
    quantity.textContent = String(item.quantity);
    quantity.setAttribute("aria-label", `Quantity ${item.quantity}`);
    const increase = document.createElement("button");
    increase.type = "button";
    increase.textContent = "+";
    increase.setAttribute("aria-label", `Increase ${item.name} quantity`);
    increase.dataset.cartQuantity = item.id;
    increase.dataset.change = "1";
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "cart-remove";
    remove.textContent = "Remove";
    remove.dataset.cartRemove = item.id;
    remove.setAttribute("aria-label", `Remove ${item.name} from cart`);
    controls.append(decrease, quantity, increase, remove);
    row.append(details, controls);
    cartItems.append(row);
  });
  document.querySelector(".cart-count").textContent = String(itemCount);
  cartTrigger.setAttribute("aria-label", `View cart, ${itemCount} ${itemCount === 1 ? "item" : "items"}`);
  document.querySelector(".cart-empty").hidden = itemCount > 0;
  document.querySelector(".cart-footer").hidden = itemCount === 0;
  document.querySelector(".cart-subtotal strong").textContent = formatUsd(subtotal);
  document.querySelector(".cart-count").classList.remove("bump");
  requestAnimationFrame(() => document.querySelector(".cart-count").classList.add("bump"));
}

function openCart(opener) {
  cartOpener = opener || cartTrigger;
  closeMobileMenu();
  cartDrawer.hidden = false;
  cartBackdrop.hidden = false;
  document.body.style.overflow = "hidden";
  cartDrawer.querySelector(".cart-close").focus();
}

function closeCart() {
  cartDrawer.hidden = true;
  cartBackdrop.hidden = true;
  document.body.style.overflow = "";
  (cartOpener || cartTrigger).focus();
}

cartTrigger.addEventListener("click", () => openCart(cartTrigger));
document.querySelector(".cart-close").addEventListener("click", closeCart);
cartBackdrop.addEventListener("click", closeCart);
document.querySelector(".cart-empty-browse").addEventListener("click", () => {
  closeCart();
  document.querySelector("#menu").scrollIntoView({ behavior: scrollBehavior() });
});

document.querySelectorAll("[data-cart-add]").forEach((button) => {
  button.addEventListener("click", () => {
    const card = button.closest(".menu-card");
    const id = card.dataset.id;
    const item = cart.get(id);
    if (item) item.quantity += 1;
    else cart.set(id, { id, name: card.dataset.name, price: Number(card.dataset.price), quantity: 1 });
    renderCart();
    openCart(button);
  });
});

cartItems.addEventListener("click", (event) => {
  const changeButton = event.target.closest("[data-cart-quantity]");
  const removeButton = event.target.closest("[data-cart-remove]");
  if (removeButton) {
    cart.delete(removeButton.dataset.cartRemove);
  } else if (changeButton) {
    const item = cart.get(changeButton.dataset.cartQuantity);
    item.quantity += Number(changeButton.dataset.change);
    if (item.quantity <= 0) cart.delete(item.id);
  } else {
    return;
  }
  renderCart();
});

document.querySelector(".cart-checkout").addEventListener("click", () => {
  const request = document.querySelector("#res-request");
  const lines = [...cart.values()].map((item) => `${item.quantity} × ${item.name}`);
  const total = [...cart.values()].reduce((sum, item) => sum + item.price * item.quantity, 0);
  const summary = `Cart selection: ${lines.join(", ")}. Subtotal ${formatUsd(total)}.`;
  request.value = request.value.trim() ? `${request.value.trim()}\n${summary}` : summary;
  closeCart();
  document.querySelector("#reservation").scrollIntoView({ behavior: scrollBehavior() });
  request.focus({ preventScroll: true });
  document.querySelector(".reservation-form .form-status").textContent = "Your cart selection was added to this demo request. No booking has been made.";
});

renderCart();

const testimonialTrack = document.querySelector(".testimonial-track");
function moveTestimonials(direction) {
  const card = testimonialTrack.querySelector(".testimonial-card");
  const gap = Number.parseFloat(getComputedStyle(testimonialTrack).columnGap) || 0;
  const distance = card.getBoundingClientRect().width + gap;
  const atEnd = testimonialTrack.scrollLeft + testimonialTrack.clientWidth >= testimonialTrack.scrollWidth - 2;
  if (direction > 0 && atEnd) testimonialTrack.scrollTo({ left: 0, behavior: scrollBehavior() });
  else testimonialTrack.scrollBy({ left: distance * direction, behavior: scrollBehavior() });
}

document.querySelector("[data-testimonial-next]").addEventListener("click", () => moveTestimonials(1));
document.querySelector("[data-testimonial-prev]").addEventListener("click", () => moveTestimonials(-1));
testimonialTrack.addEventListener("keydown", (event) => {
  if (event.key === "ArrowRight") moveTestimonials(1);
  if (event.key === "ArrowLeft") moveTestimonials(-1);
});

let testimonialTimer = null;
function startTestimonialAutoplay() {
  if (testimonialTimer || prefersReducedMotion.matches || document.hidden) return;
  testimonialTimer = setInterval(() => moveTestimonials(1), 5000);
}
function stopTestimonialAutoplay() {
  clearInterval(testimonialTimer);
  testimonialTimer = null;
}
testimonialTrack.addEventListener("mouseenter", stopTestimonialAutoplay);
testimonialTrack.addEventListener("mouseleave", startTestimonialAutoplay);
testimonialTrack.addEventListener("focusin", stopTestimonialAutoplay);
testimonialTrack.addEventListener("focusout", (event) => {
  if (!testimonialTrack.contains(event.relatedTarget)) startTestimonialAutoplay();
});
testimonialTrack.addEventListener("touchstart", stopTestimonialAutoplay, { passive: true });
testimonialTrack.addEventListener("touchend", () => setTimeout(startTestimonialAutoplay, 2500), { passive: true });
document.addEventListener("visibilitychange", () => document.hidden ? stopTestimonialAutoplay() : startTestimonialAutoplay());
prefersReducedMotion.addEventListener("change", () => prefersReducedMotion.matches ? stopTestimonialAutoplay() : startTestimonialAutoplay());
startTestimonialAutoplay();

const galleryItems = [...document.querySelectorAll("[data-gallery]")];
const lightbox = document.querySelector(".lightbox");
const lightboxImage = lightbox.querySelector("img");
let galleryIndex = 0;
let lightboxOpener = null;

function openLightbox(index) {
  galleryIndex = index;
  lightboxOpener = galleryItems[index];
  const source = galleryItems[index].querySelector("img");
  lightboxImage.src = source.src;
  lightboxImage.alt = source.alt;
  lightboxImage.width = Number(source.getAttribute("width"));
  lightboxImage.height = Number(source.getAttribute("height"));
  lightbox.hidden = false;
  document.body.style.overflow = "hidden";
  lightbox.querySelector(".lightbox-close").focus();
}
function closeLightbox() {
  lightbox.hidden = true;
  document.body.style.overflow = "";
  (lightboxOpener || galleryItems[galleryIndex]).focus();
}
function moveLightbox(direction) {
  galleryIndex = (galleryIndex + direction + galleryItems.length) % galleryItems.length;
  const source = galleryItems[galleryIndex].querySelector("img");
  lightboxImage.src = source.src;
  lightboxImage.alt = source.alt;
  lightboxImage.width = Number(source.getAttribute("width"));
  lightboxImage.height = Number(source.getAttribute("height"));
}
galleryItems.forEach((item, index) => item.addEventListener("click", () => openLightbox(index)));
lightbox.querySelector(".lightbox-close").addEventListener("click", closeLightbox);
lightbox.querySelector(".lightbox-prev").addEventListener("click", () => moveLightbox(-1));
lightbox.querySelector(".lightbox-next").addEventListener("click", () => moveLightbox(1));
lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) closeLightbox();
});
document.addEventListener("keydown", (event) => {
  const activeModal = !videoModal.hidden ? videoModal : !cartDrawer.hidden ? cartDrawer : !lightbox.hidden ? lightbox : null;
  if (!activeModal) return;
  if (event.key === "Escape") {
    if (activeModal === videoModal) closeVideoModal();
    else if (activeModal === cartDrawer) closeCart();
    else closeLightbox();
    return;
  }
  if (activeModal === lightbox && event.key === "ArrowLeft") moveLightbox(-1);
  if (activeModal === lightbox && event.key === "ArrowRight") moveLightbox(1);
  if (event.key === "Tab") {
    const controls = [...activeModal.querySelectorAll("button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), video[controls]")];
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
});

function setFieldError(field, message) {
  const wrapper = field.closest(".field");
  const error = wrapper.querySelector(".error");
  wrapper.classList.toggle("invalid", Boolean(message));
  field.setAttribute("aria-invalid", String(Boolean(message)));
  if (error) {
    error.textContent = message;
    if (message) {
      if (!error.id) error.id = `${field.id}-error`;
      field.setAttribute("aria-describedby", error.id);
    } else {
      field.removeAttribute("aria-describedby");
    }
  }
  return !message;
}

const reservationForm = document.querySelector(".reservation-form");
const dateInput = document.querySelector("#res-date");
const today = new Date();
const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().split("T")[0];
dateInput.min = localToday;

reservationForm.addEventListener("submit", (event) => {
  event.preventDefault();
  let valid = true;
  const name = reservationForm.elements.name;
  const phone = reservationForm.elements.phone;
  const email = reservationForm.elements.email;
  const date = reservationForm.elements.date;
  const time = reservationForm.elements.time;
  const guests = reservationForm.elements.guests;
  const seating = reservationForm.elements.seating;

  valid = setFieldError(name, name.value.trim() ? "" : "Please enter your full name.") && valid;
  const phoneValue = phone.value.trim();
  const phoneDigits = phoneValue.replace(/\D/g, "");
  valid = setFieldError(phone, /^\+?[0-9\s()-]+$/.test(phoneValue) && phoneDigits.length >= 7 && phoneDigits.length <= 15 ? "" : "Enter a valid phone number.") && valid;
  valid = setFieldError(email, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()) ? "" : "Enter a valid email address.") && valid;
  valid = setFieldError(date, !date.value ? "Please choose a date." : date.value < localToday ? "Date cannot be in the past." : "") && valid;
  valid = setFieldError(time, time.value ? "" : "Please choose a time.") && valid;
  const guestCount = Number(guests.value);
  valid = setFieldError(guests, guestCount >= 1 && guestCount <= 20 ? "" : "Enter between 1 and 20 guests.") && valid;
  valid = setFieldError(seating, seating.value ? "" : "Choose a seating preference.") && valid;

  const status = reservationForm.querySelector(".form-status");
  if (valid) {
    status.textContent = "Request details validated. This demo did not book a table or send your information.";
  } else {
    status.textContent = "Please correct the highlighted fields.";
  }
});

const newsletterForm = document.querySelector(".newsletter-form");
newsletterForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const email = newsletterForm.elements.email;
  const status = newsletterForm.querySelector(".form-status");
  const error = newsletterForm.querySelector(".newsletter-error");
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
  email.setAttribute("aria-invalid", String(!valid));
  if (valid) {
    email.removeAttribute("aria-describedby");
    error.textContent = "";
    status.textContent = "Email format looks good. This demo is not connected to a mailing list.";
  } else {
    email.setAttribute("aria-describedby", "newsletter-error");
    status.textContent = "";
    error.textContent = "Please enter a valid email address.";
  }
});

const contactForm = document.querySelector(".contact-form");
contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  let valid = true;
  const name = contactForm.elements.name;
  const email = contactForm.elements.email;
  const message = contactForm.elements.message;
  valid = setFieldError(name, name.value.trim() ? "" : "Please enter your name.") && valid;
  valid = setFieldError(email, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()) ? "" : "Enter a valid email address.") && valid;
  valid = setFieldError(message, message.value.trim() ? "" : "Please enter a message.") && valid;
  const status = contactForm.querySelector(".form-status");
  status.textContent = valid
    ? "Demo only: your message passed validation. Nothing was sent or stored."
    : "Please correct the highlighted fields.";
});
