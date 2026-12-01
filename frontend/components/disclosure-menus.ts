// The history list replaces its items on search. Delegate events to its stable container.
export function bindDisclosureMenus(container: HTMLElement, selector: string, escapeScope: HTMLElement | Document = container) {
  const opened = () => container.querySelectorAll<HTMLDetailsElement>(selector + "[open]");
  container.addEventListener("toggle", event => {
    const target = event.target;
    if (target instanceof HTMLDetailsElement && target.matches(selector) && target.open) {
      for (const menu of opened()) if (menu !== target) menu.open = false;
    }
  }, true);
  document.addEventListener("pointerdown", event => {
    for (const menu of opened()) if (!menu.contains(event.target as Node)) menu.open = false;
  });
  escapeScope.addEventListener("keydown", event => {
    if (!(event instanceof KeyboardEvent) || event.key !== "Escape") return;
    for (const menu of opened()) {
      menu.open = false;
      menu.querySelector("summary")?.focus();
    }
  });
}
