import React from "react";
import { createRoot } from "react-dom/client";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "./components/ui/alert-dialog";

let pending = false;
export function confirmAction(
  description: string,
  trigger: HTMLElement,
  action = "确认",
  heading = "确认" + action,
  confirmLabel = "确认",
) {
  if (pending) return Promise.resolve(false);
  pending = true;
  const container =
    (trigger.closest("dialog[open]") as HTMLElement) || document.body;
  const host = document.createElement("div");
  container.append(host);
  const root = createRoot(host);
  return new Promise<boolean>((resolve) => {
    let settled = false;
    function finish(approved: boolean) {
      if (settled) return;
      settled = true;
      queueMicrotask(() => {
        root.unmount();
        host.remove();
        pending = false;
        if (trigger.isConnected) trigger.focus({ preventScroll: true });
        resolve(approved);
      });
    }
    root.render(
      <AlertDialog
        open
        onOpenChange={(open) => {
          if (!open) finish(false);
        }}
      >
        <AlertDialogContent container={container} onCloseAutoFocus={event => event.preventDefault()}>
          <AlertDialogHeader>
            <AlertDialogTitle>{heading}</AlertDialogTitle>
            <AlertDialogDescription>{description}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => finish(false)}>
              取消
            </AlertDialogCancel>
            <AlertDialogAction onClick={() => finish(true)}>
              {confirmLabel}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>,
    );
  });
}

export function installWorkbenchConfirmation() {
  const approved = new WeakSet<HTMLElement>();
  document.addEventListener(
    "click",
    async (event) => {
      const target = event.target;
      const control =
        target instanceof Element &&
        target.closest<HTMLElement>('button,[role="menuitem"]');
      if (!control || control.closest('[role="alertdialog"]') || control.matches(":disabled, #image-references-field .reference-remove") || approved.delete(control))
        return;
      const label =
        control.getAttribute("aria-label") || control.textContent?.trim() || "";
      const text = control.textContent?.trim() || "";
      if (
        !/^(删除|移除)/.test(label) &&
        !/^(删除|移除)/.test(text) &&
        control.id !== "clear-region"
      )
        return;
      event.preventDefault();
      event.stopImmediatePropagation();
      const title = control
        .closest(".prompt-card")
        ?.querySelector("strong,h3,b")?.textContent;
      const message =
        control.id === "clear-region"
          ? "清空当前选区和标注？"
          : text === "删除"
            ? title
              ? "删除提示词“" + title + "”？"
              : "删除这条提示词？"
            : text.includes("回收站")
              ? "删除这张图片并移入回收站？"
              : (label || text) + "？";
      if (
        (await confirmAction(
          control.matches(".reference-remove") ? "移除后仍可重新添加。" : message,
          control,
          control.id === "clear-region"
            ? "清空"
            : label.startsWith("移除")
              ? "移除"
              : "删除",
          control.matches(".reference-remove") ? label.replace("移除图", "移除参考图 ") + "？" : undefined,
        )) &&
        control.isConnected &&
        !control.matches(":disabled")
      ) {
        approved.add(control);
        control.click();
        approved.delete(control);
      }
    },
    true,
  );
}
