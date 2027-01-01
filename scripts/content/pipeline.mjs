import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import GithubSlugger from "github-slugger";
import matter from "gray-matter";
import remarkGfm from "remark-gfm";
import remarkMdx from "remark-mdx";
import remarkParse from "remark-parse";
import remarkStringify from "remark-stringify";
import { unified } from "unified";

const CONTENT_STATUSES = new Set(["draft", "published", "archived"]);
const PROJECT_LAYOUTS = new Set(["article", "collection"]);
const PROJECT_POST_VIEWS = new Set(["list", "cards"]);
const CALLOUT_TYPES = new Set(["note", "tip", "info", "warning", "caution"]);
const IMAGE_EXTENSIONS = new Set([".png", ".jpg", ".jpeg", ".webp", ".gif", ".avif"]);
const BASE_FIELDS = [
  "status",
  "title",
  "slug",
  "summary",
  "coverImage",
  "coverImageLight",
  "publishedAt",
  "updatedAt",
  "category",
  "tags",
  "pinned",
  "relatedPosts",
  "relatedProjects"
];
const POST_FIELDS = new Set(BASE_FIELDS);
const PROJECT_FIELDS = new Set([
  ...BASE_FIELDS,
  "layout",
  "postView",
  "techStack",
  "demoUrl",
  "repositoryUrl"
]);
const PROJECT_POST_FIELDS = new Set([
  "status",
  "title",
  "slug",
  "summary",
  "tags",
  "publishedAt",
  "updatedAt",
  "project",
  "section",
  "order"
]);
const GENERATED_ROOT = ".generated";
const GENERATED_MANIFEST = `${GENERATED_ROOT}/.generated-manifest.json`;

const markdownProcessor = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkMdx)
  .use(remarkStringify, {
    bullet: "-",
    fences: true,
    listItemIndent: "one",
    rule: "-"
  });

export class ContentPipelineError extends Error {
  constructor(message, filePath) {
    super(filePath ? `${message} (${filePath})` : message);
    this.name = "ContentPipelineError";
  }
}

function defaultRepoRoot() {
  const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
  return path.resolve(scriptDirectory, "../..");
}

function isInside(parent, candidate) {
  const relative = path.relative(parent, candidate);
  return relative === "" || (!relative.startsWith("..") && !path.isAbsolute(relative));
}

function normalizedRelative(from, target) {
  return path.relative(from, target).split(path.sep).join("/");
}

async function pathExists(filePath) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function listFiles(directory, predicate = () => true) {
  if (!(await pathExists(directory))) return [];
  const entries = await fs.readdir(directory, { withFileTypes: true });
  const files = [];

  for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await listFiles(entryPath, predicate));
    if (entry.isFile() && predicate(entryPath)) files.push(entryPath);
  }

  return files;
}

function requiredString(data, field, filePath) {
  const value = data[field];
  if (typeof value !== "string" || !value.trim()) {
    throw new ContentPipelineError(`Frontmatter field "${field}" must be a non-empty string`, filePath);
  }
  return value.trim();
}

function optionalString(data, field, filePath) {
  const value = data[field];
  if (value === undefined || value === null || value === "") return undefined;
  if (typeof value !== "string") {
    throw new ContentPipelineError(`Frontmatter field "${field}" must be a string`, filePath);
  }
  return value.trim() || undefined;
}

function requiredBoolean(data, field, filePath) {
  if (typeof data[field] !== "boolean") {
    throw new ContentPipelineError(`Frontmatter field "${field}" must be true or false`, filePath);
  }
  return data[field];
}

function requiredPositiveInteger(data, field, filePath) {
  const value = data[field];
  if (!Number.isInteger(value) || value < 1) {
    throw new ContentPipelineError(`Frontmatter field "${field}" must be a positive integer`, filePath);
  }
  return value;
}

function requiredStringList(data, field, filePath) {
  const value = data[field];
  if (!Array.isArray(value) || value.some((item) => typeof item !== "string" || !item.trim())) {
    throw new ContentPipelineError(`Frontmatter field "${field}" must be an array of non-empty strings`, filePath);
  }
  const normalized = value.map((item) => item.trim());
  if (new Set(normalized).size !== normalized.length) {
    throw new ContentPipelineError(`Frontmatter field "${field}" contains duplicate values`, filePath);
  }
  return normalized;
}

