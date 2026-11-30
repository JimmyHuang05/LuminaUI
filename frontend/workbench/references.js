// Dedicated reference state: the three images belong to image-to-image, not the edit input.
let imageReferences = [];
const imageReferenceField = document.createElement("div");
imageReferenceField.id = "image-references-field";
imageReferenceField.className = "field";
imageReferenceField.hidden = true;
document.getElementById("image-field").before(imageReferenceField);
function renderImageReferences() {
  const redraw = isZitRedraw();
  const selectedModel =
    document.getElementById("generation-model")?.value || "moss_sft";
  const photo =
    mode === "01_text_to_image" &&
    ["cutie", "mix_v8"].includes(selectedModel) &&
    document.getElementById("generation-workflow")?.value ===
      "moody_krea2_i2i_4khd";
  const maxReferences =
    redraw || photo || selectedModel === "moss_sft"
      ? 1
      : Math.max(
          0,
          selectedModel === "pro_mix"
            ? 1
            : ["cutie", "mix_v8"].includes(selectedModel)
              ? 2
              : 3,
        );
  imageReferenceField.replaceChildren();
  const model = selectedModel;
  const help = document.createElement("p");
  help.className = "help";
  help.textContent = ["cutie", "mix_v8"].includes(model)
    ? "最多可添加两张参考图。"
    : model === "qwen"
      ? "最多三张，可分别指定参考用途。"
      : model === "pro_mix"
        ? "按单张参考图的比例重绘。"
        : "可上传一张参考图，结合提示词生成画面。";
  const label = document.createElement("label");
  label.textContent = redraw ? "参考图片 · 单张重绘" : "参考图片 · 可选";
  if (photo) {
    label.textContent = "场景原图 · 必填";
    help.textContent = "上传一张原图，自动识别内容并保持比例。";
  }
  if (!photo && !redraw) label.className = "generation-input-label";
  imageReferenceField.setAttribute("role", "group");
  imageReferenceField.setAttribute("aria-label", label.textContent);
  imageReferenceField.append(label, help);
  for (
    let index = 0;
    index < Math.max(imageReferences.length, maxReferences);
    index++
  ) {
    const displayIndex = index + 1;
    const ref = imageReferences[index],
      card = document.createElement("div");
    card.className =
      "image-reference-card" + (ref ? " has-reference" : " empty-reference");
    const heading = document.createElement("div");
    heading.className = "image-reference-heading";
    const name = document.createElement("b");
    name.textContent = "图" + displayIndex;
    heading.append(name);
    const pick = createUploadPicker("secondary reference-pick", "＋ 添加参考图");
    const file = pick.querySelector("input");
    file.hidden = true;
    async function receive(selected) {
      if (!selected || uploading) return;
      uploading = true;
      $("submit").disabled = true;
      $("error").textContent = "";
      try {
        const form = new FormData();
        form.append("image", selected);
        const d = await api("/api/upload", { method: "POST", body: form });
        assign(d.image);
      } catch (e) {
        $("error").textContent = e.message;
      } finally {
        uploading = false;
        $("submit").disabled = !online || busy;
        file.value = "";
      }
    }
    function assign(image) {
      const slot = ref ? index : imageReferences.length;
      imageReferences[slot] = { image, role: ref?.role || "custom" };
      renderImageReferences();
      if (slot === 0) showUploadedCanvas(inputURL(image));
    }
    pick.tabIndex = 0;
    pick.setAttribute("role", "button");
    pick.setAttribute("aria-label", (ref ? "替换" : "上传") + "图" + displayIndex);
    pick.onkeydown = (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        file.click();
      }
    };
    if (ref) {
      const im = new Image();
      im.src = inputURL(ref.image);
      im.alt = "图" + displayIndex;
      pick.querySelector("span").remove();
      pick.append(im);
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "reference-remove";
      remove.textContent = "×";
      remove.title = "移除参考图";
      remove.setAttribute("aria-label", "移除图" + displayIndex);
      remove.onclick = () => {
        const currentIndex = imageReferences.indexOf(ref);
        if (currentIndex < 0) return;
        imageReferences.splice(currentIndex, 1);
        renderImageReferences();
      };
      heading.append(remove);
    } else {
      heading.hidden = true;
    }
    file.onchange = () => receive(file.files[0]);
    bindImageDrop(
      card,
      receive,
      (e) => ($("error").textContent = e.message),
      () => !uploading && !busy,
    );
    card.append(heading, pick);
    imageReferenceField.append(card);
    if (ref && !photo) {
      const role = document.createElement("select");
      role.setAttribute("aria-label", "图" + displayIndex + "的用途");
      for (const [value, text] of Object.entries({
        subject:"主体外观", identity:"人物身份", pose:"姿势动作", clothing:"服装配饰",
        composition:"构图镜头", scene:"场景背景", style:"画风光线", custom:"自由描述",
      })) role.add(new Option(text, value));
      role.value = ref.role || "custom";
      role.onchange = () => { ref.role = role.value; };
      card.append(role);
      window.dispatchEvent(new CustomEvent("creative-select-added", { detail: role }));
    }
    // Empty slots appear sequentially, so image numbering always matches the model input order.
    if (!ref) break;
  }
  window.dispatchEvent(new Event("generation-references-changed"));
}
renderImageReferences();
window.addEventListener("creative-mode-change", () => {
  if (["01_text_to_image", "02_character_consistency"].includes(mode))
    renderImageReferences();
});
