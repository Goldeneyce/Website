document.addEventListener("DOMContentLoaded", () => {
  const navToggle = document.querySelector(".nav-toggle");
  const navigation = document.querySelector(".nav-menu");
  const navLabel = navToggle?.querySelector(".sr-only");

  function setNavigation(open) {
    if (!navToggle || !navigation) return;
    navToggle.setAttribute("aria-expanded", String(open));
    if (navLabel) navLabel.textContent = open ? "Close navigation" : "Open navigation";
    navigation.classList.toggle("is-open", open);
  }

  navToggle?.addEventListener("click", () =>
    setNavigation(navToggle.getAttribute("aria-expanded") !== "true"),
  );

  navigation?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setNavigation(false));
  });

  // Escape closes the menu and returns focus to its toggle, which is where it left off.
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || navToggle?.getAttribute("aria-expanded") !== "true") return;
    setNavigation(false);
    navToggle.focus();
  });

  document.addEventListener("click", (event) => {
    if (!event.target.closest(".site-header")) setNavigation(false);
  });

  // The collapsed menu only exists below the desktop breakpoint.
  window.addEventListener("resize", () => {
    if (window.innerWidth > 1024) setNavigation(false);
  });

  // Copyright year is rendered at build time and refreshed here on long-lived caches.
  document.querySelectorAll("[data-current-year]").forEach((element) => {
    element.textContent = String(new Date().getFullYear());
  });

  // A card can belong to several categories, listed space-separated in data-category.
  const filterButtons = document.querySelectorAll("[data-filter]");
  const filterable = document.querySelectorAll("[data-category]");
  const filterStatus = document.querySelector("[data-filter-status]");

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter;
      filterButtons.forEach((item) =>
        item.setAttribute("aria-pressed", String(item === button)),
      );
      let shown = 0;
      filterable.forEach((card) => {
        card.hidden = filter !== "all" && !card.dataset.category.split(" ").includes(filter);
        if (!card.hidden) shown += 1;
      });
      if (filterStatus) {
        const label = button.textContent.trim().toLowerCase();
        filterStatus.textContent =
          filter === "all" ? "" : `Showing ${shown} of ${filterable.length} for ${label}`;
      }
    });
  });

  // Links such as /contact/?subject=quote open the form on that subject.
  const subject = new URLSearchParams(window.location.search).get("subject");
  const subjectSelect = document.querySelector("#subject");
  if (subject && subjectSelect && [...subjectSelect.options].some((option) => option.value === subject)) {
    subjectSelect.value = subject;
    const form = subjectSelect.closest("form");
    // The heading sits above the form rather than inside it.
    const heading = document.querySelector("[data-form-heading]");
    if (heading) heading.textContent = subjectSelect.options[subjectSelect.selectedIndex].textContent;
    const submitButton = form?.querySelector('[type="submit"]');
    if (submitButton && subject === "quote") submitButton.textContent = "Send quote request";
  }

  // Netlify Forms rejects whole submissions over 8 MB, so check before sending.
  document.querySelectorAll("input[type=file]").forEach((input) => {
    input.addEventListener("change", () => {
      const limitMb = Number(input.dataset.maxSizeMb || 8);
      const message = input.closest("form")?.querySelector("[data-file-message]");
      if (!message) return;
      const file = input.files[0];
      if (file && file.size > limitMb * 1024 * 1024) {
        message.textContent = `"${file.name}" is larger than ${limitMb} MB. Please attach a smaller file.`;
        message.classList.add("is-error");
        input.value = "";
      } else {
        message.textContent = message.dataset.defaultText;
        message.classList.remove("is-error");
      }
    });
  });

  // Contact actions within thumb reach on small screens, shown once the hero is scrolled past.
  const actionBar = document.querySelector(".mobile-action-bar");
  if (actionBar) {
    let ticking = false;
    const updateActionBar = () => {
      ticking = false;
      actionBar.classList.toggle("is-visible", window.scrollY > 420);
    };
    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          ticking = true;
          window.requestAnimationFrame(updateActionBar);
        }
      },
      { passive: true },
    );
    updateActionBar();
  }

  // Events for Google Tag Manager triggers: contact_click, file_download, form_submit.
  const track = (event, fields) => {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event, ...fields });
  };

  document.addEventListener("click", (event) => {
    const link = event.target.closest("a[href]");
    if (!link) return;
    const href = link.getAttribute("href") || "";
    // Whitespace is collapsed so a link spread over two lines reads as one phrase;
    // a link that is only an icon uses its label.
    const linkText = (link.textContent.trim() || link.getAttribute("aria-label") || "")
      .replace(/\s+/g, " ");
    if (href.startsWith("tel:")) {
      track("contact_click", { contact_method: "phone", phone_number: href.slice(4), link_text: linkText });
    } else if (/wa\.me|whatsapp\.com/i.test(href)) {
      track("contact_click", { contact_method: "whatsapp", link_text: linkText });
    } else if (href.startsWith("mailto:")) {
      track("contact_click", { contact_method: "email", link_text: linkText });
    } else if (/\.pdf(\?|#|$)/i.test(href)) {
      track("file_download", { file_name: href.split("/").pop().split(/[?#]/)[0], link_text: linkText });
    }
  });

  document.addEventListener("submit", (event) => {
    const form = event.target;
    if (!(form instanceof HTMLFormElement)) return;
    track("form_submit", {
      form_name: form.getAttribute("name") || "",
      form_subject: form.querySelector("[name=subject]")?.value || "",
    });
  });
});