function normalizeDate(value, field, filePath, { optional = false } = {}) {
  if (value === undefined || value === null || value === "") {
    if (optional) return undefined;
    throw new ContentPipelineError(`Frontmatter field "${field}" is required`, filePath);
  }

  let normalized;
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) {
      throw new ContentPipelineError(`Frontmatter field "${field}" is not a valid date`, filePath);
    }
    normalized = value.toISOString().slice(0, 10);
  } else if (typeof value === "string") {
    normalized = value.trim();
  } else {
    throw new ContentPipelineError(`Frontmatter field "${field}" must be a date using YYYY-MM-DD`, filePath);
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(normalized)) {
    throw new ContentPipelineError(`Frontmatter field "${field}" must use YYYY-MM-DD`, filePath);
  }
  const parsed = new Date(`${normalized}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== normalized) {
    throw new ContentPipelineError(`Frontmatter field "${field}" is not a valid date`, filePath);
  }
  return normalized;
}

function validateUrl(value, field, filePath) {
  if (!value) return value;
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new ContentPipelineError(`Frontmatter field "${field}" must be an absolute HTTP(S) URL`, filePath);
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new ContentPipelineError(`Frontmatter field "${field}" must be an absolute HTTP(S) URL`, filePath);
  }
  return value;
}

function validateFrontmatter(data, type, filePath) {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new ContentPipelineError("A YAML frontmatter object is required", filePath);
  }

  const allowedFields = type === "post" ? POST_FIELDS : type === "project" ? PROJECT_FIELDS : PROJECT_POST_FIELDS;
  const fields = Object.keys(data);
  for (const field of fields) {
    if (!allowedFields.has(field)) {
      throw new ContentPipelineError(`Unknown frontmatter field "${field}"`, filePath);
    }
  }

  const status = requiredString(data, "status", filePath);
  data.status = status;
  if (!CONTENT_STATUSES.has(status)) {
    throw new ContentPipelineError(`Unsupported content status "${status}"`, filePath);
  }

  const title = requiredString(data, "title", filePath);
  const slug = requiredString(data, "slug", filePath);
  data.slug = slug;
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new ContentPipelineError('Frontmatter field "slug" must be lowercase ASCII kebab-case', filePath);
  }

  requiredString(data, "summary", filePath);
  const updatedAt = normalizeDate(data.updatedAt || data.publishedAt, "updatedAt", filePath);
  const publishedAt = normalizeDate(data.publishedAt, "publishedAt", filePath, { optional: true });
  if (status !== "draft" && !publishedAt) {
    throw new ContentPipelineError(`Frontmatter field "publishedAt" is required when status is "${status}"`, filePath);
  }
  if (publishedAt) {
    if (updatedAt < publishedAt) {
      throw new ContentPipelineError('Frontmatter field "updatedAt" cannot be earlier than "publishedAt"', filePath);
    }
  }
  data.updatedAt = updatedAt;
  data.publishedAt = publishedAt;

  if (type === "project-post") {
    if (data.tags !== undefined) data.tags = requiredStringList(data, "tags", filePath);
    requiredString(data, "project", filePath);
    data.section = requiredString(data, "section", filePath);
    data.project = data.project.trim();
    requiredPositiveInteger(data, "order", filePath);
    return { title, slug };
  }

  data.category = requiredString(data, "category", filePath);
  for (const field of ["tags", "relatedPosts", "relatedProjects"]) {
    data[field] ??= [];
    data[field] = requiredStringList(data, field, filePath);
  }
  data.pinned ??= false;
  requiredBoolean(data, "pinned", filePath);
  optionalString(data, "coverImage", filePath);
  optionalString(data, "coverImageLight", filePath);

  if (type === "project") {
    const layout = optionalString(data, "layout", filePath);
    if (layout && !PROJECT_LAYOUTS.has(layout)) {
      throw new ContentPipelineError(`Unsupported project layout "${layout}"`, filePath);
    }
    const postView = optionalString(data, "postView", filePath);
    if (postView && !PROJECT_POST_VIEWS.has(postView)) {
      throw new ContentPipelineError(`Unsupported project post view "${postView}"`, filePath);
    }
    if (postView && layout !== "collection") {
      throw new ContentPipelineError('Frontmatter field "postView" is only supported when layout is "collection"', filePath);
    }
    data.techStack ??= [];
    data.techStack = requiredStringList(data, "techStack", filePath);
    validateUrl(optionalString(data, "demoUrl", filePath), "demoUrl", filePath);
    validateUrl(optionalString(data, "repositoryUrl", filePath), "repositoryUrl", filePath);
  }

  return { title, slug };
}

function textFromNode(node) {
  if (typeof node.value === "string") return node.value;
  if (Array.isArray(node.children)) return node.children.map(textFromNode).join("");
  return "";
}

function collectHeadings(tree) {
  const slugger = new GithubSlugger();
  const headingsByText = new Map();
  const headingIds = new Set();

  function walk(node) {
    if (node.type === "heading") {
      const title = textFromNode(node).trim();
      const id = slugger.slug(title);
      headingIds.add(id);
      const key = title.normalize("NFKC").toLocaleLowerCase();
      if (!headingsByText.has(key)) headingsByText.set(key, id);
    }
    if (Array.isArray(node.children)) node.children.forEach(walk);
  }

  walk(tree);
  return { headingsByText, headingIds };
}

function validateSourceAst(tree, filePath) {
  function walk(node) {
    if (node.type === "html" || node.type.startsWith("mdx")) {
      throw new ContentPipelineError("Raw HTML, JSX, import, and export syntax are not supported in source Markdown", filePath);
    }
    if (node.type === "code" && ["dataview", "dataviewjs", "mermaid"].includes((node.lang ?? "").toLowerCase())) {
      throw new ContentPipelineError(`Unsupported plugin code block "${node.lang}"`, filePath);
    }
    if (node.type === "paragraph" && /^\s*(?:import|export)\s/m.test(textFromNode(node))) {
      throw new ContentPipelineError("MDX import and export statements are not supported in source Markdown", filePath);
    }
    if (Array.isArray(node.children)) node.children.forEach(walk);
  }

  walk(tree);
}

function sourceIsVisible(note) {
  return note.data.status === "published";
}

async function loadNotes(sourceRoot) {
  const definitions = [
    { type: "post", directory: path.join(sourceRoot, "posts") },
    { type: "project", directory: path.join(sourceRoot, "projects") },
    { type: "project-post", directory: path.join(sourceRoot, "project-posts") }
  ];
  const notes = [];

  for (const definition of definitions) {
    const files = await listFiles(definition.directory, (filePath) => filePath.endsWith(".md"));
    for (const filePath of files) {
      const source = await fs.readFile(filePath, "utf8");
      if (!/^---[ \t]*\r?\n/.test(source)) {
        throw new ContentPipelineError("Start the note with a plain YAML delimiter (---)", filePath);
      }
      const parsed = matter(source);
      const identity = {
        type: definition.type,
        filePath,
        sourceKey: normalizedRelative(sourceRoot, filePath).replace(/\.md$/i, ""),
        fileName: path.basename(filePath, path.extname(filePath))
      };
      // Keep drafts addressable for link checks even while their bodies are incomplete.
      if (parsed.data.status === "draft") {
        if (parsed.data.slug) {
          const slug = requiredString(parsed.data, "slug", filePath);
          notes.push({ ...identity, slug, data: { status: "draft" } });
        }
        continue;
      }
      const { title, slug } = validateFrontmatter(parsed.data, definition.type, filePath);
      const tree = markdownProcessor.parse(parsed.content);
      validateSourceAst(tree, filePath);
      notes.push({
        ...identity,
        title,
        slug,
        data: structuredClone(parsed.data),
        tree,
        ...collectHeadings(tree),
        assets: new Map()
      });
    }
  }

  return notes;
}

function buildNoteIndex(notes) {
  const bySlug = new Map();
  const aliases = new Map();

  function addAlias(alias, note) {
    const key = alias.replace(/\\/g, "/").replace(/\.md$/i, "").normalize("NFKC").toLocaleLowerCase();
    const candidates = aliases.get(key) ?? [];
    if (!candidates.includes(note)) candidates.push(note);
    aliases.set(key, candidates);
  }

  for (const note of notes) {
    if (bySlug.has(note.slug)) {
      throw new ContentPipelineError(`Duplicate global slug "${note.slug}"`, note.filePath);
    }
    bySlug.set(note.slug, note);
    addAlias(note.slug, note);
    addAlias(note.fileName, note);
    addAlias(note.sourceKey, note);
  }

  return { bySlug, aliases };
}

function resolveNoteTarget(index, target, currentNote) {
  if (!target) return currentNote;
  const normalized = target.replace(/\\/g, "/").replace(/\.md$/i, "").normalize("NFKC").toLocaleLowerCase();
  const directCandidates = index.aliases.get(normalized) ?? [];
  const candidates = directCandidates.length > 0
    ? directCandidates
    : index.aliases.get(normalized.split("/").at(-1)) ?? [];

  if (candidates.length === 0) {
    throw new ContentPipelineError(`Unresolved Wiki link target "${target}"`, currentNote.filePath);
  }
  if (candidates.length > 1) {
    throw new ContentPipelineError(`Ambiguous Wiki link target "${target}"; use its path relative to content/`, currentNote.filePath);
  }
  return candidates[0];
}

function routeForNote(note) {
  if (note.type === "post") return `/posts/${note.slug}`;
  if (note.type === "project") return `/projects/${note.slug}`;
  return `/projects/${note.data.project}/${note.slug}`;
}

function resolveHeadingId(note, heading, currentNote) {
  const key = heading.normalize("NFKC").toLocaleLowerCase();
  const byTitle = note.headingsByText.get(key);
  if (byTitle) return byTitle;
  if (note.headingIds.has(heading)) return heading;
  throw new ContentPipelineError(`Heading "${heading}" does not exist in "${note.slug}"`, currentNote.filePath);
}

function splitWikiTarget(value) {
  const pipeIndex = value.indexOf("|");
  const targetPart = (pipeIndex === -1 ? value : value.slice(0, pipeIndex)).trim();
  const alias = pipeIndex === -1 ? undefined : value.slice(pipeIndex + 1).trim() || undefined;
  const headingIndex = targetPart.indexOf("#");
  return {
    target: (headingIndex === -1 ? targetPart : targetPart.slice(0, headingIndex)).trim(),
    heading: headingIndex === -1 ? undefined : targetPart.slice(headingIndex + 1).trim() || undefined,
    alias
  };
}

function safeAssetName(filePath) {
  const extension = path.extname(filePath).toLowerCase();
  const rawName = path.basename(filePath, path.extname(filePath)).normalize("NFKC").toLocaleLowerCase();
  const stem = rawName
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
  if (!stem) throw new ContentPipelineError(`Asset filename "${path.basename(filePath)}" has no usable characters`, filePath);
  return `${stem}${extension}`;
}

function buildAssetIndex(assetFiles, assetsRoot) {
  const byPath = new Map();
  const byBaseName = new Map();
  for (const filePath of assetFiles) {
    byPath.set(path.resolve(filePath), filePath);
    const relativeKey = normalizedRelative(assetsRoot, filePath).normalize("NFKC").toLocaleLowerCase();
    byPath.set(relativeKey, filePath);
    const baseName = path.basename(filePath).normalize("NFKC").toLocaleLowerCase();
    const candidates = byBaseName.get(baseName) ?? [];
    candidates.push(filePath);
    byBaseName.set(baseName, candidates);
  }
  return { byPath, byBaseName };
}

function resolveAsset(note, target, context) {
  const cleanTarget = target.replace(/\\/g, "/").trim();
  if (!cleanTarget) throw new ContentPipelineError("Image target cannot be empty", note.filePath);
  if (/^(?:https?:|data:|blob:)/i.test(cleanTarget)) {
    throw new ContentPipelineError(`Remote and inline images are not supported: "${cleanTarget}"`, note.filePath);
  }
  if (cleanTarget.startsWith("/images/")) {
    if (!context.publicImages.has(cleanTarget)) {
      throw new ContentPipelineError(`Missing file in public${cleanTarget}`, note.filePath);
    }
    return cleanTarget;
  }
  if (cleanTarget.startsWith("/")) {
    throw new ContentPipelineError(`Only existing /images/... absolute paths are supported: "${cleanTarget}"`, note.filePath);
  }

  const relativeToNote = path.resolve(path.dirname(note.filePath), cleanTarget);
  const relativeToContent = path.resolve(context.sourceRoot, cleanTarget);
  const relativeToAssets = path.resolve(context.assetsRoot, cleanTarget.replace(/^assets\//i, ""));
  const direct = [relativeToNote, relativeToContent, relativeToAssets]
    .find((candidate) => context.assetIndex.byPath.has(candidate));
  const baseCandidates = context.assetIndex.byBaseName.get(path.basename(cleanTarget).normalize("NFKC").toLocaleLowerCase()) ?? [];
  const filePath = direct ? context.assetIndex.byPath.get(direct) : baseCandidates.length === 1 ? baseCandidates[0] : undefined;

  if (!filePath) {
    if (baseCandidates.length > 1) {
      throw new ContentPipelineError(`Ambiguous image "${cleanTarget}"; use its assets-relative path`, note.filePath);
    }
    throw new ContentPipelineError(`Image "${cleanTarget}" does not exist under content/assets`, note.filePath);
  }
  if (!isInside(context.assetsRoot, filePath)) {
    throw new ContentPipelineError(`Image "${cleanTarget}" must be stored under content/assets`, note.filePath);
  }

  const extension = path.extname(filePath).toLowerCase();
  if (!IMAGE_EXTENSIONS.has(extension)) {
    throw new ContentPipelineError(`Unsupported image extension "${extension}"`, note.filePath);
  }

  const outputName = safeAssetName(filePath);
  const contentTypeFolder = note.type === "post" ? "posts" : note.type === "project" ? "projects" : "project-posts";
  const contentSlug = note.type === "project-post" ? `${note.data.project}/${note.slug}` : note.slug;
  const outputPath = `public/content/${contentTypeFolder}/${contentSlug}/${outputName}`;
  const existingSource = note.assets.get(outputPath);
  if (existingSource && existingSource !== filePath) {
    throw new ContentPipelineError(`Two image files would generate the same output name "${outputName}"`, note.filePath);
  }
  note.assets.set(outputPath, filePath);
  return `/${outputPath.replace(/^public\//, "")}`;
}

function noteLink(target, heading, note, context) {
  const targetNote = resolveNoteTarget(context.noteIndex, target, note);
  if (!sourceIsVisible(targetNote)) {
    throw new ContentPipelineError(`Visible content cannot link to hidden content "${targetNote.slug}"`, note.filePath);
  }
  const id = heading ? resolveHeadingId(targetNote, heading, note) : undefined;
  return { url: routeForNote(targetNote) + (id ? `#${id}` : ""), title: targetNote.title };
}

function decodePath(value, note) {
  try {
    return decodeURIComponent(value);
  } catch {
    throw new ContentPipelineError(`Invalid URL encoding in "${value}"`, note.filePath);
  }
}

function wikiTextNodes(value, note, context) {
  const pattern = /(!)?\[\[([^\]]+)\]\]/g;
  const nodes = [];
  let cursor = 0;
  let match;

  while ((match = pattern.exec(value)) !== null) {
    if (match.index > cursor) nodes.push({ type: "text", value: value.slice(cursor, match.index) });
    const embedded = Boolean(match[1]);
    const parsed = splitWikiTarget(match[2]);

    if (embedded) {
      if (parsed.heading) {
        throw new ContentPipelineError("Embedded note sections are not supported; only image embeds are allowed", note.filePath);
      }
      const extension = path.extname(parsed.target).toLowerCase();
      if (!IMAGE_EXTENSIONS.has(extension)) {
        throw new ContentPipelineError(`Embedded note "${parsed.target}" is not supported; only images may be embedded`, note.filePath);
      }
      const url = resolveAsset(note, parsed.target, context);
      const displayName = path.basename(parsed.target, extension);
      const alt = parsed.alias && !/^\d+(?:x\d+)?$/i.test(parsed.alias) ? parsed.alias : displayName;
      nodes.push({ type: "image", url, alt });
    } else {
      const { url, title } = noteLink(parsed.target, parsed.heading, note, context);
      const label = parsed.alias ?? (parsed.heading && !parsed.target ? parsed.heading : title);
      nodes.push({ type: "link", url, children: [{ type: "text", value: label }] });
    }
    cursor = pattern.lastIndex;
  }

  if (cursor === 0) return null;
  if (cursor < value.length) nodes.push({ type: "text", value: value.slice(cursor) });
  return nodes;
}

function transformInlineContent(node, note, context) {
  if (!Array.isArray(node.children) || node.type === "code" || node.type === "inlineCode") return;
  const nextChildren = [];

  for (const child of node.children) {
    if (child.type === "text") {
      nextChildren.push(...(wikiTextNodes(child.value, note, context) ?? [child]));
    } else {
      transformInlineContent(child, note, context);
      if (child.type === "image") {
        child.url = resolveAsset(note, decodePath(child.url, note), context);
      } else if (child.type === "link" && !/^(?:[a-z][a-z0-9+.-]*:|\/)/i.test(child.url)) {
        const [file, anchor = ""] = child.url.split("#");
        if (/\.md$/i.test(file)) {
          const relative = path.resolve(path.dirname(note.filePath), decodePath(file, note));
          if (!isInside(context.sourceRoot, relative)) {
            throw new ContentPipelineError("Markdown links must stay inside content/", note.filePath);
          }
          const target = normalizedRelative(context.sourceRoot, relative);
          child.url = noteLink(target, decodePath(anchor, note), note, context).url;
        }
      }
      nextChildren.push(child);
    }
  }

  node.children = nextChildren;
}

function stripCalloutMarker(paragraph, length) {
  for (let index = 0; index < paragraph.children.length; index += 1) {
    const child = paragraph.children[index];
    if (child.type !== "text") continue;
    const remaining = child.value.slice(length);
    if (remaining) child.value = remaining;
    else paragraph.children.splice(index, 1);
    return;
  }
}

function transformCallouts(node, note) {
  if (!Array.isArray(node.children)) return;

  node.children = node.children.map((child) => {
    if (child.type !== "blockquote") {
      transformCallouts(child, note);
      return child;
    }

    const firstParagraph = child.children?.[0];
    const firstText = firstParagraph?.type === "paragraph" ? firstParagraph.children?.find((item) => item.type === "text") : undefined;
    const marker = firstText?.value.match(/^\[!([A-Za-z]+)\][+-]?(?:[ \t]+([^\n]*))?(?:\n|$)/);
    if (!marker) {
      transformCallouts(child, note);
      return child;
    }

    const type = marker[1].toLowerCase();
    if (!CALLOUT_TYPES.has(type)) {
      throw new ContentPipelineError(`Unsupported Callout type "${marker[1]}"`, note.filePath);
    }

    stripCalloutMarker(firstParagraph, marker[0].length);
    const children = firstParagraph.children.length === 0 ? child.children.slice(1) : child.children;
    children.forEach((item) => transformCallouts(item, note));
    const title = marker[2]?.trim() || type[0].toUpperCase() + type.slice(1);

    return {
      type: "mdxJsxFlowElement",
      name: "Callout",
      attributes: [
        { type: "mdxJsxAttribute", name: "type", value: type },
        { type: "mdxJsxAttribute", name: "title", value: title }
      ],
      children
    };
  });
}

function validateRelations(notes, noteIndex) {
  for (const note of notes) {
    if (note.type === "project-post") {
      const parent = noteIndex.bySlug.get(note.data.project);
      if (!parent || parent.type !== "project") {
        throw new ContentPipelineError(`Frontmatter field "project" references missing project "${note.data.project}"`, note.filePath);
      }
      if (sourceIsVisible(note) && !sourceIsVisible(parent)) {
        throw new ContentPipelineError(`Visible content cannot belong to hidden project "${parent.slug}"`, note.filePath);
      }
      if (parent.data.layout !== "collection") {
        throw new ContentPipelineError(`Project post parent "${parent.slug}" must use layout "collection"`, note.filePath);
      }
      continue;
    }

    const relations = [
      ["relatedPosts", "post"],
      ["relatedProjects", "project"]
    ];
    for (const [field, expectedType] of relations) {
      for (const slug of note.data[field]) {
        const target = noteIndex.bySlug.get(slug);
        if (!target || target.type !== expectedType) {
          throw new ContentPipelineError(`Frontmatter field "${field}" references missing ${expectedType} "${slug}"`, note.filePath);
        }
        if (target === note) {
          throw new ContentPipelineError(`Frontmatter field "${field}" cannot reference the note itself`, note.filePath);
        }
        if (sourceIsVisible(note) && !sourceIsVisible(target)) {
          throw new ContentPipelineError(`Visible content cannot relate to hidden content "${slug}"`, note.filePath);
        }
      }
    }
  }

  const positions = new Map();
  for (const note of notes.filter((candidate) => candidate.type === "project-post")) {
    const key = `${note.data.project}:${note.data.section}:${note.data.order}`;
    const existing = positions.get(key);
    if (existing) {
      throw new ContentPipelineError(
        `Project posts "${existing.slug}" and "${note.slug}" share section order ${note.data.order}`,
        note.filePath
      );
    }
    positions.set(key, note);
  }
}

function canonicalFrontmatter(note) {
  if (note.type === "project-post") {
    const ordered = {};
    for (const field of ["status", "title", "slug", "summary", "tags", "publishedAt", "updatedAt", "project", "section", "order"]) {
      if (note.data[field] !== undefined && note.data[field] !== null && note.data[field] !== "") {
        ordered[field] = note.data[field];
      }
    }
    return ordered;
  }

  const fields = [
    "status",
    "title",
    "slug",
    "summary",
    "coverImage",
    "coverImageLight",
    "publishedAt",
    "updatedAt",
    "category",
    "tags",
    ...(note.type === "project" ? ["layout", "postView"] : []),
    ...(note.type === "project" ? ["techStack"] : []),
    "pinned",
    ...(note.type === "project" ? ["demoUrl", "repositoryUrl"] : []),
    "relatedPosts",
    "relatedProjects"
  ];
  const ordered = {};
  for (const field of fields) {
    if (note.data[field] !== undefined && note.data[field] !== null && note.data[field] !== "") {
      ordered[field] = note.data[field];
    }
  }
  return ordered;
}

function generatedMarkdown(note, context) {
  transformCallouts(note.tree, note);
  transformInlineContent(note.tree, note, context);

  for (const field of ["coverImage", "coverImageLight"]) {
    const coverImage = note.data[field];
    if (coverImage) {
      const embeddedMatch = coverImage.match(/^!\[\[([^\]]+)\]\]$/);
      note.data[field] = resolveAsset(note, embeddedMatch ? splitWikiTarget(embeddedMatch[1]).target : coverImage, context);
    }
  }

  const body = markdownProcessor.stringify(note.tree).trimEnd();
  return matter.stringify(`\n${body}\n`, canonicalFrontmatter(note)).trimEnd() + "\n";
}

