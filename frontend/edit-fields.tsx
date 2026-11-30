import React from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { Button } from "./components/ui/button";
import { Input } from "./components/ui/input";

export function mountEditFields(host: HTMLElement) {
  // Stable field IDs also identify saved workflow parameters and the local mask editor.
  const root = createRoot(host);
  flushSync(() =>
    root.render(
      <>
        <label className="generation-input-label" htmlFor="q-edit-prompt">编辑要求</label>
        <span data-edit-prompt-slot />
        <label className="generation-input-label" htmlFor="q-edit-refs">参考图片（可选）</label>
        <span data-edit-upload-slot />
        <Button
          type="button"
          variant="outline"
          className="secondary"
          id="q-edit-mask"
        >
          涂抹选区
        </Button>
        <fieldset id="q-edit-padding">
          <legend className="generation-input-label">四边扩展比例（%）</legend>
          <div className="padding-grid">
            {["左", "右", "上", "下"].map((side) => (
              <label key={side}>
                {side}（%）
                <Input
                  type="number"
                  min={0}
                  max={300}
                  defaultValue={25}
                  data-side={side}
                />
              </label>
            ))}
          </div>
        </fieldset>
      </>,
    ),
  );
}
