// Targets: layouts/contact/single.html
// Elements: #contact-form, #luma-calendar
// Depends: assets/js/main/toast.js

const CONTACT_PORTAL_ID = "48034556";
const CONTACT_FORM_ID = "3ac805bd-3625-455e-b8d4-f92316d1682e";

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("contact-form");
  if (!form) return;

  // Prefill from the URL, e.g. the price simulator's "Talk to sales" link.
  const params = new URLSearchParams(window.location.search);
  const subject = params.get("subject");
  if (
    subject &&
    form.subject.querySelector(`option[value="${CSS.escape(subject)}"]`)
  ) {
    form.subject.value = subject;
  }
  const message = params.get("message");
  if (message) form.message.value = message;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const data = Object.fromEntries(new FormData(form));
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(data.email || "")) {
      window.addToast({
        title: "Invalid email",
        message: "Please enter a valid email address.",
        type: "error",
      });
      return;
    }

    // Pass the HubSpot tracking cookie so HubSpot attributes this submission to
    // the visitor's tracked session (Original/Latest Source, e.g. LinkedIn paid).
    const hutk = document.cookie.match(/(?:^|;\s*)hubspotutk=([^;]+)/)?.[1];
    const payload = {
      fields: Object.keys(data).map((key) => ({ name: key, value: data[key] })),
      context: {
        ...(hutk ? { hutk } : {}),
        pageUri: window.location.href,
        pageName: document.title,
      },
    };

    try {
      const res = await fetch(
        `https://api.hsforms.com/submissions/v3/integration/submit/${CONTACT_PORTAL_ID}/${CONTACT_FORM_ID}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );

      if (!res.ok) throw new Error("Submission failed");

      window.addToast({
        title: "Message sent!",
        message: "We'll get back to you within 24 business hours.",
        type: "success",
      });
      form.reset();
    } catch {
      window.addToast({
        title: "Something went wrong",
        message: "Please try again.",
        type: "error",
      });
    }
  });
});

// The Luma calendar takes its theme from the URL: match the site's appearance.
document.addEventListener("DOMContentLoaded", () => {
  const calendar = document.getElementById("luma-calendar");
  if (!calendar) return;

  const root = document.documentElement;
  const sync = () => {
    const url = new URL(calendar.src);
    const theme = root.classList.contains("dark") ? "dark" : "light";
    if (url.searchParams.get("lt") === theme) return;
    url.searchParams.set("lt", theme);
    calendar.src = url.toString();
  };

  sync();
  new MutationObserver(sync).observe(root, {
    attributes: true,
    attributeFilter: ["class"],
  });
});
