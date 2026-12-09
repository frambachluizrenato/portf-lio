const root = document.documentElement;
const button = document.querySelector("#theme");
function theme(value) {
  root.dataset.theme = value;
  button.textContent = value === "light" ? "Modo escuro" : "Modo claro";
  button.setAttribute("aria-pressed", String(value === "light"));
}
let saved;
try {
  saved = localStorage.getItem("lr-theme");
} catch {}
theme(saved === "light" ? "light" : "dark");
button.addEventListener("click", () => {
  const value = root.dataset.theme === "light" ? "dark" : "light";
  theme(value);
  try {
    localStorage.setItem("lr-theme", value);
  } catch {}
});
function progress() {
  const max = document.documentElement.scrollHeight - innerHeight;
  document.querySelector(".progress").style.width =
    (max > 0 ? Math.min(100, (100 * scrollY) / max) : 0) + "%";
}
addEventListener("scroll", progress, { passive: true });
addEventListener("resize", progress);
progress();

// V06 — entrada progressiva, navegação ativa e iluminação dos cards
(() => {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  document
    .querySelectorAll(".hero > *")
    .forEach((el, i) => el.style.setProperty("--delay", `${i * 100}ms`));
  if ("IntersectionObserver" in window && !reduced.matches) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 },
    );
    document
      .querySelectorAll(
        "main section:not(.hero) > :not(.grid), main section:not(.hero) .tile",
      )
      .forEach((el, i) => {
        el.classList.add("reveal");
        el.style.setProperty("--delay", `${(i % 3) * 65}ms`);
        observer.observe(el);
      });
  }
  const links = [...document.querySelectorAll('nav a[href^="#"]:not(.logo)')];
  const sections = links
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);
  let scheduled = false;
  function activeSection() {
    let current = null;
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= innerHeight * 0.35)
        current = section.id;
    }
    for (const a of links) {
      if (a.hash === "#" + current) a.setAttribute("aria-current", "location");
      else a.removeAttribute("aria-current");
    }
    scheduled = false;
  }
  addEventListener(
    "scroll",
    () => {
      if (!scheduled) {
        scheduled = true;
        requestAnimationFrame(activeSection);
      }
    },
    { passive: true },
  );
  activeSection();
  if (matchMedia("(pointer:fine)").matches && !reduced.matches) {
    document.querySelectorAll(".tile").forEach((card) =>
      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
        card.style.setProperty("--my", `${e.clientY - rect.top}px`);
      }),
    );
  }
})();
