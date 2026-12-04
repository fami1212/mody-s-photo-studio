import { createFileRoute } from "@tanstack/react-router";

import { getRequestOrigin } from "@/lib/origin.functions";
import { getSupabasePublicConfig, publicMediaClient } from "@/lib/public-media.server";

function escapeXml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const config = getSupabasePublicConfig();
        if (!config) return new Response("Configuration Supabase indisponible.", { status: 503 });

        const db = publicMediaClient(config.url, config.key);
        const { data: posts, error } = await db
          .from("posts")
          .select("slug,published_at")
          .eq("status", "published")
          .order("published_at", { ascending: false });
        if (error) {
          console.error("[sitemap] Published shooting lookup failed", error);
          return new Response("Impossible de générer le sitemap.", { status: 503 });
        }

        const origin = await getRequestOrigin();
        const urls = [
          { path: "/", lastModified: null },
          { path: "/shootings", lastModified: null },
          ...(posts ?? []).map((post) => ({
            path: `/shootings/${encodeURIComponent(post.slug)}`,
            lastModified: post.published_at,
          })),
        ];
        const entries = urls
          .map(({ path, lastModified }) => {
            const loc = escapeXml(new URL(path, origin).href);
            const lastmod = lastModified ? `<lastmod>${escapeXml(lastModified)}</lastmod>` : "";
            return `<url><loc>${loc}</loc>${lastmod}</url>`;
          })
          .join("");
        const xml = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${entries}</urlset>`;

        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": "public, max-age=300",
          },
        });
      },
    },
  },
});
