(() => {
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const panelAnimations = new WeakMap();
  function floatingPanel(panel, open) {
    const wasHidden = panel.hidden,
      opacity = wasHidden ? 0 : Number(getComputedStyle(panel).opacity);
    panelAnimations.get(panel)?.cancel();
    panel.inert = !open;
    if (reducedMotion.matches) {
      panel.hidden = !open;
      return;
    }
    if (open) panel.hidden = false;
    const animation = panel.animate(
      [
        {
          opacity,
          transform: wasHidden
            ? "translateY(-4px)"
            : getComputedStyle(panel).transform,
        },
        {
          opacity: open ? 1 : 0,
          transform: open ? "translateY(0)" : "translateY(-3px)",
        },
      ],
      { duration: open ? 140 : 90, easing: "cubic-bezier(.2,0,0,1)" },
    );
    panelAnimations.set(panel, animation);
    animation.finished
      .then(() => {
        if (panelAnimations.get(panel) !== animation) return;
        panel.hidden = !open;
        panelAnimations.delete(panel);
      })
      .catch(() => {});
  }
  const icons = {
    models:
      '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9M8 5.3l8 4.5"/>',
    assets:
      '<rect x="6" y="3" width="15" height="15" rx="2"/><path d="M3 7v12a2 2 0 0 0 2 2h12M6 14l4-4 4 4 3-3 4 4"/><circle cx="16.5" cy="7.5" r="1"/>',
    prompts:
      '<path d="M5 3h11l4 4v14H5zM16 3v5h4M9 11h6M9 15h7M9 18h4"/><path d="M2 6v12"/>',
    references:
      '<rect x="2" y="4" width="8" height="10" rx="1.5"/><path d="m2 11 3-3 5 5M14 9h6l2 2v9a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1v-4M13 3h6M16 1v4M7 18h5m-2-2 2 2-2 2"/>',
    folder:
      '<path d="M3 7V5a2 2 0 0 1 2-2h5l3 3h6a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 10h18"/>',
    file: '<path d="M6 3h9l4 4v14H6zM15 3v5h4M9 12h7M9 16h5"/>',
    chevron: '<path d="m9 5 7 7-7 7"/>',
    refresh:
      '<path d="M20 9a8 8 0 0 0-14-4L3 8m0-5v5h5M4 15a8 8 0 0 0 14 4l3-3m0 5v-5h-5"/>',
    image:
      '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8" cy="8" r="1.5"/><path d="m3 17 6-6 4 4 3-3 5 5"/>',
    wand: '<path d="M14 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-9M3 17l5-5 4 4 3-3 6 5M18 2l1.2 3.8L23 7l-3.8 1.2L18 12l-1.2-3.8L13 7l3.8-1.2z"/>',
    person:
      '<circle cx="12" cy="8" r="3.5"/><path d="M5 21v-2a7 7 0 0 1 14 0v2"/>',
    edit: '<path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-6M10 15l1-4L19 3a2 2 0 0 1 3 3l-8 8zM17 5l3 3M6 17h6"/>',
    expand:
      '<path d="M8 3H3v5M16 3h5v5M3 16v5h5M21 16v5h-5M8 16l8-8M11 8h5v5"/>',
    panel:
      '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M15 3v18M18 8v8"/>',
    settings:
      '<path d="M4 6h16M4 12h16M4 18h16"/><rect x="7" y="4" width="4" height="4" rx="1" fill="#171717"/><rect x="14" y="10" width="4" height="4" rx="1" fill="#171717"/><rect x="7" y="16" width="4" height="4" rx="1" fill="#171717"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/>',
    fit: '<path d="M8 3H3v5M16 3h5v5M3 16v5h5M21 16v5h-5"/><rect x="7" y="7" width="10" height="10" rx="2"/>',
    pointer: '<path d="m5 3 3 17 4-6 7-2z"/>',
  };
  const icon = (name) =>
    `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
  const buttons = [...document.querySelectorAll("#tabs .tab")];
  // Share the same structure and styling; retain input nodes and their search handlers.
  function mountDrawerSearch(container) {
    const input = container.querySelector("input");
    container.classList.add("drawer-search");
    input.type = "search";
    input.autocomplete = "off";
    input.spellcheck = false;
    const control = document.createElement("div");
    control.className = "drawer-search-control";
    control.dataset.slot = "search-field";
    control.innerHTML = icon("search");
    control.append(input);
    container.replaceChildren(control);
  }
  window.mountDrawerSearch = mountDrawerSearch;
  let modeAnimation;
  new MutationObserver(() => {
    if (reducedMotion.matches) return;
    modeAnimation?.cancel();
    modeAnimation = document
      .getElementById("form")
      .animate([{ opacity: 0.65 }, { opacity: 1 }], {
        duration: 120,
        easing: "cubic-bezier(.4,0,.2,1)",
      });
  }).observe(document.getElementById("tool-title"), { childList: true });
  buttons.forEach((button, i) => {
    const label = button.textContent;
    button.dataset.tooltip = label;
    button.setAttribute("aria-label", label);
    button.insertAdjacentHTML(
      "afterbegin",
      icon(["wand", "references", "edit", "expand"][i]),
    );
  });
  document
    .querySelectorAll("[data-icon]")
    .forEach((el) => (el.innerHTML = icon(el.dataset.icon)));
  mountDrawerSearch(document.querySelector("#history-drawer .asset-search"));
  const submit = document.getElementById("submit");
  submit.setAttribute("form", "form");
  document.getElementById("run-slot").append(submit);
  document
    .querySelectorAll("#compare-original,#reuse,#download")
    .forEach((el) => document.getElementById("result-actions").append(el));
  const resultTools = document.getElementById("result-actions");
  resultTools.setAttribute("role", "group");
  resultTools.setAttribute("aria-label", "图片操作");
  for (const [id, path] of [
    ["reuse", "M9 5H5v4M5 5l5 5M15 19h4v-4m0 4-5-5M19 9V5h-4M5 15v4h4"],
    ["download", "M12 3v12m-4-4 4 4 4-4M5 16v4h14v-4"],
  ]) {
    const control = document.getElementById(id);
    const text = control.textContent;
    control.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
      path +
      '"/></svg><span>' +
      text +
      "</span>";
    control.title = text;
  }
  const runBar = document.querySelector(".run-toolbar");
  const positionResultTools = () => {
    const visible =
      runBar.getClientRects().length &&
      getComputedStyle(runBar).display !== "none";
    resultTools.style.top =
      (visible ? runBar.offsetTop + runBar.offsetHeight + 10 : 12) + "px";
  };
  new ResizeObserver(positionResultTools).observe(runBar);
  positionResultTools();

  const assetsButton = document.getElementById("history-toggle");
  assetsButton.className = "rail-button";
  assetsButton.setAttribute("aria-label", "媒体资产");
  assetsButton.dataset.tooltip = "媒体资产";
  assetsButton.innerHTML = icon("assets");
  document.getElementById("assets-slot").append(assetsButton);
  const modelsButton = document.createElement("button");
  modelsButton.className = "rail-button";
  modelsButton.dataset.tooltip = "模型库";
  modelsButton.setAttribute("aria-label", "模型库");
  modelsButton.setAttribute("aria-expanded", "false");
  modelsButton.innerHTML = icon("models");
  document.getElementById("assets-slot").append(modelsButton);
  const modelsPanel = document.createElement("aside");
  modelsPanel.id = "models-drawer";
  modelsPanel.inert = true;
  modelsPanel.setAttribute("aria-label", "模型库");
  modelsPanel.innerHTML =
    '<div class="models-heading"><b>模型库</b><button type="button" aria-label="刷新模型库">' +
    icon("refresh") +
    '</button></div><div class="asset-search">' +
    icon("search") +
    '<input aria-label="搜索模型" placeholder="搜索模型…"></div><div class="models-list"></div>';
  mountDrawerSearch(modelsPanel.querySelector(".asset-search"));
  document.body.append(modelsPanel);
  const modelsList = modelsPanel.querySelector(".models-list"),
    modelSearch = modelsPanel.querySelector("input");
  let modelPackages = [],
    modelGroups = [];
  const expandedModels = new Set();
  const { createContextMenu, showContextMenu, closeContextMenu } = window.LuminaUI;
  function openModelMenu(event, group, file, opener) {
    event.preventDefault();
    closeContextMenu();
    const menu = createContextMenu("模型操作");
    const folder = document.createElement("button");
    folder.type = "button";
    folder.setAttribute("role", "menuitem");
    folder.textContent = "打开所在文件夹";
    folder.disabled = !file.installed;
    folder.onclick = async () => {
      closeContextMenu();
      try {
        await api("/api/models/open-folder", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ category: group.name, name: file.name }),
        });
      } catch (error) {
        document.getElementById("error").textContent = error.message;
      }
    };
    menu.append(folder);
    const editInfo = document.createElement("button");
    editInfo.type = "button";
    editInfo.setAttribute("role", "menuitem");
    editInfo.textContent = "编辑信息";
    editInfo.onclick = () => {
      closeContextMenu();
      openModelInfo(file);
    };
    menu.append(editInfo);
    if (file.source) {
      const source = document.createElement("a");
      source.setAttribute("role", "menuitem");
      source.textContent = "查看来源";
      source.href = file.source;
      source.target = "_blank";
      source.rel = "noopener noreferrer";
      source.onclick = closeContextMenu;
      menu.append(source);
    } else {
      const source = document.createElement("button");
      source.type = "button";
      source.setAttribute("role", "menuitem");
      source.textContent = "查看来源 · 待补充";
      source.disabled = true;
      menu.append(source);
    }
    if (!file.installed) {
      const download = document.createElement("button");
      download.type = "button";
      download.setAttribute("role", "menuitem");
      download.textContent =
        file.download?.status === "downloading"
          ? "下载中…"
          : file.download_url
            ? "下载模型"
            : "前往来源下载";
      download.disabled =
        file.download?.status === "downloading" ||
        (!file.download_url && !file.source);
      download.onclick = async () => {
        closeContextMenu();
        if (!file.download_url) {
          window.open(file.source, "_blank", "noopener");
          return;
        }
        try {
          await api("/api/models/download", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id: file.id }),
          });
          loadModels();
        } catch (error) {
          document.getElementById("error").textContent = error.message;
        }
      };
      menu.append(download);
    }
    showContextMenu(menu, event.clientX, event.clientY, opener);
  }
  function openModelInfo(file) {
    if (file.id.startsWith("loras/") && window.openLoRAInfo) {
      window.openLoRAInfo(file);
      return;
    }
    window.LuminaUI.editModelInfo(file, async values => {
      await api("/api/models/edit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      await loadModels();
    });
  }
  function modelName(file) {
    return (
      file.label ||
      file.name.replace(/\.(safetensors|gguf|pth|pt|bin|ckpt|onnx)$/i, "")
    );
  }
  function renderModels() {
    const query = modelSearch.value.trim().toLowerCase();
    modelsList.replaceChildren();
    window.renderModelPackages(
      modelsList,
      modelPackages,
      modelGroups.flatMap((group) => group.files),
      query,
      async (id) => {
        await api("/api/models/download", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ package: id }),
        });
        await loadModels();
      },
    );
    let total = modelsList.childElementCount;

    for (const group of modelGroups) {
      if (!group.files.length) continue;
      const title =
          group.label ||
          (group.name === "background_removal"
            ? "背景移除组件"
            : "其他组件 · " + group.name),
        description = group.description || "供特定功能使用的辅助组件。";
      const files = group.files.filter((file) =>
        (
          file.name +
          " " +
          modelName(file) +
          " " +
          title +
          " " +
          description +
          " " +
          group.name
        )
          .toLowerCase()
          .includes(query),
      );
      if (!files.length) continue;
      total += files.length;
      const section = document.createElement("details");
      section.open = !!query || expandedModels.has(group.name);
      section.ontoggle = () => {
        if (!modelSearch.value.trim()) {
          if (section.open) expandedModels.add(group.name);
          else expandedModels.delete(group.name);
        }
      };
      const heading = document.createElement("summary");
      heading.innerHTML = icon("chevron") + icon("folder");
      const label = document.createElement("span");
      label.className = "model-category";
      label.textContent = title;
      heading.append(label);
      const count = document.createElement("span");
      count.className = "model-count";
      count.textContent = String(files.length);
      heading.append(count);
      section.append(heading);
      heading.title = description;
      for (const file of files) {
        const row = document.createElement("div");
        row.className = "model-file";
        row.tabIndex = 0;
        row.oncontextmenu = (e) => openModelMenu(e, group, file, row);
        row.onkeydown = (e) => {
          if (e.key === "ContextMenu" || (e.shiftKey && e.key === "F10")) {
            const rect = row.getBoundingClientRect();
            openModelMenu(
              {
                preventDefault: () => e.preventDefault(),
                clientX: rect.left + 20,
                clientY: rect.bottom,
              },
              group,
              file,
              row,
            );
          }
        };
        const name = document.createElement("span");
        name.textContent = modelName(file);
        const size =
          file.bytes >= 1073741824
            ? (file.bytes / 1073741824).toFixed(2) + " GB"
            : (file.bytes / 1048576).toFixed(1) + " MB";
        row.title = file.name + " · " + size;
        row.innerHTML = icon("file");
        row.append(name);
        if (!file.installed) {
          const status = document.createElement("small");
          status.className = "model-install-status";
          const state = file.download;
          status.textContent =
            state?.status === "downloading"
              ? Math.floor((state.received / state.total) * 100) + "%"
              : state?.status === "error"
                ? "下载失败"
                : "未安装";
          status.title = state?.error || "";
          row.append(status);
        }
        section.append(row);
      }
      modelsList.append(section);
    }
    if (!total) {
      const empty = document.createElement("p");
      empty.className = "help";
      empty.textContent = query ? "没有匹配的模型" : "暂未找到已安装的模型";
      modelsList.append(empty);
    }
  }
  async function loadModels() {
    if (!modelGroups.length) modelsList.textContent = "正在读取模型清单…";
    try {
      const data = await api("/api/models");
      modelPackages = data.packages || [];
      modelGroups = data.groups;
      renderModels();
    } catch (error) {
      modelsList.textContent = error.message;
    }
  }
  window.addEventListener("lora-library-updated", () => {
    if (document.body.classList.contains("models-open")) loadModels();
  });
  setInterval(() => {
    if (
      document.body.classList.contains("prompts-open") &&
      resourceTab === "models" &&
      modelGroups.some((g) =>
        g.files.some((f) => f.download?.status === "downloading"),
      )
    )
      loadModels();
  }, 2000);
  function switchDrawer() {
    document.body.classList.add("drawer-switching");
    requestAnimationFrame(() =>
      requestAnimationFrame(() =>
        document.body.classList.remove("drawer-switching"),
      ),
    );
  }
  function showModels(open) {
    if (open) {
      showPrompts(true, "models");
    } else if (resourceTab === "models") showPrompts(false);
  }
  modelsButton.onclick = () =>
    showModels(!document.body.classList.contains("models-open"));
  modelsPanel.querySelector("button").onclick = loadModels;
  modelSearch.oninput = renderModels;
  assetsButton.addEventListener("click", () => {
    if (document.body.classList.contains("models-open")) {
      switchDrawer();
      showModels(false);
    }
    if (document.body.classList.contains("prompts-open")) {
      switchDrawer();
      showPrompts(false);
    }
  });
  buttons.forEach((button) =>
    button.addEventListener("click", () => {
      showModels(false);
      showPrompts(false);
      if (document.body.classList.contains("history-open"))
        assetsButton.click();
    }),
  );
  const promptsButton = document.createElement("button");
  promptsButton.className = "rail-button";
  promptsButton.dataset.tooltip = "提示词库";
  promptsButton.setAttribute("aria-label", "提示词库");
  promptsButton.setAttribute("aria-expanded", "false");
  promptsButton.innerHTML = icon("prompts");
  modelsButton.after(promptsButton);
  const promptsPanel = document.createElement("aside");
  promptsPanel.id = "prompts-drawer";
  promptsPanel.inert = true;
  promptsPanel.setAttribute("aria-label", "提示词库");
  promptsPanel.innerHTML =
    '<div class="models-heading"><b>提示词库</b><button type="button" aria-label="关闭提示词库">×</button></div><div class="asset-search">' +
    icon("search") +
    '<input aria-label="搜索提示词" placeholder="搜索提示词…"></div><p class="help prompt-library-status" role="status"></p><div class="prompt-list"></div>';
  const newPromptBar = document.createElement("div");
  newPromptBar.className = "prompt-create-bar";
  const newPromptButton = document.createElement("button");
  newPromptButton.type = "button";
  newPromptButton.className = "secondary";
  newPromptButton.id = "new-prompt";
  newPromptButton.textContent = "＋ 新建提示词";
  newPromptBar.append(newPromptButton);
  promptsPanel.querySelector(".asset-search").after(newPromptBar);
  mountDrawerSearch(promptsPanel.querySelector(".asset-search"));
  document.body.append(promptsPanel);
  const promptCollection = { rows: [] };
  const searchPrompts = promptsPanel.querySelector(".asset-search input"),
    promptStatus = promptsPanel.querySelector("[role=status]"),
    promptList = promptsPanel.querySelector(".prompt-list");
  const ratingLabels = window.promptRatings.labels;
  const promptModes = {
    "01_text_to_image": "文生图",
    "02_character_consistency": "图生图",
    "03_image_edit": "图片编辑",
    general: "通用",
  };
  async function persistPrompts(rows) {
    const baseline = new Map(
      promptCollection.rows.map((row) => [row.id, JSON.stringify(row)]),
    );
    const desired = new Set(rows.map((row) => row.id));
    const changed = rows.filter(
      (row) => !row.id || baseline.get(row.id) !== JSON.stringify(row),
    );
    const latest = await api("/api/prompts");
    const merged = latest.filter(
      (row) => !baseline.has(row.id) || desired.has(row.id),
    );
    for (const row of changed) {
      const index = merged.findIndex((item) => row.id && item.id === row.id);
      if (index < 0) merged.push(row);
      else merged[index] = row;
    }
    const result = await api("/api/prompts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(merged),
    });
    promptCollection.rows = result.rows || merged;
    renderPrompts();
  }
  const promptDetails = document.createElement("dialog");
  promptDetails.className = "prompt-details";
  promptDetails.innerHTML =
    '<div class="prompt-details-heading"><h3></h3><button type="button" class="ui-icon-button" aria-label="关闭提示词编辑"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button></div><div class="prompt-details-body"></div>';
  document.body.append(promptDetails);
  promptDetails.querySelector("button").onclick = () => promptDetails.close();
  promptDetails.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      promptDetails.close();
    }
  });
  promptDetails.onclick = (e) => {
    if (e.target === promptDetails) {
      const r = promptDetails.getBoundingClientRect();
      if (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      )
        promptDetails.close();
    }
  };
  const openPromptComposer = createPromptComposer({ promptCollection, persistPrompts, promptDetails, promptStatus });
  window.editLibraryPrompt = (row) => {
    const saved = promptCollection.rows.find((p) =>
      row.id
        ? p.id === row.id
        : p.title === row.title && p.prompt === row.prompt,
    );
    if (saved) openPromptComposer(saved);
    else openPromptComposer(null, row);
  };
  window.addEventListener("DOMContentLoaded", async () => {
    const params = new URLSearchParams(location.search),
      key = params.get("reader_draft"),
      createNew = params.get("new_prompt") === "1",
      editId = params.get("edit_prompt");
    if (!key && !createNew && !editId) return;
    document.body.classList.add("reader-import");
    try {
      if (!createNew && !editId && !/^[a-f0-9]{24}$/.test(key))
        throw Error("草稿链接无效");
      const [library, config] = await Promise.all([
        api("/api/prompts"),
        api("/api/config"),
      ]);
      promptCollection.rows = library;
      token = config.token;
      const draft = editId
        ? library.find((row) => row.id === editId)
        : createNew
          ? { prompt: "" }
          : JSON.parse(
              sessionStorage.getItem("lumina-reader-draft:" + key) || "null",
            );
      if (editId && !draft) throw Error("此提示词已删除，请返回提示词库刷新。");
      if (
        !createNew &&
        (!draft ||
          typeof draft.prompt !== "string" ||
          (!editId && !draft.prompt.trim()) ||
          draft.prompt.length > 10000)
      )
        throw Error("草稿已失效，请返回原页面重新打开");
      const existing = draft.id
        ? library.find((row) => row.id === draft.id)
        : null;
      if (draft.id && !existing)
        throw Error("原提示词已删除，请返回原页面刷新。");
      openPromptComposer(existing, draft, {
        manualSave: true,
        fullscreen: true,
      });
      promptDetails.querySelector(".composer-source-label")?.remove();
      const sourceLabel = document.createElement("p");
      sourceLabel.className = "composer-source-label";
      sourceLabel.textContent = ["LuminaGPT", "自由对话", "图片反推"].includes(
        draft.source_label,
      )
        ? "来自 " +
          (draft.source_label === "LuminaGPT" ? "自由对话" : draft.source_label)
        : "提示词库";
      promptDetails
        .querySelector(".prompt-details-heading h3")
        .after(sourceLabel);
      promptDetails.addEventListener(
        "close",
        () => {
          if (window.parent !== window)
            window.parent.postMessage(
              { type: "reader-draft-closed" },
              location.origin,
            );
        },
        { once: true },
      );
    } catch (error) {
      if (window.parent !== window)
        window.parent.postMessage(
          { type: "reader-draft-error", message: error.message },
          location.origin,
        );
      else document.getElementById("error").textContent = error.message;
    }
  });
  window.openPEChatDraft = (draft) =>
    openPromptComposer(
      null,
      { title: draft.title, prompt: draft.prompt },
      { manualSave: true },
    );
  window.showPromptLibrary = () => showPrompts(true);
  newPromptButton.onclick = () => openPromptComposer();
  function openPromptMenu(event, row, card) {
    event.preventDefault();
    closeContextMenu();
    const menu = createContextMenu("提示词操作：" + row.title);
    const source =
      typeof row.source_url === "string" ? row.source_url.trim() : "";
    const names = source ? ["编辑", "删除", "查看来源"] : ["编辑", "删除"];
    for (const name of names) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = name;
      button.setAttribute("role", "menuitem");
      button.onclick = async () => {
        closeContextMenu();
        try {
          if (name === "编辑") openPromptComposer(row);
          else if (name === "查看来源") {
            const url = new URL(source);
            if (!["http:", "https:"].includes(url.protocol))
              throw Error("来源链接无效");
            window.open(url.href, "_blank", "noopener,noreferrer");
          } else await persistPrompts(promptCollection.rows.filter((p) => p !== row));
        } catch (error) {
          promptStatus.textContent = error.message;
        }
      };
      menu.append(button);
    }
    showContextMenu(menu, event.clientX, event.clientY, card);
  }
  window.addEventListener("lumina-shared-data", async (e) => {
    const { path, rows } = e.detail;
    if (path === "/api/prompts" && rows) {
      promptCollection.rows = rows;
      closeContextMenu();
      renderPrompts();
    }
    if (path.startsWith("/api/models") || path.startsWith("/api/loras")) {
      if (document.body.classList.contains("models-open")) loadModels();
      window.generationLoRAs?.reload();
    }
    if (["/api/upload", "/api/media/delete", "/api/generate"].includes(path)) {
      await refresh();
      if (assetMode === "input") imported();
    }
  });
  window.addEventListener("lumina-sidebar-state", (e) => {
    const state = e.detail;
    searchPrompts.value = state.promptSearch || "";
    modelSearch.value = state.modelSearch || "";
    showPrompts(false);
    showModels(false);
    if (
      document.body.classList.contains("history-open") !==
      (state.drawer === "history")
    )
      assetsButton.click();
    if (state.drawer === "prompts") showPrompts(true);
    if (state.drawer === "models") showModels(true);
    search.value = state.search;
    filterAssets();
    document.querySelector('[data-assets="' + state.assetMode + '"]')?.click();
  });
  function promptFilterTags(row) {
    return window.promptRatings.filterTags(row);
  }
  const selectedPromptTags = new Set();
  // UUIDs use fixed-width hexadecimal text: 0–9, then a–f.
  const promptIdOrder = (a, b) => {
    const left = String(a.id || "").toLowerCase(),
      right = String(b.id || "").toLowerCase();
    return left < right ? -1 : left > right ? 1 : 0;
  };
  function renderPrompts() {
    refreshPromptFilter();
    promptList.replaceChildren();
    const query = searchPrompts.value.trim().toLowerCase();
    for (const row of [...window.promptSearch.search(promptCollection.rows, query)].sort(
      promptIdOrder,
    )) {
      if (
        selectedPromptTags.size &&
        ![...selectedPromptTags].some((tag) =>
          promptFilterTags(row).includes(tag),
        )
      )
        continue;
      const card = document.createElement("div");
      card.className = "prompt-card";
      const title = document.createElement("b");
      title.textContent = row.title;
      const heading = document.createElement("div");
      heading.className = "prompt-card-heading";
      heading.append(title);

      const preview = document.createElement("button");
      preview.type = "button";
      preview.className = "prompt-card-preview";
      preview.setAttribute("aria-label", "编辑提示词：" + row.title);
      preview.textContent = row.card_summary || "";
      preview.title = row.card_summary || "";
      preview.onclick = () => openPromptComposer(row);

      card.tabIndex = 0;
      card.oncontextmenu = (e) => openPromptMenu(e, row, card);
      card.onkeydown = (e) => {
        if (e.key === "ContextMenu" || (e.shiftKey && e.key === "F10")) {
          const rect = card.getBoundingClientRect();
          openPromptMenu(
            {
              preventDefault: () => e.preventDefault(),
              clientX: rect.left + 20,
              clientY: rect.top + 20,
            },
            row,
            card,
          );
        }
      };
      const actions = document.createElement("div");
      actions.className = "prompt-card-actions";
      for (const name of ["应用"]) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "secondary";
        b.textContent = name;
        b.onclick = async () => {
          try {
            if (name === "应用") {
              if (window.promptSelection) window.promptSelection.apply(row);
              else {
                const field = document.getElementById("prompt");
                field.value = row.prompt;
                field.dispatchEvent(new Event("input", { bubbles: true }));
              }
              const usage = await api(
                "/api/prompts/" + encodeURIComponent(row.id) + "/use",
                { method: "POST" },
              );
              row.last_used_at = usage.last_used_at;
              renderPrompts();
              promptStatus.textContent = "";
            } else if (name === "编辑") openPromptComposer(row);
            else await persistPrompts(promptCollection.rows.filter((p) => p !== row));
          } catch (e) {
            promptStatus.textContent = e.message;
          }
        };
        actions.append(b);
      }
      const copy = document.createElement("div");
      copy.className = "prompt-card-copy";
      copy.append(heading, preview);
      {
        const tagValues = window.promptRatings.normalTags(row).slice(0, 2);
        if (tagValues.length || window.promptRatings.visible(row)) {
          const tagLine = document.createElement("div");
          tagLine.className = "prompt-card-tags";
          tagLine.setAttribute("aria-label", "标签");
          if (window.promptRatings.visible(row)) {
            const ratingTag = document.createElement("span");
            ratingTag.className =
              "prompt-card-tag " + window.promptRatings.tagClass(row);
            ratingTag.textContent = window.promptRatings.label(row);
            ratingTag.title =
              "内容分级 · " +
              (row.content_rating.reason || window.promptRatings.label(row));
            tagLine.append(ratingTag);
          }
          for (const value of tagValues) {
            const tag = document.createElement("span");
            tag.className = "prompt-card-tag";
            tag.textContent = value;
            tag.title = value;
            tagLine.append(tag);
          }
          copy.append(tagLine);
        }
      }
      const footer = document.createElement("div");
      footer.className = "prompt-card-footer";
      const tags = copy.querySelector(".prompt-card-tags");
      if (tags) footer.append(tags);
      footer.append(actions);
      copy.append(footer);
      card.append(
        window.promptCovers.thumbnail(row, () => openPromptComposer(row)),
        copy,
      );
      card.onclick = (e) => {
        if (!e.target.closest("button")) openPromptComposer(row);
      };
      promptList.append(card);
    }
    if (!promptList.children.length) {
      const empty = document.createElement("p");
      empty.className = "asset-empty";
      empty.textContent =
        query || selectedPromptTags.size
          ? "没有匹配的提示词"
          : "还没有保存提示词";
      promptList.append(empty);
    }
    promptList.prepend(sourceCard);
  }
  let resourceTab = "prompts";
  modelsButton.hidden = true;
  promptsButton.dataset.tooltip = "提示词库";
  promptsButton.setAttribute("aria-label", "提示词库");
  promptsPanel.setAttribute("aria-label", "提示词库");
  promptsPanel.querySelector(".models-heading b").textContent = "提示词库";
  promptsPanel
    .querySelector(".models-heading button")
    .setAttribute("aria-label", "关闭提示词库");
  for (const heading of [
    document.querySelector("#history-drawer>.history-heading"),
    promptsPanel.querySelector(".models-heading"),
  ]) {
    heading.classList.add("library-drawer-heading");
    const close = heading.querySelector("button");
    close.classList.add("library-drawer-close");
    close.innerHTML =
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>';
    close.title =
      heading.parentElement === promptsPanel ? "关闭提示词库" : "关闭媒体资产";
    close.setAttribute("aria-label", close.title);
  }
  const promptContent = document.createElement("section");
  promptContent.className = "resource-content";
  promptContent.id = "resource-prompts";
  for (const child of [...promptsPanel.children].slice(1))
    promptContent.append(child);
  modelsPanel.classList.add("resource-models");
  modelsPanel.querySelector(".models-heading b").textContent = "模型";
  const workflowContent = document.createElement("section");
  workflowContent.className = "resource-content resource-workflows";
  workflowContent.id = "resource-workflows";
  function resourceSearchRow(panel, action) {
    const row = document.createElement("div");
    row.className = "resource-search-row";
    row.append(panel.querySelector(".asset-search"));
    if (action) {
      action.classList.add("resource-search-action");
      row.append(action);
    }
    panel.prepend(row);
  }
  newPromptButton.innerHTML =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
  newPromptButton.setAttribute("aria-label", "新建提示词");
  newPromptButton.title = "新建提示词";
  resourceSearchRow(promptContent, newPromptButton);
  newPromptBar.remove();
  const sourceCard = document.createElement("article");
  sourceCard.className = "resource-workflow";
  sourceCard.innerHTML =
    '<strong>小红书热门美图 Wildcard 提示词库</strong><p class="workflow-purpose">英文写实摄影提示词</p><dl><dt>内容介绍</dt><dd>FRAME 收录摄影与创意提示词。从英文人像范例里挑一组姿态、妆发和场景描写，用在你的下一张图里。</dd><dt>网站</dt><dd><a href="https://frame.coffmetoer.tech/" target="_blank" rel="noopener noreferrer">frame.coffmetoer.tech ↗</a></dd></dl>';
  promptList.prepend(sourceCard);
  const filterButton = document.createElement("button");
  filterButton.type = "button";
  filterButton.className = "prompt-filter-toggle";
  filterButton.setAttribute("aria-label", "按标签筛选");
  filterButton.setAttribute("aria-expanded", "false");
  filterButton.setAttribute("aria-controls", "prompt-tag-filter");
  filterButton.title = "按标签筛选";
  filterButton.innerHTML =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16l-6 7v6l-4 2v-8z"/></svg>';
  promptContent.querySelector(".drawer-search-control").append(filterButton);
  const tagFilter = document.createElement("div");
  tagFilter.id = "prompt-tag-filter";
  tagFilter.className = "prompt-tag-filter";
  tagFilter.hidden = true;
  tagFilter.setAttribute("role", "group");
  tagFilter.setAttribute("aria-label", "提示词标签筛选");
  promptContent.querySelector(".resource-search-row").after(tagFilter);
  function refreshPromptFilter() {
    const counts = new Map();
    for (const row of promptCollection.rows)
      for (const tag of new Set(promptFilterTags(row)))
        counts.set(tag, (counts.get(tag) || 0) + 1);
    for (const tag of selectedPromptTags)
      if (!counts.has(tag)) selectedPromptTags.delete(tag);
    filterButton.classList.toggle("active", selectedPromptTags.size > 0);
    filterButton.setAttribute(
      "aria-label",
      selectedPromptTags.size
        ? "按标签筛选，已选 " + selectedPromptTags.size + " 项"
        : "按标签筛选",
    );
    if (tagFilter.hidden) return;
    tagFilter.replaceChildren();
    const heading = document.createElement("div");
    heading.className = "prompt-filter-heading";
    const hint = document.createElement("span");
    hint.textContent = "标签 · 多选匹配任一项";
    const reset = document.createElement("button");
    reset.type = "button";
    reset.textContent = "清除";
    reset.disabled = !selectedPromptTags.size;
    reset.onclick = () => {
      selectedPromptTags.clear();
      renderPrompts();
    };
    heading.append(hint, reset);
    tagFilter.append(heading);
    const list = document.createElement("div");
    list.className = "prompt-filter-tags";
    for (const [tag, count] of [...counts].sort(
      (a, b) =>
        (["G", "R-15", "R-18"].includes(a[0])
          ? ["G", "R-15", "R-18"].indexOf(a[0])
          : 3) -
          (["G", "R-15", "R-18"].includes(b[0])
            ? ["G", "R-15", "R-18"].indexOf(b[0])
            : 3) || a[0].localeCompare(b[0], "zh-CN"),
    )) {
      const option = document.createElement("button");
      option.type = "button";
      option.textContent = tag + " · " + count;
      if (tag === "G") option.className = "rating-filter-g";
      if (tag === "R-18") option.className = "rating-filter-r18";
      if (tag === "R-15") option.className = "rating-filter-r15";
      option.setAttribute("aria-pressed", String(selectedPromptTags.has(tag)));
      option.onclick = () => {
        if (selectedPromptTags.has(tag)) selectedPromptTags.delete(tag);
        else selectedPromptTags.add(tag);
        renderPrompts();
        const next = [
          ...tagFilter.querySelectorAll(".prompt-filter-tags button"),
        ].find((b) => b.textContent === tag + " · " + count);
        next?.focus();
      };
      list.append(option);
    }
    if (!counts.size) list.textContent = "暂无标签";
    tagFilter.append(list);
  }
  filterButton.onclick = () => {
    tagFilter.hidden = !tagFilter.hidden;
    filterButton.setAttribute("aria-expanded", String(!tagFilter.hidden));
    refreshPromptFilter();
  };
  tagFilter.onkeydown = (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      tagFilter.hidden = true;
      filterButton.setAttribute("aria-expanded", "false");
      filterButton.focus();
    }
  };

  const modelRefresh = modelsPanel.querySelector(".models-heading button");
  resourceSearchRow(modelsPanel, modelRefresh);
  modelsPanel.querySelector(".models-heading").remove();
  workflowContent.innerHTML =
    '<div class="asset-search">' +
    icon("search") +
    '<input aria-label="搜索工作流" placeholder="搜索工作流…"></div><div class="resource-workflow-list"></div>';
  mountDrawerSearch(workflowContent.querySelector(".asset-search"));
  resourceSearchRow(workflowContent);
  const workflowSearch = workflowContent.querySelector("input"),
    workflowList = workflowContent.querySelector(".resource-workflow-list");
  workflowSearch.oninput = renderResourceWorkflows;
  const resourcePanels = {
    prompts: promptContent,
    workflows: workflowContent,
    models: modelsPanel,
  };
  promptsPanel.append(promptContent, modelsPanel);
  function renderResourceWorkflows() {
    workflowList.replaceChildren();
    const query = workflowSearch.value.trim().toLowerCase();
    const catalog = [
      ...[
        ["general", "常规图像编辑", "原图与可选参考图"],
        ["local", "局部重绘", "原图、遮罩与可选参考图"],
        ["remove", "元素移除", "原图与移除区域"],
        ["outpaint", "扩图", "原图与四边扩展比例"],
      ].map(([task, name, flow]) => ({
        mode: "03_image_edit",
        task,
        name,
        purpose: "图片编辑",
        modelLabel: "Qwen-Image-2.1 Turbo · INT8",
        flow,
        tradeoff: "9 步 · Euler",
        details: "使用 Qwen Turbo 整合工作流的编辑分支。",
      })),
      {
        mode: "01_text_to_image",
        model: "cutie",
        workflow: "moody_krea2_simple",
        name: "Moody Krea2 Simple",
        purpose: "文生图",
        modelLabel: "Moody Krea2 Cutie Mix V6 NVFP4",
        flow: "Cutie 生成 → 可选细化与放大",
        tradeoff: "默认 8 步。",
        details: "使用 Cutie 专用文本编码器和图像解码器。",
      },
      {
        mode: "01_text_to_image",
        model: "moss_sft",
        workflow: "spectrum_cutie_moss",
        name: "Moody Krea2 to Moss · Spectrum",
        purpose: "双阶段文生图",
        modelLabel: "Moody Krea2 Cutie Mix V6 NVFP4 / Moody Moss Mix V6",
        flow: "Cutie 构图 → 放大 1.5 倍 → Moss 重绘",
        tradeoff: "两阶段共用种子。",
        details: "Cutie 8 步，CFG 1；Moss 25 步，CFG 2.5，重绘强度 0.4。",
      },
      {
        mode: "01_text_to_image",
        model: "moss_sft",
        workflow: "spectrum_moss_cutie",
        name: "Moody Moss to Krea2 · Spectrum",
        purpose: "双阶段文生图",
        modelLabel: "Moody Moss Mix V6 / Moody Krea2 Cutie Mix V6 NVFP4",
        flow: "Moss 构图 → 放大 1.5 倍 → Cutie 重绘",
        tradeoff: "两阶段共用种子。",
        details: "Moss 25 步，CFG 2.5；Cutie 8 步，CFG 1，重绘强度 0.4。",
      },
      {
        mode: "01_text_to_image",
        model: "moss_sft",
        workflow: "moss_sft",
        name: "Moody Moss 4K HD · Spectrum",
        purpose: "文生图 · 参考图生图",
        modelLabel: "Moody Moss Mix V6",
        flow: "Spectrum 双阶段采样 → SeedVR2 放大 → 4K 融合输出",
        tradeoff: "可上传一张参考图辅助描述画面。",
        details: "参考图与提示词一起生成画面描述，再由 Moss 生成图像。",
      },
      {
        mode: "03_image_edit",
        name: "背景移除",
        purpose: "图片编辑",
        modelLabel: "BiRefNet",
        flow: "上传原图 → 分离主体 → 保存透明 PNG",
        tradeoff: "保留原图尺寸。",
        details: "上传一张图片即可运行。",
      },
      {
        mode: "04_upscale",
        name: "高清放大",
        purpose: "图片编辑",
        modelLabel: "SeedVR2 3B / 7B",
        flow: "上传原图 → 放大 → 保存图片",
        tradeoff: "可选 2 倍或 4 倍。",
        details: "按所选倍率提升原图分辨率。",
      },
    ];
    for (const item of catalog) {
      if (query && !Object.values(item).join(" ").toLowerCase().includes(query))
        continue;
      const card = document.createElement("article");
      card.className = "resource-workflow";
      const flowSelect = document.getElementById(
        item.model === "moss_sft" ? "moss-flow" : "generation-workflow",
      );
      const current =
        mode === item.mode &&
        (item.mode !== "03_image_edit" ||
          document.getElementById("edit-task").value ===
            (item.task || "cutout")) &&
        (!item.model ||
          (document.getElementById("generation-model").value === item.model &&
            (item.model === "qwen21_turbo" ||
              flowSelect.value === item.workflow)));
      card.classList.toggle("is-current", current);
      const title = document.createElement("strong");
      title.textContent = item.name;
      const purpose = document.createElement("p");
      purpose.className = "workflow-purpose";
      purpose.textContent = item.purpose;
      const meta = document.createElement("dl");
      for (const [label, value] of [
        ["适用模型", item.modelLabel],
        ["处理流程", item.flow],
        ["特点与取舍", item.tradeoff],
      ]) {
        const dt = document.createElement("dt");
        dt.textContent = label;
        const dd = document.createElement("dd");
        dd.textContent = value;
        meta.append(dt, dd);
      }
      const details = document.createElement("details");
      const summary = document.createElement("summary");
      summary.textContent = "查看详情";
      const detail = document.createElement("p");
      detail.textContent = item.details;
      details.append(summary, detail);
      const use = document.createElement("button");
      use.type = "button";
      use.className = "secondary";
      use.textContent = current ? "当前使用" : "使用工作流";
      use.disabled = current;
      use.onclick = () => {
        change(item.mode);
        if (item.mode === "03_image_edit") {
          const method = document.getElementById("edit-method");
          method.value = item.task || "03_image_edit";
          method.dispatchEvent(new Event("change", { bubbles: true }));
        }
        if (item.model) {
          const model = document.getElementById("generation-model");
          model.value = item.model;
          model.dispatchEvent(new Event("change", { bubbles: true }));
          if (item.model !== "qwen21_turbo") {
            flowSelect.value = item.workflow;
            flowSelect.dispatchEvent(new Event("change", { bubbles: true }));
          }
        }
        renderResourceWorkflows();
      };
      card.append(title, purpose, meta, details, use);
      workflowList.append(card);
    }
    if (!workflowList.children.length) {
      const empty = document.createElement("p");
      empty.className = "asset-empty";
      empty.textContent = "没有匹配的工作流";
      workflowList.append(empty);
    }
  }
  document.addEventListener("change", (e) => {
    if (
      ["generation-model", "generation-workflow"].includes(e.target.id) &&
      resourceTab === "workflows"
    )
      renderResourceWorkflows();
  });
  window.addEventListener("creative-mode-change", () => {
    if (resourceTab === "workflows") renderResourceWorkflows();
  });
  function selectResourceTab(key) {
    resourceTab = key;
    for (const [name, panel] of Object.entries(resourcePanels)) {
      panel.hidden = panel.inert = name !== key;
    }
    if (key === "models") loadModels();
    if (key === "workflows") renderResourceWorkflows();
  }
  function showPrompts(open, tab = "prompts") {
    if (open && document.body.classList.contains("history-open")) {
      switchDrawer();
      assetsButton.click();
    }
    document.body.classList.toggle("prompts-open", open);
    promptsPanel.inert = !open;
    promptsButton.classList.toggle("active", open);
    promptsButton.setAttribute("aria-expanded", String(open));
    if (open) {
      selectResourceTab(tab);
      api("/api/prompts")
        .then((rows) => {
          promptCollection.rows = rows;
          renderPrompts();
        })
        .catch((e) => (promptStatus.textContent = e.message));
    }
  }
  setInterval(() => {
    if (document.body.classList.contains("prompts-open") && !promptDetails.open)
      api("/api/prompts")
        .then((rows) => {
          if (JSON.stringify(rows) !== JSON.stringify(promptCollection.rows)) {
            promptCollection.rows = rows;
            renderPrompts();
          }
        })
        .catch(() => {});
  }, 5000);
  selectResourceTab("prompts");
  promptsButton.onclick = () =>
    showPrompts(!document.body.classList.contains("prompts-open"));
  promptsPanel.querySelector(".models-heading button").onclick = () =>
    showPrompts(false);
  searchPrompts.oninput = renderPrompts;
  if (new URLSearchParams(location.search).get("library") === "1")
    queueMicrotask(() => showPrompts(true));
  const propertyButton = document.getElementById("properties-toggle");
  const mobile = matchMedia("(max-width:650px)");
  function property(open) {
    document.body.classList.toggle("settings-collapsed", !open);
    propertyButton.setAttribute("aria-expanded", String(open));
    document.querySelector(".settings").inert = !open;
  }
  property(!mobile.matches);
  propertyButton.onclick = () =>
    property(document.body.classList.contains("settings-collapsed"));
  mobile.addEventListener("change", () => property(!mobile.matches));
  const settingsPanel = document.getElementById("system-panel"),
    settingsButton = document.getElementById("settings-toggle");
  settingsPanel.querySelector("h3").textContent = "设置";
  settingsPanel.querySelector("p")?.remove();
  settingsPanel.hidden = false;
  settingsPanel.inert = true;
  function closeSettings() {
    settingsPanel.inert = true;
    document.body.classList.remove("settings-open");
    settingsButton.classList.remove("active");
    settingsButton.setAttribute("aria-expanded", "false");
  }
  settingsButton.onclick = () => {
    location.href =
      window.LuminaUI.pageHref("/settings");
  };
  // Handle the outgoing settings drawer before the destination's click handler.
  document.getElementById("assets-slot").addEventListener(
    "click",
    (e) => {
      if (
        e.target.closest("button") &&
        document.body.classList.contains("settings-open")
      ) {
        switchDrawer();
        closeSettings();
      }
    },
    true,
  );
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeSettings();
  });
  new MutationObserver(() =>
    assetsButton.classList.toggle(
      "active",
      document.body.classList.contains("history-open"),
    ),
  ).observe(assetsButton, {
    attributes: true,
    attributeFilter: ["aria-expanded"],
  });
  const queue = document.getElementById("queue-panel"),
    queueButton = document.getElementById("queue-toggle");
  function renderQueue() {
    const count = document
      .getElementById("connection")
      .textContent.match(/(\d+) 个任务/);
    document.getElementById("queue-count").textContent = count
      ? count[1] + " 个活动任务"
      : "未连接";
    const list = document.getElementById("queue-list");
    list.replaceChildren();
    const active = jobs.filter(
      (j) => j.status === "queued" || j.status === "running",
    );
    if (!active.length) {
      const p = document.createElement("p");
      p.className = "help";
      p.textContent = online ? "当前没有活动任务" : "ComfyUI 未连接";
      list.append(p);
    }
    for (const j of active) {
      const row = document.createElement("div");
      row.className = "queue-row";
      const text = document.createElement("span");
      const isEdit = ["03_image_edit", "04_upscale"].includes(j.preset);
      const [, ...details] = (j.label || "").split(" · ");
      const taskLabel = [isEdit ? "图片编辑" : "图片生成", ...details].join(" · ");
      text.textContent =
        taskLabel +
        " · " +
        labels[j.status] +
        (j.progress ? " · " + j.progress.value + "/" + j.progress.max : "");
      text.title = text.textContent;
      const cancel = document.createElement("button");
      cancel.type = "button";
      cancel.className = "queue-cancel";
      cancel.replaceChildren();
      cancel.title = "取消任务";
      cancel.setAttribute("aria-label", "取消任务：" + taskLabel);
      cancel.onclick = async () => {
        cancel.disabled = true;
        cancel.textContent = "…";
        try {
          await api(
            "/api/jobs/" + encodeURIComponent(j.prompt_id) + "/cancel",
            { method: "POST" },
          );
          await refresh();
          renderQueue();
        } catch (e) {
          document.getElementById("error").textContent = e.message;
          cancel.disabled = false;
          cancel.replaceChildren();
          cancel.title = "重试取消";
        }
      };
      row.append(text, cancel);
      list.append(row);
    }
  }
  queueButton.onclick = () => {
    const open = queueButton.getAttribute("aria-expanded") !== "true";
    floatingPanel(queue, open);
    queueButton.setAttribute("aria-expanded", String(open));
    renderQueue();
  };
  new MutationObserver(renderQueue).observe(
    document.getElementById("connection"),
    { childList: true },
  );
  renderQueue();
  let assetMode = "output";
  const search = document.getElementById("asset-search");
  function filterAssets() {
    const query = search.value.trim().toLowerCase();
    document
      .querySelectorAll(
        "#history .history-card,#imported-assets .imported-card",
      )
      .forEach(
        (card) =>
          (card.hidden = !(card.textContent + " " + (card.dataset.search || ""))
            .toLowerCase()
            .includes(query)),
      );
  }
  search.oninput = filterAssets;
  new MutationObserver(filterAssets).observe(
    document.getElementById("history"),
    { childList: true },
  );
  function imported() {
    const names = [
      uploaded,
      ...imageReferences.map((r) => r.image),
      ...jobs.flatMap((j) => [
        j.image,
        ...(j.references || []).map((r) => r.image),
      ]),
    ].filter((name) => name && !missingInputs.includes(name));
    const host = document.getElementById("imported-assets");
    host.replaceChildren();
    const sharedNames =
      window.parent !== window && window.parent.luminaWorkspace
        ? window.parent.luminaWorkspace.inputs(names)
        : names;
    for (const name of new Set(sharedNames)) {
      const card = document.createElement("div");
      card.className = "imported-card";
      const img = new Image();
      img.src = inputURL(name);
      img.alt = name.split("/").pop();
      img.loading = "lazy";
      img.onclick = () => showLightbox(img.src);
      const p = document.createElement("p");
      p.textContent = img.alt;
      card.title = img.alt;
      card.onclick = (e) => {
        if (e.target !== img) showLightbox(img.src);
      };
      card.append(img, p);
      host.append(card);
    }
    if (!sharedNames.length) {
      const p = document.createElement("p");
      p.className = "asset-empty";
      p.textContent = "还没有导入图片";
      host.append(p);
    }
  }
  document.addEventListener("contextmenu", (event) => {
    const card = event.target.closest(
        "#history .history-card,#imported-assets .imported-card",
      ),
      img = card?.querySelector("img");
    if (!img) return;
    event.preventDefault();
    closeContextMenu();
    const url = new URL(img.src, location.href);
    if (url.pathname !== "/image") return;
    const asset = Object.fromEntries(
      ["type", "filename", "subfolder"].map((key) => [
        key,
        url.searchParams.get(key) || "",
      ]),
    );
    const menu = createContextMenu("媒体资产操作");
    for (const [label, action] of [
      ["打开所在文件夹", "open-folder"],
      ["删除（移入回收站）", "delete"],
    ]) {
      const button = document.createElement("button");
      button.type = "button";
      button.setAttribute("role", "menuitem");
      button.textContent = label;
      button.onclick = async () => {
        closeContextMenu();
        try {
          await api("/api/media/" + action, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(asset),
          });
          if (action === "delete") {
            if (asset.type === "input") {
              const name = asset.subfolder
                ? asset.subfolder + "/" + asset.filename
                : asset.filename;
              missingInputs.push(name);
              if (uploaded === name) {
                uploaded = "";
                document.getElementById("reference").hidden = true;
                closeEditor();
              }
            }
            card.remove();
            await refresh();
            if (assetMode === "input") imported();
          }
        } catch (e) {
          document.getElementById("error").textContent = e.message;
        }
      };
      menu.append(button);
    }
    showContextMenu(menu, event.clientX, event.clientY, card);
  });
  document.querySelectorAll("[data-assets]").forEach(
    (b) =>
      (b.onclick = () => {
        assetMode = b.dataset.assets;
        document.querySelectorAll("[data-assets]").forEach((el) => {
          el.classList.toggle("active", el === b);
          el.setAttribute("aria-selected", String(el === b));
        });
        document.getElementById("history").hidden = assetMode !== "output";
        document.getElementById("imported-assets").hidden =
          assetMode !== "input";
        if (assetMode === "input") imported();
        filterAssets();
      }),
  );
  let zoom = 1,
    panX = 0,
    panY = 0,
    wheelFocus = null;
  const zoomPreview = document.getElementById("preview");
  function setZoom(value, focus = null) {
    if (!Number.isFinite(value)) return;
    const previous = zoom;
    zoom = Math.max(0.25, Math.min(4, value));
    if (zoom <= 1) {
      panX = 0;
      panY = 0;
    } else if (zoom < previous) {
      const returnRatio = (zoom - 1) / (previous - 1);
      panX *= returnRatio;
      panY *= returnRatio;
    } else if (focus && zoom > previous) {
      // Move the chosen image detail towards the centre as magnification grows.
      const ratio = zoom / previous,
        attraction = 1 - Math.exp((-3 * (zoom - previous)) / previous);
      panX = panX * ratio * (1 - attraction) - focus.x * zoom * attraction;
      panY = panY * ratio * (1 - attraction) - focus.y * zoom * attraction;
    }
    if (editing) {
      editor.setZoom(zoom);
    } else {
      zoomPreview
        .querySelectorAll(":scope>img,.asset-compare img,.comparison img")
        .forEach((image) => {
          image.style.transformOrigin = "50% 50%";
          image.style.transform = `translate(${panX}px,${panY}px) scale(${zoom})`;
        });
    }
    document.getElementById("workspace-zoom").textContent =
      Math.round(zoom * 100) + "%";
  }
  zoomPreview.addEventListener(
    "wheel",
    (event) => {
      if (
        editing ||
        event.target.closest("input,button,select,textarea") ||
        !zoomPreview.querySelector("img")
      )
        return;
      event.preventDefault();
      const delta =
        event.deltaY *
        (event.deltaMode === 1
          ? 16
          : event.deltaMode === 2
            ? zoomPreview.clientHeight
            : 1);
      if (!delta) return;
      const rect = zoomPreview.getBoundingClientRect();
      if (delta < 0) {
        if (
          !wheelFocus ||
          Math.hypot(
            event.clientX - wheelFocus.clientX,
            event.clientY - wheelFocus.clientY,
          ) > 24
        ) {
          wheelFocus = {
            x: (event.clientX - rect.left - rect.width / 2 - panX) / zoom,
            y: (event.clientY - rect.top - rect.height / 2 - panY) / zoom,
            clientX: event.clientX,
            clientY: event.clientY,
          };
        }
      } else wheelFocus = null;
      setZoom(
        Math.max(
          1,
          zoom * Math.exp(-Math.max(-120, Math.min(120, delta)) * 0.002),
        ),
        wheelFocus,
      );
      if (zoom <= 1) wheelFocus = null;
    },
    { passive: false },
  );
  document.getElementById("workspace-minus").onclick = () =>
    setZoom(zoom / 1.2);
  document.getElementById("workspace-plus").onclick = () => setZoom(zoom * 1.2);
  document.addEventListener("workspace-set-zoom", (e) =>
    setZoom(Number(e.detail)),
  );
  document.getElementById("workspace-fit").onclick = () => {
    if (editing) editor.fit();
    wheelFocus = null;
    setZoom(1);
  };
  new MutationObserver(() => {
    wheelFocus = null;
    setZoom(1);
  }).observe(zoomPreview, { childList: true });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!queue.hidden) floatingPanel(queue, false);
      queueButton.setAttribute("aria-expanded", "false");
      closeSettings();
    }
    if (e.key === "." && !e.target.matches("input,textarea,select"))
      document.getElementById("workspace-fit").click();
  });
})();
