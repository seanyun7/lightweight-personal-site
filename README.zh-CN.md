# Lightweight Personal Site

**一个极简个人网站，自带轻量级 Markdown CMS。** 管理网站内容就像管理一个文件夹。把文章和项目写成 Markdown 文件，放进 [`content/`](content/)，保存后就能在本地预览。用 Git 发布，无需数据库或单独的管理后台。

[English](README.md) · [字段与写作指南](docs/writing.md) · [AI 配置说明](AGENTS.md) · [MIT 许可](LICENSE)

![Paper Trail 示例首页，包含插画头像、文章和项目预览](docs/home.png)

## 这套方案轻量在哪里

- **极简阅读体验。** 首页按时间展示文章与项目，文章列表方便浏览标题和摘要，项目页用大图展示作品。四个导航入口在电脑和手机上保持一致。
- **只维护一份文件。** 在任意文本编辑器里修改原文，网站会读取文件开头的标题、日期和分类，不用再把内容复制到另一个后台。
- **一份内容，多处更新。** 笔记里的分类和标签自动生成筛选项。首页、搜索、关联阅读、RSS 和站点地图共用这份数据。修改分类无需改组件。
- **发布可预览，修改可追溯。** 构建会检查日期、重复网址、Wiki 链接和图片。通过 Git 可以查看改动，撤销提交并重新部署。

适合习惯用文件写作、愿意通过 Git 发布的个人或小团队。项目使用 Next.js、React 和 TypeScript。文章预先生成，搜索和归档筛选需要支持 Next.js 的运行环境。

## 创建自己的网站

在 GitHub 点击 **Use this template → Create a new repository**。克隆自己创建的仓库，进入仓库根目录。使用 Node.js 22.x，最低 22.18。使用 nvm 时可以先运行 `nvm install`。

```sh
npm ci
npm run dev
```

打开 [localhost:3000](http://localhost:3000)。示例站点 Paper Trail 使用虚构人物 Mira Vale，包含两篇文章、两个项目和三个分类。

## 一处配置个人信息

编辑 [src/data/site.ts](src/data/site.ts)。

| 配置 | 用途 |
| --- | --- |
| `site` | 网站名称、语言标记、网站描述、文章和项目页简介、可选的订阅网址 |
| `profile` | 显示名、职业、首页两行介绍、头像路径和公开邮箱 |
| `socialLinks` | 社交平台名称和完整链接。留空显示禁用按钮，删除对应项即可隐藏。 |
| `about` | About Me 标题、简介和各个模块。每个模块可单独配置段落、键值列表或两者。 |

把头像放到 `public/images/`，例如 `profile.avatar` 填 `/images/me.webp`。邮箱留空时只显示示例说明。默认提供 `/rss`，填写 `site.newsletter` 后首页订阅按钮会跳到自己的订阅页。

想让 AI 帮你搭建，可以在自己的仓库中发送这段话。

> 请先读 AGENTS.md 和 docs/writing.md，帮我搭建个人网站。一次性询问缺少的公开资料，以及如何处理示例内容。保留四个导航和极简风格，把文章和项目写进 content/。完成后运行检查和生产构建，给我本地预览链接，等我确认后再发布。

## 一个文件夹管理内容

| 文件夹 | 内容 |
| --- | --- |
| `content/posts/` | 独立文章 |
| `content/projects/` | 项目介绍 |
| `content/project-posts/` | 可选的项目系列文章，用到时再创建 |
| `content/assets/` | 图片素材 |
| `content/templates/` | 三种笔记模板 |

### 推荐使用 Obsidian，也可以用任何文本编辑器

在 [Obsidian](https://obsidian.md/) 里选择「打开本地仓库」，选中现有的 `content/` 文件夹。左侧可以看到所有文章、项目和图片，点开文件就能直接修改，还能在同一个窗口里查看排版、图片和笔记之间的链接。

把附件目录设为 `assets`，如果使用「模板」功能，就把模板目录设为 `templates`。不用安装第三方插件，也不用配置同步服务。用其他文本编辑器时，直接复制模板文件就行。

**如果你用过旧版**，请先备份笔记。更新后，把旧目录里剩余的个人笔记、图片和本地 Obsidian 设置（隐藏的 `.obsidian/`）合并到 `content/`，注意不要覆盖同名文件。然后在 Obsidian 里重新打开 `content/`。目录内部的相对路径不变。

### 写第一篇文章

文件开头两个 `---` 之间的六行告诉网站这篇文章叫什么、何时发布、放在哪个分类。下面是正文。例如新建 `content/posts/窗边的光.md`，写入以下内容。

```md
---
status: published
title: 窗边的光
slug: window-light
summary: 在一天里的三个时刻，画同一把椅子。
publishedAt: 2026-06-01
category: 速写
tags: [光影, 日常]
---

## 清晨

椅子的影子一直伸到门口。
```

保存后刷新 `/posts/window-light`。项目也使用这六个必填字段。网址由全站唯一的 `slug` 决定，使用小写英文字母、数字和短横线。分类直接填写在 `category`，支持中文。

- `status` 可填 `draft`、`published`、`archived`。只有 `published` 会上站。未来日期不会定时发布。
- `updatedAt` 默认等于发布日期，可填更新日期。`pinned: true` 可以置顶。
- `coverImage: "assets/river-fold.png"` 设置封面。正文可使用 `![[assets/river-fold.png|河畔地图]]`。
- `[[River Fold#The last turn|最后一个转弯]]` 可以链接到另一篇笔记的小节。`relatedPosts` 和 `relatedProjects` 填对应的 slug 列表。
- 项目可选填 `techStack`、`demoUrl`、`repositoryUrl`。系列项目和其他字段见[完整指南](docs/writing.md)。

四篇示例互有关联。可一次性替换全部示例，或先删除指向旧笔记的链接和关联字段，再单独移除。保留模板，按需清理示例图片。

## 部署与发布

首次在 Vercel 导入自己的 GitHub 仓库，根目录保持为仓库根目录，框架选择 Next.js，Node.js 选择 22.x。安装命令使用 `npm ci`，构建命令使用 `npm run build`，生产分支设为 `main`。使用自定义域名时设置 `NEXT_PUBLIC_SITE_URL`，例如 `https://example.com`，然后重新部署。

日常发布只需保存 Markdown、检查改动并推送。以下示例假设当前分支已关联远端。

```sh
npm run check
git add "content/posts/窗边的光.md"
git diff --cached
git commit -m "发布窗边的光"
git push
```

如果新增图片，也要提交对应文件。连接 Vercel 后，可先推送到独立分支预览，再合并到 `main` 发布。直接推送生产分支也会触发部署。GitHub Actions 负责检查，实际部署由托管平台完成。

提交 `content/` 里改过的 Markdown 和图片。开发和构建命令会自动生成 `.generated/` 和 `public/content/`，这两个目录不用提交。本地预览没更新时可以运行 `npm run content:sync` 再刷新。要撤下一篇文章，先清理指向它的链接，改为 `archived`，再提交并部署。

**发布前验证**　运行 `npm run build`，再运行 `npm run check:preview`。它会临时启动生产版网站，检查列表页、详情页和站点地图，完成后自动停止。

**隐私提醒**　公开仓库中已提交的草稿、归档、图片和历史版本依然可见。私密笔记请放在仓库之外。`public/` 下的文件可直接访问。

模板及示例使用 [MIT 许可](LICENSE)。自己的文章与图片可以另行声明许可。
