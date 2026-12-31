// Run before first paint so repeat visits and tool links never flash the intro.
try {
  const library = !location.hash || location.hash === "#all";
  const motion = matchMedia("(prefers-reduced-motion: no-preference)").matches;

  if (library && motion && !sessionStorage.getItem("devkit-intro")) {
    sessionStorage.setItem("devkit-intro", "1");
    document.documentElement.dataset.intro = "";
  }
} catch {
  // Leave the dashboard visible when session storage is unavailable.
}
