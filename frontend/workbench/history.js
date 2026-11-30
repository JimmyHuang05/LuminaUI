const historyButton = document.getElementById("history-toggle"),
  historyDrawer = document.getElementById("history-drawer");
function toggleHistory(open) {
  document.body.classList.toggle("history-open", open);
  historyButton.setAttribute("aria-expanded", String(open));
  historyDrawer.inert = !open;
  if (!open) historyButton.focus();
}
historyButton.addEventListener("click", () =>
  toggleHistory(!document.body.classList.contains("history-open")),
);
document
  .getElementById("history-close")
  .addEventListener("click", () => toggleHistory(false));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !document.getElementById("lightbox").open)
    toggleHistory(false);
});

async function reuseAssetParameters(job) {
  if (!jobs.some(item => item.prompt_id === job.prompt_id)) jobs.push(job);
  closeEditor();
  select(job);
  await $("reuse").onclick();
}

function historyAssetCard(job) {
  const card = document.createElement("article");
  card.className = "history-card";
  card.classList.toggle("active", job.prompt_id === selected);
  card.dataset.search = job.label || "";

  const modelName = previewModeAndModel(job)[1] || job.label || "模型未知";
  const preview = document.createElement("button");
  preview.type = "button";
  preview.className = "asset-preview";
  preview.setAttribute("aria-label", "预览图片：" + modelName);
  preview.onclick = () => showLightbox(job.images[0].url, job);

  const info = document.createElement("div");
  info.className = "asset-info";
  const meta = document.createElement("div");
  meta.className = "asset-facts";
  const model = document.createElement("span");
  model.textContent = model.title = modelName;
  const size = document.createElement("span");
  size.textContent = job.width && job.height ? job.width + " × " + job.height : "分辨率未知";

  const image = new Image();
  image.alt = "";
  image.loading = "lazy";
  image.onload = () => {
    // Upscaled and edited outputs can differ from the recorded sampling size.
    size.textContent = image.naturalWidth + " × " + image.naturalHeight;
  };
  image.src = job.images[0].url;
  preview.append(image);

  const reuse = document.createElement("button");
  reuse.type = "button";
  reuse.className = "asset-reuse";
  reuse.title = "复用参数";
  reuse.setAttribute("aria-label", "复用参数：" + modelName);
  reuse.append($("lightbox-reuse").querySelector("svg").cloneNode(true));
  reuse.onclick = async () => {
    reuse.disabled = true;
    try {
      await reuseAssetParameters(job);
    } catch (error) {
      $("error").textContent = error.message;
    } finally {
      reuse.disabled = false;
    }
  };
  meta.append(model, size);
  info.append(meta, reuse);
  card.append(preview, info);
  return card;
}
