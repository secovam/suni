import type { APIContext } from "astro";

import { PRODUCTS, productHref } from "../data/products";

const PATHS = ["/", "/productos", "/contacto", ...PRODUCTS.map(productHref)];

export function GET({ site }: APIContext): Response {
  const urls = PATHS.map(
    (path) => `<url><loc>${new URL(path, site).href}</loc></url>`
  ).join("");

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`,
    { headers: { "Content-Type": "application/xml" } }
  );
}
