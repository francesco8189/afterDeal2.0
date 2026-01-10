import { getCurrentWindow } from "@tauri-apps/api/window";

type WinEls = {
  min?: HTMLElement | null;
  max?: HTMLElement | null;
  close?: HTMLElement | null;
};

type Options = {
  root?: ParentNode;
  selectors?: {
    min: string;
    max: string;
    close: string;
  };
  // se true, cliccando due volte sulla navbar-drag fa maximize/restore (opzionale)
  enableDoubleClickToMaximize?: boolean;
  dragRegionSelector?: string;
};

export function initWindowControls(options: Options = {}) {
  const win = getCurrentWindow();
  const root = options.root ?? document;

  const selectors = options.selectors ?? {
    min: '[data-win="min"]',
    max: '[data-win="max"]',
    close: '[data-win="close"]',
  };

  const els: WinEls = {
    min: root.querySelector<HTMLElement>(selectors.min),
    max: root.querySelector<HTMLElement>(selectors.max),
    close: root.querySelector<HTMLElement>(selectors.close),
  };

  const safe = async <T>(fn: () => Promise<T>) => {
    try {
      return await fn();
    } catch (e) {
      console.error(e);
      return undefined;
    }
  };

  const setMaximizedClass = (isMax: boolean) => {
    if (!els.max) return;
    els.max.classList.toggle("is-maximized", isMax);
    els.max.setAttribute("aria-label", isMax ? "Restore" : "Maximize");
  };

  const sync = async () => {
    const isMax = (await safe(() => win.isMaximized())) ?? false;
    setMaximizedClass(isMax);
  };

  const toggleMaximize = async () => {
    const isMax = (await safe(() => win.isMaximized())) ?? false;
    if (isMax) await safe(() => win.unmaximize());
    else await safe(() => win.maximize());
    await sync();
  };

  // --- events ---
  els.min?.addEventListener("click", (e) => {
    e.preventDefault();
    void safe(() => win.minimize());
  });

  els.max?.addEventListener("click", (e) => {
    e.preventDefault();
    void toggleMaximize();
  });

  els.close?.addEventListener("click", (e) => {
    e.preventDefault();
    void safe(() => win.close());
  });

  // Sync quando cambia stato via OS (resize/focus coprono il 99% dei casi)
  window.addEventListener("resize", () => void sync());
  window.addEventListener("focus", () => void sync());

  // opzionale: doppio click sull’area drag per max/restore
  if (options.enableDoubleClickToMaximize) {
    const dragSel = options.dragRegionSelector ?? ".navbar-drag";
    const drag = root.querySelector<HTMLElement>(dragSel);
    drag?.addEventListener("dblclick", (e) => {
      e.preventDefault();
      void toggleMaximize();
    });
  }

  // init
  void sync();

  return { sync, toggleMaximize };
}
