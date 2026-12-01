import { bindDisclosureMenus } from "./components/disclosure-menus";
import { coverParameters } from "./components/cover-parameters";
import { badge } from "./components/ui/badge";
import { assetDisplayName, createReuseIcon } from "./components/asset-display";
import { mountSearchField } from "./components/search-field";

import { bindDropZone } from "./components/drop-zone";
import { imageGallery } from "./components/image-gallery";
import { editModelInfo } from "./components/model-info";
import { createContextMenu, showContextMenu, closeContextMenu } from "./components/context-menu";
import { collectionFilters } from "./components/collection-filters";
import { workflowInput } from "./components/workflow-input";
import { pageHref } from "./page-href";
import { mountEditFields } from "./edit-fields";
import { confirmAction, installWorkbenchConfirmation } from "./confirmation";
import { mountMenus } from "./workbench-menus";
import { mountLibraryTabs, createTabStrip } from "./navigation";
import { mountSelect, releaseDetachedSelects } from "./select-control";
import { mountStudioShell } from "./studio-shell";

declare const CONTROL_RECIPES: Record<
  string,
  { slot: string; classes: string[] }
>;

window.LuminaUI = {
  coverParameters,
  assetDisplayName, createReuseIcon, mountSearchField, badge,
  bindDisclosureMenus, bindDropZone,
  imageGallery,
  editModelInfo,
  createContextMenu,
  showContextMenu,
  closeContextMenu,
  collectionFilters,
  workflowInput,
  pageHref,
  mountSelect,
  mountMenus,
  mountLibraryTabs,
  mountEditFields,
  createTabStrip,
  confirmAction,
};
window.addEventListener("creative-select-added", (event) =>
  mountSelect(event.detail),
);

// Preserve DOM identity for the model, upload and job APIs that own these fields.
// Native controls use the same classes as the locally built shadcn components.
const selectors = {
  select: "select:not([multiple])",
  primary:
    "button.primary, button#submit, .welcome a.primary",
  icon: "button.ui-icon-button",
  secondary:
    "button.secondary, .settings-nav ~ main header button, .toolbar-actions > button, #output-refresh, #refresh, body[data-lumina-page=settings] .page button:not(.primary):not(.local-drop), dialog button[type=submit]:not(.primary)",
  input:
    "input:is([type=text],[type=search],[type=number],[type=password],[type=url],:not([type]))",
  textarea: "textarea",
  card: ".page .card, .resource-workflow, .model-package",
};
const controls = Object.values(selectors).join(",");
function enhance(el: Element) {
  if (
    el.closest("[data-ui-select], [data-radix-popper-content-wrapper]") ||
    el.hasAttribute("data-slot")
  )
    return;
  if (el instanceof HTMLSelectElement) {
    mountSelect(el);
    return;
  }
  for (const [name, selector] of Object.entries(selectors)) {
    if (!el.matches(selector)) continue;
    const recipe = CONTROL_RECIPES[name];
    el.setAttribute("data-slot", recipe.slot);
    el.classList.add(...recipe.classes);
    break;
  }
}

function initialize() {
  if (document.body.dataset.luminaPage === "chat") return;
  mountStudioShell();
  if (document.body.dataset.luminaPage === "workbench")
    installWorkbenchConfirmation();
  document.querySelectorAll(controls).forEach(enhance);
  new MutationObserver((records) => {
    let removed = false;
    for (const record of records) {
      if (
        record.target instanceof Element &&
        record.target.closest(
          "[data-ui-select], [data-radix-popper-content-wrapper]",
        )
      )
        continue;
      removed ||= record.removedNodes.length > 0;
      for (const node of record.addedNodes) {
        if (!(node instanceof Element)) continue;
        if (node.matches(controls)) enhance(node);
        node.querySelectorAll(controls).forEach(enhance);
      }
    }
    if (removed) releaseDetachedSelects();
  }).observe(document.body, { subtree: true, childList: true });
}
if (document.readyState === "loading")
  document.addEventListener("DOMContentLoaded", initialize, { once: true });
else initialize();
