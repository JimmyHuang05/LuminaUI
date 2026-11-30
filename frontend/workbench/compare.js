(() => {
  const area = document.getElementById("preview");
  const exit = document.createElement("button");
  exit.type = "button";
  exit.className = "secondary";
  exit.textContent = "退出对比";
  exit.hidden = true;
  document.getElementById("result-actions").prepend(exit);
  const overlay = document.createElement("button");
  overlay.type = "button";
  overlay.className = "secondary";
  overlay.textContent = "叠加查看";
  overlay.hidden = true;
  exit.after(overlay);
  const divider = document.createElement("div");
  divider.className = "asset-swipe-divider";
  divider.setAttribute("role", "slider");
  divider.tabIndex = 0;
  divider.setAttribute("aria-label", "左右对比分界线");
  divider.setAttribute("aria-valuemin", "0");
  divider.setAttribute("aria-valuemax", "100");
  divider.innerHTML = "<span>↔</span>";
  divider.hidden = true;
  let split = 50;
  function updateSplit(value) {
    split = Math.max(0, Math.min(100, value));
    divider.style.left = split + "%";
    divider.setAttribute("aria-valuenow", String(Math.round(split)));
    const top = area.querySelector(".asset-compare-right");
    if (top)
      top.style.clipPath = divider.hidden ? "" : `inset(0 0 0 ${split}%)`;
  }
  function fitOverlay() {
    const wrap = area.querySelector(".asset-compare");
    if (!wrap) return;
    if (!wrap.classList.contains("asset-overlay")) {
      wrap.style.width = "";
      wrap.style.height = "";
      return;
    }
    if (!right?.naturalWidth) return;
    const factor = Math.min(
      area.clientWidth / right.naturalWidth,
      area.clientHeight / right.naturalHeight,
    );
    wrap.style.width = Math.floor(right.naturalWidth * factor) + "px";
    wrap.style.height = Math.floor(right.naturalHeight * factor) + "px";
    updateSplit(split);
  }
  new ResizeObserver(fitOverlay).observe(area);
  function moveDivider(e) {
    const rect = area.querySelector(".asset-compare").getBoundingClientRect();
    updateSplit(((e.clientX - rect.left) / rect.width) * 100);
  }
  divider.onpointerdown = (e) => {
    e.preventDefault();
    divider.setPointerCapture(e.pointerId);
    moveDivider(e);
  };
  divider.onpointermove = (e) => {
    if (divider.hasPointerCapture(e.pointerId)) moveDivider(e);
  };
  divider.onkeydown = (e) => {
    if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) {
      e.preventDefault();
      updateSplit(
        e.key === "Home"
          ? 0
          : e.key === "End"
            ? 100
            : split + (e.key === "ArrowLeft" ? -2 : 2),
      );
    }
  };
  let asset = null,
    right = null;
  const mime = "application/x-comfy-media-asset";
  function currentImage() {
    return (
      area.querySelector(".asset-compare-right img") ||
      area.querySelector(":scope > img") ||
      area.querySelector(".comparison img")
    );
  }
  function stop() {
    if (right && area.querySelector(".asset-compare")) {
      right.style.opacity = "";
      area.replaceChildren(right);
      document.dispatchEvent(
        new CustomEvent("workspace-set-zoom", { detail: 1 }),
      );
    }
    asset = null;
    right = null;
    exit.hidden = true;
    overlay.hidden = true;
    divider.hidden = true;
    document.body.classList.remove("asset-comparing");
    area.classList.remove("asset-drop-target");
  }
  exit.onclick = stop;
  overlay.onclick = () => {
    const wrap = area.querySelector(".asset-compare");
    if (!wrap) return;
    const active = wrap.classList.toggle("asset-overlay");
    overlay.textContent = active ? "并排查看" : "叠加查看";
    overlay.setAttribute("aria-pressed", String(active));
    divider.hidden = !active;
    fitOverlay();
    updateSplit(split);
  };
  function compare(url) {
    if (mode !== "03_image_edit") return;
    const current = currentImage();
    if (!current) return;
    right = current;
    right.style.transform = "";
    right.style.opacity = "";
    overlay.textContent = "叠加查看";
    overlay.setAttribute("aria-pressed", "false");
    split = 50;
    divider.hidden = true;
    const wrap = document.createElement("div");
    wrap.className = "asset-compare";
    for (const [side, label, image] of [
      ["left", "媒体资产", new Image()],
      ["right", "画布图片", right],
    ]) {
      const pane = document.createElement("div");
      pane.className = "asset-compare-" + side;
      const caption = document.createElement("span");
      caption.textContent = label;
      caption.className = "asset-compare-label";
      if (side === "left") {
        image.src = url;
        image.alt = "对比媒体资产";
        image.draggable = false;
      }
      pane.append(image, caption);
      wrap.append(pane);
    }
    wrap.append(divider);
    area.replaceChildren(wrap);
    exit.hidden = false;
    overlay.hidden = false;
    document.body.classList.add("asset-comparing");
    document.dispatchEvent(
      new CustomEvent("workspace-set-zoom", { detail: 1 }),
    );
  }
  function prepare() {
    document
      .querySelectorAll(
        "#history .history-card,#imported-assets .imported-card",
      )
      .forEach((card) => {
        card.draggable = !!card.querySelector("img");
        const im = card.querySelector("img");
        if (im) im.draggable = true;
      });
  }
  for (const id of ["history", "imported-assets"])
    new MutationObserver(prepare).observe(document.getElementById(id), {
      childList: true,
    });
  prepare();
  document.addEventListener("dragstart", (e) => {
    const card = e.target.closest(
      "#history .history-card,#imported-assets .imported-card",
    );
    const image = card?.querySelector("img");
    if (!image) return;
    asset = image.src;
    e.dataTransfer.setData(mime, asset);
    e.dataTransfer.effectAllowed = "copy";
  });
  area.addEventListener("dragover", (e) => {
    if (mode !== "03_image_edit" || !asset || !currentImage() || editing)
      return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "copy";
    area.classList.add("asset-drop-target");
  });
  area.addEventListener("dragleave", (e) => {
    if (!area.contains(e.relatedTarget))
      area.classList.remove("asset-drop-target");
  });
  area.addEventListener("drop", (e) => {
    if (mode !== "03_image_edit" || !asset || editing) return;
    e.preventDefault();
    const url = e.dataTransfer.getData(mime);
    area.classList.remove("asset-drop-target");
    if (url) compare(url);
    asset = null;
  });
  document.addEventListener("dragend", () => {
    asset = null;
    area.classList.remove("asset-drop-target");
  });
  document.addEventListener("creative-mode-change", stop);
  document.addEventListener("keydown", (e) => {
    if (
      e.key === "Escape" &&
      !document.getElementById("lightbox").open &&
      !exit.hidden
    )
      stop();
  });
  new MutationObserver(() => {
    if (!area.querySelector(".asset-compare")) {
      exit.hidden = true;
      overlay.hidden = true;
      divider.hidden = true;
      document.body.classList.remove("asset-comparing");
      right = null;
    }
  }).observe(area, { childList: true });
})();
