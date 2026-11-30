import React from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectGroup,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "./components/ui/select";
declare const MODEL_TAGS: Record<string, string[]>;
import { Badge } from "./components/ui/badge";

const mounted = new Map<HTMLSelectElement, () => void>();

function SelectField({
  field,
  tags,
}: {
  field: HTMLSelectElement;
  tags?: Record<string, string[]>;
}) {
  const renderOption = (option: HTMLOptionElement) =>
    option.hidden ? null : (
      <SelectItem
        key={option.index}
        value={String(option.index)}
        textValue={option.text}
        disabled={option.disabled || option.closest("optgroup")?.disabled}
      >
        {option.text}
        {tags?.[option.value]?.map((tag) => (
          <Badge key={tag} variant="secondary">
            {tag}
          </Badge>
        ))}
      </SelectItem>
    );
  const label =
    field.getAttribute("aria-label") ||
    field.labels?.[0]?.textContent?.trim() ||
    field.title ||
    field.name ||
    "选择";
  const dialog = field.closest("dialog");
  return (
    <Select
      value={String(field.selectedIndex)}
      disabled={field.disabled}
      onValueChange={(index) => {
        field.selectedIndex = Number(index);
        field.dispatchEvent(new Event("input", { bubbles: true }));
        field.dispatchEvent(new Event("change", { bubbles: true }));
      }}
    >
      <SelectTrigger
        aria-label={label}
        data-value={field.value}
        className="comfy-select-trigger w-full"
      >
        <SelectValue>
          {field.selectedOptions[0]?.textContent || "请选择"}
        </SelectValue>
      </SelectTrigger>
      <SelectContent
        container={dialog || undefined}
        onEscapeKeyDown={dialog ? event => event.stopPropagation() : undefined}
        position="popper"
        align="start"
        collisionPadding={8}
      >
        {Array.from(field.children, (child, index) => {
          if (child instanceof HTMLOptionElement) return renderOption(child);
          if (!(child instanceof HTMLOptGroupElement) || child.hidden)
            return null;
          return (
            <SelectGroup key={"group-" + index}>
              <SelectLabel>{child.label}</SelectLabel>
              {Array.from(child.querySelectorAll("option"), renderOption)}
            </SelectGroup>
          );
        })}
      </SelectContent>
    </Select>
  );
}

export function mountSelect(field: HTMLSelectElement) {
  if (
    mounted.has(field) ||
    field.multiple ||
    field.size > 1 ||
    field.closest("[data-ui-select]")
  )
    return;
  const host = document.createElement("div");
  host.className = "comfy-select";
  host.dataset.uiSelect = "";
  field.after(host);
  field.classList.add("ui-native-select");
  const root = createRoot(host);
  const tags = field.id === "generation-model" ? MODEL_TAGS : undefined;
  const render = () => {
    host.hidden = field.hidden;
    root.render(<SelectField field={field} tags={tags} />);
  };
  const observer = new MutationObserver(render);
  observer.observe(field, {
    childList: true,
    subtree: true,
    attributes: true,
    characterData: true,
  });
  field.addEventListener("change", render);
  field.form?.addEventListener("reset", afterReset);
  function afterReset() {
    queueMicrotask(render);
  }
  // Native value assignments do not fire change events (preset restore and settings reset).
  for (const key of ["value", "selectedIndex"] as const) {
    const descriptor = Object.getOwnPropertyDescriptor(
      HTMLSelectElement.prototype,
      key,
    )!;
    Object.defineProperty(field, key, {
      configurable: true,
      get: descriptor.get,
      set(value) {
        descriptor.set!.call(field, value);
        render();
      },
    });
  }
  flushSync(render);
  mounted.set(field, () => {
    observer.disconnect();
    field.removeEventListener("change", render);
    field.form?.removeEventListener("reset", afterReset);
    Reflect.deleteProperty(field, "value");
    Reflect.deleteProperty(field, "selectedIndex");
    field.classList.remove("ui-native-select");
    root.unmount();
    host.remove();
  });
}

export function releaseDetachedSelects() {
  for (const [field, dispose] of mounted) {
    if (
      field.isConnected &&
      field.nextElementSibling?.hasAttribute("data-ui-select")
    )
      continue;
    mounted.delete(field);
    dispose();
    if (field.isConnected) mountSelect(field);
  }
}
