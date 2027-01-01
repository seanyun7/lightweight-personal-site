# Lightweight Personal Site

**A minimalist personal website with a lightweight Markdown CMS.** Your posts and projects live in one folder, [`content/`](content/). Write a Markdown file in any text editor, save it and preview the page. Publish with Git. No database or separate admin panel required.

[中文说明](README.zh-CN.md) · [Writing guide](docs/writing.md) · [AI setup](AGENTS.md) · [MIT](LICENSE)

![Paper Trail demo with an illustrated portrait, a journal entry and a pocket map](docs/home.png)

## What makes it lightweight?

- **A quiet page for two kinds of work.** Home puts essays and projects in a single timeline. Posts uses a reading list. Projects gives images more room. All four pages share typography, spacing and keyboard navigation.
- **One folder to manage.** Add a file to `content/posts/` for an article or `content/projects/` for a project. The site reads the title, date and category at the top of the file. You never have to paste your writing into another app.
- **One edit updates the whole site.** Change a category in a note and its archive filter changes too. The same metadata powers search, related reading, recent updates, RSS and the sitemap. A note can link directly to a heading in another note.
- **A reviewable publishing history.** Git records the words and images that changed. The build checks slugs, links, dates and assets before rendering. Revert a commit to restore an earlier edition.

This setup suits one author or a small team comfortable with Git. It uses Next.js, React and TypeScript. Article pages are prebuilt. Search and filtered archives run on a Next.js server. Use a Next.js host for the full site.

## Start your own site

1. Select **Use this template → Create a new repository** on GitHub. Clone **your copy** and enter its root directory.
2. Use Node.js 22.18 or later in the 22.x line. If you use nvm, run `nvm install` here.
3. Run the following commands and open [localhost:3000](http://localhost:3000).

```sh
npm ci
npm run dev
```

The fictional **Paper Trail** demo contains two posts, two projects and three categories. Try searching for “walking” or opening the Projects filters.

### Make it yours

Edit **[src/data/site.ts](src/data/site.ts)**. One file controls the public identity.

| Setting | What to change |
| --- | --- |
| `site` | Site name, language metadata, description, archive introductions and optional newsletter URL |
| `profile` | Display name, role, two short lines of introduction, avatar path and public email |
| `socialLinks` | Names and full HTTPS URLs. Blank links are disabled. Delete rows to hide them. |
| `about` | Heading, introduction and ordered sections. Each section can have a paragraph, a list of label/value pairs, or both. |

Put a square portrait in `public/images/` and use a path like `/images/me.webp`. The Email dialog explains the demo until you set an address. RSS works at `/rss` without a subscription provider. Set `site.newsletter` to point the home button to your own signup page.

Replace the four linked example notes together, or remove their cross-links before deleting one. Remove unused demo images when done. Keep the templates. Supply any category as plain text in a note, including non-English names.

**Setting up with an AI assistant?** Paste this into a chat opened in your new repository.

> Read AGENTS.md and docs/writing.md. Help me personalize this site. Ask for missing public details and what to do with the demo in one message. Keep the four navigation links and minimalist layout. Put my posts and projects in content/. Run the checks and production build, then give me a local preview link. Wait for my approval before publishing.

## Write in one folder

| Folder | What goes here |
| --- | --- |
| `content/posts/` | Articles, one `.md` file per post |
| `content/projects/` | Projects, one `.md` file per project |
| `content/assets/` | Images used in your writing |
| `content/templates/` | Starting points to copy into the folders above |
| `content/project-posts/` | Optional chapters for a series. Create this folder when needed. |

### Recommended editor · Obsidian

Any text editor works. We recommend [Obsidian](https://obsidian.md/) because you can see all your files in one sidebar, edit a note and preview its formatting, links and images in the same window. Choose **Open folder as vault** and select the existing `content/` folder. No plugin or sync service is required. Set the attachment folder to `assets` and, if you use Templates, choose `templates`.

**Already using an earlier version?** Back up your notes before updating. Move any remaining personal notes, attachments and local Obsidian settings from the old folder into `content/` without overwriting files. Reopen `content/` as your vault. Links within the folder keep their paths.

### Try your first post

Save this as `content/posts/Window Light.md`. The six lines between the two `---` markers describe the page. Everything below them is the article.

```md
---
status: published
title: Window light
slug: window-light
summary: A sketch of the same chair at three times of day.
publishedAt: 2026-06-01
category: Drawing
tags: [Light, Sketchbook]
---

## Morning

The shadow reached all the way to the door.
```

With `npm run dev` running, save and refresh **/posts/window-light**. For a project, use `content/projects/` and the same fields. See [all fields, images, Wiki links and collections](docs/writing.md).

### Connect hosting once

Import your GitHub copy into Vercel as **Next.js**. Use the repository root, Node.js 22.x, `npm ci` and `npm run build`. Set the production branch to `main`. The site uses the Vercel production hostname by default. Set `NEXT_PUBLIC_SITE_URL` to your public origin, such as `https://example.com`, when using a custom domain or another host. Redeploy after changing it.

### Publish each change

1. Set `status: published` and a publication date. Run `npm run check`.
2. Commit the changed Markdown, any referenced assets and any intentional configuration changes. Review the staged diff and push to your GitHub copy.
3. With Vercel connected, a branch push can provide a preview. Merge to `main` to publish, or push directly to your production branch. GitHub Actions runs checks independently of hosting.

```sh
git add "content/posts/Window Light.md"
git diff --cached
git commit -m "Publish Window light"
git push
```

Saving a note updates the local preview. The Git push triggers the connected host. The build converts Markdown into MDX, copies referenced assets and renders the site. Commit your sources in `content/`. Generated `.generated/` and `public/content/` stay out of Git.

> **Privacy** · Only published notes appear on the site. Anyone with repository access can still read committed drafts, archived notes, files and Git history. Keep sensitive work outside the repository. Everything under `public/` is directly accessible.

## Maintenance

| Command | Purpose |
| --- | --- |
| `npm run dev` | Read the content folder, watch saves and serve locally |
| `npm run check` | Sync, verify output, run tests, lint and type-check |
| `npm run build` | Regenerate and verify content, then build the production site |
| `npm run check:preview` | After building, start a temporary server and check the archives, sample routes and sitemap |
| `npm start` | Serve a completed production build |
| `npm run content:sync` | Regenerate content manually if a file watcher misses a save |

The [MIT license](LICENSE) covers the template and sample material. Choose how to license your own writing and images.
