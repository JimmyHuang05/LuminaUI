interface Window {
  LuminaUI: {
    coverParameters: typeof import("./components/cover-parameters").coverParameters;
    assetDisplayName: typeof import("./components/asset-display").assetDisplayName;
    createReuseIcon: typeof import("./components/asset-display").createReuseIcon;
    mountSearchField: typeof import("./components/search-field").mountSearchField;
    badge: typeof import("./components/ui/badge").badge;
    bindDisclosureMenus: typeof import("./components/disclosure-menus").bindDisclosureMenus;
    bindDropZone: typeof import("./components/drop-zone").bindDropZone;
    imageGallery: typeof import("./components/image-gallery").imageGallery;
    editModelInfo: typeof import("./components/model-info").editModelInfo;
    createContextMenu: typeof import("./components/context-menu").createContextMenu;
    showContextMenu: typeof import("./components/context-menu").showContextMenu;
    closeContextMenu: typeof import("./components/context-menu").closeContextMenu;
    collectionFilters: typeof import("./components/collection-filters").collectionFilters;
    workflowInput: typeof import("./components/workflow-input").workflowInput;
    pageHref: typeof import("./page-href").pageHref;
    mountSelect: typeof import("./select-control").mountSelect;
    mountMenus: typeof import("./workbench-menus").mountMenus;
    mountEditFields: typeof import("./edit-fields").mountEditFields;
    mountLibraryTabs: typeof import("./navigation").mountLibraryTabs;
    createTabStrip: typeof import("./navigation").createTabStrip;
    confirmAction: typeof import("./confirmation").confirmAction;
  };
}
interface WindowEventMap {
  "creative-select-added": CustomEvent<HTMLSelectElement>;
}
