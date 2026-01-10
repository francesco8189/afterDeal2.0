// src/i18n.ts
export type Lang = "it" | "en" | "de";

const STORAGE_KEY = "app.lang";

export const dict = {
  it: {
    dashboard: "Pannello di controllo",
    projects: "Progetti",
    settings: "Impostazioni",
    language: "Lingua",
    new: "Nuovo",
    customer: "Cliente",
    staff: "Personale",
    contract: "Contratto",
  },
  en: {
    dashboard: "Dashboard",
    projects: "Projects",
    settings: "Settings",
    language: "Language",
    new: "New",
    customer: "Customer",
    staff: "Staff",
    contract: "Contract",
  },
  de: {
    dashboard: "Haus",
    projects: "Projekte",
    settings: "Einstellungen",
    language: "Sprache",
    new: "Neu",
    customer: "Kunde",
    staff: "Mitarbeiter",
    contract: "Vertrag",
  },
} as const;

export type I18nKey = keyof typeof dict.it;

function isLang(v: any): v is Lang {
  return v === "it" || v === "en" || v === "de";
}

function loadInitialLang(): Lang {
  // ✅ prima apertura: inglese
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (isLang(saved)) return saved;
  } catch {}
  return "en";
}

let lang: Lang = loadInitialLang();

export function getLang(): Lang {
  return lang;
}

export function setLang(next: Lang) {
  if (next === lang) return;

  lang = next;

  // ✅ salva sempre l'ultima lingua scelta
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {}

  document.documentElement.lang = lang;
  window.dispatchEvent(new CustomEvent("app:lang", { detail: { lang } }));
}

export function t(key: I18nKey): string {
  return dict[lang][key] ?? dict.en[key] ?? key;
}

export function applyI18n(root: ParentNode = document) {
  root.querySelectorAll<HTMLElement>("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n") as I18nKey | null;
    if (!key) return;
    el.textContent = t(key);
  });

  root.querySelectorAll<HTMLElement>("[data-i18n-attr][data-i18n-key]").forEach((el) => {
    const attr = el.getAttribute("data-i18n-attr");
    const key = el.getAttribute("data-i18n-key") as I18nKey | null;
    if (!attr || !key) return;
    el.setAttribute(attr, t(key));
  });
}

export function initI18n() {
  document.documentElement.lang = lang;
  applyI18n(document);

  window.addEventListener("app:lang", () => {
    applyI18n(document);
  });
}
