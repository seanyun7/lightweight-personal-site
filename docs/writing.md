# Writing posts and publishing projects

[Home](../README.md) · [中文说明](../README.zh-CN.md) · [Post template](../content/templates/Post%20Template.md) · [Project template](../content/templates/Project%20Template.md)

## Start with one folder

Open `content/` in your editor. Copy a template into `posts/` or `projects/`, give the file a name ending in `.md`, and fill in the fields at the top. Set `publishedAt` to the date you want to show. When ready, switch `status` from `draft` to `published`. While `npm run dev` runs, save and refresh your browser to preview the page.

**Recommended editor (optional)** · Open `content/` as an Obsidian vault to browse all your files in a sidebar, edit text and preview links and images in one place. If you use its Templates feature, choose `templates` as the template folder. Set `assets` as the attachment folder. Any text editor can make the same files.

| Inside `content/` | Purpose |
| --- | --- |
| `posts/*.md` | Independent writing at `/posts/<slug>` |
| `projects/*.md` | Work at `/projects/<slug>` |
| `project-posts/<parent>/*.md` | Optional chapters at `/projects/<parent>/<slug>` |
| `assets/` | Images referenced by notes |
| `templates/` | Starter notes, excluded from the site |

Subfolders are fine. Only the three content directories are scanned for Markdown. The file name is for you. The slug controls the public URL. Keep it stable when you rename a file.

## YAML frontmatter

Start the file with a line containing only `---`. Close the YAML with another `---`. Quote text containing a colon, a hash or a YAML keyword. The site draws the page title from the metadata. Begin body sections at `##`.

```md
---
status: published
title: "Garden atlas"
slug: garden-atlas
summary: "Six maps of a single garden."
publishedAt: 2026-06-01
category: Illustration
---

## First sketches

I started with the path between two trees.
```

These six fields work for both a post and a project.

| Field | Meaning |
| --- | --- |
| `status` | `draft` for unfinished notes, `published` for the live site, `archived` to retire an entry. A future date does not schedule a release. |
| `title`, `summary` | Nonempty strings used for headings, previews and search |
| `slug` | Unique across all content. Use lowercase ASCII letters, numbers and single hyphens. |
| `publishedAt` | Calendar date in YYYY-MM-DD format, required for published and archived notes |
| `category` | One free-form name. Filters are derived separately from each archive. Keep spelling consistent. |

A draft can start with just `status: draft`. Use complete metadata for an archived note. The pipeline validates visible links and refuses to publish a Wiki link or a related item that points to a hidden note.

### Optional fields

| Field | Example and behavior |
| --- | --- |
| `updatedAt` | Defaults to `publishedAt`. Must be that date or later. Controls recency. |
| `tags` | `[Paper, Maps]`. Use a list of distinct strings. |
| `pinned` | `true` moves an entry ahead of ordinary entries in default ordering. Defaults to `false`. |
| `coverImage` | `"assets/garden.png"`. Used on list previews and project articles. |
| `coverImageLight` | Optional alternate for the light UI. Set the main cover as well. |
| `relatedPosts`, `relatedProjects` | Lists of published slugs of the corresponding kind, for example `[river-fold]` for related projects. No self-links. Relations are one way. |

### Project fields

All are optional. For an ordinary project add any of the following inside the frontmatter.

```yaml
layout: article
techStack: [Ink, Paper]
demoUrl: "https://example.com/garden"
repositoryUrl: "https://example.com/source"
```

The tools block and links appear only when provided. For a project series, set `layout: collection` and optionally `postView: cards` or `list` (default). A collection shows its summary and chapters in place of the article body. Create a file like `project-posts/garden-atlas/shade.md` under `content/`.

```md
---
status: published
title: Drawing shade
slug: drawing-shade
summary: Charting the shadows cast by a pear tree.
publishedAt: 2026-06-02
project: garden-atlas
section: Fieldwork
order: 1
---

## At noon

I marked the end of each shadow in chalk.
```

Chapters use `project`, `section` and `order` instead of `category`. The parent must be a collection. Choose a section name and a positive integer unique in that section. Tags and update dates are optional. Publish the parent before or alongside the chapters.

## Standard Markdown and optional shortcuts

- Use ordinary Markdown headings, lists, tables, tasks and fenced code. Keep literal braces and angle brackets inside inline code when needed.
- Use ordinary links like `[A project](/projects/garden-atlas)`, relative Markdown links like `[Map](../projects/River%20Fold.md)` or a Wiki link by file name, path relative to `content/` or slug. For example, `[[River Fold]]`, `[[projects/River Fold|map]]` and `[[River Fold#The last turn|shortcut]]` resolve to public routes. Use a path relative to `content/` if a name is ambiguous.
- Add `![Illustrated map](../assets/river-fold.png)` in a post or use `![[assets/river-fold.png|Illustrated map]]`. Supported local images include PNG, JPEG, WebP, GIF and AVIF. Remote embeds and embedded notes are unsupported. A file already in `public/images/` can use `/images/name.png`.
- Use a callout marker such as `> [!TIP] Bring a pencil` followed by another blockquote line. Other supported types are NOTE, INFO, WARNING and CAUTION.
- Avoid raw HTML, JSX, JavaScript expressions, imports, exports, Dataview and Mermaid. Publish only trusted files.

## Troubleshooting

- **A save is missing.** Watch the dev terminal, fix the reported note and refresh. If needed, run `npm run content:sync`. Only published files are rendered. Check both date fields and look for unexpanded template variables.
- **A sample cannot be removed.** The two pairs link to each other. Replace all four together or remove incoming Wiki links and related slugs. Run `npm run check` again.
- **A deployment still shows old content.** Confirm the note and its assets are in the deployed commit, then check the host's build log. A local save alone does not deploy.
- **You want to withdraw a note.** Remove incoming links, set `status: archived`, commit and redeploy. Revert the commit to restore it. Earlier commits and earlier deployments can still contain the material.

Generated files in `.generated/` and `public/content/` are local build output. Never keep originals there. A successful sync removes obsolete files listed in the previous manifest.
