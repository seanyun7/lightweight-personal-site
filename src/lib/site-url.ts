const fallbackSiteUrl = "http://localhost:3000";

export function getSiteUrl(): URL {
  const vercelProductionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim()
    || (vercelProductionHost ? `https://${vercelProductionHost}` : "");

  try {
    return new URL(configuredUrl || fallbackSiteUrl);
  } catch {
    return new URL(fallbackSiteUrl);
  }
}
