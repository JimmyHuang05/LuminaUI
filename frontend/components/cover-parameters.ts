import controls from "../../webui/workflow_controls.json";

type Stage = Record<string, string | number>;
type Size = [number, number];
type Cover = {
  output_size?: Size;
  base_size?: Size;
  ratio?: string;
  generation_workflow?: string;
  image_resolution?: string;
  moss_upscale?: boolean;
  workflow_settings?: Record<string, number | string | boolean>;
  stages: Stage[];
};

const labels: Record<string, string> = {
  model: "模型", steps: "采样步数", cfg: "CFG", sampler_name: "采样器",
  scheduler: "调度器", denoise: "降噪强度", seed: "种子",
  start_at_step: "起始步", end_at_step: "结束步",
};
const workflows: Record<string, string> = {
  ...Object.fromEntries(Object.entries(controls.profiles).map(([id, profile]) => [id, profile.label])),
  moss_sft: "Moody Moss 4K HD · Spectrum",
  spectrum_moss_cutie: "Moody Moss to Krea2 · Spectrum",
  spectrum_cutie_moss: "Moody Krea2 to Moss · Spectrum",
};

function render(host: HTMLElement, data: Cover) {
  const body = document.createDocumentFragment();
  let facts = document.createElement("dl");
  facts.className = "ld-facts";
  body.append(facts);
  function row(label: string, value?: string | number | boolean) {
    if (value == null || value === "") return;
    const line = document.createElement("div");
    const term = document.createElement("dt");
    const detail = document.createElement("dd");
    term.textContent = label;
    detail.textContent = typeof value === "boolean" ? (value ? "是" : "否") : String(value);
    line.append(term, detail);
    facts.append(line);
  }
  row("工作流", workflows[data.generation_workflow || ""] || data.generation_workflow);
  row("图片尺寸", data.output_size?.join(" × "));
  row("基础尺寸", data.base_size?.join(" × "));
  row("图片比例", data.ratio);
  row("分辨率档位", ({low:"低", medium:"中", high:"高"} as Record<string,string>)[data.image_resolution || ""] || data.image_resolution);
  row("超分辨率", data.moss_upscale);
  for (const [key, value] of Object.entries(data.workflow_settings || {})) {
    const field = controls.fields[key as keyof typeof controls.fields];
    row(field?.label || key, value);
  }
  data.stages.forEach((stage, index) => {
    if (data.stages.length > 1) {
      const title = document.createElement("h4");
      title.textContent = "第 " + (index + 1) + " 次采样";
      facts = document.createElement("dl");
      facts.className = "ld-facts";
      body.append(title, facts);
    }
    for (const [key, label] of Object.entries(labels)) row(label, stage[key]);
  });
  if (!body.querySelector("dd")) {
    host.textContent = "封面未记录生成参数";
    return;
  }
  host.replaceChildren(body);
}

export function coverParameters() {
  const element = document.createElement("section");
  element.className = "cover-parameters";
  element.hidden = true;
  const heading = document.createElement("h3");
  heading.textContent = "封面参数";
  const body = document.createElement("div");
  element.append(heading, body);
  let request: AbortController | undefined;
  async function show(id?: string) {
    request?.abort();
    element.hidden = !id;
    body.replaceChildren();
    if (!id) return;
    const current = new AbortController();
    request = current;
    body.textContent = "正在读取…";
    try {
      const response = await fetch("/api/prompt-covers/" + encodeURIComponent(id) + "/settings", {signal: current.signal});
      if (!response.ok) throw Error();
      const data: Cover = await response.json();
      if (!current.signal.aborted) render(body, data);
    } catch {
      if (!current.signal.aborted) body.textContent = "暂时无法读取封面参数";
    }
  }
  return {element, show};
}
