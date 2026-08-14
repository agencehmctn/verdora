const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.verdora.tn";

export default function robots() {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/panier", "/checkout"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}