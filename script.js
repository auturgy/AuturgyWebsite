const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".navigation");

menuButton.addEventListener("click", () => {
  const isOpen = menuButton.getAttribute("aria-expanded") === "true";
  menuButton.setAttribute("aria-expanded", String(!isOpen));
  navigation.classList.toggle("is-open", !isOpen);
});

navigation.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    menuButton.setAttribute("aria-expanded", "false");
    navigation.classList.remove("is-open");
  }
});

document.querySelector("#year").textContent = new Date().getFullYear();

const contactForm = document.querySelector("#contact-form");
const formStatus = document.querySelector("#form-status");
const submitButton = contactForm.querySelector('button[type="submit"]');
let widgetId;
let token = "";

function setFormStatus(message) {
  formStatus.textContent = message;
}

async function loadVerification() {
  try {
    const response = await fetch("/api/contact");
    if (!response.ok) throw new Error("Contact form configuration unavailable");
    const { siteKey } = await response.json();
    if (!siteKey) throw new Error("Turnstile site key is missing");
    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async = true;
    script.onload = () => {
      widgetId = window.turnstile.render("#turnstile-widget", {
        sitekey: siteKey,
        action: "contact",
        callback: (value) => {
          token = value;
          submitButton.disabled = false;
          setFormStatus("");
        },
        "expired-callback": () => {
          token = "";
          submitButton.disabled = true;
          setFormStatus("Verification expired. Please complete it again.");
        },
        "error-callback": () => {
          token = "";
          submitButton.disabled = true;
          setFormStatus("Verification could not be completed. Please refresh the page and try again.");
        },
      });
    };
    script.onerror = () => setFormStatus("Verification could not be loaded. Please refresh the page and try again.");
    document.head.appendChild(script);
  } catch (error) {
    console.error("Could not initialise contact form:", error);
    setFormStatus("The contact form is currently unavailable. Please try again later.");
  }
}

contactForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!token || !contactForm.reportValidity()) return;
  submitButton.disabled = true;
  setFormStatus("Sending your enquiry…");

  const formData = new FormData(contactForm);
  try {
    const response = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: formData.get("name"),
        email: formData.get("email"),
        message: formData.get("message"),
        token,
      }),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Your enquiry could not be sent.");
    contactForm.reset();
    setFormStatus("Thanks for getting in touch. Your enquiry has been sent.");
  } catch (error) {
    console.error("Contact form submission failed:", error);
    setFormStatus(error.message || "Your enquiry could not be sent. Please try again.");
  } finally {
    token = "";
    window.turnstile.reset(widgetId);
  }
});

loadVerification();
