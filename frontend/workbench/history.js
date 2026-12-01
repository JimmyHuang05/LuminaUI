document.getElementById("lightbox-reuse").append(window.LuminaUI.createReuseIcon());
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
  const asset = job.images[0];
  const assetName = window.LuminaUI.assetDisplayName(asset);
  card.dataset.search = [assetName, job.label].filter(Boolean).join(' ');

  const preview = document.createElement("button");
  preview.type = "button";
  preview.className = "asset-preview";
  preview.setAttribute("aria-label", "预览图片：" + assetName);
  preview.onclick = () => showLightbox(job.images[0].url, job);

  const info = document.createElement("div");
  info.className = "asset-info";
  const meta = document.createElement("div");
  meta.className = "asset-facts";
  const name = document.createElement("span");
  name.textContent = name.title = assetName;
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
  reuse.setAttribute("aria-label", "复用参数：" + assetName);
  reuse.append(window.LuminaUI.createReuseIcon());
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
  meta.append(name, size);
  info.append(meta, reuse);
  card.append(preview, info);
  return card;
}
