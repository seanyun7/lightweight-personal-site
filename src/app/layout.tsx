import type { Metadata } from "next";
import "@fontsource-variable/inter/standard.css";
import "@fontsource-variable/inter/standard-italic.css";
import "./globals.css";
import "./apple.css";
import "./acid.css";
import "./posts-home.css";
import "./posts-index.css";
import "./projects-index.css";
import "./articles.css";
import "./about.css";
import "./minimal-home.css";
import { getSiteUrl } from "@/lib/site-url";
import { InteractionMode } from "@/components/InteractionMode";
import { SiteFooter } from "@/components/SiteFooter";
import { profile, site } from "@/data/site";

const title = `${profile.name} | ${site.name}`;

export const metadata: Metadata = {
  metadataBase: getSiteUrl(),
  title: { default: title, template: `%s | ${site.name}` },
  description: site.description,
  alternates: { types: { "application/rss+xml": "/rss" } },
  openGraph: { description: site.description, siteName: site.name, title, type: "website" }
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang={site.language} data-scroll-behavior="smooth">
      <body>
        <InteractionMode>
          {children}
          <SiteFooter />
        </InteractionMode>
      </body>
    </html>
  );
}
