import { pageHref } from "./page-href";
import React from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowUpRight,
  Images,
  ImagePlus,
  ScanSearch,
  WandSparkles,
} from "lucide-react";
import { Button } from "./components/ui/button";
import { Card } from "./components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "./components/ui/tabs";

const links = [
  [
    "/workbench?mode=03_image_edit",
    "图片编辑",
    "重绘、扩图、移除与放大",
    WandSparkles,
  ],
  ["/resources", "提示词库", "提示词与生成作品", ImagePlus],
  ["/resources?view=output", "输出库", "回顾每一张作品", Images],
  ["/image-reader", "图片反推", "让画面成为提示词", ScanSearch],
] as const;

export function mountHome() {
  const nav = document.querySelector(".shortcuts");
  if (!nav) return;
  createRoot(nav).render(
    <>
      {links.map(([route, title, description, Icon]) => (
        <Card key={route} className="home-shortcut">
          <Button asChild variant="ghost">
            <a href={pageHref(route)}>
              <Icon aria-hidden="true" />
              <span>
                <b>{title}</b>
                <small>{description}</small>
              </span>
              <ArrowUpRight aria-hidden="true" />
            </a>
          </Button>
        </Card>
      ))}
    </>,
  );
}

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
