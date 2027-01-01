# Site setup checklist

Use this list when you make your own copy of Paper Trail. If someone is helping you set up the site, share only the details you want to make public.

## Your profile

Fill in the parts you need, then edit [src/data/site.ts](../src/data/site.ts).

| What to prepare | Where it goes |
| --- | --- |
| Site name, description, language and introductions for Posts and Projects | `site` |
| Display name, occupation, two lines about yourself and an optional public email | `profile` |
| A square portrait, or keep the illustration | Save it in `public/images/` and set `profile.avatar` to a path like `/images/me.webp` |
| Public social profiles | `socialLinks`. Remove unused entries or leave the URLs blank to show disabled buttons. |
| About Me introduction and sections, such as experience, interests or tools | `about` |
| Optional newsletter signup page | `site.newsletter`. Leave it empty to use RSS. |

The language setting controls the HTML language. If you write in another language, review the navigation and page labels too.

## Your writing

- [ ] Keep the examples for a first preview or replace them with your own work. The two posts and two projects link to each other. Check references to `the-long-way-home`, `a-second-pass-of-blue`, `river-fold` and `citrus-club` before removing them.
- [ ] Copy a [Markdown template](../content/templates/) into `content/posts/` or `content/projects/`. Add a title, unique slug, summary, publication date, category and publication status. Add tags and images if needed. See the [writing guide](writing.md) for examples.
- [ ] Put images in `content/assets/`. Remove unused demo images. Leave `.generated/` and `public/content/` to the build.
- [ ] Mark unfinished work as a draft. Only published notes appear on the website, but anyone with access to the repository can read committed drafts.

## Before publishing

From the repository root, use Node.js 22.x (22.18 or later). Run `npm ci` on a fresh copy, then `npm run dev` to preview the site.

- [ ] Check Home, Posts, Projects and About Me at phone and desktop widths. Try a search, a category filter, one post, one project and the contact buttons.
- [ ] Stop the development server. Run `npm run check`, `npm run build` and `npm run check:preview` in order.
- [ ] Review `git status --short` and `git diff --cached` before committing. Keep private notes and credentials outside the repository.
- [ ] Connect your repository to a [Next.js host](../README.md#connect-hosting-once). Check the domain, `/rss` and `/sitemap.xml` after deployment.

## 中文建站清单

- [ ] 在 [src/data/site.ts](../src/data/site.ts) 填写站名、描述、语言、文章和项目页简介，以及姓名、职业、首页介绍和 About Me 各个模块。语言设置只影响 HTML 的语言标记。
- [ ] 头像放在 `public/images/`，路径可填 `/images/me.webp`。只填写愿意公开的联系方式。社交链接留空时按钮会置灰，删除对应项即可隐藏。订阅地址留空时使用 RSS。
- [ ] 可以先保留示例预览。替换两篇文章和两个项目时，检查相互引用的链接，清理不用的图片，保留[写作模板](../content/templates/)。
- [ ] 将模板复制到 `content/posts/` 或 `content/projects/`，填写标题、唯一的 slug、摘要、发布日期、分类和发布状态。图片放在 `content/assets/`。草稿不会显示在网站上，但公开仓库中的草稿仍可被人读到。
- [ ] 按[中文说明](../README.zh-CN.md)启动本地预览，在手机和电脑上检查四个页面、文章和项目详情、搜索、筛选与联系方式。
- [ ] 停止开发服务器，依次运行 `npm run check`、`npm run build` 和 `npm run check:preview`。提交前检查文件列表和改动，上线后确认域名、`/rss` 和 `/sitemap.xml`。
