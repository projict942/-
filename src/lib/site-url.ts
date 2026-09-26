export function getSiteUrl(): URL {
  const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const vercelUrl = process.env.VERCEL_URL?.trim();
  const fallbackUrl = vercelUrl ? `https://${vercelUrl}` : "http://localhost:3000";

  if (!configuredUrl) return new URL(fallbackUrl);

  try {
    return new URL(configuredUrl);
  } catch {
    return new URL(fallbackUrl);
  }
}