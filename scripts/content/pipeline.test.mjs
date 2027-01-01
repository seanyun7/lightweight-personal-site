import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { buildContent, checkContent, ContentPipelineError, syncContent } from "./pipeline.mjs";

const POST_FRONTMATTER = `---
status: "published"
title: "Alpha Post"
slug: "alpha-post"
summary: "An integration-test post."
publishedAt: 2026-08-02
updatedAt: 2026-08-03
category: "Software Engineering"
tags: ["Testing"]
pinned: false
relatedPosts: []
relatedProjects: ["beta-project"]
---
`;

const PROJECT_FRONTMATTER = `---
status: "published"
title: "Beta Project"
slug: "beta-project"
summary: "An integration-test project."
publishedAt: 2026-08-02
updatedAt: 2026-08-03
category: "Software Engineering"
tags: ["Testing"]
techStack: ["Node.js"]
pinned: false
relatedPosts: ["alpha-post"]
relatedProjects: []
---
`;

const PROJECT_POST_FRONTMATTER = `---
status: "published"
title: "Gamma Topic"
slug: "gamma-topic"
summary: "A nested project topic."
tags: ["Testing"]
publishedAt: 2026-08-02
updatedAt: 2026-08-03
project: "beta-project"
section: "Algorithms"
order: 1
---
`;

async function makeRepo() {
  const repoRoot = await fs.mkdtemp(path.join(os.tmpdir(), "markdown-cms-"));
  await Promise.all([
    fs.mkdir(path.join(repoRoot, "content", "posts"), { recursive: true }),
    fs.mkdir(path.join(repoRoot, "content", "projects"), { recursive: true }),
    fs.mkdir(path.join(repoRoot, "content", "project-posts", "beta-project"), { recursive: true }),
    fs.mkdir(path.join(repoRoot, "content", "assets"), { recursive: true }),
    fs.mkdir(path.join(repoRoot, ".generated", "posts"), { recursive: true }),
    fs.mkdir(path.join(repoRoot, ".generated", "projects"), { recursive: true }),
    fs.mkdir(path.join(repoRoot, ".generated", "project-posts"), { recursive: true })
  ]);
  return repoRoot;
}

