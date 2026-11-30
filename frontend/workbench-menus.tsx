import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { Button } from "./components/ui/button";
import { Input } from "./components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuShortcut,
} from "./components/ui/dropdown-menu";

function ZoomMenu({ output }: { output: HTMLOutputElement }) {
  const [open, setOpen] = useState(false);
  const apply = (input: HTMLInputElement) => {
    if (Number.isFinite(input.valueAsNumber))
      document.dispatchEvent(
        new CustomEvent("workspace-set-zoom", {
          detail: input.valueAsNumber / 100,
        }),
      );
    input.value = String(parseInt(output.textContent || "100"));
  };
  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" aria-label="缩放控制" type="button">
          <span
            ref={(node) => {
              if (node) node.append(output);
            }}
          />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent side="top" align="end">
        {(
          [
            ["放大", "workspace-plus", "Alt + ="],
            ["缩小", "workspace-minus", "Alt + -"],
            ["适合画面", "workspace-fit", "."],
          ] as const
        ).map(([name, id, key]) => (
          <DropdownMenuItem
            key={id}
            onSelect={() => document.getElementById(id)!.click()}
          >
            {name}
            <DropdownMenuShortcut>{key}</DropdownMenuShortcut>
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <label className="zoom-value">
          <Input
            type="number"
            min={25}
            max={400}
            defaultValue={parseInt(output.textContent || "100")}
            aria-label="缩放百分比"
            onBlur={(e) => apply(e.currentTarget)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                apply(e.currentTarget);
                setOpen(false);
              } else if (e.key !== "Escape" && e.key !== "Tab")
                e.stopPropagation();
            }}
          />
          %
        </label>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function mountMenus() {
  const mount = (anchor: Element, component: React.ReactNode) => {
    const host = document.createElement("span");
    host.className = "toolbar-menu-host";
    anchor.after(host);
    const root = createRoot(host);
    flushSync(() => root.render(component));
  };
  const output = document.querySelector<HTMLOutputElement>("#workspace-zoom")!;
  mount(output, <ZoomMenu output={output} />);
}
