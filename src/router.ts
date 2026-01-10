import Navigo from "navigo";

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
  window.HSStaticMethods?.autoInit();

}

// helper per caricare pagine in lazy (code splitting)
function lazy(load: () => Promise<ViewModule>) {
  return async () => {
    const mod = await load();
    return mount(mod.default());
  };
}

export function startRouter() {
  // intercetta link con data-link e href="#/..."
  document.addEventListener("click", (e) => {
    const a = (e.target as HTMLElement).closest("a[data-link]") as HTMLAnchorElement | null;
    if (!a) return;

    const href = a.getAttribute("href") || "";
    if (!href.startsWith("#")) return;

    e.preventDefault();
    router.navigate(href.slice(1) || "/"); // senza '#'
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
