import type { MetadataRoute } from "next";
import { getAllPosts, getAllProjectPosts, getAllProjects } from "@/lib/content";
import { getSiteUrl } from "@/lib/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl();
  const staticRoutes = ["", "/posts", "/projects", "/about", "/search"];
  const contentRoutes = [
    ...getAllPosts().map((post) => ({ path: `/posts/${post.slug}`, updatedAt: post.updatedAt })),
    ...getAllProjects().map((project) => ({ path: `/projects/${project.slug}`, updatedAt: project.updatedAt })),
    ...getAllProjectPosts().map((post) => ({ path: `/projects/${post.project}/${post.slug}`, updatedAt: post.updatedAt }))
  ];

  return [
    ...staticRoutes.map((path) => ({
      lastModified: new Date(),
      url: new URL(path || "/", siteUrl).toString()
    })),
    ...contentRoutes.map(({ path, updatedAt }) => ({
      lastModified: new Date(`${updatedAt}T00:00:00Z`),
      url: new URL(path, siteUrl).toString()
    }))
  ];
}
