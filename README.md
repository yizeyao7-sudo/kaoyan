# 清华美院 · 智评 — 手绘信息方向考卷 AI 评判系统

面向清华大学美术学院「信息艺术设计」手绘考卷的 AI 模拟评判平台。采用 **纯静态前端 + 访客自备密钥（BYOK）** 架构，可直接部署至 GitHub Pages、Vercel 或 Cloudflare Pages，无需后端服务器，也不会暴露站长的 API Key。

## 核心特性

- **访客自备 Gemini API Key（BYOK）**：访问者在右上角点击「配置 API Key」输入自己的 Google Gemini API Key 即可使用，支持测试连接、选择保存方式（记住在当前浏览器或仅本次会话）以及切换评测模型（默认 `gemini-4-hydrogen`）。
- **考前图像预处理与工作台**：支持拖拽上传、文件选择、`Ctrl + V` 剪贴板粘贴、手机大图自动压缩以及左/右 90° 旋转纠偏。
- **150 分制四维加权评判与报告导出**：按画面效果 (30%)、切题与创意 (30%)、信息表达层次 (20%)、构图与布局 (20%) 加权折算 150 分制并定档，支持放大看图、复制 Markdown 报告、打印 / 导出 PDF 及本地历史记录。

## 部署到 GitHub Pages

通过 AI Studio 推送代码到你的 GitHub 仓库后，可在 GitHub 网页端两步开启自动部署：

1. 打开你的 GitHub 仓库，进入 **Settings → Pages**，将 **Source** 改为 **GitHub Actions**。
2. 点击仓库顶部的 **Actions → New workflow → set up a workflow yourself**，将文件命名为 `.github/workflows/deploy.yml` 并填入以下内容后提交：

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: ["main", "master"]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: "pages"
  cancel-in-progress: true

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: "npm"
      - run: npm ci
      - run: npm run build
      - uses: actions/upload-pages-artifact@v3
        with:
          path: ./dist

  deploy:
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    needs: build
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```

> 也可直接将仓库导入 Vercel / Cloudflare Pages（构建命令 `npm run build`，输出目录 `dist`），无需额外配置。

## 本地开发

```bash
npm install
npm run dev
```

生产构建验证：

```bash
npm run build
```