function manifestText(paths) {
  return `${JSON.stringify({ version: 1, files: [...paths].sort() }, null, 2)}\n`;
}

export async function buildContent(options = {}) {
  const repoRoot = path.resolve(options.repoRoot ?? defaultRepoRoot());
  const sourceRoot = path.join(repoRoot, "content");
  if (!(await pathExists(sourceRoot))) {
    throw new ContentPipelineError("Missing content/ folder. Put Markdown in content/posts/ or content/projects/.", sourceRoot);
  }
  const assetsRoot = path.join(sourceRoot, "assets");
  const notes = await loadNotes(sourceRoot);
  const noteIndex = buildNoteIndex(notes);
  validateRelations(notes.filter(note => note.data.status !== "draft"), noteIndex);

  const assetFiles = await listFiles(assetsRoot);
  const publicRoot = path.join(repoRoot, "public");
  const images = await listFiles(path.join(publicRoot, "images"));
  const context = {
    publicImages: new Set(images.map(file => "/" + normalizedRelative(publicRoot, file))),
    sourceRoot,
    assetsRoot,
    noteIndex,
    assetIndex: buildAssetIndex(assetFiles, assetsRoot)
  };
  const generated = new Map();

  for (const note of notes.filter(sourceIsVisible)) {
    const directory = note.type === "post" ? "posts" : note.type === "project" ? "projects" : "project-posts";
    const outputSlug = note.type === "project-post" ? `${note.data.project}/${note.slug}` : note.slug;
    generated.set(`${GENERATED_ROOT}/${directory}/${outputSlug}.mdx`, generatedMarkdown(note, context));
    for (const [outputPath, sourcePath] of note.assets) {
      generated.set(outputPath, await fs.readFile(sourcePath));
    }
  }

  generated.set(GENERATED_MANIFEST, manifestText([...generated.keys()]));
  return { repoRoot, sourceRoot, notes, generated };
}

