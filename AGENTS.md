# Set up a personal website from this template

This is a lightweight Markdown CMS. Use a text editor and the local `content/` folder. Obsidian is an optional editor. Do not install it or require a plugin. Run commands from the repository root.

## First conversation

Read `src/data/site.ts`, [the writing guide](docs/writing.md) and the existing public notes. If the owner is personalizing this template, ask for **only the missing information**, in one message in their language. For an existing site, preserve their work and limit changes to the request.

1. What site name, display name, role and short introduction should appear? What will you write about, and in which language?
2. What should About Me say? Are there sections such as experience, interests or tools? Do you have a local portrait, or should the illustration stay?
3. Which public contact links, email and newsletter URL should appear? These are optional. Never ask for passwords or API keys.
4. Should I keep the demo for preview, remove it or replace it? For each new entry, ask for the type, title, text, category, publication date and whether it is ready to publish. Ask about images and tags if relevant.
5. If deployment is requested, which host and public domain will you use?

Do not invent biography, contact details, dates or project results. You can derive a concise summary and unique slug from supplied text. If publication status is unclear, save as a draft and explain that it will be hidden. If the owner wants a first preview without their own material, keep the samples with their consent.

## Editing map

- Keep the four navigation links and the minimalist styling unless asked to change them.
- Edit **`src/data/site.ts`**. Replace all demo copy in `site` (including metadata and archive introductions), `profile` and `about`. The `language` field sets the HTML language, not the UI labels. Keep or remove optional About sections as requested.
- Put the portrait in `public/images/` and use a browser path like `/images/me.webp`. Use only consented public details. Blank social URLs leave disabled buttons. Remove unwanted rows from `socialLinks`. Blank email shows the setup message. Leave `site.newsletter` empty for RSS.
- Write plain UTF-8 Markdown to `content/posts/` or `content/projects/`. Put images in `content/assets/`. Use the examples in [docs/writing.md](docs/writing.md) or copy a file from `content/templates/`. Create missing folders as needed. Optional chapters belong in `content/project-posts/<parent-slug>/`.
- Every published post and project starts with YAML between two lines containing `---`. Include `status: published`, `title`, `slug`, `summary`, `publishedAt` (YYYY-MM-DD) and `category`. Use a globally unique lowercase ASCII slug with hyphens. Categories come directly from files. Use a YAML list for tags. Set `updatedAt` only if needed. No frontmatter plugin is required.
- For a clean replacement, identify the original four sample slugs (`the-long-way-home`, `a-second-pass-of-blue`, `river-fold`, `citrus-club`). Check for edits and incoming references. Replace linked examples together and remove only unused demo assets. Preserve the owner's files, the Markdown templates and the license.
- Never put source notes in `.generated/` or `public/content/`. Both are generated and ignored by Git. Do not import a private notes folder. Draft status hides a note on the website, but committed files remain visible in the repository.

## Verify before handoff

1. On a fresh copy, use Node.js 22.x (22.18 or newer) and run `npm ci`, `npm run check`, `npm run build` and `npm run check:preview`. Fix any errors in the source. Never hand-edit compiled MDX.
2. Run `npm run dev` and open the printed local URL. Verify the four pages, portrait, About sections, contact states, search, categories and one detail route per published type. Check mobile and desktop. Check `/rss` and `/sitemap.xml` for published URLs and the absence of drafts.
3. Review `git status --short` and the diff. Report the preview link, checks run, missing information and any remaining demo content. Do not push or deploy unless asked. Hosting uses the repository root.
