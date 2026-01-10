import { getLang, setLang, applyI18n } from "../i18n";
import { refreshRoute } from "../router";

export function initLanguageSwitch() {
  const sel = document.querySelector<HTMLSelectElement>("#langSelect");
  const flag = document.querySelector<HTMLImageElement>("#langFlag");
  if (!sel) return;

  const base = import.meta.env.BASE_URL;


  const flags = {
    it: `${base}italy.svg`,
    en: `${base}uk.svg`,
    de: `${base}germany.svg`,
  } as const;

  const syncFlag = () => {
    if (!flag) return;
    const lang = getLang();
    flag.src = flags[lang] ?? flags.it;
  };

  // se manca il file, nascondi l’immagine (evita icona rotta)
  flag?.addEventListener("error", () => {
    if (flag) flag.style.display = "none";
  });

  sel.value = getLang();
  syncFlag();

  sel.addEventListener("change", () => {
    const v = sel.value === "en" ? "en" : sel.value === "de" ? "de" : "it";
    setLang(v);
    syncFlag();

    applyI18n(document);
    refreshRoute();
  });
}

