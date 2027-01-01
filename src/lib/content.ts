import fs from "node:fs";
import path from "node:path";
import GithubSlugger from "github-slugger";
import matter from "gray-matter";

export type ContentStatus = "draft" | "published" | "archived";
export const CONTENT_LABELS = { post: "Post", project: "Project" } as const;
export type ProjectLayout = "article" | "collection";
export type ProjectPostView = "list" | "cards";
type BaseContentMeta = {
  title: string;
  slug: string;
  summary: string;
  coverImage?: string;
  coverImageLight?: string;
  publishedAt?: string;
  updatedAt: string;
  status: ContentStatus;
  category: string;
  tags: string[];
  pinned: boolean;
};

export type PostMeta = BaseContentMeta & {
  type: "post";
  relatedPosts: string[];
  relatedProjects: string[];
};

export type ProjectMeta = BaseContentMeta & {
  type: "project";
  layout: ProjectLayout;
  postView: ProjectPostView;
  techStack: string[];
  demoUrl?: string;
  repositoryUrl?: string;
  relatedPosts: string[];
  relatedProjects: string[];
};

export type Post = PostMeta & { content: string };
export type Project = ProjectMeta & { content: string };
export type ProjectPostMeta = {
  type: "project-post";
  title: string;
  slug: string;
  summary: string;
  tags: string[];
  publishedAt?: string;
  updatedAt: string;
  status: ContentStatus;
  project: string;
  section: string;
  order: number;
};
export type ProjectPost = ProjectPostMeta & { content: string };
export type ContentMeta = PostMeta | ProjectMeta;

export type TableOfContentsItem = {
  id: string;
  level: 2 | 3;
  title: string;
};

const generatedRoot = path.join(process.cwd(), ".generated");
const postDirectory = path.join(generatedRoot, "posts");
const projectDirectory = path.join(generatedRoot, "projects");
const projectPostDirectory = path.join(generatedRoot, "project-posts");

function optionalString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function stringList(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map(String).map((item) => item.trim()).filter(Boolean);
  }

  return typeof value === "string"
    ? value.split(",").map((item) => item.trim()).filter(Boolean)
    : [];
}

function requiredString(data: Record<string, unknown>, field: string, filePath: string): string {
  const value = optionalString(data[field]);

  if (!value) {
    throw new Error(`Missing required frontmatter field "${field}" in ${filePath}`);
  }

  return value;
}

function requiredContentStatus(data: Record<string, unknown>, filePath: string): ContentStatus {
  const value = requiredString(data, "status", filePath);
  if (value === "draft" || value === "published" || value === "archived") return value;
  throw new Error(`Invalid content status "${value}" in ${filePath}`);
}

function projectLayout(data: Record<string, unknown>, filePath: string): ProjectLayout {
  const value = optionalString(data.layout) ?? "article";
  if (value === "article" || value === "collection") return value;
  throw new Error(`Invalid project layout "${value}" in ${filePath}`);
}

function projectPostView(data: Record<string, unknown>, filePath: string): ProjectPostView {
  const value = optionalString(data.postView) ?? "list";
  if (value === "list" || value === "cards") return value;
  throw new Error(`Invalid project post view "${value}" in ${filePath}`);
}

function requiredPositiveInteger(data: Record<string, unknown>, field: string, filePath: string): number {
  const value = data[field];
  if (typeof value === "number" && Number.isInteger(value) && value > 0) return value;
  throw new Error(`Invalid positive integer field "${field}" in ${filePath}`);
}

export function isVisibleContentStatus(status: ContentStatus): boolean {
  return status === "published";
}

function publicationDate(data: Record<string, unknown>, status: ContentStatus, filePath: string): string | undefined {
  const value = optionalString(data.publishedAt);
  if (status !== "draft" && !value) {
    throw new Error(`Missing required frontmatter field "publishedAt" in ${filePath}`);
  }
  return value;
}

function readFiles(directory: string): string[] {
  if (!fs.existsSync(directory)) {
    return [];
  }

  return fs.readdirSync(directory).filter((fileName) => fileName.endsWith(".mdx"));
}

