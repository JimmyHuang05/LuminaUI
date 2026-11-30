interface Window {
  LuminaUI: {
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
