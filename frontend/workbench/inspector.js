(() => {
  const form = document.getElementById("form");
  const fields = new Map(
    [...document.querySelectorAll("[id]")].map((el) => [el.id, el]),
  );
  const byId = (id) => document.getElementById(id) || fields.get(id);
  const copy = {
    "01_text_to_image": {
      title: "图片生成",
      intro: "用一句话描述你想要的画面，就可以开始。",
      prompt: "你想生成什么？",
      placeholder: "描述想生成的画面…",
      help: "说清楚画面里有什么、在什么地方即可。",

      examples: [
        ["橘猫照片", "一只橘猫坐在窗边，午后的阳光照进来，像真实照片一样。"],
        [
          "产品展示",
          "一瓶香水放在浅色石台上，背景简洁，柔和的灯光，适合商品展示。",
        ],
      ],
    },
    "02_character_consistency": {
      title: "参考图片，创作新画面",
      intro: "最多三张参考图，分别说明想参考什么。",
      image: "上传一张人物照片",
      imageHelp: "选一张脸部清楚的照片，正面或半侧面都可以。",
      prompt: "你想生成什么？",
      placeholder:
        "描述想参考的内容…",
      help: "例如：图1的人物采用图2的姿势，置于图3的场景中。",

      examples: [
        ["咖啡馆", "让照片里的人穿着白色衬衫，坐在咖啡馆的窗边。"],
        ["海边散步", "让照片里的人穿着休闲服，在傍晚的海边散步。"],
      ],
    },
    "03_image_edit": {
      title: "告诉我们怎么改图",
      intro: "上传图片，说出要改的地方，其余设置可以不管。",
      image: "",
      imageHelp: "上传 JPG、PNG 或 WebP 图片，最大 30 MB。",
      prompt: "你想怎么修改这张图？",
      placeholder: "例如：把背景换成海边，人物和衣服保持原样。",
      help: "一次说清楚要改什么、哪些内容希望保留。",

      examples: [
        ["换背景", "把背景换成海边，主体保持原样。"],
        ["换颜色", "把主体的颜色改成蓝色，其他内容尽量保持原样。"],
      ],
    },
    "04_upscale": {
      title: "让图片更清晰",
      intro: "上传图片，选择放大程度，就可以开始。",
      image: "",
      imageHelp: "",

    },
  };
  const intro = document.createElement("div");
  intro.className = "simple-intro";
  intro.innerHTML = '<h2 id="simple-title"></h2><p id="simple-intro"></p>';
  const basic = document.createElement("div");
  basic.className = "simple-fields";
  for (const id of [
    "image-references-field",
    "image-field",
    "prompt-field",
    "ratio-field",
    "scale-field",
  ])
    basic.append(byId(id));
  const examples = document.createElement("div");
  examples.className = "simple-examples";
  examples.setAttribute("aria-label", "填写示例");
  byId("prompt-field").append(examples);
  const advanced = document.createElement("section");
  advanced.id = "simple-advanced";
  advanced.className = "simple-advanced";
  const summary = document.createElement("div");
  summary.className = "step-label advanced-heading";
  summary.dataset.step = "4";
  summary.textContent = "更多选项（可选）";
  advanced.append(summary);
  const advancedHelp = document.createElement("p");
  advancedHelp.className = "help";
  advancedHelp.textContent =
    "默认设置已选好。只有需要特别调整时，才用下面的选项。";
  advanced.append(advancedHelp);
  for (const id of [
    "quality-field",
    "upscale-model-field",
    "region-field",
    "identity-options",
    "references-field",
    "local-options",
    "seed-field",
    "memory-field",
    "model-help",
  ])
    advanced.append(byId(id));
  form.replaceChildren(intro, basic, advanced, byId("error"));
  const modelField = document.createElement("div");
  modelField.className = "field model-field";
  modelField.innerHTML =
    '<label for="generation-model">模型</label><select id="generation-model"><option value="moss_sft">Moody Moss Mix V6 · FP8</option><option value="cutie">Moody Krea2 Cutie Mix V6 NVFP4</option></select>';
  basic.append(modelField);
  basic.prepend(modelField);
  window.dispatchEvent(
    new CustomEvent("creative-select-added", {
      detail: byId("generation-model"),
    }),
  );
  const mossFlowField = document.createElement("div");
  mossFlowField.className = "field workflow-field";
  mossFlowField.innerHTML =
    '<label for="moss-flow">工作流</label><select id="moss-flow"><option value="moss_sft">Moody Moss 4K HD · Spectrum</option><option value="spectrum_moss_cutie">Moody Moss to Krea2 · Spectrum</option><option value="spectrum_cutie_moss">Moody Krea2 to Moss · Spectrum</option></select><p class="help" hidden>Moss 25 步 / CFG 2.5；放大 1.5 倍，Cutie 8 步 / CFG 1，重绘强度 0.4。</p>';
  modelField.after(mossFlowField);
  window.dispatchEvent(
    new CustomEvent("creative-select-added", { detail: byId("moss-flow") }),
  );
  const mossUpscaleField = document.createElement("div");
  mossUpscaleField.className = "field workflow-field";
  mossUpscaleField.innerHTML = '<label for="moss-upscale">超分辨率</label><select id="moss-upscale"><option value="no">否</option><option value="yes">是</option></select>';
  mossFlowField.after(mossUpscaleField);
  window.dispatchEvent(new CustomEvent("creative-select-added", { detail: byId("moss-upscale") }));
  function syncMossFlow() {
    form.classList.toggle(
      "qwen-turbo-text",
      mode === "01_text_to_image" &&
        byId("generation-model").value === "qwen21_turbo",
    );
    mossFlowField.hidden =
      mode !== "01_text_to_image" ||
      byId("generation-model").value !== "moss_sft";
    const fixed =
      !mossFlowField.hidden &&
      ["spectrum_moss_cutie", "spectrum_cutie_moss"].includes(byId("moss-flow").value);
    mossUpscaleField.hidden = mossFlowField.hidden || fixed;
    mossFlowField.querySelector("p").textContent = byId("moss-flow").value === "spectrum_cutie_moss"
      ? "Cutie 8 步 / CFG 1；放大 1.5 倍，Moss 25 步 / CFG 2.5，重绘强度 0.4。"
      : "Moss 25 步 / CFG 2.5；放大 1.5 倍，Cutie 8 步 / CFG 1，重绘强度 0.4。";
    mossFlowField.querySelector("p").hidden = !fixed;
    form.classList.toggle("spectrum-cutie", fixed);
  }
  byId("moss-flow").onchange = syncMossFlow;
  byId("generation-model").addEventListener("change", syncMossFlow);
  window.addEventListener("creative-mode-change", syncMossFlow);
  syncMossFlow();

  const workflowField = document.createElement("div");
  workflowField.className = "field workflow-field";
  workflowField.innerHTML =
    '<label for="generation-workflow">工作流</label><select id="generation-workflow"><option value="moody_krea2_simple">Moody Krea2 Simple</option></select><p class="help" id="generation-workflow-help"></p>';
  modelField.after(workflowField);
  const redrawControls = document.createElement("div");
  redrawControls.className = "field";
  redrawControls.hidden = true;
  redrawControls.innerHTML =
    '<label for="redraw-creativity">变化程度</label><input id="redraw-creativity" type="range" min="1" max="100" value="49"><p class="help" id="redraw-creativity-help">49</p>';
  workflowField.after(redrawControls);
  byId("redraw-creativity").addEventListener("input", () => {
    byId("redraw-creativity-help").textContent =
      byId("redraw-creativity").value;
    if (!redrawControls.hidden)
      byId("generation-steps").value =
        Number(byId("redraw-creativity").value) <= 50 ? 7 : 9;
  });
  byId("generation-model").addEventListener("change", renderImageReferences);

  window.dispatchEvent(
    new CustomEvent("creative-select-added", {
      detail: byId("generation-workflow"),
    }),
  );
  const editModelField = document.createElement("div");
  editModelField.className = "field";
  editModelField.hidden = true;
  editModelField.innerHTML =
    '<label for="edit-model">编辑模型</label><select id="edit-model"><option value="qwen">Qwen · Image 2.1</option></select><p class="help" id="edit-model-help"></p>';
  basic.prepend(editModelField);
  window.dispatchEvent(
    new CustomEvent("creative-select-added", { detail: byId("edit-model") }),
  );
  function updateEditModelHelp() {
    const task = byId("edit-task")?.value;
    byId("edit-model-help").textContent =
      byId("edit-model").value === "ray"
        ? task === "outpaint"
          ? "Ray Qwen 2.1 + 专用扩图 LoRA · 25 步 / CFG 2 · Euler A"
          : task === "face"
            ? "Ray Qwen + BFS Head · 局部换脸实验，身份相似度尚未稳定。"
            : ["head", "body"].includes(task)
              ? "Ray Qwen + BFS 专用 LoRA · 可选局部裁剪回贴。"
              : "Ray Qwen 2.1 · 25 步 / CFG 2 · Euler A"
        : byId("edit-model").value === "qwen"
          ? task === "outpaint"
            ? "Qwen 2.1 + 专用扩图 LoRA · 30 步 / CFG 1"
            : task === "face"
              ? "Qwen + BFS Head · 局部换脸实验，身份相似度尚未稳定。"
              : ["head", "body"].includes(task)
                ? "Qwen + BFS 专用 LoRA · 可涂抹选区后局部替换。"
                : task === "local"
                  ? "Qwen 高分局部 · 裁剪生成后回贴，选区外保留原图。"
                  : "Qwen 2.1 · 30 步 / CFG 1 · 图1为原图，图2为参考。"
          : "";
  }
  byId("edit-model").addEventListener("change", updateEditModelHelp);
  updateEditModelHelp();
  const samplingFields = document.createElement("section");
  samplingFields.className = "sampling-fields";
  samplingFields.setAttribute("aria-label", "采样参数");
  const stepsField = document.createElement("div");
  stepsField.className = "field";
  stepsField.innerHTML =
    '<label for="generation-steps">采样步数</label><input id="generation-steps" type="number" min="1" max="100" step="1" value="8"><p class="help">更多步数会增加耗时，但不一定更好。</p>';
  const cfgField = document.createElement("div");
  cfgField.className = "field";
  cfgField.innerHTML =
    '<label for="generation-cfg">CFG</label><input id="generation-cfg" type="number" min="0" max="30" step="0.1" value="1"><p class="help">控制提示词服从程度；不同模型的合适范围不同。</p>';
  const samplerField = document.createElement("div");
  samplerField.className = "field sampling-wide";
  samplerField.innerHTML =
    '<label for="generation-sampler">采样器</label><select id="generation-sampler"><option value="euler">Euler · 基础稳定</option><option value="euler_ancestral">Euler Ancestral · 细节更活跃</option><option value="dpmpp_2m">DPM++ 2M · 高质量稳定</option><option value="dpmpp_2m_sde">DPM++ 2M SDE · 自然细节</option><option value="dpmpp_sde">DPM++ SDE · 柔和细腻</option><option value="er_sde">ER SDE</option></select>';
  const schedulerField = document.createElement("div");
  schedulerField.className = "field sampling-wide";
  schedulerField.innerHTML =
    '<label for="generation-scheduler">调度器</label><select id="generation-scheduler"><option value="simple">Simple · Turbo 常用</option><option value="normal">Normal · 标准通用</option><option value="karras">Karras · 强化细节</option><option value="beta">Beta · 平衡自然</option></select>';
  const samplingRecommendation = document.createElement("p");
  samplingRecommendation.className = "help";
  samplingRecommendation.id = "sampling-recommendation";
  const resetSampling = document.createElement("button");
  resetSampling.type = "button";
  resetSampling.className = "secondary";
  resetSampling.textContent = "恢复默认";
  resetSampling.title = "恢复当前模型推荐设置";
  samplingFields.append(
    stepsField,
    cfgField,
    samplerField,
    schedulerField,
    byId("seed-field"),
    samplingRecommendation,
    resetSampling,
  );
  advancedHelp.after(samplingFields);
  window.dispatchEvent(
    new CustomEvent("creative-select-added", {
      detail: byId("generation-sampler"),
    }),
  );
  window.dispatchEvent(
    new CustomEvent("creative-select-added", {
      detail: byId("generation-scheduler"),
    }),
  );
  const samplingProfiles = {
    qwen21_turbo: {
      steps: 8,
      cfg: 1,
      sampler: "euler",
      scheduler: "simple",
      label: "Turbo · 固定 8 步",
    },
    moss_sft: {
      steps: 18,
      cfg: 3,
      sampler: "er_sde",
      scheduler: "simple",
      label: "Moody Moss 推荐",
    },
    cutie: {
      steps: 8,
      cfg: 1,
      sampler: "euler_ancestral",
      scheduler: "beta",
      label: "Krea2 推荐",
    },
    mix_v8: {
      steps: 8,
      cfg: 1,
      sampler: "euler_ancestral",
      scheduler: "beta",
      label: "Krea2 推荐",
    },
    pro_mix: {
      steps: 9,
      cfg: 1,
      sampler: "dpmpp_2m_sde",
      scheduler: "beta",
      label: "Moody Pro Mix 推荐",
    },
    qwen: {
      steps: 30,
      cfg: 1,
      sampler: "euler",
      scheduler: "simple",
      label: "Qwen 推荐",
    },
    ray: {
      steps: 25,
      cfg: 2,
      sampler: "euler_ancestral",
      scheduler: "simple",
      label: "Ray Qwen 推荐",
    },
  };
  function activeSamplingProfile() {
    if (mode === "03_image_edit" && byId("edit-model").value === "ray")
      return {
        steps: 25,
        cfg: 2,
        sampler: "euler_ancestral",
        scheduler: "simple",
        label: "Ray Qwen 编辑推荐",
      };
    if (mode === "03_image_edit" && byId("edit-model").value === "qwen")
      return {
        steps: 30,
        cfg: 1,
        sampler: "euler",
        scheduler: "simple",
        label: "Qwen 编辑推荐",
      };
    if (mode === "03_image_edit")
      return {
        steps: 10,
        cfg: 1,
        sampler: "euler",
        scheduler: "simple",
        label: "Krea2 编辑推荐",
      };
    const key = isZitRedraw()
      ? "pro_mix"
      : mode === "03_image_edit"
        ? byId("edit-model").value
        : mode === "01_text_to_image"
          ? byId("generation-model").value
          : "qwen";
    return samplingProfiles[key] || samplingProfiles.qwen;
  }
  function applyRecommendedSampling() {
    const p = activeSamplingProfile();
    byId("generation-steps").value = p.steps;
    byId("generation-cfg").value = p.cfg;
    byId("generation-sampler").value = p.sampler;
    byId("generation-scheduler").value = p.scheduler;
    byId("generation-sampler").dispatchEvent(
      new Event("change", { bubbles: true }),
    );
    byId("generation-scheduler").dispatchEvent(
      new Event("change", { bubbles: true }),
    );
    samplingRecommendation.textContent =
      p.label +
      "：" +
      p.steps +
      " 步 · CFG " +
      p.cfg +
      " · " +
      byId("generation-sampler").selectedOptions[0].textContent +
      " · " +
      byId("generation-scheduler").selectedOptions[0].textContent;
  }
  resetSampling.onclick = applyRecommendedSampling;
  byId("generation-model").addEventListener("change", applyRecommendedSampling);
  byId("edit-model").addEventListener("change", applyRecommendedSampling);
  window.addEventListener("creative-mode-change", applyRecommendedSampling);
  applyRecommendedSampling();

  const resolutionField = document.createElement("div");
  resolutionField.className = "field";
  resolutionField.innerHTML =
    '<label for="image-resolution">分辨率</label><select id="image-resolution"><option value="low">低</option><option value="medium" selected>中</option><option value="high">高</option></select><p class="help" id="resolution-help"></p>';
  byId("ratio-field").after(resolutionField);
  const outputSettings = document.createElement("section");
  outputSettings.className = "output-settings";
  const outputHeading = document.createElement("div");
  outputHeading.className = "step-label output-heading";
  outputHeading.textContent = "图片输出";
  const outputGrid = document.createElement("div");
  outputGrid.className = "output-settings-grid";
  byId("ratio-field").before(outputSettings);
  outputSettings.append(outputHeading, outputGrid);
  outputGrid.append(byId("ratio-field"), resolutionField);
  const ratioControlLabel = byId("ratio-field").querySelector("label");
  ratioControlLabel.className = "";
  ratioControlLabel.removeAttribute("data-step");
  ratioControlLabel.textContent = "图片比例";
  window.dispatchEvent(
    new CustomEvent("creative-select-added", {
      detail: byId("image-resolution"),
    }),
  );
  const resolutionSizes = {
    low: {
      "3:4": [576, 768],
      "4:3": [768, 576],
      "1:1": [768, 768],
      "9:16": [576, 1024],
      "16:9": [1024, 576],
      "2:3": [512, 768],
      "3:2": [768, 512],
      "9:21": [384, 896],
      "21:9": [896, 384],
    },
    medium: {
      "3:4": [768, 1024],
      "4:3": [1024, 768],
      "1:1": [1024, 1024],
      "9:16": [720, 1280],
      "16:9": [1280, 720],
      "2:3": [768, 1152],
      "3:2": [1152, 768],
      "9:21": [480, 1120],
      "21:9": [1120, 480],
    },
    high: {
      "3:4": [1152, 1536],
      "4:3": [1536, 1152],
      "1:1": [1536, 1536],
      "9:16": [864, 1536],
      "16:9": [1536, 864],
      "2:3": [1024, 1536],
      "3:2": [1536, 1024],
      "9:21": [672, 1568],
      "21:9": [1568, 672],
    },
  };
  function updateResolution() {
    const select = byId("image-resolution"),
      labels = { low: "低", medium: "中", high: "高" };
    let changed = false;
    for (const option of select.options) {
      const size = resolutionSizes[option.value][byId("ratio").value];
      const followsOriginal =
        isZitRedraw() ||
        (mode === "01_text_to_image" &&
          ((["cutie", "mix_v8"].includes(byId("generation-model").value) &&
            byId("generation-workflow").value === "moody_krea2_i2i_4khd") ||
            (byId("generation-model").value === "pro_mix" &&
              imageReferences.length)));
      const text = followsOriginal
        ? labels[option.value] +
          " · 基础长边 " +
          { low: 768, medium: 1024, high: 1536 }[option.value]
        : labels[option.value] + " · " + size.join(" × ");
      if (option.textContent !== text) {
        option.textContent = text;
        changed = true;
      }
    }
    byId("resolution-help").hidden = true;
    if (changed) select.dispatchEvent(new Event("change", { bubbles: true }));
  }
  byId("image-resolution").addEventListener("change", updateResolution);
  byId("ratio").addEventListener("change", updateResolution);
  updateResolution();
  const kreaSimpleField = document.createElement("div");
  kreaSimpleField.className = "field krea-simple-field";
  kreaSimpleField.innerHTML =
    '<label for="krea-simple-mode">处理方式</label><select id="krea-simple-mode"><option value="standard">快速生成 · 8 步</option><option value="refine">高清细化 · 推荐</option><option value="upscale">生成并放大 · 4×</option></select><p class="help" id="krea-simple-help"></p>';
  outputGrid.append(kreaSimpleField);
  window.dispatchEvent(
    new CustomEvent("creative-select-added", {
      detail: byId("krea-simple-mode"),
    }),
  );
  const refineControls = document.createElement("div");
  refineControls.className = "refine-controls";
  refineControls.innerHTML =
    '<div class="field"><label for="refine-scale">细化倍率</label><input id="refine-scale" type="number" min="1" max="2" step="0.05" value="1.5"><p class="help">放大潜空间后再补充细节。</p></div><div class="field"><label for="refine-strength">细化强度</label><input id="refine-strength" type="number" min="0.1" max="0.7" step="0.01" value="0.33"><p class="help">越高变化越明显。</p></div>';
  samplingRecommendation.before(refineControls);
  let lastKreaModel = "";
  window.addEventListener("generation-references-changed", () =>
    updateKreaSimple(),
  );
  function updateKreaSimple(resetForModel = false) {
    const model = byId("generation-model").value;
    const textMode = mode === "01_text_to_image";
    const isKrea = textMode && (model === "cutie" || model === "mix_v8");
    const isTurbo = textMode && model === "pro_mix";
    workflowField.hidden = !(isKrea || isTurbo);
    kreaSimpleField.hidden =
      !isKrea || byId("generation-workflow").value === "moody_krea2_4khd";
    if (resetForModel && (isKrea || isTurbo) && model !== lastKreaModel) {
      byId("generation-workflow").value = isTurbo
        ? "moody_zit_simple"
        : "moody_krea2_simple";
      byId("generation-workflow").dispatchEvent(
        new Event("change", { bubbles: true }),
      );
      byId("krea-simple-mode").value =
        model === "mix_v8" ? "refine" : "standard";
      byId("refine-strength").value = model === "mix_v8" ? "0.39" : "0.33";
      lastKreaModel = model;
    }
    for (const option of byId("krea-simple-mode").options)
      option.disabled = false;
    byId("generation-workflow-help").textContent = isTurbo
      ? "Moody Pro Mix 双阶段生成 · 1.7× 潜空间细化；分辨率为基础尺寸。"
      : "适用于 Moody Krea2 文生图模型。";
    const photo =
      isKrea && byId("generation-workflow").value === "moody_krea2_i2i_4khd";
    const hd =
      isKrea &&
      ["moody_krea2_4khd", "moody_krea2_i2i_4khd"].includes(
        byId("generation-workflow").value,
      );
    redrawControls.hidden = !photo;
    byId("prompt").placeholder = photo
      ? "补充修改要求（可选）"
      : "描述想生成的画面…";
    const samplingSteps = byId("generation-steps");
    if (photo) {
      if (!samplingSteps.disabled)
        redrawControls.dataset.previousSteps = samplingSteps.value;
      samplingSteps.value =
        Number(byId("redraw-creativity").value) <= 50 ? 7 : 9;
    } else if (samplingSteps.disabled) {
      samplingSteps.value = redrawControls.dataset.previousSteps || 8;
    }
    samplingSteps.disabled = photo;
    byId("ratio").disabled = photo;
    kreaSimpleField.hidden =
      !isKrea ||
      hd ||
      byId("generation-workflow").value === "moody_krea2_rain_city";
    for (const option of byId("generation-workflow").options) {
      option.disabled =
        option.value === "moody_krea2_rain_city"
          ? model !== "cutie"
          : isKrea
            ? !option.value.startsWith("moody_krea2_")
            : option.value !== "moody_zit_simple";
    }
    if (hd)
      byId("generation-workflow-help").textContent =
        "分块重绘 → 自动修脸 → SeedVR2 3B · 长边 4096 · 支持人物卡";
    if (photo)
      byId("generation-workflow-help").textContent =
        "上传一张原图 → 本地 Qwen 自动反推 → 重绘与修脸 → 4K；保持原图比例，人物卡可选。";
    const selected = byId("krea-simple-mode").value;
    refineControls.hidden = !isKrea || hd || selected === "standard";
    byId("krea-simple-help").textContent =
      selected === "standard"
        ? ""
        : selected === "refine"
          ? "1.5× 潜空间细化，增加纹理和画面细节。"
          : "高清细化后使用 SeedVR2 放大到基础尺寸的 4 倍。";
  }
  byId("generation-workflow").addEventListener("change", () => {
    updateKreaSimple(false);
    renderImageReferences();
  });
  byId("krea-simple-mode").addEventListener("change", () =>
    updateKreaSimple(false),
  );
  byId("generation-model").addEventListener("change", () =>
    updateKreaSimple(true),
  );
  window.addEventListener("creative-mode-change", () =>
    updateKreaSimple(false),
  );
  updateKreaSimple(true);
  const editTasks = {
    cutout: { label: "背景移除" },
    general: { label: "常规图像编辑" },
    local: { label: "局部重绘" },
    remove: { label: "元素移除" },
    outpaint: { label: "扩图" },
  };
  const taskField = document.createElement("div");
  taskField.className = "field model-field cutout-method";
  taskField.hidden = true;
  taskField.innerHTML =
    '<label for="edit-method">编辑方式</label><select id="edit-method"><option value="03_image_edit">背景移除</option><option value="04_upscale">高清放大</option><option value="general">常规图像编辑</option><option value="local">局部重绘</option><option value="remove">元素移除</option><option value="outpaint">扩图</option></select>';
  basic.prepend(taskField);
  const editMethod = byId("edit-method");
  window.dispatchEvent(
    new CustomEvent("creative-select-added", { detail: editMethod }),
  );
  editMethod.addEventListener("change", () => {
    const choice = editMethod.value;
    editTask = editTasks[choice] ? choice : "cutout";
    const nextMode = choice === "04_upscale" ? choice : "03_image_edit";
    if (mode !== nextMode) change(nextMode);
    if (nextMode === "03_image_edit") applyTask();

  });
  let editTask = "cutout";
  const localControls = document.createElement("div");
  localControls.className = "field";
  localControls.innerHTML =
    '<label for="edit-megapixels">生成像素预算</label><select id="edit-megapixels"><option value="0.5">50 万 · 快速预览</option><option value="1" selected>100 万 · 推荐</option><option value="1.5">150 万</option><option value="2">200 万 · 更多显存</option></select><p class="help"></p><section id="qwen-local-controls" hidden><label for="local-content">选区处理</label><select id="local-content"><option value="preserve">保留原内容参考 · 改色、微调</option><option value="rebuild">重建选区 · 移除、替换（实验）</option></select><label for="local-resolution">局部处理尺寸</label><select id="local-resolution"><option value="512">512 · 小区域</option><option value="768" selected>768 · 均衡</option><option value="1024">1024 · 更多细节</option></select><p class="help">自动裁剪选区及周围上下文，生成后回贴原尺寸；边缘衔接仍需检查。</p></section>';
  editModelField.after(localControls);
  for (const id of ["edit-megapixels", "local-content", "local-resolution"])
    window.dispatchEvent(
      new CustomEvent("creative-select-added", { detail: byId(id) }),
    );

  const editControls = document.createElement("div");
  editControls.className = "field cutout-method qwen-edit-controls";
  window.LuminaUI.mountEditFields(editControls);
  editControls.querySelector("[data-edit-prompt-slot]").replaceWith(createEditPrompt());
  const referencePicker = createUploadPicker("q-reference-picker", "＋ 添加参考图", "q-edit-refs", true);
  editControls.querySelector("[data-edit-upload-slot]").replaceWith(referencePicker);
  const referenceFiles = referencePicker.querySelector("input");
  function updateReferenceCaption() {
    const names = [...referenceFiles.files].map((file) => file.name);
    referencePicker.querySelector("span").textContent =
      names.join("、") || "＋ 添加参考图";
    referencePicker.title = names.join("、");
  }
  referenceFiles.addEventListener("change", updateReferenceCaption);
  const maskButton = editControls.querySelector("#q-edit-mask");
  let returnToInspector = false;
  maskButton.onclick = async () => {
    await openEditor();
    if (
      editing &&
      matchMedia("(max-width:650px)").matches &&
      !document.body.classList.contains("settings-collapsed")
    ) {
      byId("properties-toggle").click();
      returnToInspector = true;
      byId("paint").focus();
    }
  };
  byId("editor-done").addEventListener("click", () => {
    if (
      returnToInspector &&
      mode === "03_image_edit" &&
      document.body.classList.contains("settings-collapsed")
    ) {
      byId("properties-toggle").click();
      maskButton.focus();
    }
    returnToInspector = false;
  });
  window.addEventListener("creative-mode-change", () => {
    returnToInspector = false;
  });
  basic.append(editControls);
  editControls.hidden = true;
  const editTuning = document.createElement("section");
  editTuning.className = "edit-tuning output-settings workflow-parameters";
  editTuning.setAttribute("aria-label", "模型与生成参数");
  editTuning.hidden = true;
  const tuningSummary = document.createElement("div");
  tuningSummary.className = "output-heading";
  tuningSummary.textContent = "模型与生成参数";
  editTuning.append(tuningSummary);
  advanced.prepend(editTuning);
  const scopeRow = byId("local-edit").closest(".field"),
    frameRow = byId("edit-frame").closest(".field");
  let editPanelSignature = "";
  function showEditChoices() {
    basic.prepend(taskField);
    taskField.hidden = false;
    editMethod.value =
      mode === "03_image_edit" && editTask !== "cutout" ? editTask : mode;
  }
  function layoutEditPanel() {
    if (mode !== "03_image_edit") return;
    form.dataset.cutout = "";
    basic.prepend(taskField);
    basic.append(byId("image-field"));
    showEditChoices();
    byId("image-field").hidden = false;
    const sourceLabel = byId("image-field").querySelector("label");
    sourceLabel.hidden = true;
    byId("image-help").textContent = "";
    byId("simple-title").textContent = "图片编辑";
    byId("simple-intro").textContent = "上传原图，提取主体并保存透明 PNG。";
    byId("prompt").required = false;

    basic.append(editControls);
    editControls.hidden = editTask === "cutout";
    if (!editControls.hidden) {
      byId("simple-intro").textContent =
        "Qwen-Image-2.1 Turbo · " + editTasks[editTask].label;
      const refs = byId("q-edit-refs"),
        prompt = byId("q-edit-prompt");
      referencePicker.hidden = !["general", "local"].includes(editTask);
      referencePicker.previousElementSibling.hidden = referencePicker.hidden;
      if (editTask === "local" && refs.files.length > 1) {
        refs.value = "";
        updateReferenceCaption();
      }
      refs.multiple = editTask === "general";
      referencePicker.previousElementSibling.textContent =
        editTask === "general"
          ? "参考图片（可选，最多两张）"
          : "参考图片（可选，一张）";
      prompt.hidden = editTask === "remove";
      prompt.previousElementSibling.hidden = prompt.hidden;
      prompt.previousElementSibling.textContent =
        editTask === "outpaint" ? "补充描述（可选）" : "编辑要求";
      prompt.placeholder = editTask === "outpaint" ? "补充描述（可选）…" : "描述想修改的内容…";
      byId("q-edit-mask").hidden = !["remove", "local"].includes(editTask);
      byId("q-edit-padding").hidden = editTask !== "outpaint";
    }
  }
  byId("local-edit").closest(".field").querySelector(".help").textContent =
    "选区外严格保留原图。改色或替换时，请完整覆盖旧物及其边缘；漏涂部分会保留。生成后按选区回贴原尺寸。";
  function syncLocalControls() {
    localControls.hidden = mode !== "03_image_edit";
    if (mode !== "03_image_edit") return;
    const dual = ["dual", "face", "head", "body"].includes(editTask);
    const qwen = ["qwen", "ray"].includes(byId("edit-model").value);
    const local =
      qwen &&
      (editTask === "local" ||
        (["head", "body"].includes(editTask) && byId("local-edit").checked));
    localControls.hidden = qwen && !local;
    byId("local-content").disabled = editTask !== "local";
    byId("local-edit").closest(".field").hidden = !["head", "body"].includes(
      editTask,
    );
    for (const child of localControls.children) child.hidden = qwen;
    byId("qwen-local-controls").hidden = !local;
    byId("qwen-local-controls").querySelector(
      'label[for="local-content"]',
    ).hidden = editTask !== "local";
    byId("local-content").nextElementSibling.hidden = editTask !== "local";
    updateEditModelHelp();
    if (mode === "03_image_edit") {
      byId("edit-frame").closest(".field").hidden = editTask !== "outpaint";
      byId("frame-ratio").hidden = editTask !== "outpaint";
    }
    byId("add-reference").disabled = !dual || extraReferences.length >= 1;
    byId("references-field").hidden =
      mode === "03_image_edit" && !dual && !extraReferences.length;
    byId("references-field").querySelector("label").textContent =
      mode === "03_image_edit"
        ? "图2 · 参考图 · 1 张"
        : "额外参考图 · 最多 3 张";
    byId("references-field").querySelector(".help").textContent =
      "图1是要修改的原图，图2提供人物、服装或物体参考；在指令中明确各图用途。";
    editPanelSignature = "";
    layoutEditPanel();
  }
  byId("edit-model").addEventListener("change", syncLocalControls);
  window.syncLocalControls = syncLocalControls;
  for (const id of ["local-edit", "edit-frame"])
    byId(id).addEventListener("change", syncLocalControls);
  syncLocalControls();
  const taskInput = document.createElement("input");
  taskInput.type = "hidden";
  taskInput.id = "edit-task";
  taskInput.value = "cutout";
  form.append(taskInput);
  window.addEventListener("creative-edit-task", (e) =>
    applyTask(editTasks[e.detail] ? e.detail : "general"),
  );
  function applyTask() {
    taskInput.value = editTask;
    layoutEditPanel();
  }
  function updateSwapLabels() {
    const swap =
      mode === "03_image_edit" &&
      ["dual", "face", "head", "body"].includes(editTask);
    const imageLabel = byId("image-field").querySelector("label");
    imageLabel.className = "step-label";
    imageLabel.dataset.step = "1";
    imageLabel.hidden = mode === "04_upscale";
    imageLabel.textContent = swap
      ? "图1 · 要修改的原图"
      : copy[mode].image;
    byId("prompt-label").dataset.step = swap
      ? "3"
      : mode === "01_text_to_image"
        ? "1"
        : "2";
  }
  document.body.classList.add("simple-panel");
  document.querySelector(".settings-title")?.remove();
  document.querySelector(".properties-tabs")?.remove();
  document.querySelector(".settings").setAttribute("aria-label", "创作面板");
  const label = (field, text) => {
    field.querySelector("label").textContent = text;
  };
  function renameOptions(select, names) {
    for (const option of select.options) {
      const value = option.value;
      option.value = value;
      if (names[value]) option.textContent = names[value];
    }
    select.dispatchEvent(new Event("change", { bubbles: true }));
  }
  renameOptions(byId("ratio"), {
    "3:4": "3:4",
    "4:3": "4:3",
    "1:1": "1:1",
    "9:16": "9:16",
    "16:9": "16:9",
  });
  renameOptions(byId("scale"), {
    "2x": "放大 2 倍 · 推荐",
    "4x": "放大 4 倍 · 更大",
  });
  renameOptions(byId("quality"), {
    lite: "快速预览",
    pro: "推荐效果",
    pro_plus: "更细致 · 耗时更长",
  });
  label(byId("quality-field"), "处理方式");
  byId("quality-field")
    .querySelector(".comfy-select-trigger")
    .setAttribute("aria-label", "处理方式");
  label(byId("scale-field"), "放大倍率");
  byId("scale-field")
    .querySelector(".comfy-select-trigger")
    .setAttribute("aria-label", "放大倍率");
  label(byId("ratio-field"), "图片比例");
  byId("ratio-field")
    .querySelector(".comfy-select-trigger")
    .setAttribute("aria-label", "图片比例");
  const uploadZone = document.querySelector(".upload");
  uploadZone.tabIndex = 0;
  uploadZone.setAttribute("role", "button");
  uploadZone.setAttribute("aria-label", "上传图片");
  uploadZone.onkeydown = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      byId("file").click();
    }
  };
  byId("prompt-label").htmlFor = "prompt";
  byId("prompt").setAttribute("aria-describedby", "prompt-help");
  byId("enhance-edit").textContent = "帮我把要求说清楚";
  let previousMode, textGenerationModel;
  function update() {
    byId("prompt-label").classList.toggle("generation-input-label", ["01_text_to_image", "02_character_consistency"].includes(mode));
    if (mode === "03_image_edit") {
      previousMode = mode;
      layoutEditPanel();

      return;
    }
    if (mode !== "03_image_edit") {
      editControls.hidden = true;
      delete form.dataset.cutout;
      delete form.dataset.editMode;
      editPanelSignature = "";
      editTuning.hidden = true;
      summary.hidden = false;
      advancedHelp.hidden = false;
      advanced.append(samplingFields, byId("local-options"));
      byId("local-options").append(scopeRow, frameRow);
      basic.prepend(editModelField, localControls);
      basic.append(byId("image-field"), byId("prompt-field"), outputSettings);
      const supplement = byId("prompt-supplement-field");
      if (supplement) byId("prompt-field").after(supplement);

      byId("enhance-edit").hidden = true;
    }
    const c = copy[mode],
      text = mode === "01_text_to_image",
      up = mode === "04_upscale";
    advanced.hidden = up;
    examples.hidden = text;
    byId("prompt-help").hidden = text;
    samplingFields.hidden = up;
    for (const control of samplingFields.querySelectorAll(
      "input,select,button",
    ))
      control.disabled = up;
    if (up) byId("scale-field").before(byId("upscale-model-field"));
    else advanced.append(byId("upscale-model-field"));
    modelField.hidden = !text;
    if (text) {
      byId("quality-field").hidden = true;
      byId("simple-intro").textContent = "";
    }
    const i2i = mode === "02_character_consistency";
    if (i2i && previousMode !== mode)
      textGenerationModel = byId("generation-model").value;
    if (text && previousMode === "02_character_consistency") {
      byId("generation-model").value = textGenerationModel || "moss_sft";
      byId("generation-model").dispatchEvent(new Event("change"));
    }
    byId("image-references-field").hidden = !(text || i2i);
    if (text) {
      byId("prompt-field").before(byId("image-references-field"));
    }
    byId("image-field").hidden = text || i2i;
    byId("identity-options").hidden = true;
    if (i2i) {
      byId("region-field").hidden = true;
      byId("references-field").hidden = true;
      byId("ratio-field").hidden = false;
      modelField.hidden = false;
      byId("generation-model").value = "qwen";
      byId("generation-model").disabled = true;
    } else byId("generation-model").disabled = false;
    outputSettings.hidden = !(text || i2i);
    resolutionField.hidden = !(text || i2i);
    updateResolution();
    taskField.hidden = !up;
    if (up) showEditChoices();
    editModelField.hidden = mode !== "03_image_edit";
    localControls.hidden = mode !== "03_image_edit";
    if (mode === "03_image_edit") {
      byId("quality-field").hidden = true;
      for (const id of [
        "anti-shift",
        "annotation-mode",
        "transparent-output",
        "t8-acceleration",
      ]) {
        byId(id).checked = false;
        byId(id).closest(".field,details").hidden = true;
      }
      byId("transparent-output").closest("label").hidden = true;
      byId("local-edit").closest(".field").hidden = true;
      byId("edit-frame").hidden = true;
      byId("edit-frame").closest(".field").hidden = editTask !== "outpaint";
      byId("edit-frame").closest(".field").querySelector("label").textContent =
        "扩图目标比例";
    }
    if (mode !== "03_image_edit") byId("references-field").hidden = true;
    syncLocalControls();
    if (previousMode !== mode) {
      advanced.append(byId("references-field"), byId("region-field"));
      if (mode === "03_image_edit") applyTask("general");
    }
    byId("simple-title").textContent = c.title;
    byId("simple-intro").textContent = c.intro;
    const imageLabel = byId("image-field").querySelector("label");
    imageLabel.className = "step-label";
    imageLabel.dataset.step = "1";
    imageLabel.textContent = c.image || "上传图片";
    byId("image-help").textContent = c.imageHelp || "";
    byId("prompt-label").className = text || i2i ? "step-label generation-input-label" : "step-label";
    byId("prompt-label").dataset.step = text ? "1" : "2";
    byId("prompt-label").textContent = c.prompt || "";
    byId("prompt").placeholder = c.placeholder || "";
    byId("prompt-help").textContent = c.help || "";
    const ratioLabel = byId("ratio-field").querySelector("label");
    ratioLabel.className = "";
    ratioLabel.removeAttribute("data-step");
    ratioLabel.textContent = "图片比例";
    const scaleLabel = byId("scale-field").querySelector("label");
    scaleLabel.className = "step-label";
    scaleLabel.dataset.step = "2";
    if (previousMode !== mode) {
      examples.replaceChildren();
      for (const [title, prompt] of c.examples || []) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "example-pill";
        b.textContent = "试试：" + title;
        b.onclick = () => {
          byId("prompt").value = prompt;
          byId("prompt").dispatchEvent(new Event("input", { bubbles: true }));
          byId("prompt").focus();
        };
        examples.append(b);
      }
      previousMode = mode;
    }
    updateSwapLabels();
    byId("prompt").required = false;
    editPanelSignature = "";
    layoutEditPanel();

  }
  window.addEventListener("creative-mode-change", update);
  form.addEventListener(
    "submit",
    (e) => {
      if (
        mode === "03_image_edit" &&
        editTask === "watermark" &&
        extraReferences.length
      ) {
        e.preventDefault();
        e.stopImmediatePropagation();
        byId("error").textContent = "去水印只需要原图，请移除额外参考图。";
        return;
      }
      if (
        mode === "03_image_edit" &&
        ["face", "head", "body"].includes(editTask) &&
        extraReferences.length !== 1
      ) {
        e.preventDefault();
        e.stopImmediatePropagation();
        byId("error").textContent =
          "请上传一张参考图（图2），用于" +
          (editTask === "face"
            ? "人脸"
            : editTask === "head"
              ? "头部和头发"
              : "整个人物替换") +
          "。";
        return;
      }
      if (
        mode === "03_image_edit" &&
        editTask === "face" &&
        !extraReferences.some((ref) => ref.role === "identity")
      ) {
        e.preventDefault();
        e.stopImmediatePropagation();
        byId("error").textContent =
          "请添加人物参考图，并将用途设为“人物身份”。";
        return;
      }
      if (
        mode === "03_image_edit" &&
        editTask === "face" &&
        !editor.hasMask()
      ) {
        e.preventDefault();
        e.stopImmediatePropagation();
        byId("error").textContent =
          "请先涂抹原图的面部五官区域，避开头发，再进行换脸。";
        return;
      }
      const missingImage =
        mode === "02_character_consistency"
          ? !imageReferences.length
          : mode !== "01_text_to_image" && !uploaded;
      const missingPrompt =
        mode !== "03_image_edit" &&
        mode !== "04_upscale" &&
        !(
          mode === "03_image_edit" &&
          ["outpaint", "face", "head", "body"].includes(editTask)
        ) &&
        !isZitRedraw() &&
        !byId("prompt").value.trim();
      if (missingImage || missingPrompt) {
        e.preventDefault();
        e.stopImmediatePropagation();
        byId("error").textContent = missingImage
          ? "先上传一张图片，就可以继续。"
          : mode === "03_image_edit"
            ? "先写一句你想怎么修改，例如“把背景换成海边”。"
            : "先写一句你想要的画面，也可以点击上面的示例。";
        (missingImage ? uploadZone : byId("prompt")).focus();
      }
    },
    true,
  );
  form.addEventListener("input", () => {
    if (
      byId("error").textContent.startsWith("先") &&
      (mode === "01_text_to_image" || uploaded) &&
      (mode === "04_upscale" || byId("prompt").value.trim())
    )
      byId("error").textContent = "";
  });
  update();
})();

// Local editing always uses the high-resolution crop-and-stitch path.
const localCropOption = document.getElementById("crop-edit");
if (localCropOption) {
  localCropOption.checked = false;
  const row = localCropOption.closest("label");
  if (row) row.hidden = true;
}
