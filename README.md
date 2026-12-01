# LuminaUI Lite

Windows 本地图像工作台 · v0.3.0

用文字或参考图生成图片，用局部重绘、扩图和背景移除继续编辑，再从输出库找回作品和生成参数。Lite 使用 Electron 桌面界面，由本机的 ComfyUI 执行工作流。

## 启动桌面端

1. 将项目解压到有写入权限的目录。已有完整桌面环境时，双击项目根目录的 **LuminaUI Lite.exe**。
2. 从 GitHub 源码首次启动时，先准备 Windows、Node.js 和 npm，再双击 **start_desktop.bat**。脚本会下载 Electron 并构建桌面启动器，首次构建需要联网。
3. 进入工作台，确认顶栏显示 **ComfyUI 在线**。在图片生成侧栏选择已安装的模型和工作流，输入提示词，点击画布上方的 **运行**。生成结果可在 **资源库 → 输出库** 查看。

模型权重和本地运行环境单独准备。使用移动硬盘时，请保留整个项目目录；换电脑后，目标机器仍需具备适用的 NVIDIA 驱动。显存需求取决于模型、分辨率和处理阶段。

## 选择工作流

| 想做什么 | 在哪里操作 |
| --- | --- |
| 文生图或参考图生成 | 在「图片生成」选择 Moody Moss 或 Moody Krea2 Cutie 工作流。可添加参考图并在提示词中按编号描述用途。 |
| 对比双采效果 | 选择 **Moody Moss to Krea2 · Spectrum** 或 **Moody Krea2 to Moss · Spectrum**。名称从左到右对应一采和二采。 |
| 控制最终超分 | 在 **Moody Moss 4K HD · Spectrum** 下将「超分辨率」设为「否」，可直接保存超分前的结果。 |
| 修改已有图片 | 在「图片编辑」选择 Qwen-Image-2.1 Turbo 的常规编辑、局部重绘、元素移除或扩图，上传原图并设置对应参数。 |
| 去背景或放大 | 在「图片编辑」选择「背景移除」或「高清放大」。高清放大使用 SeedVR2。 |
| 复用一次创作 | 在资源库管理提示词和封面，或从输出作品的图片参数中复用生成设置。 |

完成的图片默认保存在 `ComfyUI/output`。关闭主窗口时可选最小化到托盘以保留当前编辑。退出桌面软件后，已提交的生成任务仍可在后台继续。

## 开发与验证

共享组件位于 `frontend/components/ui/`，工作台交互位于 `frontend/workbench/`。页面改动应复用现有组件，并遵循项目的 [UI 规范](docs/UI规范.md)。

在 `frontend` 目录运行以下命令检查类型并构建前端。

```powershell
npm ci
npm run check
npm run build
```

在项目根目录运行以下命令同步桌面预览资源，并测试桌面端的启动、窗口与关闭逻辑。

```powershell
node desktop/build-preview.cjs
node --test desktop/*.test.cjs
```

Lite 服务运行时，还可以在 `frontend` 目录执行 `npm run smoke`，用 Edge 检查主要页面和编辑表单。

[工作流文件](workflows/) · [Moody Moss 模型清单](workflows/moss_model_manifest.json)
