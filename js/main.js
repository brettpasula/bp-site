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