function readPostFile(fileName: string): Post {
  const filePath = path.join(postDirectory, fileName);
  const file = fs.readFileSync(filePath, "utf8");
  const { content, data } = matter(file);
  const slug = optionalString(data.slug) ?? fileName.replace(/\.mdx$/, "");
  const status = requiredContentStatus(data, filePath);

  return {
    type: "post",
    title: requiredString(data, "title", filePath),
    slug,
    summary: requiredString(data, "summary", filePath),
    coverImage: optionalString(data.coverImage),
    coverImageLight: optionalString(data.coverImageLight),
    publishedAt: publicationDate(data, status, filePath),
    updatedAt: requiredString(data, "updatedAt", filePath),
    status,
    category: requiredString(data, "category", filePath),
    tags: stringList(data.tags),
    pinned: Boolean(data.pinned),
    relatedPosts: stringList(data.relatedPosts),
    relatedProjects: stringList(data.relatedProjects),
    content
  };
}

function readProjectFile(fileName: string): Project {
  const filePath = path.join(projectDirectory, fileName);
  const file = fs.readFileSync(filePath, "utf8");
  const { content, data } = matter(file);
  const slug = optionalString(data.slug) ?? fileName.replace(/\.mdx$/, "");
  const status = requiredContentStatus(data, filePath);

  return {
    type: "project",
    title: requiredString(data, "title", filePath),
    slug,
    summary: requiredString(data, "summary", filePath),
    coverImage: optionalString(data.coverImage),
    coverImageLight: optionalString(data.coverImageLight),
    publishedAt: publicationDate(data, status, filePath),
    updatedAt: requiredString(data, "updatedAt", filePath),
    status,
    category: requiredString(data, "category", filePath),
    tags: stringList(data.tags),
    layout: projectLayout(data, filePath),
    postView: projectPostView(data, filePath),
    techStack: stringList(data.techStack),
    pinned: Boolean(data.pinned),
    demoUrl: optionalString(data.demoUrl),
    repositoryUrl: optionalString(data.repositoryUrl),
    relatedPosts: stringList(data.relatedPosts),
    relatedProjects: stringList(data.relatedProjects),
    content
  };
}

function readProjectPostFile(directoryName: string, fileName: string): ProjectPost {
  const filePath = path.join(projectPostDirectory, directoryName, fileName);
  const file = fs.readFileSync(filePath, "utf8");
  const { content, data } = matter(file);
  const slug = optionalString(data.slug) ?? fileName.replace(/\.mdx$/, "");
  const status = requiredContentStatus(data, filePath);
  const project = requiredString(data, "project", filePath);

  if (project !== directoryName) {
    throw new Error(`Project post parent "${project}" does not match directory "${directoryName}" in ${filePath}`);
  }

  return {
    type: "project-post",
    title: requiredString(data, "title", filePath),
    slug,
    summary: requiredString(data, "summary", filePath),
    tags: stringList(data.tags),
    publishedAt: publicationDate(data, status, filePath),
    updatedAt: requiredString(data, "updatedAt", filePath),
    status,
    project,
    section: requiredString(data, "section", filePath),
    order: requiredPositiveInteger(data, "order", filePath),
    content
  };
}

