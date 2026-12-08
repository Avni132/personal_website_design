// Public base URL used for absolute links in metadata, robots.txt and sitemap.xml.
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
