// Run against a local Lite server. This exercises controls without submitting model jobs.
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import os from "node:os";
import path from "node:path";

const browser = await chromium.launch({ channel: "msedge", headless: true });
const origin = process.env.LUMINA_TEST_URL || "http://127.0.0.1:18290";
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
page.setDefaultTimeout(7000);
const errors = [];
page.on("pageerror", (e) => {
  errors.push(e.message);
  console.error(e.message);
});
const shot = (name) =>
  page.screenshot({
    path: path.join(os.tmpdir(), "lumina-shadcn-" + name + ".png"),
  });
try {
  await page.goto(origin);
  await page.locator(".shortcuts a:visible").first().waitFor();
  assert.equal(await page.locator(".shortcuts a:visible").count(), 5);
  await page.getByRole("link", { name: /^开始创作/ }).click();
  await page.locator("#prompt:visible").waitFor();
  await page.locator(".sidebar .tab.active").filter({ hasText: "图片生成" }).waitFor();
  await page.goto(origin);
  await shot("home");
  await page.locator('.shortcuts a[href*="03_image_edit"]').click();
  const method = page.locator("#edit-method + [data-ui-select] button");
  await method.click();
  await page.getByRole("option", { name: "扩图", exact: true }).click();
  assert.equal(await page.locator("#edit-method").inputValue(), "outpaint");
  assert.equal(await page.locator("#q-edit-padding input:visible").count(), 4);
  await shot("workbench");
  await page
    .getByRole("button", { name: "提示词库", exact: true })
    .first()
    .click();
  await page.locator("#resource-prompts:visible").waitFor();
  assert.equal(await page.locator("#prompts-drawer [role=tab]").count(), 0);
  await page.getByRole("button", { name: "关闭提示词库", exact: true }).click();

  // Send a tiny fixture through the real form. Intercept writes so no files or GPU jobs are created.
  const png = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aH2QAAAAASUVORK5CYII=",
    "base64",
  );
  const fixture = { name: "smoke.png", mimeType: "image/png", buffer: png };
  await page.route("**/api/upload", (route) =>
    route.fulfill({
      json: {
        image: "smoke.png",
        url: "data:image/png;base64," + png.toString("base64"),
      },
    }),
  );
  await page.route("**/api/generate", (route) =>
    route.fulfill({ status: 400, json: { error: "UI smoke test" } }),
  );
  await page.locator("#file").setInputFiles(fixture);
  await page.locator("#reference:not([hidden])").waitFor({ state: "attached" });
  await page.locator("#q-edit-padding input").first().fill("37");
  const submitted = page.waitForRequest(
    (r) => r.url().endsWith("/api/generate") && r.method() === "POST",
  );
  assert.equal(await page.locator("#form button[type=submit]").count(), 0);
  await page.locator(".run-toolbar #submit").click();
  const payload = (await submitted).postDataJSON();
  assert.equal(payload.edit_task, "outpaint");
  assert.equal(payload.padding["左"], 37);
  for (const [label, task] of [
    ["高清放大", "04_upscale"],
    ["常规图像编辑", "general"],
    ["局部重绘", "local"],
    ["元素移除", "remove"],
    ["背景移除", "03_image_edit"],
  ]) {
    await method.click();
    await page.getByRole("option", { name: label, exact: true }).click();
    assert.equal(await page.locator("#edit-method").inputValue(), task);
  }
  await method.focus();
  await page.keyboard.press("ArrowDown");
  await page.getByRole("listbox").waitFor();
  await page.keyboard.press("Escape");
  assert.equal(
    await method.evaluate((el) => el === document.activeElement),
    true,
  );
  assert.equal(await page.locator(".run-toolbar button").count(), 3);
  await page.locator("#queue-toggle").click();
  await page.locator("#queue-panel:visible").waitFor();
  await page.locator("#queue-toggle").click();
  await page.getByRole("button", { name: "缩放控制", exact: true }).click();
  await page.getByRole("menuitem", { name: "放大" }).click();
  assert.notEqual(await page.locator("#workspace-zoom").innerText(), "100%");
  await page.goto(origin + "/workbench");
  const model = page.locator("#generation-model + [data-ui-select] button");
  await model.click();
  await page.getByRole("option").filter({ hasText: "Cutie" }).first().click();
  assert.equal(await page.locator("#generation-model").inputValue(), "cutie");
  // Both collections use the same filter and gallery components, with independent state.
  const media = {
    type: "output", filename: "fixture.png", title: "测试作品", tags: ["夜景"],
    url: "data:image/png;base64," + png.toString("base64"),
  };
  let library = [{ id: "fixture", title: "测试提示词", prompt: "夜景", tags: ["夜景"] }];
  await page.route("**/api/prompts", route => {
    if (route.request().method() === "POST") {
      library = route.request().postDataJSON().map(row => ({ ...row, id: row.id || "new" }));
      return route.fulfill({ json: { rows: library } });
    }
    return route.fulfill({ json: library });
  });
  await page.route("**/api/generated-images?*", route =>
    route.fulfill({ json: { images: [media], total: 1, next: null } }));
  await page.route("**/api/prompts/fixture/images", route =>
    route.fulfill({ json: { images: [media] } }));
  await page.goto(origin + "/resources");
  await page.getByRole("tab", { name: "输出库" }).click();
  await page.locator("#output-panel:visible").waitFor();
  assert.match(page.url(), /view=output/);
  await page.getByRole("tab", { name: "提示词库" }).click();
  await page.locator("#filter-menu summary").click();
  await page.locator("#tags input").check();
  await page.keyboard.press("Escape");
  assert.equal(await page.locator("#filter-count").textContent(), "1");
  await page.locator("#gallery .card").click();
  await page.locator("#prompt-image-grid .ld-art-card").click();
  await page.locator("#output-detail[open]").waitFor();
  await page.keyboard.press("Escape");
  await page.keyboard.press("Escape");
  await page.getByRole("tab", { name: "输出库" }).click();
  assert.ok(await page.locator("#output-filter-count").isHidden());
  const outputCard = page.locator("#output-grid .card").first();
  await outputCard.click({ button: "right" });
  await page.keyboard.press("End");
  assert.match(await page.locator(":focus").innerText(), /回收站/);
  await page.keyboard.press("Escape");
  assert.ok(await outputCard.evaluate(card => document.activeElement === card));
  await page.goto(origin + "/resources?prompt_id=fixture");
  await page.locator("#edit-prompt").click();
  const editor = page.frameLocator("#prompt-create-frame").locator(".prompt-composer-dialog[open]");
  const rating = editor.getByRole("combobox", { name: "内容分级" });
  assert.equal(await editor.getByRole("textbox",{name:"负面提示词"}).inputValue(),"");
  await editor.locator(".draft-negative").fill("水印");
  assert.equal(await editor.locator(".draft-preview").inputValue(), "夜景");
  await rating.click();
  await page.keyboard.press("Escape");
  await editor.waitFor();
  assert.equal(await editor.getByRole("listbox").count(), 0);
  await rating.click();
  await editor.getByRole("option", {name:"G", exact:true}).click();
  await editor.locator(".reader-draft-save").click();
  await editor.locator(".composer-autosave-status").filter({hasText:"已保存"}).waitFor();
  assert.equal(library[0].negative_prompt,"水印");
  assert.equal(library[0].content_rating.level, "sfw");

  await page.goto(origin + "/workbench");
  await page.getByRole("button", {name:"提示词库", exact:true}).first().click();
  await page.locator("#new-prompt").click();
  const draft = page.locator(".prompt-composer-dialog[open]");
  await draft.getByRole("textbox", {name:"正面提示词"}).waitFor();
  for (const [width, height] of [[320,568],[390,844],[844,390],[1280,800]]) {
    await page.setViewportSize({width,height});
    await draft.getByRole("combobox", {name:"内容分级"}).scrollIntoViewIfNeeded();
    assert.ok(await draft.evaluate(dialog =>
      [dialog, ...dialog.querySelectorAll(".composer-columns,.composer-editor,.composer-meta")]
        .every(panel => panel.scrollWidth <= panel.clientWidth + 1)));
  }
  await draft.screenshot({path:path.join(os.tmpdir(),"lite-prompt-editor-v2.png")});
  await draft.locator(".draft-title").fill("新标题");
  await draft.locator(".draft-preview").fill("测试正文");
  await draft.locator(".draft-negative").fill("模糊");
  assert.equal(await draft.locator(".draft-preview").inputValue(), "测试正文");
  await draft.locator(".composer-autosave-status").filter({hasText:"已自动保存"}).waitFor();
  assert.equal(library.find(row => row.id === "new")?.prompt, "测试正文");
  await page.route("**/api/models", route => route.fulfill({json: {
    packages: [], groups: [{name: "diffusion_models", files: [
      {id: "fixture", name: "fixture.safetensors", bytes: 32, installed: true},
    ]}],
  }}));
  await page.goto(origin + "/settings");
  const state = page.locator("#model-state + [data-ui-select] button");
  await state.click();
  await page.getByRole("option", { name: "已安装", exact: true }).click();
  assert.equal(await page.locator("#model-state").inputValue(), "installed");
  const metadataButton = page.locator(".model-row").first().getByText("备注", { exact: true });
  await metadataButton.click();
  await page.locator("#metadata-dialog input[name=label]").fill("界面测试");
  await page.locator("#cancel-metadata").click();
  await page.locator("#metadata-dialog").waitFor({ state: "detached" });
  // Exercise the same guard used by settings, accepting/cancelling with no destructive action attached.
  await page.evaluate(() => {
    window.confirmResult = undefined;
    window.LuminaUI.confirmAction(
      "确认组件预览",
      document.getElementById("refresh"),
      "移除",
    ).then((value) => (window.confirmResult = value));
  });
  const dialog = page.getByRole("alertdialog");
  await dialog.waitFor();
  await dialog.getByRole("button", { name: "取消" }).click();
  await page.waitForFunction(() => window.confirmResult === false);
  // A native select backs the chat picker. Preserve its compact pill and composer focus.
  const providers = [
    {id:"local", name:"本地测试", available:true, kind:"local"},
    {id:"cloud", name:"云端测试", available:true, kind:"cloud"},
    {id:"offline", name:"离线测试", available:false},
  ];
  await page.route("**/api/pe-chat?*", route => {
    const query = new URL(route.request().url()).searchParams;
    return route.fulfill({json: query.has("info") ? {providers, default_id:"local"} :
      query.has("list") ? {sessions:[]} : {revision:0, messages:[]}});
  });
  await page.goto(origin + "/pe-chat");
  const provider = page.getByRole("combobox", {name:"选择对话模型"});
  await provider.filter({hasText:"本地测试"}).waitFor();
  assert.equal((await provider.boundingBox()).height, 36);
  assert.equal(await provider.evaluate(el => getComputedStyle(el).backgroundColor), "rgb(244, 244, 245)");
  await provider.click();
  assert.ok(await page.getByRole("option", {name:"离线测试"}).isDisabled());
  const cloud = page.getByRole("option", {name:/云端测试/});
  await cloud.click();
  await page.waitForFunction(() => document.activeElement.matches(".pe-chat-form textarea"));
  await provider.click();
  await cloud.click();
  await page.waitForFunction(() => document.activeElement.matches(".pe-chat-form textarea"));
  assert.equal(await page.evaluate(() => localStorage.getItem("lumina.pe-chat.provider")), "cloud");

  await page.goto(origin + "/image-reader");
  await page.locator("#drop").evaluate(target => {
    const dataTransfer = new DataTransfer();
    dataTransfer.items.add(new File(["fixture"], "reader.jpg", { type: "image/jpeg" }));
    target.dispatchEvent(new DragEvent("dragover", { dataTransfer, cancelable: true }));
    if (!target.classList.contains("drag")) throw Error("拖放高亮缺失");
    target.dispatchEvent(new DragEvent("drop", { dataTransfer, cancelable: true }));
  });
  assert.ok(await page.locator("#recognize").isEnabled());
  await page.locator("#remove").click();
  assert.ok(await page.locator("#recognize").isDisabled());
  await page.locator("#model + [data-ui-select] button").click();
  await page.getByRole("option").filter({ hasText: "本地" }).click();
  assert.equal(await page.locator("#model").inputValue(), "qwen");
  await page.setViewportSize({ width: 390, height: 780 });
  await page.goto(origin + "/workbench?mode=03_image_edit");
  await page.waitForFunction(
    () =>
      document.querySelector("#edit-method") &&
      document
        .querySelector("#properties-toggle")
        .hasAttribute("aria-expanded"),
  );
  if (
    (await page.locator("#properties-toggle").getAttribute("aria-expanded")) ===
    "false"
  )
    await page.locator("#properties-toggle").click();
  await method.click();
  const bounds = await page.getByRole("listbox").boundingBox();
  assert.ok(bounds && bounds.x >= 0 && bounds.x + bounds.width <= 391);
  assert.equal(
    await page.evaluate(() => document.documentElement.scrollWidth),
    390,
  );
  await shot("mobile");
  const preview = new URL(
    "../desktop/web-preview/index.html?appearance=dark",
    import.meta.url,
  );
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(preview.href);
  await page.locator("#generation-model + [data-ui-select] button").click();
  await page.getByRole("listbox").waitFor();
  assert.equal(
    await page.locator('link[href="appearance.css"]').getAttribute("media"),
    "not all",
  );
  await page.keyboard.press("Escape");
  await page
    .getByRole("button", { name: "提示词库", exact: true })
    .first()
    .click();
  await page.locator("#new-prompt").click();
  await page.locator("dialog[open] .draft-preview").waitFor();
  assert.deepEqual(errors, []);
  console.log(
    "Passed home, edit, generation, toolbar menus, keyboard, library, settings, reader and narrow viewport.",
  );
} finally {
  await browser.close();
}
