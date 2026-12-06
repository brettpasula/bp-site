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

// Let the hero's contour lines slowly swell and settle. Each path is
// "M x y C c1x c1y, c2x c2y, x y S c3x c3y, x y"; the control points rise and
// fall around their resting place, and each line runs a little behind the one
// below it so the motion rolls uphill. Uses SMIL so it morphs in every browser.
const topo = document.querySelector(".hero-topo");
if (topo && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const SVG_NS = "http://www.w3.org/2000/svg";
  const toD = (n) =>
    `M${n[0]} ${n[1]} C ${n[2]} ${n[3]}, ${n[4]} ${n[5]}, ${n[6]} ${n[7]} S ${n[8]} ${n[9]}, ${n[10]} ${n[11]}`;
  // Offsets for [c1y, c2y, midY, c3y, endY] at one extreme of the swell.
  const swell = (n, a) => {
    const m = n.slice();
    m[3] += a;
    m[5] -= a * 0.8;
    m[7] += a * 0.3;
    m[9] -= a;
    m[11] += a * 0.4;
    return toD(m);
  };

  topo.querySelectorAll("path").forEach((path, i) => {
    const n = path.getAttribute("d").match(/-?\d+(\.\d+)?/g).map(Number);
    if (n.length !== 12) return;
    const rest = toD(n);
    const anim = document.createElementNS(SVG_NS, "animate");
    anim.setAttribute("attributeName", "d");
    anim.setAttribute("values", [rest, swell(n, 16), rest, swell(n, -16), rest].join(";"));
    anim.setAttribute("dur", "20s");
    anim.setAttribute("begin", `${-i * 1.4}s`);
    anim.setAttribute("repeatCount", "indefinite");
    anim.setAttribute("calcMode", "spline");
    anim.setAttribute("keyTimes", "0;0.25;0.5;0.75;1");
    anim.setAttribute("keySplines", Array(4).fill("0.45 0 0.55 1").join(";"));
    path.appendChild(anim);
  });

  // No need to keep morphing once the hero has scrolled away.
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) topo.unpauseAnimations();
      else topo.pauseAnimations();
    }).observe(topo);
  }
}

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
