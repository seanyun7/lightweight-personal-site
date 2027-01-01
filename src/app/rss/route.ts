import { site } from "@/data/site";
import { getAllContent, getContentHref } from "@/lib/content";
import { getSiteUrl } from "@/lib/site-url";

export const dynamic = "force-static";

function xml(text: string) {
  return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

export function GET() {
  const base = getSiteUrl();
  const items = getAllContent().map(item => {
    const url = xml(new URL(getContentHref(item), base).href);
    const date = new Date(item.publishedAt ?? item.updatedAt).toUTCString();
    return `<item>
      <title>${xml(item.title)}</title>
      <link>${url}</link>
      <guid>${url}</guid>
      <pubDate>${date}</pubDate>
      <description>${xml(item.summary)}</description>
    </item>`;
  });
  const feed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel>
  <title>${xml(site.name)}</title>
  <link>${xml(base.href)}</link>
  <description>${xml(site.description)}</description>
  ${items.join("\n")}
</channel></rss>`;
  return new Response(feed, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
