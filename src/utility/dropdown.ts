// src/ui/dropdowns.ts
export function initDropdowns(root: ParentNode = document) {
  const items = Array.from(root.querySelectorAll<HTMLElement>("[data-dd]"));
  const links = Array.from(root.querySelectorAll<HTMLAnchorElement>("a[data-link]"));

  // ---- helpers style (tutto via TS, niente classi obbligatorie) ----
  const getCSSVar = (name: string) =>
    getComputedStyle(document.documentElement).getPropertyValue(name).trim();

  // prova a usare le tue variabili, altrimenti fallback
  const ACTIVE_BG =
    getCSSVar("--color-ho") || getCSSVar("--hover") || "rgba(165,165,165,0.12)";
  const ACTIVE_OUTLINE = "1px solid rgba(0,0,0,.06)";

  const applyActiveStyle = (el: HTMLElement, active: boolean) => {
    if (active) {
      el.style.backgroundColor = ACTIVE_BG;
      // outline leggero (se non lo vuoi, commenta questa riga)
      el.style.outline = ACTIVE_OUTLINE;
      el.style.outlineOffset = "-1px";
    } else {
      el.style.backgroundColor = "";
      el.style.outline = "";
      el.style.outlineOffset = "";
    }
  };

  // per evidenziare la "riga" giusta: preferisci .menu-item, poi <li>, poi l'elemento stesso
  const rowFromLink = (a: HTMLAnchorElement): HTMLElement =>
    (a.closest(".menu-item") as HTMLElement) ||
    (a.closest("li") as HTMLElement) ||
    a;

  const getParts = (item: HTMLElement) => {
    const trigger = item.querySelector<HTMLElement>("[data-dd-trigger]");
    const menu = item.querySelector<HTMLElement>("[data-dd-menu]");
    const caret = item.querySelector<HTMLElement>("[data-dd-caret]");
    return { trigger, menu, caret };
  };

  const normalizeHash = (h: string) => (h && h.trim() ? h.trim() : "#/");

  // match: prima esatto, altrimenti "prefisso più lungo" (utile per #/projects/123)
  const findBestLinkMatch = (current: string) => {
    const entries = links
      .map((a) => ({ a, href: normalizeHash(a.getAttribute("href") || "") }))
      .filter((x) => x.href.startsWith("#/"));

    // exact
    const exact = entries.find((x) => x.href === current);
    if (exact) return exact.a;

    // longest prefix (escludi "#/" per non matchare tutto)
    let best: { a: HTMLAnchorElement; href: string } | null = null;
    for (const e of entries) {
      if (e.href === "#/") continue;
      if (current.startsWith(e.href)) {
        if (!best || e.href.length > best.href.length) best = e;
      }
    }
    return best?.a ?? null;
  };

  // ---- dropdown open/close + chevrons + highlight trigger ----
  const syncChevron = (caret: HTMLElement | null, open: boolean) => {
    if (!caret) return;
    const down = caret.querySelector<HTMLElement>(".chev-down");
    const up = caret.querySelector<HTMLElement>(".chev-up");
    if (down) down.style.display = open ? "none" : "block";
    if (up) up.style.display = open ? "block" : "none";
  };

  const syncTriggerHighlight = (item: HTMLElement) => {
    const { trigger } = getParts(item);
    if (!trigger) return;
    const open = item.dataset.open === "1";
    const routeActive = item.dataset.routeActive === "1";
    applyActiveStyle(trigger, open || routeActive);
  };

  const setOpen = (item: HTMLElement, open: boolean) => {
    const { trigger, menu, caret } = getParts(item);
    if (!trigger || !menu) return;

    menu.style.display = open ? "block" : "none";
    trigger.setAttribute("aria-expanded", open ? "true" : "false");
    item.dataset.open = open ? "1" : "0";

    syncChevron(caret, open);
    syncTriggerHighlight(item); // mantiene evidenziato se open o routeActive
  };

  // ---- ACTIVE state from hash (tutto via TS) ----
  const applyActiveFromHash = () => {
    const current = normalizeHash(location.hash);

    // reset: links
    for (const a of links) {
      applyActiveStyle(rowFromLink(a), false);
    }

    // reset + routeActive per dropdown triggers
    for (const item of items) {
      item.dataset.routeActive = "0";
      syncTriggerHighlight(item);
    }

    // attiva link migliore
    const best = findBestLinkMatch(current);
    if (best) applyActiveStyle(rowFromLink(best), true);

    // per ogni dropdown: se una sottovoce matcha la route, evidenzia il trigger
    for (const item of items) {
      const { menu } = getParts(item);
      if (!menu) continue;

      const subLinks = Array.from(menu.querySelectorAll<HTMLAnchorElement>("a[data-link]"));
      const isRouteInside = subLinks.some((a) => {
        const href = normalizeHash(a.getAttribute("href") || "");
        if (href === "#/") return false;
        return current === href || current.startsWith(href);
      });

      item.dataset.routeActive = isRouteInside ? "1" : "0";
      syncTriggerHighlight(item);
    }
  };

  // ---- init dropdowns ----
  items.forEach((item) => {
    const { trigger, menu, caret } = getParts(item);
    if (!trigger || !menu) return;

    trigger.setAttribute("aria-haspopup", "menu");

    // stato iniziale
    item.dataset.routeActive = "0";
    setOpen(item, false);
    syncChevron(caret, false);

    trigger.addEventListener("click", (e) => {
      e.preventDefault();
      const isOpen = item.dataset.open === "1";
      items.forEach((it) => it !== item && setOpen(it, false));
      setOpen(item, !isOpen);
    });

    menu.addEventListener("click", (e) => {
      const t = e.target as HTMLElement | null;
      if (t?.closest("a")) setOpen(item, false);
    });
  });

  // click fuori => chiudi
  document.addEventListener("click", (e) => {
    const t = e.target as Node | null;
    items.forEach((item) => {
      if (t && item.contains(t)) return;
      setOpen(item, false);
    });
  });

  // hashchange => chiudi dropdown + aggiorna active
  window.addEventListener("hashchange", () => {
    items.forEach((it) => setOpen(it, false));
    applyActiveFromHash();
  });

  // ESC => chiudi
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") items.forEach((it) => setOpen(it, false));
  });

  // prima applicazione active (all'avvio)
  applyActiveFromHash();

  // se il tuo router cambia hash “a mano” dopo click, aggiorna comunque
  root.addEventListener("click", (e) => {
    const t = e.target as HTMLElement | null;
    if (t?.closest("a[data-link]")) setTimeout(applyActiveFromHash, 0);
  });

  // opzionale: ritorno API
  return {
    refreshActive: applyActiveFromHash,
    closeAll: () => items.forEach((it) => setOpen(it, false)),
  };
}


