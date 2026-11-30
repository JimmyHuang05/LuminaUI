let activeMenu: AbortController | undefined;

export function createContextMenu(label: string) {
  const menu = document.createElement("div");
  menu.className = "lumina-context-menu";
  menu.setAttribute("role", "menu");
  menu.setAttribute("aria-label", label);
  menu.setAttribute("popover", "manual");
  return menu;
}

export function closeContextMenu() {
  activeMenu?.abort();
}

export function showContextMenu(
  menu: HTMLElement,
  x: number,
  y: number,
  opener: HTMLElement,
) {
  closeContextMenu();
  const listeners = new AbortController();
  activeMenu = listeners;
  const { signal } = listeners;
  signal.addEventListener("abort", () => {
    menu.remove();
    activeMenu = undefined;
  }, { once: true });
  const dialog = opener.closest("dialog[open]");
  (dialog || document.body).append(menu);
  menu.showPopover();
  const bounds = menu.getBoundingClientRect();
  menu.style.left = Math.max(4, Math.min(x, innerWidth - bounds.width - 4)) + "px";
  menu.style.top = Math.max(4, Math.min(y, innerHeight - bounds.height - 4)) + "px";
  const items = Array.from(menu.querySelectorAll<HTMLElement>('[role="menuitem"]:not(:disabled)'));
  menu.tabIndex = -1;
  (items[0] || menu).focus({ preventScroll: true });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" || event.key === "Tab") {
      listeners.abort();
      opener.focus({ preventScroll: true });
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
      return;
    }
    if (!items.length || !menu.contains(document.activeElement)) return;
    const index = items.indexOf(document.activeElement as HTMLElement);
    let next;
    switch (event.key) {
      case "Home": next = 0; break;
      case "End": next = items.length - 1; break;
      case "ArrowDown": next = (index + 1) % items.length; break;
      case "ArrowUp": next = (index + items.length - 1) % items.length; break;
      default: return;
    }
    event.preventDefault();
    event.stopImmediatePropagation();
    items[next].focus({ preventScroll: true });
  }, { capture: true, signal });
  document.addEventListener("pointerdown", event => {
    if (!menu.contains(event.target as Node)) listeners.abort();
  }, { capture: true, signal });
  document.addEventListener("scroll", event => {
    if (!menu.contains(event.target as Node)) listeners.abort();
  }, { capture: true, signal });
  for (const type of ["resize", "blur"]) window.addEventListener(type, closeContextMenu, { signal });
  dialog?.addEventListener("close", closeContextMenu, { signal });
}
