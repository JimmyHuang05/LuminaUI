// Keep the input node so its value, focus, labels and event listeners survive enhancement.
export function mountSearchField(input: HTMLInputElement, frame?: HTMLElement) {
  input.type = "search";
  input.autocomplete = "off";
  input.spellcheck = false;
  if (!frame || frame.dataset.slot === "search-field") return;
  frame.dataset.slot = "search-field";
  const template = document.createElement("template");
  template.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/></svg>';
  frame.replaceChildren(template.content, input);
}
