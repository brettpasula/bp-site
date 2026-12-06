const STORAGE_KEY = "bp-theme";
const root = document.documentElement;
const toggle = document.getElementById("theme-toggle");

// Storage can throw (e.g. blocked site data); fall back to not remembering.
function getSaved() {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function save(value) {
  try {
    localStorage.setItem(STORAGE_KEY, value);
  } catch {}
}

function setDark(dark) {
  root.classList.toggle("dark", dark);
  toggle.setAttribute("aria-pressed", String(dark));
}

setDark(root.classList.contains("dark"));

toggle.addEventListener("click", () => {
  const dark = !root.classList.contains("dark");
  setDark(dark);
  save(dark ? "dark" : "light");
});

// Follow OS theme changes live unless the user has chosen explicitly.
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (e) => {
  if (!getSaved()) setDark(e.matches);
});

document.getElementById("year").textContent = new Date().getFullYear();

if ("IntersectionObserver" in window) {
  // Deposit each rock layer as it scrolls into view.
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    root.classList.add("is-animated");
    const deposit = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-deposited");
            deposit.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -15% 0px" }
    );
    document.querySelectorAll(".layer, .stratum").forEach((el) => deposit.observe(el));
  }

  // Show which layer is in the middle of the screen in the nav.
  const readout = document.querySelector(".depth-readout");
  const layers = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) readout.textContent = entry.target.dataset.layer;
      }
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  document.querySelectorAll("[data-layer]").forEach((el) => layers.observe(el));
}
