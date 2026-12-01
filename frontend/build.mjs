import { build, transform } from "esbuild";
import { mkdir, readFile, writeFile, rename } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";

const root = path.dirname(fileURLToPath(import.meta.url));
process.chdir(root);
const output = path.resolve("../webui");
const cache = path.resolve("node_modules/.cache/lumina");
await mkdir(cache, { recursive: true });
const read = (file) => readFile(file, "utf8");
const require = createRequire(import.meta.url);
const jsx = { bundle: true, jsx: "automatic", logLevel: "warning" };
const recipesFile = path.join(cache, "recipes.cjs");
await build({
  ...jsx,
  entryPoints: ["recipes.tsx"],
  platform: "node",
  packages: "external",
  format: "cjs",
  outfile: recipesFile,
});
const { recipes } = require(recipesFile);
const catalog = JSON.parse(await read("../webui/model_catalog.json"));
const modelTags = Object.fromEntries(
  catalog.models
    .filter((m) => m.selection_key)
    .map((m) => [m.selection_key, m.tags || []]),
);
const script = await build({
  ...jsx,
  entryPoints: ["main.tsx"],
  minify: true,
  format: "iife",
  write: false,
  define: {
    "process.env.NODE_ENV": '"production"',
    MODEL_TAGS: JSON.stringify(modelTags),
    CONTROL_RECIPES: JSON.stringify(recipes),
  },
});
const cli = path.resolve("node_modules/@tailwindcss/cli/dist/index.mjs");
const css = path.join(cache, "utilities.css");
execFileSync(
  process.execPath,
  [cli, "-i", "theme.css", "-o", css, "--minify"],
  { stdio: "inherit" },
);

// Keep the published URLs stable for installed desktop shells and portable web servers.
const scripts = [
  "generation",
  "history",
  "references",
  "prompt-composer",
  "workspace",
  "toolbar",
  "compare",
  "inspector",
  "prompt",
];
const sheets = [
  "layout",
  "inspector",
  "drawer",
  "references",
  "composer",
  "uploads",
];
async function joinSources(files) {
  return (await Promise.all(files.map(read))).join("\n");
}
const app = (
  await Promise.all(scripts.map((name) => read("workbench/" + name + ".js")))
).join("\n;\n");
const home = await build({
  entryPoints: ["home.js"], bundle: true, format: "iife", write: false, target: "es2022",
});
const files = {
  "home.js": home.outputFiles[0].text,
  "studio-shell.js":
    "/*! shadcn/ui: " +
    (await read("components/ui/LICENSE")).replaceAll("*/", "* /") +
    " */\n" +
    script.outputFiles[0].text,
  "studio-shell.css": await joinSources(["studio-layout.css", css]),
  "app.js": (await transform(app, { minifyWhitespace: true, target: "es2022" }))
    .code,
  "prompt-composer.css": (
    await transform(
      await joinSources(sheets.map((name) => "workbench/" + name + ".css")),
      { loader: "css", minify: true },
    )
  ).code,
};
for (const [name, content] of Object.entries(files)) {
  const target = path.join(output, name);
  const banner = "/* Built from frontend/ with npm run build. */\n";
  await writeFile(target + ".tmp", banner + content);
  await rename(target + ".tmp", target);
}
