export function createReuseIcon() {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  for (const [name, value] of Object.entries({
    width: "16", height: "16", viewBox: "0 0 24 24", fill: "none",
    stroke: "currentColor", "stroke-width": "1.6", "stroke-linecap": "round",
    "stroke-linejoin": "round", "aria-hidden": "true",
  })) svg.setAttribute(name, value);
  const path = document.createElementNS(svg.namespaceURI, "path");
  path.setAttribute("d", "m9 5-5 5 5 5M4 10h10a6 6 0 0 1 6 6v3");
  svg.append(path);
  return svg;
}

export function assetDisplayName(asset: { filename?: string; url?: string }) {
  let name = asset.filename;
  if (!name && asset.url) {
    try {
      const url = new URL(asset.url, location.href);
      if (["http:", "https:", "file:"].includes(url.protocol)) {
        name = url.searchParams.get("filename") || decodeURIComponent(url.pathname.split("/").pop() || "");
      }
    } catch { /* Older assets can have an incomplete URL. */ }
  }
  const filename = name?.split(/[\\/]/).pop() || "未命名图片";
  const extension = filename.lastIndexOf(".");
  return extension > 0 ? filename.slice(0, extension) : filename;
}
