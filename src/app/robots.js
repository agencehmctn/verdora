export default function robots() {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/panier", "/checkout"],
    },
    sitemap: "https://verdora.tn/sitemap.xml",
  };
}