function readAllProjectPostFiles(): ProjectPost[] {
  if (!fs.existsSync(projectPostDirectory)) return [];

  return fs.readdirSync(projectPostDirectory, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .flatMap((entry) => fs.readdirSync(path.join(projectPostDirectory, entry.name))
      .filter((fileName) => fileName.endsWith(".mdx"))
      .map((fileName) => readProjectPostFile(entry.name, fileName)));
}

function newestFirst(a: { updatedAt: string }, b: { updatedAt: string }): number {
  return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
}

export function comparePinnedFirst(
  a: Pick<ContentMeta, "pinned" | "updatedAt">,
  b: Pick<ContentMeta, "pinned" | "updatedAt">
): number {
  return Number(b.pinned) - Number(a.pinned) || new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
}

export function getAllPosts(): PostMeta[] {
  return readFiles(postDirectory)
    .map(readPostFile)
    .filter((post) => isVisibleContentStatus(post.status))
    .sort(comparePinnedFirst)
    .map(({ content, ...meta }) => {
      void content;
      return meta;
    });
}

export function getPostBySlug(slug: string): Post | null {
  const fileName = readFiles(postDirectory).find((candidate) => {
    const parsed = matter(fs.readFileSync(path.join(postDirectory, candidate), "utf8"));
    return (optionalString(parsed.data.slug) ?? candidate.replace(/\.mdx$/, "")) === slug;
  });

  if (!fileName) return null;
  const post = readPostFile(fileName);
  return isVisibleContentStatus(post.status) ? post : null;
}

export function getAllProjects(): ProjectMeta[] {
  return readFiles(projectDirectory)
    .map(readProjectFile)
    .filter((project) => isVisibleContentStatus(project.status))
    .sort(comparePinnedFirst)
    .map(({ content, ...meta }) => {
      void content;
      return meta;
    });
}

export function getProjectBySlug(slug: string): Project | null {
  const fileName = readFiles(projectDirectory).find((candidate) => {
    const parsed = matter(fs.readFileSync(path.join(projectDirectory, candidate), "utf8"));
    return (optionalString(parsed.data.slug) ?? candidate.replace(/\.mdx$/, "")) === slug;
  });

  if (!fileName) return null;
  const project = readProjectFile(fileName);
  return isVisibleContentStatus(project.status) ? project : null;
}

export function getAllProjectPosts(project?: string): ProjectPostMeta[] {
  return readAllProjectPostFiles()
    .filter((post) => isVisibleContentStatus(post.status) && (!project || post.project === project))
    .sort((a, b) => a.section.localeCompare(b.section) || a.order - b.order || a.title.localeCompare(b.title))
    .map(({ content, ...meta }) => {
      void content;
      return meta;
    });
}

export function getProjectPostBySlug(project: string, slug: string): ProjectPost | null {
  const post = readAllProjectPostFiles().find((candidate) => candidate.project === project && candidate.slug === slug);
  return post && isVisibleContentStatus(post.status) ? post : null;
}

export function getAllContent(): ContentMeta[] {
  return [...getAllPosts(), ...getAllProjects()].sort(newestFirst);
}

export function getHomeContent(limit: number) {
  const posts = getAllPosts();
  const projects = getAllProjects();
  return {
    updates: [...posts, ...projects].sort(comparePinnedFirst).slice(0, limit),
    postCount: posts.length,
    projectCount: projects.length
  };
}

export function getContentHref(item: ContentMeta | ProjectPostMeta): string {
  if (item.type === "project-post") return `/projects/${item.project}/${item.slug}`;
  return item.type === "post" ? `/posts/${item.slug}` : `/projects/${item.slug}`;
}

export function formatContentDate(value: string): string {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric"
  }).format(new Date(`${value}T00:00:00`));
}

export function searchContent(
  query: string,
  filters: { category?: string; tag?: string } = {}
): (ContentMeta | ProjectPostMeta)[] {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  const category = filters.category?.trim().toLowerCase();
  const tag = filters.tag?.trim().toLowerCase();

  if (terms.length === 0 && !category && !tag) return [];

  const items = getAllContent();
  // Search nested articles only when their parent collection is visible.
  const candidates: (ContentMeta | ProjectPostMeta)[] = [...items];
  if (!category) {
    const collections = new Set(items.filter(item => item.type === "project" && item.layout === "collection").map(item => item.slug));
    candidates.push(...getAllProjectPosts().filter(post => collections.has(post.project)));
    candidates.sort(newestFirst);
  }

  return candidates.filter((item) => {
    const label = item.type === "project-post" ? item.section : item.category;
    if (category && label.toLowerCase() !== category) return false;
    if (tag && !item.tags.some((itemTag) => itemTag.toLowerCase() === tag)) return false;

    const searchable = [
      item.type,
      item.title,
      item.summary,
      label,
      ...item.tags,
      ...(item.type === "project" ? item.techStack : [])
    ].join(" ").toLowerCase();

    return terms.every((term) => term === `${item.type}s` || searchable.includes(term));
  });
}

export function slugifyHeading(value: string): string {
  return new GithubSlugger().slug(value);
}

export function getTableOfContents(content: string): TableOfContentsItem[] {
  const slugger = new GithubSlugger();
  return content
    .split("\n")
    .map((line) => line.match(/^(#{1,6})\s+(.+)$/))
    .filter((match): match is RegExpMatchArray => Boolean(match))
    .map((match) => {
      const title = match[2].replace(/[`*_]/g, "").trim();
      return { level: match[1].length, title, id: slugger.slug(title) };
    })
    .filter((item): item is TableOfContentsItem => item.level === 2 || item.level === 3);
}