async function writeFixture(repoRoot, { postBody, projectBody, projectStatus = "published" } = {}) {
  const post = `${POST_FRONTMATTER}\n${postBody ?? `See [[beta-project#中文标题|the project]].

![[diagram one.png|Architecture diagram]]

> [!TIP] Keep it small
> Transform structure, not source strings.

\`\`\`md
[[this-is-code]]
\`\`\`
`}`;
  const project = `${PROJECT_FRONTMATTER.replace('status: "published"', `status: "${projectStatus}"`)}\n${projectBody ?? `## 中文标题

Project body.
`}`;
  await Promise.all([
    fs.writeFile(path.join(repoRoot, "content", "posts", "Alpha Post.md"), post),
    fs.writeFile(path.join(repoRoot, "content", "projects", "Beta Project.md"), project),
    fs.writeFile(path.join(repoRoot, "content", "assets", "diagram one.png"), Buffer.from([0x89, 0x50, 0x4e, 0x47]))
  ]);
}

test("converts Wiki links, Unicode headings, images, Callouts, and preserves code", async (t) => {
  const repoRoot = await makeRepo();
  t.after(() => fs.rm(repoRoot, { recursive: true, force: true }));
  await writeFixture(repoRoot);

  const result = await buildContent({ repoRoot });
  const output = result.generated.get(".generated/posts/alpha-post.mdx");
  assert.match(output, /^---\nstatus: published\n/);
  assert.match(output, /publishedAt: '2026-08-02'/);
  assert.match(output, /updatedAt: '2026-08-03'/);
  assert.match(output, /\[the project\]\(\/projects\/beta-project#中文标题\)/);
  assert.match(output, /!\[Architecture diagram\]\(\/content\/posts\/alpha-post\/diagram-one\.png\)/);
  assert.match(output, /<Callout type="tip" title="Keep it small">/);
  assert.match(output, /\[\[this-is-code\]\]/);
  assert.ok(result.generated.has("public/content/posts/alpha-post/diagram-one.png"));
});

test("publishes the Markdown post template and resolves links to it from a project", async (t) => {
  const repoRoot = await makeRepo();
  t.after(() => fs.rm(repoRoot, { recursive: true, force: true }));
  const template = await fs.readFile(new URL("../../content/templates/Post Template.md", import.meta.url), "utf8");
  const source = template
    .replace('status: "draft"', 'status: "published"')
    .replace('title: ""', 'title: "Alpha Post"')
    .replace('slug: ""', 'slug: "alpha-post"')
    .replace('summary: ""', 'summary: "A standalone post."')
    .replace("publishedAt:\n", "publishedAt: 2026-08-02\n");
  await writeFixture(repoRoot, { projectBody: "See [[posts/Alpha Post|the post]].\n" });
  await fs.writeFile(path.join(repoRoot, "content", "posts", "Alpha Post.md"), source);

  const { generated } = await syncContent({ repoRoot });
  assert.match(generated.get(".generated/posts/alpha-post.mdx"), /relatedPosts: \[\]/);
  const project = generated.get(".generated/projects/beta-project.mdx");
  assert.match(project, /relatedPosts:\n  - alpha-post/);
  assert.ok(project.includes("[the post](/posts/alpha-post)"));
  assert.deepEqual((await checkContent({ repoRoot })).errors, []);
});

test("generates nested project posts and validates their collection parent", async (t) => {
  const repoRoot = await makeRepo();
  t.after(() => fs.rm(repoRoot, { recursive: true, force: true }));
  await writeFixture(repoRoot);

  const projectPath = path.join(repoRoot, "content", "projects", "Beta Project.md");
  const collectionProject = PROJECT_FRONTMATTER.replace(
    'tags: ["Testing"]\n',
    'tags: ["Testing"]\nlayout: "collection"\npostView: "cards"\n'
  );
  await fs.writeFile(projectPath, `${collectionProject}\n## 中文标题\n\nCollection.\n`);
  await fs.writeFile(
    path.join(repoRoot, "content", "project-posts", "beta-project", "Gamma Topic.md"),
    `${PROJECT_POST_FRONTMATTER}\n## Topic notes\n\nNested body.\n`
  );

  const result = await buildContent({ repoRoot });
  const projectOutput = result.generated.get(".generated/projects/beta-project.mdx");
  assert.match(projectOutput, /layout: collection\npostView: cards/);
  const output = result.generated.get(".generated/project-posts/beta-project/gamma-topic.mdx");
  assert.match(output, /project: beta-project/);
  assert.match(output, /section: Algorithms/);
  assert.match(output, /tags:\n  - Testing/);
  assert.match(output, /## Topic notes/);

  await fs.writeFile(projectPath, `${PROJECT_FRONTMATTER}\n## 中文标题\n\nArticle.\n`);
  await assert.rejects(
    buildContent({ repoRoot }),
    (error) => error instanceof ContentPipelineError && /must use layout "collection"/.test(error.message)
  );
});

test("rejects missing project-post parents and duplicate section order", async (t) => {
  const repoRoot = await makeRepo();
  t.after(() => fs.rm(repoRoot, { recursive: true, force: true }));
  await writeFixture(repoRoot);

  const projectPath = path.join(repoRoot, "content", "projects", "Beta Project.md");
  const collectionProject = PROJECT_FRONTMATTER.replace(
    'tags: ["Testing"]\n',
    'tags: ["Testing"]\nlayout: "collection"\n'
  );
  await fs.writeFile(projectPath, `${collectionProject}\n## Collection\n`);

  const firstPath = path.join(repoRoot, "content", "project-posts", "beta-project", "Gamma Topic.md");
  await fs.writeFile(firstPath, `${PROJECT_POST_FRONTMATTER}\nBody.\n`);
  const duplicate = PROJECT_POST_FRONTMATTER
    .replace('title: "Gamma Topic"', 'title: "Delta Topic"')
    .replace('slug: "gamma-topic"', 'slug: "delta-topic"');
  await fs.writeFile(
    path.join(repoRoot, "content", "project-posts", "beta-project", "Delta Topic.md"),
    `${duplicate}\nBody.\n`
  );
  await assert.rejects(
    buildContent({ repoRoot }),
    (error) => error instanceof ContentPipelineError && /share section order 1/.test(error.message)
  );

  await fs.unlink(path.join(repoRoot, "content", "projects", "Beta Project.md"));
  await fs.unlink(path.join(repoRoot, "content", "project-posts", "beta-project", "Delta Topic.md"));
  await assert.rejects(
    buildContent({ repoRoot }),
    (error) => error instanceof ContentPipelineError && /references missing project "beta-project"/.test(error.message)
  );
});

test("requires publication dates and accepts reordered YAML fields", async (t) => {
  const repoRoot = await makeRepo();
  t.after(() => fs.rm(repoRoot, { recursive: true, force: true }));
  await writeFixture(repoRoot);

  const postPath = path.join(repoRoot, "content", "posts", "Alpha Post.md");
  const missingDate = POST_FRONTMATTER.replace("publishedAt: 2026-08-02\n", "");
  await fs.writeFile(postPath, `${missingDate}\nBody.\n`);
  await assert.rejects(
    buildContent({ repoRoot }),
    (error) => error instanceof ContentPipelineError && /publishedAt.*required/.test(error.message)
  );

  const wrongOrder = POST_FRONTMATTER
    .replace('status: "published"\n', "")
    .replace('title: "Alpha Post"\n', 'title: "Alpha Post"\nstatus: "published"\n');
  await fs.writeFile(postPath, `${wrongOrder}\nBody.\n`);
  await buildContent({ repoRoot });
});

test("rejects a visible note that links to hidden content", async (t) => {
  const repoRoot = await makeRepo();
  t.after(() => fs.rm(repoRoot, { recursive: true, force: true }));
  await writeFixture(repoRoot, { projectStatus: "draft" });

  await assert.rejects(
    buildContent({ repoRoot }),
    (error) => error instanceof ContentPipelineError && /hidden content "beta-project"/.test(error.message)
  );
});

test("rejects duplicate slugs and unsupported plugin blocks", async (t) => {
  const repoRoot = await makeRepo();
  t.after(() => fs.rm(repoRoot, { recursive: true, force: true }));
  await writeFixture(repoRoot, { postBody: "```dataview\nTABLE file.name\n```\n" });

  await assert.rejects(
    buildContent({ repoRoot }),
    (error) => error instanceof ContentPipelineError && /Unsupported plugin code block/.test(error.message)
  );

  await writeFixture(repoRoot, { postBody: "Body.\n" });
  const duplicate = POST_FRONTMATTER.replace('title: "Alpha Post"', 'title: "Duplicate"');
  await fs.writeFile(path.join(repoRoot, "content", "posts", "Duplicate.md"), `${duplicate}\nBody.\n`);
  await assert.rejects(
    buildContent({ repoRoot }),
    (error) => error instanceof ContentPipelineError && /Duplicate global slug/.test(error.message)
  );
});

test("check mode detects drift and sync only removes manifest-owned stale files", async (t) => {
  const repoRoot = await makeRepo();
  t.after(() => fs.rm(repoRoot, { recursive: true, force: true }));
  await writeFixture(repoRoot);
  await syncContent({ repoRoot });

  const generatedPost = path.join(repoRoot, ".generated", "posts", "alpha-post.mdx");
  await fs.appendFile(generatedPost, "\nchanged\n");
  const drifted = await checkContent({ repoRoot });
  assert.ok(drifted.errors.some((error) => error.includes("out of date")));

  await syncContent({ repoRoot });
  const manualFile = path.join(repoRoot, ".generated", "posts", "manual.mdx");
  await fs.writeFile(manualFile, "manual\n");
  await fs.unlink(path.join(repoRoot, "content", "posts", "Alpha Post.md"));
  await fs.writeFile(
    path.join(repoRoot, "content", "projects", "Beta Project.md"),
    `${PROJECT_FRONTMATTER.replace('relatedPosts: ["alpha-post"]', "relatedPosts: []")}\n## 中文标题\n`
  );
  await syncContent({ repoRoot });

  await assert.rejects(fs.access(generatedPost));
  await fs.access(manualFile);
  const unmanaged = await checkContent({ repoRoot });
  assert.ok(unmanaged.errors.some((error) => error.includes("Unexpected unmanaged")));
});

test("minimal frontmatter supports new categories, optional fields and dates", async (t) => {
  const repoRoot = await makeRepo();
  t.after(() => fs.rm(repoRoot, { recursive: true, force: true }));
  await fs.writeFile(path.join(repoRoot, "content", "projects", "Walk.md"), `---
title: Morning walk
status: published
slug: morning-walk
category: 城市观察
summary: One block at a time.
publishedAt: 2026-01-02
---
Hello.
`);
  const { generated } = await buildContent({ repoRoot });
  const output = generated.get(".generated/projects/morning-walk.mdx");
  assert.match(output, /category: 城市观察/);
  assert.match(output, /updatedAt: '2026-01-02'/);
  assert.match(output, /techStack: \[\]/);
  assert.match(output, /pinned: false/);
});

test("unpublishing removes generated Markdown and exclusive assets, preserving sources", async (t) => {
  const repoRoot = await makeRepo();
  t.after(() => fs.rm(repoRoot, { recursive: true, force: true }));
  await writeFixture(repoRoot);
  await syncContent({ repoRoot });
  const source = path.join(repoRoot, "content", "posts", "Alpha Post.md");
  const project = path.join(repoRoot, "content", "projects", "Beta Project.md");
  await fs.writeFile(project, PROJECT_FRONTMATTER.replace('relatedPosts: ["alpha-post"]', "relatedPosts: []"));
  for (const status of ["archived", "draft"]) {
    await fs.writeFile(source, POST_FRONTMATTER.replace("published", status) + "\n![[diagram one.png]]\n");
    const { generated } = await syncContent({ repoRoot });
    assert.equal(generated.has(".generated/posts/alpha-post.mdx"), false);
    await assert.rejects(fs.access(path.join(repoRoot, ".generated/posts/alpha-post.mdx")));
    await assert.rejects(fs.access(path.join(repoRoot, "public/content/posts/alpha-post/diagram-one.png")));
    await fs.access(path.join(repoRoot, "content/assets/diagram one.png"));
  }
  await fs.writeFile(source, "---\nstatus: draft\nslug: half-written\n---\n[[in progress");
  await syncContent({ repoRoot });
});

test("rejects missing images and keeps manifest cleanup inside generated folders", async (t) => {
  const repoRoot = await makeRepo();
  t.after(() => fs.rm(repoRoot, { recursive: true, force: true }));
  await writeFixture(repoRoot, { postBody: "![test](/images/missing.png)" });
  await assert.rejects(buildContent({ repoRoot }), /Missing file/);
  await writeFixture(repoRoot);
  await fs.writeFile(path.join(repoRoot, ".generated/.generated-manifest.json"),
    JSON.stringify({ version: 1, files: ["content/posts/Alpha Post.md"] }));
  await assert.rejects(syncContent({ repoRoot }), /outside the generated directories/);
  await fs.access(path.join(repoRoot, "content/posts/Alpha Post.md"));
});

test("a plain Markdown folder supports relative links, images and optional editor settings", async (t) => {
  const repoRoot = await makeRepo();
  t.after(() => fs.rm(repoRoot, { recursive: true, force: true }));
  await writeFixture(repoRoot, {
    postBody: "[Read](../projects/Beta%20Project.md#中文标题)\n\n![Sketch](../assets/diagram%20one.png)"
  });
  const settings = path.join(repoRoot, "content", ".obsidian");
  await fs.mkdir(settings);
  await fs.writeFile(path.join(settings, "local.md"), "Ignore this file.");
  const source = path.join(repoRoot, "content", "posts", "Alpha Post.md");
  const original = await fs.readFile(source, "utf8");
  const { generated, notes } = await syncContent({ repoRoot });
  assert.equal(notes.length, 2);
  const post = generated.get(".generated/posts/alpha-post.mdx");
  assert.ok(post.includes("[Read](/projects/beta-project#中文标题)"));
  assert.ok(post.includes("![Sketch](/content/posts/alpha-post/diagram-one.png)"));
  assert.equal(await fs.readFile(source, "utf8"), original);
  assert.deepEqual((await checkContent({ repoRoot })).errors, []);
});

test("project and chapter templates work in a text editor without plugins", async (t) => {
  const repoRoot = await makeRepo();
  t.after(() => fs.rm(repoRoot, { recursive: true, force: true }));
  for (const chapter of [false, true]) {
    const name = chapter ? "Project Post" : "Project";
    const template = await fs.readFile(new URL(`../../content/templates/${name} Template.md`, import.meta.url), "utf8");
    const source = template
      .replace('status: "draft"', 'status: published')
      .replace('title: ""', `title: ${name}`)
      .replace('slug: ""', chapter ? "slug: first-day" : "slug: beta-project\nlayout: collection")
      .replace('summary: ""', "summary: A day in the garden.")
      .replace("publishedAt:\n", "publishedAt: 2026-04-10\n")
      .replace('project: ""', "project: beta-project");
    const folder = chapter ? "project-posts/beta-project" : "projects";
    await fs.writeFile(path.join(repoRoot, "content", folder, name + ".md"), source);
  }
  const { generated } = await syncContent({ repoRoot });
  assert.ok(generated.has(".generated/projects/beta-project.mdx"));
  assert.ok(generated.has(".generated/project-posts/beta-project/first-day.mdx"));
});
