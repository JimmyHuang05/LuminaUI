export function collectionFilters(
  toolbar: HTMLElement,
  selected: Set<string>,
  render: () => void,
) {
  const tags = toolbar.querySelector<HTMLElement>(".tag-options")!;
  const search = toolbar.querySelector<HTMLInputElement>(".tag-panel input[type=search]")!;
  const empty = toolbar.querySelector<HTMLElement>(".tag-panel p")!;
  const menus = Array.from(toolbar.querySelectorAll("details"));
  function filter() {
    const query = search.value.trim().toLowerCase();
    let visible = 0;
    for (const row of tags.querySelectorAll("label")) {
      row.hidden = !row.querySelector("input")!.value.toLowerCase().includes(query);
      if (!row.hidden) visible++;
    }
    empty.hidden = visible > 0;
  }
  search.oninput = filter;
  tags.onchange = event => {
    const input = event.target;
    if (!(input instanceof HTMLInputElement)) return;
    if (input.checked) selected.add(input.value);
    else selected.delete(input.value);
    render();
  };
  toolbar.querySelector<HTMLButtonElement>(".filter-heading button")!.onclick = () => {
    selected.clear();
    for (const input of tags.querySelectorAll("input")) input.checked = false;
    render();
  };
  for (const radio of toolbar.querySelectorAll<HTMLInputElement>("input[type=radio]")) {
    radio.onchange = () => {
      const menu = radio.closest("details")!;
      menu.open = false;
      menu.querySelector("summary")!.focus();
      render();
    };
  }
  for (const menu of menus) menu.addEventListener("toggle", () => {
    if (menu.open) for (const other of menus) if (other !== menu) other.open = false;
  });
  document.addEventListener("pointerdown", event => {
    for (const menu of menus) if (!menu.contains(event.target as Node)) menu.open = false;
  });
  toolbar.addEventListener("keydown", event => {
    const menu = menus.find(item => item.open);
    if (event.key === "Escape" && menu) {
      menu.open = false;
      menu.querySelector("summary")!.focus();
    }
  });
  return (entries: Iterable<readonly [string, number?]>) => {
    const fragment = document.createDocumentFragment();
    for (const [tag, count] of entries) {
      const row = document.createElement("label");
      row.className = "menu-option";
      const input = document.createElement("input");
      input.type = "checkbox";
      input.value = tag;
      input.checked = selected.has(tag);
      const name = document.createElement("span");
      name.className = "tag-name";
      name.textContent = tag;
      row.append(input, name);
      if (count !== undefined) {
        const total = document.createElement("small");
        total.textContent = String(count);
        row.append(total);
      }
      fragment.append(row);
    }
    tags.replaceChildren(fragment);
    filter();
  };
}
