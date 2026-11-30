type ModelInfo = {
  id: string;
  name: string;
  label?: string;
  source?: string;
  source_url?: string;
};

export function editModelInfo(
  model: ModelInfo,
  save: (values: {id: string; label: string; source: string}) => Promise<void>,
  onClose?: (form: HTMLFormElement) => void,
) {
  const dialog = document.createElement("dialog");
  dialog.id = "metadata-dialog";
  dialog.className = "model-info-dialog";
  dialog.setAttribute("aria-labelledby", "metadata-title");
  dialog.innerHTML = `
    <form id="metadata-form">
      <h3 id="metadata-title">编辑模型信息</h3>
      <p id="metadata-name" class="muted"></p>
      <label>备注名称<input name="label" maxlength="100" placeholder="留空则显示原名称"></label>
      <label>来源链接<input name="source" type="url" maxlength="2000" placeholder="https://"></label>
      <p class="model-info-error" role="status" hidden></p>
      <div class="form-actions">
        <button type="button" id="cancel-metadata" class="secondary">取消</button>
        <button type="submit" class="primary">保存</button>
      </div>
    </form>`;
  const form = dialog.querySelector("form")!;
  const label = form.elements.namedItem("label") as HTMLInputElement;
  const source = form.elements.namedItem("source") as HTMLInputElement;
  const status = form.querySelector<HTMLElement>("[role=status]")!;
  const submit = form.querySelector<HTMLButtonElement>("[type=submit]")!;
  dialog.querySelector("#metadata-name")!.textContent = model.name;
  label.value = model.label || "";
  source.value = model.source || model.source_url || "";
  form.querySelector<HTMLButtonElement>("#cancel-metadata")!.onclick = () => dialog.close();
  dialog.addEventListener("close", () => {
    onClose?.(form);
    dialog.remove();
  }, { once: true });
  form.onsubmit = async event => {
    event.preventDefault();
    if (submit.disabled) return;
    submit.disabled = true;
    try {
      await save({ id: model.id, label: label.value, source: source.value });
      if (dialog.open) dialog.close();
    } catch (error) {
      status.textContent = error instanceof Error ? error.message : "保存失败，请重试";
      status.hidden = false;
    } finally {
      submit.disabled = false;
    }
  };
  document.body.append(dialog);
  dialog.showModal();
  label.focus();
}
