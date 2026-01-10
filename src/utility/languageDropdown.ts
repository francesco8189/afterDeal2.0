// src/utility/languageDropdown.ts
import { getLang, setLang, applyI18n, type Lang } from "../i18n";
import { refreshRoute } from "../router";

export function initLanguageDropdown() {
  const root = document.getElementById("langDropdown");
  if (!root) return;

  const btn = root.querySelector<HTMLButtonElement>(".lang-btn");
  const menu = root.querySelector<HTMLElement>(".lang-menu");
  const flag = root.querySelector<HTMLImageElement>("#langFlag");
  const code = root.querySelector<HTMLElement>("#langCode");

  if (!btn || !menu || !flag || !code) return;

  const base = import.meta.env.BASE_URL;

  const flags: Record<Lang, string> = {
    it: `${base}italy.svg`,
    en: `${base}uk.svg`,
    de: `${base}germany.svg`,
  };


  const open = () => {
    menu.hidden = false;
    btn.setAttribute("aria-expanded", "true");
  };

  const close = () => {
    menu.hidden = true;
    btn.setAttribute("aria-expanded", "false");
  };

  const toggle = () => (menu.hidden ? open() : close());

  const syncUI = () => {
    const l = getLang();
    flag.src = flags[l];
    code.textContent = l.toUpperCase();

    // aggiorna anche le bandiere dentro il menu
    root.querySelectorAll<HTMLImageElement>("[data-flag]").forEach((img) => {
      const k = img.getAttribute("data-flag") as Lang;
      img.src = flags[k];
    });
  };

  // click button
  btn.addEventListener("click", (e) => {
    e.preventDefault();
    toggle();
  });

  // click items
  root.querySelectorAll<HTMLButtonElement>(".lang-item").forEach((item) => {
    item.addEventListener("click", () => {
      const v = (item.getAttribute("data-lang") || "it") as Lang;
      setLang(v);
      syncUI();

      applyI18n(document);
      refreshRoute();
      close();
    });
  });

  // chiudi cliccando fuori
  document.addEventListener("pointerdown", (e) => {
    const t = e.target as Node;
    if (!root.contains(t)) close();
  });

  // ESC per chiudere
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") close();
  });

  // se cambi lingua da qualche altra parte
  window.addEventListener("app:lang", () => {
    syncUI();
  });

  syncUI();
  close();
}
