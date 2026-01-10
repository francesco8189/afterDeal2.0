export function initSidebarToggle() {
  const btn = document.querySelector<HTMLElement>("#sidebarToggle");
  const icon = document.querySelector<HTMLImageElement>("#sidebarIcon");
  if (!btn) return;

  // ✅ file in /public => usa BASE_URL per non avere 404 in build/tauri
  const ICON_OPEN = `${import.meta.env.BASE_URL}panel-left-open.svg`;
  const ICON_CLOSE = `${import.meta.env.BASE_URL}panel-left-close.svg`;

  const syncIcon = () => {
    if (!icon) return;
    const hidden = document.body.classList.contains("sidebar-hidden");
    icon.src = hidden ? ICON_OPEN : ICON_CLOSE;
    icon.alt = hidden ? "Open sidebar" : "Close sidebar";
    btn.title = hidden ? "Open sidebar" : "Close sidebar";
  };

  // default: sidebar visibile
  document.body.classList.remove("sidebar-hidden");
  syncIcon();

  btn.addEventListener("click", (e) => {
    e.preventDefault();
    document.body.classList.toggle("sidebar-hidden");
    syncIcon();
  });
}


