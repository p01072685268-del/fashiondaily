import { BRANDS, PRODUCTS } from "@/lib/shop";
import { SHOP_SITE } from "@/lib/site";

export const revalidate = 86400;

export function GET() {
  const urls = [SHOP_SITE, ...BRANDS.map((b) => `${SHOP_SITE}/${b.slug}`), ...PRODUCTS.map((p) => `${SHOP_SITE}/p/${p.id}`)];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `<url><loc>${u}</loc></url>`).join("\n")}\n</urlset>\n`;
  return new Response(xml, { headers: { "content-type": "application/xml; charset=utf-8" } });
}
