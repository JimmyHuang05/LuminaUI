(() => {
  document
    .querySelectorAll("#form select")
    .forEach(window.LuminaUI.mountSelect);
  document.querySelector(".toolbar h3")?.remove();
  window.LuminaUI.mountMenus();
  const propertiesClose = document.createElement("button");
  propertiesClose.type = "button";
  propertiesClose.className = "properties-close";
  propertiesClose.textContent = "×";
  propertiesClose.setAttribute("aria-label", "关闭参数面板");
  propertiesClose.onclick = () =>
    document.getElementById("properties-toggle").click();
  document.querySelector(".settings-title").append(propertiesClose);
  document.addEventListener("keydown", (e) => {
    if (!e.altKey || e.target.matches("input,textarea,select")) return;
    if (e.key === "=" || e.key === "+") {
      e.preventDefault();
      document.getElementById("workspace-plus").click();
    }
    if (e.key === "-") {
      e.preventDefault();
      document.getElementById("workspace-minus").click();
    }
  });
})();
