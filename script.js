/* =========================================================
   Newsletter Signup Modal — JavaScript
   Features:
   - Auto-opens after a short delay
   - Remembers dismissal for the session (sessionStorage)
   - Email validation with friendly messages
   - Close via X button, overlay click, or Escape key
   - Subscribe button disabled while the field is empty
   ========================================================= */

// ---- Element references ----
const modalOverlay = document.getElementById("modalOverlay");
const modal = document.getElementById("newsletterModal");
const openModalBtn = document.getElementById("openModalBtn");
const closeModalBtn = document.getElementById("closeModalBtn");
const signupForm = document.getElementById("signupForm");
const emailInput = document.getElementById("emailInput");
const subscribeBtn = document.getElementById("subscribeBtn");
const formMessage = document.getElementById("formMessage");

// ---- Configuration ----
const OPEN_DELAY_MS = 4000; // popup appears after ~4 seconds
const STORAGE_KEY = "newsletterModalDismissed"; // sessionStorage key

// A simple, readable email pattern (good enough for front-end checks)
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Remember which element opened the modal so we can restore focus later
let lastFocusedElement = null;
let autoOpenTimer = null;

/* ---------------------------------------------------------
   Storage helpers
   --------------------------------------------------------- */
function wasDismissed() {
  try {
    return sessionStorage.getItem(STORAGE_KEY) === "true";
  } catch (error) {
    // sessionStorage can throw in some privacy modes; fail gracefully
    return false;
  }
}

function markDismissed() {
  try {
    sessionStorage.setItem(STORAGE_KEY, "true");
  } catch (error) {
    // Ignore storage errors — the modal will simply open again next reload
  }
}

/* ---------------------------------------------------------
   Open / close modal
   --------------------------------------------------------- */
function openModal() {
  lastFocusedElement = document.activeElement;
  modalOverlay.classList.add("is-open");
  modalOverlay.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");

  // Move focus into the modal for accessibility
  window.setTimeout(() => emailInput.focus(), 120);
}

function closeModal() {
  modalOverlay.classList.remove("is-open");
  modalOverlay.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");

  // Restore focus to whatever was focused before opening
  if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
    lastFocusedElement.focus();
  }
}

// Dismiss = close AND remember it so it doesn't reappear this session
function dismissModal() {
  closeModal();
  markDismissed();
}

/* ---------------------------------------------------------
   Form: validation + submission
   --------------------------------------------------------- */
function setMessage(text, type) {
  formMessage.textContent = text;
  // type: "error" | "success" | ""
  formMessage.classList.toggle("is-success", type === "success");
  emailInput.classList.toggle("is-invalid", type === "error");
}

// Enable the button only when the input has some text
function updateButtonState() {
  subscribeBtn.disabled = emailInput.value.trim() === "";
}

function validateEmail(value) {
  return EMAIL_PATTERN.test(value.trim());
}

function handleSubmit(event) {
  event.preventDefault(); // stop a page reload

  const email = emailInput.value.trim();

  // Guard against empty submissions
  if (email === "") {
    setMessage("Please enter your email address.", "error");
    emailInput.focus();
    return;
  }

  // Invalid format
  if (!validateEmail(email)) {
    setMessage("Hmm, that doesn't look like a valid email. Try again.", "error");
    emailInput.focus();
    return;
  }

  // Success!
  setMessage("You're in! Check your inbox to confirm.", "success");
  modal.classList.add("is-success");
  emailInput.value = "";
  updateButtonState();
  subscribeBtn.textContent = "Subscribed ✓";

  // Hide the modal shortly after a successful signup
  window.setTimeout(() => {
    dismissModal();
    modal.classList.remove("is-success");
    subscribeBtn.textContent = "Subscribe";
    setMessage("", "");
  }, 1800);
}

/* ---------------------------------------------------------
   Event listeners
   --------------------------------------------------------- */
openModalBtn.addEventListener("click", openModal);
closeModalBtn.addEventListener("click", dismissModal);

// Clear the auto-open timer if the user opens it manually first
openModalBtn.addEventListener("click", () => {
  if (autoOpenTimer) {
    clearTimeout(autoOpenTimer);
    autoOpenTimer = null;
  }
});

// Close when clicking the dark overlay (but not the modal itself)
modalOverlay.addEventListener("click", (event) => {
  if (event.target === modalOverlay) {
    dismissModal();
  }
});

// Close with the Escape key
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && modalOverlay.classList.contains("is-open")) {
    dismissModal();
  }
});

// Live input handling: toggle button + clear stale messages
emailInput.addEventListener("input", () => {
  updateButtonState();
  if (formMessage.textContent !== "" && !formMessage.classList.contains("is-success")) {
    setMessage("", "");
  }
});

signupForm.addEventListener("submit", handleSubmit);

/* ---------------------------------------------------------
   Init
   --------------------------------------------------------- */
function init() {
  // Set the current year in the footer
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  updateButtonState();

  // Only auto-open if the user hasn't dismissed it this session
  if (!wasDismissed()) {
    autoOpenTimer = setTimeout(() => {
      // Double-check in case the user dismissed via other means
      if (!wasDismissed()) {
        openModal();
      }
    }, OPEN_DELAY_MS);
  }
}

init();
