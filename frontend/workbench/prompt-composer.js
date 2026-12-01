function createPromptComposer({
  promptCollection,
  persistPrompts,
  promptDetails,
  promptStatus,
}) {
  return function openPromptComposer(
    editingRow = null,
    initialRow = editingRow,
    options = {},
  ) {
    promptDetails.classList.add("prompt-composer-dialog");
    promptDetails.classList.toggle("composer-fullscreen", !!options.fullscreen);
    promptDetails.querySelector(".composer-source-label")?.remove();
    promptDetails.querySelector("h3").textContent = editingRow
      ? "编辑提示词"
      : "新建提示词";
    const body = promptDetails.querySelector(".prompt-details-body");
    body.replaceChildren();
    const creator = document.createElement("div");
    creator.className = "prompt-creator";
    creator.innerHTML =
      '<label>标题<input class="draft-title" aria-label="新提示词标题" maxlength="100" placeholder="留空，由助手自动生成"></label><label>标签<input class="draft-tags" aria-label="提示词标签" maxlength="500" placeholder="多个标签用逗号分隔，例如：人像，海滩，写真"></label><label>提示词正文<textarea class="draft-preview" aria-label="提示词正文" maxlength="10000" placeholder="可直接输入或修改提示词，也可以让下方助手生成。"></textarea></label><div class="draft-conversation" aria-live="polite"></div><img class="draft-reference" alt="倒推参考图片" hidden><textarea aria-label="提示词修改要求" placeholder="例如：一只橘猫坐在窗边，水彩风格。生成后可以说：把背景改成花园，其他不变。"></textarea><input class="draft-file" type="file" accept="image/png,image/jpeg,image/webp" hidden><div class="draft-tools"><button type="button" class="secondary draft-upload">上传图片</button><button type="button" class="secondary draft-send">生成提示词</button><button type="button" class="secondary draft-undo" disabled>撤回上一步</button></div><p class="draft-status help" role="status"></p><div class="draft-footer"><button type="button" class="secondary draft-save" disabled>保存到提示词库</button><button type="button" class="secondary draft-apply" disabled>应用</button></div>';
    body.append(creator);
    const tags = creator.querySelector(".draft-tags"),
      title = creator.querySelector(".draft-title"),
      request = creator.querySelector('textarea[aria-label="提示词修改要求"]'),
      preview = creator.querySelector(".draft-preview"),
      conversation = creator.querySelector(".draft-conversation"),
      status = creator.querySelector(".draft-status"),
      file = creator.querySelector(".draft-file"),
      reference = creator.querySelector("img"),
      send = creator.querySelector(".draft-send"),
      save = creator.querySelector(".draft-save"),
      apply = creator.querySelector(".draft-apply"),
      undo = creator.querySelector(".draft-undo"),
      upload = creator.querySelector(".draft-upload");
    let draft = initialRow?.prompt || "",
      image = "",
      pending = false;
    const versions = [];
    let currentRating = initialRow?.content_rating || null;
    let cardSummary = initialRow?.card_summary || "",
      moduleSummaries = { ...(initialRow?.module_summaries || {}) };
    const negative = document.createElement("textarea");
    negative.className = "draft-negative";
    negative.maxLength = 10000;
    negative.placeholder = "描述希望避免的内容…";
    negative.value = initialRow?.negative_prompt || "";
    title.value = initialRow?.title || "";
    tags.value = window.promptRatings.normalTags(initialRow || {}).join("，");
    if (editingRow) save.textContent = "保存修改";
    function renderDraft() {
      preview.value = draft;
      save.disabled = apply.disabled = !draft.trim();
      undo.disabled = !versions.length;
      formatButton.disabled = !draft.trim();
      if (typeof scheduleSave === "function") scheduleSave();
    }
    function busy(value) {
      pending = value;
      creator
        .querySelectorAll("button,input,textarea,select")
        .forEach((control) => (control.disabled = value));
      if (!value) {
        save.disabled = apply.disabled = !draft.trim();
        undo.disabled = !versions.length;
        formatButton.disabled = !draft.trim();
        scheduleSave();
      }
    }
    const coverEditor = window.promptCovers.editor(initialRow, busy, () => ({
      id: editingRow?.id,
      title: title.value,
      prompt: draft,
    }));
    title.closest("label").after(coverEditor.element);
    const sourceLabel = document.createElement("label");
    sourceLabel.textContent = "来源链接";
    const source = document.createElement("input");
    source.type = "url";
    source.maxLength = 2048;
    source.placeholder = "https://…";
    source.setAttribute("aria-label", "提示词来源链接");
    source.value = initialRow?.source_url || "";
    sourceLabel.append(source);
    tags.closest("label").after(sourceLabel);
    preview.oninput = () => {
      draft = preview.value;
      save.disabled = apply.disabled = !draft.trim();
      formatButton.disabled = !draft.trim();
    };
    upload.onclick = () => file.click();
    const formatButton = document.createElement("button");
    formatButton.type = "button";
    formatButton.className = "secondary";
    formatButton.textContent = "整理为模板";
    upload.after(formatButton);
    formatButton.onclick = async () => {
      if (pending || !draft.trim()) return;
      const original = draft;
      busy(true);
      status.textContent = "正在整理模板…";
      try {
        const result = await api("/api/enhance-prompt", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            prompt: original,
            task: "format",
            auto_title: !title.value.trim(),
          }),
        });
        versions.push({ prompt: original, title: title.value });
        draft = result.prompt;
        if (result.content_rating) {
          currentRating = result.content_rating;
          syncRating();
        }
        if (result.title && !title.value.trim()) title.value = result.title;
        const message = document.createElement("p");
        message.textContent = "已整理为模板";
        conversation.append(message);
        renderDraft();
        status.textContent = "已整理，可撤回；修改将自动保存";
      } catch (error) {
        status.textContent = error.message;
      } finally {
        busy(false);
      }
    };
    undo.onclick = () => {
      const previous = versions.pop();
      if (!previous) return;
      draft = previous.prompt;
      title.value = previous.title;
      if (previous.metadata) {
        cardSummary = previous.metadata.card_summary;
        moduleSummaries = { ...previous.metadata.module_summaries };
        currentRating = previous.metadata.content_rating;
        if ("tags" in previous.metadata) tags.value = previous.metadata.tags;
        cardSummaryInput.value = cardSummary;
        fitCardSummary();
        syncRating();
      }
      conversation.lastElementChild?.remove();
      renderDraft();
      status.textContent = "已撤回上一步";
    };

    let autosaveTimer = null,
      autosaving = false,
      lastSaved = "",
      saveAgain = false;
    const autosaveStatus = document.createElement("span");
    autosaveStatus.className = "composer-autosave-status";
    autosaveStatus.setAttribute("role", "status");
    let savedStatusText = "",
      headerNotice = "";
    function renderHeaderStatus() {
      autosaveStatus.textContent = headerNotice || savedStatusText;
      autosaveStatus.classList.toggle("has-notice", !!headerNotice);
      autosaveStatus.setAttribute("role", headerNotice ? "alert" : "status");
      autosaveStatus.title = headerNotice || savedStatusText;
    }
    function setSaveStatus(text) {
      savedStatusText = text;
      renderHeaderStatus();
    }
    function clearNotice() {
      headerNotice = "";
      renderHeaderStatus();
    }
    promptDetails.querySelector(".composer-autosave-status")?.remove();
    promptDetails
      .querySelector(".prompt-details-heading h3")
      .after(autosaveStatus);
    promptDetails.querySelector(".reader-draft-save")?.remove();
    if (options.manualSave) {
      const confirm = document.createElement("button");
      confirm.type = "button";
      confirm.className = "secondary reader-draft-save";
      confirm.textContent = editingRow ? "保存修改" : "保存到提示词库";
      confirm.onclick = async () => {
        confirm.disabled = true;
        try {
          if (pending) {
            setSaveStatus("请等待当前操作完成");
            return;
          }
          promptCollection.rows = await api("/api/prompts");
          await autoSave(true);
        } catch (error) {
          setSaveStatus("未保存：" + error.message);
        } finally {
          confirm.disabled = false;
        }
      };
      autosaveStatus.after(confirm);
    }
    function snapshot() {
      return {
        content_rating: currentRating,
        card_summary: cardSummary,
        module_summaries: { ...moduleSummaries },
        title: title.value.trim(),
        prompt: preview.value,
        negative_prompt: negative.value,
        tags: [
          ...new Set(
            tags.value
              .split(/[,，;；\n]/)
              .map((t) => t.trim())
              .filter(Boolean),
          ),
        ],
        cover_id: coverEditor.value(),
        recommended_ratio: coverEditor.ratio(),
        source_url: source.value.trim(),
      };
    }
    lastSaved = options.manualSave
      ? ""
      : JSON.stringify({ ...snapshot(), prompt: draft });
    function scheduleSave() {
      clearTimeout(autosaveTimer);
      if (options.manualSave) {
        setSaveStatus(
          JSON.stringify(snapshot()) === lastSaved ? "已保存" : "待确认保存",
        );
        return;
      }
      if (JSON.stringify(snapshot()) === lastSaved) {
        setSaveStatus(editingRow ? "已自动保存" : "");
        return;
      }
      setSaveStatus("待保存…");
      autosaveTimer = setTimeout(autoSave, 650);
    }
    async function autoSave(force = false) {
      clearTimeout(autosaveTimer);
      if (options.manualSave && force !== true) return;
      if (autosaving) {
        saveAgain = true;
        return;
      }
      if (pending) {
        autosaveTimer = setTimeout(autoSave, 500);
        return;
      }
      const data = snapshot(),
        signature = JSON.stringify(data);
      if (signature === lastSaved) {
        setSaveStatus(
          editingRow ? (options.manualSave ? "已保存" : "已自动保存") : "",
        );
        return;
      }
      if (!data.prompt.trim()) {
        setSaveStatus("正文为空，尚未保存");
        return;
      }
      if (!data.title) {
        setSaveStatus("填写标题或通过对话生成标题后自动保存");
        return;
      }
      if (data.source_url) {
        try {
          const url = new URL(data.source_url);
          if (
            !["http:", "https:"].includes(url.protocol) ||
            !url.hostname ||
            url.username ||
            url.password ||
            /\s/.test(data.source_url)
          )
            throw Error();
        } catch {
          setSaveStatus("未保存：来源链接无效");
          return;
        }
      }
      autosaving = true;
      setSaveStatus("保存中…");
      try {
        const previous = editingRow;
        const current = previous
          ? promptCollection.rows.find((p) => p.id === previous.id)
          : null;
        if (previous && !current) throw Error("原卡片已删除，无法保存");
        let name = data.title,
          n = 2;
        while (
          promptCollection.rows.some(
            (p) => p.id !== current?.id && p.title === name,
          )
        )
          name = data.title + "（" + n++ + "）";
        const updated = {
          ...(current || {}),
          ...data,
          title: name,
          mode: current?.mode || "01_text_to_image",
        };
        await persistPrompts(
          current
            ? promptCollection.rows.map((p) =>
                p.id === current.id ? updated : p,
              )
            : [...promptCollection.rows, updated],
        );
        editingRow = promptCollection.rows.find((p) =>
          current
            ? p.id === current.id
            : p.title === name && p.prompt === data.prompt,
        );
        if (!editingRow) throw Error("未能确认保存结果");
        if (title.value.trim() === data.title) title.value = name;
        lastSaved = JSON.stringify({ ...data, title: name });
        if (previous) window.promptSelection?.update(previous, editingRow);
        setSaveStatus(options.manualSave ? "已保存" : "已自动保存");
        if (options.manualSave && window.parent !== window)
          window.parent.postMessage(
            { type: "reader-draft-saved", row: editingRow },
            location.origin,
          );
      } catch (e) {
        setSaveStatus("未保存：" + e.message);
      } finally {
        autosaving = false;
        if (
          saveAgain ||
          (JSON.stringify(snapshot()) !== signature &&
            JSON.stringify(snapshot()) !== lastSaved)
        ) {
          saveAgain = false;
          scheduleSave();
        }
      }
    }
    creator.addEventListener("input", (e) => {
      clearNotice();
      if (e.target !== request) scheduleSave();
    });
    coverEditor.element.addEventListener("coverchange", scheduleSave);
    promptDetails.addEventListener(
      "close",
      () => {
        clearTimeout(autosaveTimer);
        autoSave();
      },
      { once: true },
    );
    apply.onclick = () => {
      const row = {
        ...(editingRow || {}),
        cover_id: coverEditor.value(),
        recommended_ratio: coverEditor.ratio(),
        title: title.value.trim() || "未命名提示词",
        prompt: draft,
        negative_prompt: negative.value,
        tags: tags.value
          .split(/[,，;；\n]/)
          .map((t) => t.trim())
          .filter(Boolean),
      };
      if (window.promptSelection) window.promptSelection.apply(row);
      else {
        const field = document.getElementById("prompt");
        field.value = draft;
        field.dispatchEvent(new Event("input", { bubbles: true }));
      }
      promptDetails.close();
      promptStatus.textContent = "已填入当前提示词";
    };
    const layout = document.createElement("div");
    layout.className = "composer-columns";
    const meta = document.createElement("aside");
    meta.className = "composer-meta";
    sourceLabel.classList.add("composer-source");
    tags.placeholder = "人像，海滩，写真";
    const tagHost = tags.closest("label");
    tagHost.classList.add("composer-tag-field");
    const tagMenu = document.createElement("div");
    tagMenu.className = "composer-tag-suggestions";
    tagMenu.id = "composer-tag-suggestions";
    tagMenu.setAttribute("role", "listbox");
    tagMenu.setAttribute("aria-label", "已有标签");
    tagMenu.hidden = true;
    tagHost.append(tagMenu);
    tags.setAttribute("role", "combobox");
    tags.setAttribute("aria-autocomplete", "list");
    tags.setAttribute("aria-controls", tagMenu.id);
    tags.setAttribute("aria-expanded", "false");
    tags.autocomplete = "off";
    let tagOptions = [],
      tagActive = -1;
    function tagToken() {
      const value = tags.value,
        pos = tags.selectionStart ?? value.length;
      let start = pos,
        end = pos;
      while (start > 0 && !/[,，;；\n]/.test(value[start - 1])) start--;
      while (end < value.length && !/[,，;；\n]/.test(value[end])) end++;
      return {
        start,
        end,
        query: value.slice(start, end).trim().toLocaleLowerCase(),
        value,
      };
    }
    function closeTags() {
      tagMenu.hidden = true;
      tags.setAttribute("aria-expanded", "false");
      tags.removeAttribute("aria-activedescendant");
      tagActive = -1;
    }
    function activateTag(index) {
      tagActive = index;
      [...tagMenu.children].forEach((option, i) =>
        option.setAttribute("aria-selected", String(i === index)),
      );
      if (index >= 0) {
        tags.setAttribute("aria-activedescendant", tagMenu.children[index].id);
        tagMenu.children[index].scrollIntoView({ block: "nearest" });
      } else tags.removeAttribute("aria-activedescendant");
    }
    function chooseTag(value) {
      const t = tagToken();
      tags.value = t.value.slice(0, t.start) + value + t.value.slice(t.end);
      const caret = t.start + value.length;
      tags.focus();
      tags.setSelectionRange(caret, caret);
      tags.dispatchEvent(new Event("input", { bubbles: true }));
      closeTags();
    }
    function suggestTags() {
      if (tags.disabled) return closeTags();
      const t = tagToken();
      const used = new Set(
        t.value.split(/[,，;；\n]/).map((x) => x.trim().toLocaleLowerCase()),
      );
      const counts = new Map();
      for (const row of promptCollection.rows)
        for (const value of window.promptRatings.normalTags(row)) {
          const clean = value.trim();
          if (clean) counts.set(clean, (counts.get(clean) || 0) + 1);
        }
      tagOptions = [...counts.keys()]
        .filter(
          (value) =>
            !used.has(value.toLocaleLowerCase()) &&
            value.toLocaleLowerCase().includes(t.query),
        )
        .sort(
          (a, b) =>
            Number(b.toLocaleLowerCase().startsWith(t.query)) -
              Number(a.toLocaleLowerCase().startsWith(t.query)) ||
            counts.get(b) - counts.get(a) ||
            a.localeCompare(b, "zh-CN"),
        )
        .slice(0, 10);
      tagMenu.replaceChildren();
      tagActive = -1;
      tags.removeAttribute("aria-activedescendant");
      for (const [index, value] of tagOptions.entries()) {
        const option = document.createElement("div");
        option.id = "composer-tag-option-" + index;
        option.setAttribute("role", "option");
        option.setAttribute("aria-selected", "false");
        option.textContent = value;
        option.addEventListener("mousedown", (e) => e.preventDefault());
        option.onclick = () => chooseTag(value);
        tagMenu.append(option);
      }
      tagMenu.hidden = !tagOptions.length;
      tags.setAttribute("aria-expanded", String(!!tagOptions.length));
    }
    tags.addEventListener("focus", suggestTags);
    tags.addEventListener("input", suggestTags);
    tags.addEventListener("click", suggestTags);
    tags.addEventListener("blur", closeTags);
    tags.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !tagMenu.hidden) {
        e.preventDefault();
        e.stopPropagation();
        closeTags();
        return;
      }
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        if (tagMenu.hidden) suggestTags();
        if (!tagOptions.length) return;
        e.preventDefault();
        activateTag(
          (tagActive +
            (e.key === "ArrowDown" ? 1 : tagActive < 0 ? 0 : -1) +
            tagOptions.length) %
            tagOptions.length,
        );
      } else if (
        e.key === "Enter" &&
        !e.isComposing &&
        !tagMenu.hidden &&
        tagOptions.length
      ) {
        e.preventDefault();
        chooseTag(tagOptions[Math.max(0, tagActive)]);
      } else if (e.key === "Tab") closeTags();
    });

    const cardSummaryLabel = document.createElement("label");
    cardSummaryLabel.className = "composer-card-summary";
    cardSummaryLabel.textContent = "卡片摘要";
    const cardSummaryInput = document.createElement("textarea");
    cardSummaryInput.setAttribute("aria-label", "卡片摘要");
    cardSummaryInput.maxLength = 30;
    cardSummaryInput.rows = 2;
    cardSummaryInput.placeholder = "填写卡片摘要，最多30字";
    cardSummaryInput.value = cardSummary;
    cardSummaryInput.addEventListener("input", () => {
      cardSummary = cardSummaryInput.value;
      fitCardSummary();
    });
    cardSummaryLabel.append(cardSummaryInput);
    meta.setAttribute("aria-label", "提示词资料");
    meta.append(
      coverEditor.element,
      cardSummaryLabel,
      tags.closest("label"),
      sourceLabel,
    );
    function fitCardSummary() {
      cardSummaryInput.style.height = "0px";
      cardSummaryInput.style.height = cardSummaryInput.scrollHeight + 2 + "px";
    }
    const summaryResizeObserver = new ResizeObserver(() => {
      const width = cardSummaryInput.clientWidth;
      if (width !== summaryResizeObserver.lastWidth) {
        summaryResizeObserver.lastWidth = width;
        fitCardSummary();
      }
    });
    summaryResizeObserver.observe(cardSummaryInput);
    promptDetails.addEventListener(
      "close",
      () => summaryResizeObserver.disconnect(),
      { once: true },
    );
    const ratingField = document.createElement("div");
    ratingField.className = "composer-rating-field";
    const ratingLabel = document.createElement("label");
    ratingLabel.htmlFor = "composer-rating";
    ratingLabel.textContent = "内容分级";
    const rating = document.createElement("select");
    rating.id = ratingLabel.htmlFor;
    rating.setAttribute("aria-label", ratingLabel.textContent);
    const unset = new Option("未分级", "");
    unset.disabled = true;
    rating.add(unset);
    for (const [level, label] of Object.entries(window.promptRatings.labels))
      rating.add(new Option(label, level));
    function syncRating() {
      rating.value = currentRating?.level || "";
    }
    syncRating();
    rating.onchange = () => {
      currentRating = { level: rating.value, source: "manual", reason: "手动设置" };
      scheduleSave();
    };
    ratingField.append(ratingLabel, rating);
    const coverFacts = window.LuminaUI.coverParameters();
    meta.append(ratingField, coverFacts.element);
    const showCoverFacts = () => coverFacts.show(coverEditor.value());
    showCoverFacts();
    coverEditor.element.addEventListener("coverchange", showCoverFacts);
    const editorPanel = document.createElement("section");
    editorPanel.className = "composer-editor";
    const documentHeading = document.createElement("div");
    documentHeading.className = "composer-document-heading";
    const titleLabel = title.closest("label");
    titleLabel.firstChild.textContent = "标题";
    title.setAttribute("aria-label", "提示词标题");
    for (const container of [titleLabel, tagHost, sourceLabel, cardSummaryLabel, ratingField]) {
      container.classList.add("composer-inset-field");
    }
    documentHeading.append(titleLabel);
    title.placeholder = "";
    const tools = creator.querySelector(".draft-tools");
    upload.remove();
    reference.remove();
    file.remove();
    formatButton.remove();
    preview.closest("label").firstChild.textContent = "";
    preview.setAttribute("aria-label", "当前提示词");
    preview.placeholder = "输入或粘贴提示词…";
    const chat = document.createElement("div");
    chat.className = "composer-chat";
    const chatLabel = document.createElement("label");
    chatLabel.textContent = "";
    chatLabel.hidden = true;
    request.id = "composer-chat-request";
    chatLabel.htmlFor = request.id;
    request.hidden = false;
    send.hidden = false;
    send.textContent = "发送";
    send.disabled = true;
    request.placeholder = "描述你想调整的内容…";
    request.setAttribute("aria-label", "提示词修改要求或原始提示词");
    request.oninput = () => {
      clearNotice();
      send.disabled = pending || !request.value.trim();
    };
    function updateNotice(message) {
      headerNotice = message;
      renderHeaderStatus();
    }
    const shortcuts = document.createElement("div");
    shortcuts.className = "composer-chat-shortcuts";
    for (const [label, task] of [
      ["整理", "format"],
      ["更新", "update"],
    ]) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "composer-shortcut-icon ui-icon-button";
      button.setAttribute("aria-label", label);
      const icon =
        '<svg viewBox="0 0 24 24" aria-hidden="true">' +
        (task === "format"
          ? '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 9v12M9 15h12"/>'
          : '<path d="M20 7v5h-5M4 17v-5h5M6.1 6.1A8 8 0 0 1 20 12M4 12a8 8 0 0 0 13.9 5.9"/>') +
        "</svg>";
      button.innerHTML = icon;
      button.title =
        label === "整理"
          ? "整理正面提示词"
          : "更新标题、摘要、小摘要及分级";
      shortcuts.append(button);
      button.onclick = () => runPE(task, button);
    }
    async function runPE(task, button) {
      if (pending) return;
      const previousDraft = draft,
        original =
          task === "format"
            ? draft.trim()
              ? draft
              : request.value.trim()
            : draft,
        before = snapshot(),
        instruction = request.value.trim();
      clearNotice();
      if (!original.trim()) {
        updateNotice("请先输入当前提示词");
        return;
      }
      busy(true);
      for (const b of shortcuts.children) b.disabled = true;
      button.classList.add("is-updating");
      button.setAttribute("aria-busy", "true");
      try {
        const result = await api("/api/enhance-prompt", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            task,
            prompt: task === "modify" && !/^\s*\[[^\]\n]+\]\s*$/m.test(original)
              ? "[Essential Constraints]\n" + original : original,
            ...(task === "modify"
              ? { instruction, current_rating: currentRating }
              : {}),
          }),
        });
        if (JSON.stringify(snapshot()) !== JSON.stringify(before))
          throw Error("内容已变化，请重新操作");
        versions.push({
          prompt: previousDraft,
          title: title.value,
          metadata: {
            card_summary: cardSummary,
            module_summaries: { ...moduleSummaries },
            content_rating: currentRating ? { ...currentRating } : null,
            tags: tags.value,
          },
        });
        if (task !== "update") {
          if (result.content_rating) {
            currentRating = result.content_rating;
            syncRating();
          }
          draft = result.prompt.replace(/^\[[^\]\r\n]+\][ \t]*\r?\n/gm, "").replace(/\n{3,}/g, "\n\n").trim();
          if (task === "modify" || !previousDraft.trim()) request.value = "";
          renderDraft();
        } else {
          title.value = result.title;
          cardSummary = result.card_summary;
          cardSummaryInput.value = cardSummary;
          moduleSummaries = result.module_summaries;
          currentRating = result.content_rating;
          fitCardSummary();
          syncRating();
        }
        scheduleSave();
        if (task === "format" && draft === original)
          updateNotice("正文无需调整");
      } catch (error) {
        updateNotice(
          error.message.includes("已保留")
            ? error.message
            : error.message + "；原内容已保留",
        );
      } finally {
        busy(false);
        button.classList.remove("is-updating");
        button.removeAttribute("aria-busy");
        send.disabled = !request.value.trim();
        for (const b of shortcuts.children) b.disabled = false;
      }
    }
    undo.classList.add("ui-icon-button");
    undo.textContent = "";
    undo.title = "撤回上一步";
    undo.setAttribute("aria-label", "撤回上一步");
    undo.innerHTML =
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5 4 10l5 5M4 10h10a6 6 0 0 1 0 12"/></svg>';
    send.onclick = () => {
      if (pending || !request.value.trim()) return;
      runPE(draft.trim() ? "modify" : "format", send);
    };
    request.onkeydown = (e) => {
      if (e.key === "Enter" && (e.ctrlKey || e.metaKey) && !e.isComposing) {
        e.preventDefault();
        send.click();
      }
    };
    tools.append(undo, send);
    const inputBox = document.createElement("div");
    inputBox.className = "composer-input-box";
    const inputBar = document.createElement("div");
    inputBar.className = "composer-input-bar";
    inputBar.append(shortcuts, tools);
    const expandInput = document.createElement("button");
    expandInput.type = "button";
    expandInput.className = "composer-input-expand ui-icon-button";
    expandInput.setAttribute("aria-controls", request.id);
    let inputExpanded = false;
    function syncInputExpand() {
      inputBox.classList.toggle("is-expanded", inputExpanded);
      const label = inputExpanded ? "收起输入框" : "展开输入框";
      expandInput.title = label;
      expandInput.setAttribute("aria-label", label);
      expandInput.setAttribute("aria-expanded", String(inputExpanded));
      expandInput.innerHTML =
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' +
        (inputExpanded ? "M4 9h5V4M20 15h-5v5" : "M14 4h6v6M10 20H4v-6") +
        '"/></svg>';
    }
    expandInput.onclick = () => {
      inputExpanded = !inputExpanded;
      syncInputExpand();
    };
    syncInputExpand();
    inputBox.append(request, expandInput, inputBar);
    chat.append(chatLabel, inputBox);
    const fields = document.createElement("div");
    fields.className = "composer-prompt-fields";
    for (const [field, name] of [[preview, "正面提示词"], [negative, "负面提示词"]]) {
      const label = document.createElement("label");
      label.className = "composer-inset-field";
      label.textContent = name;
      field.setAttribute("aria-label", name);
      label.append(field);
      fields.append(label);
    }
    editorPanel.append(documentHeading, fields, chat);
    layout.append(editorPanel, meta);
    creator.replaceChildren(layout);
    renderDraft();
    promptDetails.showModal();
    fitCardSummary();
    preview.focus({ preventScroll: true });
  };
}