async function readOldManifest(repoRoot) {
  const manifestPath = path.join(repoRoot, GENERATED_MANIFEST);
  if (!(await pathExists(manifestPath))) return { version: 1, files: [] };
  let parsed;
  try {
    parsed = JSON.parse(await fs.readFile(manifestPath, "utf8"));
  } catch {
    throw new ContentPipelineError("Generated content manifest is not valid JSON", manifestPath);
  }
  if (parsed?.version !== 1 || !Array.isArray(parsed.files) || parsed.files.some((item) => typeof item !== "string")) {
    throw new ContentPipelineError("Generated content manifest has an unsupported shape", manifestPath);
  }
  return parsed;
}

function managedAbsolutePath(repoRoot, relativePath) {
  const absolutePath = path.resolve(repoRoot, relativePath);
  const managed = [GENERATED_ROOT, "public/content"]
    .some(dir => isInside(path.join(repoRoot, dir), absolutePath));
  if (!managed) {
    throw new ContentPipelineError(`Managed path is outside the generated directories: "${relativePath}"`);
  }
  return absolutePath;
}

async function removeEmptyParents(startPath, stopPath) {
  let current = path.dirname(startPath);
  while (current !== stopPath && isInside(stopPath, current)) {
    try {
      await fs.rmdir(current);
    } catch {
      return;
    }
    current = path.dirname(current);
  }
}

