const printButton = document.querySelector("[data-print]");

if (printButton) {
  printButton.hidden = false;
  printButton.addEventListener("click", () => window.print());
}

const copyButton = document.querySelector("[data-copy-email]");

if (copyButton && navigator.clipboard) {
  const status = document.getElementById("contact-status");
  copyButton.hidden = false;
  copyButton.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(copyButton.dataset.copyEmail);
      status.textContent = "Email address copied.";
    } catch {
      status.textContent = "Copy failed. You can select the address above.";
    }
  });
}

const galleryDialog = document.getElementById("gallery-dialog");

if (galleryDialog && typeof galleryDialog.showModal === "function") {
  const fullImage = galleryDialog.querySelector("img");

  for (const link of document.querySelectorAll("[data-gallery-image]")) {
    link.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
        return;
      }

      event.preventDefault();
      fullImage.src = link.href;
      fullImage.alt = link.querySelector("img").alt;
      galleryDialog.showModal();
    });
  }
}

const filters = document.getElementById("project-filters");

if (filters) {
  const select = document.getElementById("project-category");
  const status = document.getElementById("filter-count");
  const cards = Array.from(document.querySelectorAll("#project-grid [data-categories]"), (element) => ({
    element,
    categories: JSON.parse(element.dataset.categories),
  }));

  function applyFilter() {
    let visible = 0;

    for (const { element, categories } of cards) {
      const matches = !select.value || categories.includes(select.value);
      element.hidden = !matches;
      if (matches) visible++;
    }

    status.textContent = visible === 1 ? "1 project" : `${visible} projects`;
  }

  filters.hidden = false;
  select.addEventListener("change", applyFilter);
  applyFilter();
}

const contactForm = document.querySelector("[data-contact-form]");

if (contactForm) {
  const submit = contactForm.querySelector('button[type="submit"]');
  const status = contactForm.querySelector("[data-form-status]");

  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (submit.disabled) return;

    const data = new FormData(contactForm);
    submit.disabled = true;
    status.textContent = "Sending message…";

    try {
      const response = await fetch(contactForm.action, {
        method: "POST",
        body: data,
        headers: { Accept: "application/json" },
      });
      if (!response.ok) throw new Error("Form submission failed");
      contactForm.reset();
      status.textContent = "Message sent. Thank you.";
    } catch {
      status.textContent = "The message could not be sent. Try again or use the email link.";
    } finally {
      submit.disabled = false;
    }
  });
}
