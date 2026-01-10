import Navigo from "navigo";
import { applyI18n } from "./i18n";

export type ViewResult = string | HTMLElement | Promise<string | HTMLElement>;
type ViewModule = { default: () => ViewResult };

const router = new Navigo("/", { hash: true });

function outlet(): HTMLElement {
  const el = document.getElementById("app");
  if (!el) throw new Error("Missing #app outlet");
  return el;
}

async function mount(res: ViewResult) {
  const el = outlet();
  const view = await res;

  el.innerHTML = "";
  if (typeof view === "string") el.innerHTML = view;
  else el.appendChild(view);

  // ✅ traduci DOPO aver montato la pagina
  applyI18n(document);

  window.HSStaticMethods?.autoInit();
}

function lazy(load: () => Promise<ViewModule>) {
  return async () => {
    const mod = await load();
    return mount(mod.default());
  };
}

export function startRouter() {
  document.addEventListener("click", (e) => {
    const a = (e.target as HTMLElement).closest("a[data-link]") as HTMLAnchorElement | null;
    if (!a) return;

    const href = a.getAttribute("href") || "";
    if (!href.startsWith("#")) return;

    e.preventDefault();
    router.navigate(href.slice(1) || "/");
  });

  router
    .on("/", lazy(() => import("./pages/dashboard")))
    .on("/projects", lazy(() => import("./pages/projects")))
    .on("/settings", lazy(() => import("./pages/settings")))
    .notFound(() => mount("<h1>404</h1><p>Page not found.</p>"))
    .resolve();
}

export function go(path: string) {
  router.navigate(path);
}

export function refreshRoute() {
  router.resolve();
}
