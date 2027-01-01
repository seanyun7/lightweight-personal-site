# Setting up a personal website

When the owner asks to turn this template into a personal site, read the existing configuration and notes first. Ask only for missing details, together in one message and in the owner's language.

1. What public site name, display name, role and short introduction should appear? What is the main subject of the site?
2. Which local image should be the avatar? Should the existing illustration stay if there is no image yet?
3. What should About Me say? Ask for optional sections such as current work, interests, experience or tools.
4. Which public email, social URLs and newsletter link should appear? All are optional. Never request passwords, keys or private contact details.
5. What categories and initial posts or projects should be included? Should the fictional samples stay for preview or be removed? Ask for the canonical domain only if available.

## Editing map

- Keep Home, Posts, Projects and About Me unless the owner requests a navigation change.
- Edit `src/data/site.ts` for profile, site descriptions, archive copy, links and About sections. Use `public/images/` for the portrait. Leave missing URLs empty or omit the corresponding social row. RSS is the default.
- Keep content in `obsidian/posts/`, `obsidian/projects/`, optional `obsidian/project-posts/` and `obsidian/assets/`. Use [the guide](docs/writing.md) and the vault templates. Category choices are derived automatically.
- Avoid inventing personal facts, links, publication dates or credentials. Keep unfinished material in local drafts. Check incoming links when replacing the four sample notes. Preserve the owner's writing.
- Never edit generated MDX or copy an entire private vault. Keep `.env.local`, Obsidian settings and secrets out of Git.
- Run `npm ci` on a fresh copy, then `npm run check` and `npm run build`. Preview with `npm run dev`. Check navigation, contact states, a post, a project, filters, search and mobile layout. Report remaining placeholders.
- Publish or push only when the owner asks. Hosting uses the repository root.
