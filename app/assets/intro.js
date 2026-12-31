// Decide before first paint so direct tool links never flash the intro.
if ((!location.hash || location.hash === "#all") && matchMedia("(prefers-reduced-motion: no-preference)").matches) {
  document.documentElement.dataset.intro = "";
}
