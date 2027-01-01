import { MDXRemote } from "next-mdx-remote/rsc";
import rehypeShiki from "@shikijs/rehype";
import type { RehypeShikiOptions } from "@shikijs/rehype";
import GithubSlugger from "github-slugger";
import remarkGfm from "remark-gfm";
import type { AnchorHTMLAttributes, HTMLAttributes, ImgHTMLAttributes, InputHTMLAttributes, ReactNode } from "react";
import { CodeBlock } from "@/components/CodeBlock";

const shikiOptions = {
  theme: "github-light",
  fallbackLanguage: "text",
  transformers: [
    {
      name: "code-block-language",
      pre(node) {
        node.properties["data-language"] = this.options.lang;
      },
    },
  ],
} satisfies RehypeShikiOptions;

function textFromChildren(children: ReactNode): string {
  if (typeof children === "string" || typeof children === "number") return String(children);
  if (Array.isArray(children)) return children.map(textFromChildren).join("");
  return "";
}

type CalloutType = "note" | "tip" | "info" | "warning" | "caution";

function MdxImage({ alt = "", ...props }: ImgHTMLAttributes<HTMLImageElement>) {
  // Markdown images do not require authors to provide the intrinsic dimensions needed by next/image.
  // eslint-disable-next-line @next/next/no-img-element
  return <img alt={alt} className="mdx-image" loading="lazy" {...props} />;
}

function createComponents() {
  const headingSlugger = new GithubSlugger();
  const headingId = (children: ReactNode) => headingSlugger.slug(textFromChildren(children));

  return {
    h1: ({ children, ...props }: HTMLAttributes<HTMLHeadingElement>) => (
      <h1 className="mt-12 scroll-mt-24 text-3xl font-medium leading-tight text-ink" id={headingId(children)} {...props}>
        {children}
      </h1>
    ),
    h2: ({ children, ...props }: HTMLAttributes<HTMLHeadingElement>) => (
      <h2 className="mt-12 scroll-mt-24 text-2xl font-medium leading-tight text-ink" id={headingId(children)} {...props}>
        {children}
      </h2>
    ),
    h3: ({ children, ...props }: HTMLAttributes<HTMLHeadingElement>) => (
      <h3 className="mt-9 scroll-mt-24 text-xl font-medium leading-tight text-ink" id={headingId(children)} {...props}>
        {children}
      </h3>
    ),
    h4: ({ children, ...props }: HTMLAttributes<HTMLHeadingElement>) => (
      <h4 className="mt-8 scroll-mt-24 text-lg font-medium leading-tight text-ink" id={headingId(children)} {...props}>
        {children}
      </h4>
    ),
    h5: ({ children, ...props }: HTMLAttributes<HTMLHeadingElement>) => (
      <h5 className="mt-7 scroll-mt-24 text-base font-medium leading-tight text-ink" id={headingId(children)} {...props}>
        {children}
      </h5>
    ),
    h6: ({ children, ...props }: HTMLAttributes<HTMLHeadingElement>) => (
      <h6 className="mt-7 scroll-mt-24 text-sm font-medium uppercase leading-tight text-ink" id={headingId(children)} {...props}>
        {children}
      </h6>
    ),
    p: (props: HTMLAttributes<HTMLParagraphElement>) => <p className="mt-5 text-base leading-8 text-ink/76" {...props} />,
    ul: (props: HTMLAttributes<HTMLUListElement>) => <ul className="mt-5 list-disc space-y-2 pl-6 leading-7 text-ink/76" {...props} />,
    ol: (props: HTMLAttributes<HTMLOListElement>) => <ol className="mt-5 list-decimal space-y-2 pl-6 leading-7 text-ink/76" {...props} />,
    blockquote: (props: HTMLAttributes<HTMLQuoteElement>) => <blockquote className="mt-6 border-l-2 border-line pl-5 italic leading-8 text-moss" {...props} />,
    pre: CodeBlock,
    table: (props: HTMLAttributes<HTMLTableElement>) => <div className="mdx-table-scroll"><table className="mt-6 w-full border-collapse text-left text-sm" {...props} /></div>,
    th: (props: HTMLAttributes<HTMLTableCellElement>) => <th className="border border-line bg-paper px-3 py-2 font-medium" {...props} />,
    td: (props: HTMLAttributes<HTMLTableCellElement>) => <td className="border border-line px-3 py-2 text-ink/76" {...props} />,
    a: (props: AnchorHTMLAttributes<HTMLAnchorElement>) => <a className="text-steel underline underline-offset-4" {...props} />,
    img: MdxImage,
    input: (props: InputHTMLAttributes<HTMLInputElement>) => <input className="mdx-task-checkbox" {...props} />,
    Callout: ({ children, title = "Note", type = "note" }: { children: ReactNode; title?: string; type?: CalloutType }) => (
      <aside className="mdx-callout" data-callout={type}>
        <p className="mdx-callout-title">{title}</p>
        <div className="mdx-callout-body">{children}</div>
      </aside>
    ),
    Demo: ({ children, href }: { children: ReactNode; href: string }) => (
      <a className="mdx-demo mt-6 block rounded-md border border-line bg-paper p-5 transition hover:opacity-70" href={href} rel="noreferrer" target="_blank">
        {children}
      </a>
    ),
    Formula: ({ children }: { children: ReactNode }) => <div className="mdx-formula mt-6 overflow-x-auto rounded-md border border-line bg-paper p-5 text-center font-mono">{children}</div>
  };
}

export function MdxContent({ source }: { source: string }) {
  return (
    <div className="mdx-content">
      <MDXRemote components={createComponents()} options={{ mdxOptions: { remarkPlugins: [remarkGfm], rehypePlugins: [[rehypeShiki, shikiOptions]] } }} source={source} />
    </div>
  );
}
