/* Built from frontend/ with npm run build. */
"use strict";
(() => {
  // components/asset-display.ts
  function createReuseIcon() {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    for (const [name, value] of Object.entries({
      width: "16",
      height: "16",
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "1.6",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "aria-hidden": "true"
    })) svg.setAttribute(name, value);
    const path = document.createElementNS(svg.namespaceURI, "path");
    path.setAttribute("d", "m9 5-5 5 5 5M4 10h10a6 6 0 0 1 6 6v3");
    svg.append(path);
    return svg;
  }

  // routes.json
  var routes_default = {
    "/": "home.html",
    "/workbench": "index.html",
    "/resources": "resources.html",
    "/generated": "generated.html",
    "/pe-chat": "pe-chat.html",
    "/image-reader": "image-reader.html",
    "/settings": "settings.html"
  };

  // page-href.ts
  function pageHref(route) {
    if (location.protocol !== "file:") return route;
    const url = new URL(route, "https://preview.invalid");
    const page = routes_default[url.pathname];
    return page ? page + url.search + url.hash : route;
  }

  // home.js
  (() => {
    const $ = (id) => document.getElementById(id);
    const now = /* @__PURE__ */ new Date();
    $("date").textContent = now.toLocaleDateString("zh-CN", { month: "long", day: "numeric", weekday: "long" });
    $("welcome-time").textContent = now.getHours() < 6 ? "\u591C\u6DF1\u4E86\uFF0C\u6B22\u8FCE\u56DE\u6765\u3002" : now.getHours() < 12 ? "\u4E0A\u5348\u597D\uFF0C\u6B22\u8FCE\u56DE\u6765\u3002" : now.getHours() < 18 ? "\u4E0B\u5348\u597D\uFF0C\u6B22\u8FCE\u56DE\u6765\u3002" : "\u665A\u4E0A\u597D\uFF0C\u6B22\u8FCE\u56DE\u6765\u3002";
    const element = (tag, className, text) => {
      const node = document.createElement(tag);
      if (className) node.className = className;
      if (text != null) node.textContent = text;
      return node;
    };
    const date = (value) => {
      const d = new Date(Number(value) * 1e3);
      return Number.isFinite(d.getTime()) ? d.toLocaleString("zh-CN", { month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }) : "\u65F6\u95F4\u672A\u8BB0\u5F55";
    };
    function empty(host, text, href, label) {
      const content = element("div", "empty", text);
      if (href) {
        const a = element("a", "", label);
        a.href = pageHref(href);
        content.append(a);
      }
      host.replaceChildren(content);
    }
    async function request(path) {
      const response = await fetch(path, { cache: "no-store", signal: AbortSignal.timeout(25e3) });
      if (!response.ok) throw Error("\u672C\u5730\u670D\u52A1\u6682\u4E0D\u53EF\u7528");
      return response.json();
    }
    function summary(data) {
      const latest = Number(data.images?.[0]?.created);
      const stamp = $("latest-generation");
      stamp.textContent = latest > 0 ? "\u6700\u540E\u751F\u6210 \xB7 " + date(latest) : "";
      if (latest > 0) stamp.dateTime = new Date(latest * 1e3).toISOString();
      else stamp.removeAttribute("datetime");
      $("engine-state").textContent = data.online ? "ComfyUI\u5728\u7EBF" : "ComfyUI\u79BB\u7EBF";
      $("engine-state").classList.toggle("online", !!data.online);
      $("queue-dot").classList.toggle("ready", !!data.online);
      $("queue-label").textContent = !data.online ? "ComfyUI\u79BB\u7EBF" : data.active_jobs ? `${data.active_jobs} \u4E2A\u4EFB\u52A1\u8FDB\u884C\u4E2D` : "ComfyUI\u5728\u7EBF";
      const images = $("recent-images");
      images.replaceChildren();
      if (!data.images?.length) empty(images, "\u8FD9\u91CC\u5C06\u5C55\u793A\u6700\u8FD1\u751F\u6210\u7684\u4F5C\u54C1\u3002", "/workbench", "\u521B\u4F5C\u7B2C\u4E00\u5F20\u56FE\u7247");
      for (const row of data.images || []) {
        const card = element("a", "image-card");
        card.href = pageHref("/resources?" + new URLSearchParams({ view: "output", output_image: row.url }));
        card.setAttribute("aria-label", "\u67E5\u770B\u8F93\u51FA\uFF1A" + (row.title || "\u751F\u6210\u56FE\u7247"));
        const wrap = element("span", "image-wrap");
        const img = element("img");
        img.src = row.url;
        img.alt = row.title || "\u751F\u6210\u56FE\u7247";
        img.loading = "lazy";
        img.decoding = "async";
        img.onerror = () => {
          img.remove();
          wrap.append(element("span", "empty", "\u56FE\u7247\u6682\u4E0D\u53EF\u7528"));
        };
        wrap.append(img);
        const caption = element("span", "image-caption");
        caption.append(element("b", "", row.title || "\u751F\u6210\u56FE\u7247"), element("small", "", date(row.created)));
        card.append(wrap, caption);
        images.append(card);
      }
      const recent = $("recent-prompts");
      recent.replaceChildren();
      if (!data.recent?.length) empty(recent, "\u4F7F\u7528\u8FC7\u7684\u63D0\u793A\u8BCD\u4F1A\u51FA\u73B0\u5728\u8FD9\u91CC\u3002", "/resources", "\u6D4F\u89C8\u63D0\u793A\u8BCD\u5E93");
      for (const row of data.recent || []) {
        const item = element("a", "prompt-row");
        const content = element("div", "prompt-copy");
        content.title = row.title;
        content.append(element("b", "", row.title), element("small", "", date(row.used_at) + " \xB7 \u63D0\u793A\u8BCD"));
        item.setAttribute("aria-label", "\u590D\u7528\u63D0\u793A\u8BCD\uFF1A" + row.title);
        item.href = pageHref("/workbench?prompt_id=" + encodeURIComponent(row.id));
        item.title = "\u590D\u7528\u63D0\u793A\u8BCD";
        item.append(content, createReuseIcon());
        recent.append(item);
      }
    }
    const finite = (value) => typeof value === "number" && Number.isFinite(value);
    function device(label, name, percent, detail) {
      const box = element("div", "device"), head = element("div", "device-label");
      head.append(element("span", "", label), element("span", "", finite(percent) ? Math.round(percent) + "%" : ""));
      const deviceName = element("p", "device-name", name);
      deviceName.title = name;
      box.append(head, deviceName);
      if (finite(percent)) {
        const meter = element("span", "meter"), fill = element("span");
        fill.style.width = Math.min(100, Math.max(0, percent)) + "%";
        meter.setAttribute("role", "meter");
        meter.setAttribute("aria-label", label + "\u4F7F\u7528\u7387");
        meter.setAttribute("aria-valuemin", "0");
        meter.setAttribute("aria-valuemax", "100");
        meter.setAttribute("aria-valuenow", String(Math.min(100, Math.max(0, percent))));
        meter.append(fill);
        box.append(meter);
      }
      if (detail) box.append(element("div", "device-meta", detail));
      return box;
    }
    function hardware(data) {
      const host = $("hardware");
      host.replaceChildren();
      const strip = $("hardware-summary");
      strip.replaceChildren();
      if (data.unavailable) {
        const message = data.failed ? "\u8BBE\u5907\u6570\u636E\u6682\u4E0D\u53EF\u7528" : "\u9884\u89C8\u6A21\u5F0F";
        strip.append(element("span", "hardware-unavailable", message));
        empty(host, data.failed ? "\u8BBE\u5907\u4FE1\u606F\u6682\u4E0D\u53EF\u7528\uFF0C\u8BF7\u7A0D\u540E\u5237\u65B0\u3002" : "\u6B63\u5F0F\u8FD0\u884C\u65F6\u663E\u793A\u672C\u673A\u8BBE\u5907\u4FE1\u606F\u3002");
        $("hardware-time").textContent = "";
        return;
      }
      const gpu = (data.gpus || []).find((g) => finite(g.used_gb) && finite(g.total_gb)) || data.gpus?.[0], memory = data.memory || {};
      for (const [label, value] of [["GPU", finite(gpu?.usage_percent) ? Math.round(gpu.usage_percent) + "%" : "\u2014"], ["\u663E\u5B58", finite(gpu?.used_gb) && finite(gpu?.total_gb) ? `${gpu.used_gb} / ${gpu.total_gb} GB` : "\u2014"], ["\u5185\u5B58", finite(memory.usage_percent) ? Math.round(memory.usage_percent) + "%" : "\u2014"]]) {
        const item = element("span", "hardware-stat");
        item.append(element("span", "", label), element("b", "", value));
        strip.append(item);
      }
      strip.title = gpu?.name || "\u663E\u5361\u4FE1\u606F\u6682\u4E0D\u53EF\u7528";
      for (const gpu2 of data.gpus || []) {
        const memory2 = finite(gpu2.used_gb) && finite(gpu2.total_gb) ? `\u663E\u5B58 ${gpu2.used_gb} / ${gpu2.total_gb} GB` : "\u663E\u5B58\u6570\u636E\u6682\u4E0D\u53EF\u7528";
        host.append(device("GPU \xB7 \u663E\u5361", gpu2.name || "\u672A\u77E5\u663E\u5361", gpu2.usage_percent, memory2));
      }
      if (!data.gpus?.length) host.append(device("GPU \xB7 \u663E\u5361", "\u672A\u68C0\u6D4B\u5230\u663E\u5361\u4FE1\u606F", null, ""));
      const cpu = data.cpu || {}, mem = data.memory || {};
      host.append(device("CPU \xB7 \u5904\u7406\u5668", cpu.name || "\u6682\u4E0D\u53EF\u7528", cpu.usage_percent, [cpu.cores ? cpu.cores + " \u6838\u5FC3" : "", cpu.threads ? cpu.threads + " \u7EBF\u7A0B" : ""].filter(Boolean).join(" \xB7 ")));
      host.append(device("RAM \xB7 \u5185\u5B58", finite(mem.total_gb) ? mem.total_gb + " GB" : "\u6682\u4E0D\u53EF\u7528", mem.usage_percent, finite(mem.used_gb) ? "\u5F53\u524D\u5DF2\u4F7F\u7528 " + mem.used_gb + " GB" : ""));
      $("hardware-time").textContent = [data.os, "\u66F4\u65B0\u4E8E " + (/* @__PURE__ */ new Date()).toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit", second: "2-digit" })].filter(Boolean).join(" \xB7 ");
    }
    let busy = false, lastSummary = 0;
    async function refresh(full = true) {
      if (busy) return;
      busy = true;
      $("refresh").disabled = true;
      const tasks = [request("/api/hardware").then(hardware).catch(() => hardware({ unavailable: true, failed: true }))];
      if (full || Date.now() - lastSummary > 3e4) tasks.push(request("/api/dashboard").then((data) => {
        summary(data);
        lastSummary = Date.now();
      }).catch(() => {
        $("engine-state").textContent = "ComfyUI\u79BB\u7EBF";
        $("engine-state").classList.remove("online");
        $("queue-dot").classList.remove("ready");
        $("queue-label").textContent = "ComfyUI\u79BB\u7EBF";
        if (!lastSummary) {
          empty($("recent-images"), "\u4F5C\u54C1\u6682\u65F6\u65E0\u6CD5\u8BFB\u53D6\uFF0C\u8BF7\u70B9\u51FB\u53F3\u4E0A\u89D2\u5237\u65B0\u3002");
          empty($("recent-prompts"), "\u4F7F\u7528\u8BB0\u5F55\u6682\u65F6\u65E0\u6CD5\u8BFB\u53D6\u3002");
        }
        $("updated").textContent = "\u8BB0\u5F55\u540C\u6B65\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u5237\u65B0";
      }));
      try {
        await Promise.allSettled(tasks);
        if (lastSummary && Date.now() - lastSummary < 3e4) $("updated").textContent = "\u8BB0\u5F55\u5DF2\u540C\u6B65\u81F3 " + new Date(lastSummary).toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" });
      } finally {
        busy = false;
        $("refresh").disabled = false;
      }
    }
    $("refresh").onclick = () => refresh();
    $("hardware-details").addEventListener("toggle", (event) => $("hardware-toggle").setAttribute("aria-expanded", String(event.newState === "open")));
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) refresh();
    });
    window.addEventListener("focus", () => {
      if (Date.now() - lastSummary > 1e4) refresh();
    });
    setInterval(() => {
      if (!document.hidden) refresh(false);
    }, 15e3);
    refresh();
  })();
})();
