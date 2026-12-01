import React from "react";
import { createRoot } from "react-dom/client";
import { Tabs, TabsList, TabsTrigger } from "./components/ui/tabs";

type TabItem = { key: string; label: string; panel: string };
export function createTabStrip(
  host: HTMLElement,
  items: TabItem[],
  change: (value: string) => void,
  label = "资源类型",
  idPrefix = "resource-tab-",
) {
  const root = createRoot(host);
  const render = (value: string) =>
    root.render(
      <Tabs value={value} onValueChange={change}>
        <TabsList aria-label={label}>
          {items.map(({ key, label, panel }) => (
            <TabsTrigger
              key={key}
              value={key}
              id={idPrefix + key}
              aria-controls={panel}
            >
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>,
    );
  return Object.assign(render, { unmount: () => root.unmount() });
}
export function mountLibraryTabs(
  host: HTMLElement,
  initial: string,
  change: (value: string) => void,
) {
  const render = createTabStrip(
    host,
    [
      { key: "prompt", label: "提示词库", panel: "gallery" },
      { key: "output", label: "输出库", panel: "output-panel" },
    ],
    (value) => {
      render(value);
      change(value);
    },
  );
  render(initial);
}