export async function syncContent(options = {}) {
  const build = await buildContent(options);
  const oldManifest = await readOldManifest(build.repoRoot);
  const expectedPaths = new Set(build.generated.keys());

  for (const relativePath of oldManifest.files) {
    if (expectedPaths.has(relativePath)) continue;
    const stalePath = managedAbsolutePath(build.repoRoot, relativePath);
    if (await pathExists(stalePath)) {
      await fs.unlink(stalePath);
      await removeEmptyParents(stalePath, build.repoRoot);
    }
  }

  const entries = [...build.generated.entries()];
  entries.sort(([left], [right]) => Number(left === GENERATED_MANIFEST) - Number(right === GENERATED_MANIFEST) || left.localeCompare(right));
  for (const [relativePath, value] of entries) {
    const outputPath = managedAbsolutePath(build.repoRoot, relativePath);
    await fs.mkdir(path.dirname(outputPath), { recursive: true });
    await fs.writeFile(outputPath, value);
  }

  return build;
}

async function actualManagedFiles(repoRoot) {
  const files = [
    ...await listFiles(path.join(repoRoot, GENERATED_ROOT)),
    ...await listFiles(path.join(repoRoot, "public", "content"))
  ];
  return files.map((filePath) => normalizedRelative(repoRoot, filePath));
}

export async function checkContent(options = {}) {
  const build = await buildContent(options);
  const errors = [];
  const expectedPaths = new Set(build.generated.keys());

  for (const [relativePath, expected] of build.generated) {
    const outputPath = managedAbsolutePath(build.repoRoot, relativePath);
    if (!(await pathExists(outputPath))) {
      errors.push(`Missing generated file: ${relativePath}`);
      continue;
    }
    const actual = await fs.readFile(outputPath);
    const expectedBuffer = Buffer.isBuffer(expected) ? expected : Buffer.from(expected);
    if (!actual.equals(expectedBuffer)) errors.push(`Generated file is out of date: ${relativePath}`);
  }

  for (const relativePath of await actualManagedFiles(build.repoRoot)) {
    if (!expectedPaths.has(relativePath)) errors.push(`Unexpected unmanaged generated file: ${relativePath}`);
  }

  return { ...build, errors };
}
