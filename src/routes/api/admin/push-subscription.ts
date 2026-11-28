import { createClient } from "@supabase/supabase-js";
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import type { Database } from "@/integrations/supabase/types";
import { getSupabasePublicConfig } from "@/lib/public-media.server";

function isPushServiceEndpoint(endpoint: string) {
  try {
    const url = new URL(endpoint);
    if (url.protocol !== "https:" || url.username || url.password || url.port) return false;
    const hostname = url.hostname.toLowerCase();
    return (
      hostname === "fcm.googleapis.com" ||
      hostname === "push.services.mozilla.com" ||
      hostname.endsWith(".push.services.mozilla.com") ||
      hostname === "web.push.apple.com" ||
      hostname.endsWith(".push.apple.com") ||
      hostname === "notify.windows.com" ||
      hostname.endsWith(".notify.windows.com")
    );
  } catch {
    return false;
  }
}

const subscriptionSchema = z.object({
  endpoint: z.string().url().max(2048).refine(isPushServiceEndpoint),
  keys: z.object({
    p256dh: z.string().min(1).max(256),
    auth: z.string().min(1).max(256),
  }),
  vapidPublicKey: z.string().min(1).max(200),
});

const endpointSchema = z.object({
  endpoint: z.string().url().max(2048).refine(isPushServiceEndpoint),
});

async function authenticateAdmin(request: Request): Promise<string | Response> {
  const token = /^Bearer\s+(\S+)$/i.exec(request.headers.get("authorization") ?? "")?.[1];
  if (!token || token.split(".").length !== 3) {
    return new Response("Session administrateur requise.", { status: 401 });
  }

  const config = getSupabasePublicConfig();
  if (!config) {
    return new Response("Configuration Supabase indisponible.", { status: 503 });
  }

  const db = createClient<Database>(config.url, config.key, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
  });

  try {
    const { data: claims, error: claimsError } = await db.auth.getClaims(token);
    const userId = claims?.claims?.sub;
    if (claimsError || typeof userId !== "string") {
      return new Response("Session administrateur invalide.", { status: 401 });
    }

    const { data: role, error: roleError } = await db
      .from("user_roles")
      .select("role")
      .eq("user_id", userId)
      .eq("role", "admin")
      .maybeSingle();
    if (roleError) {
      console.error("[admin-push] Admin role check failed", roleError);
      return new Response("Vérification administrateur impossible.", { status: 503 });
    }
    if (!role) return new Response("Accès administrateur refusé.", { status: 403 });
    return userId;
  } catch (error) {
    console.error("[admin-push] Admin authentication failed", error);
    return new Response("Vérification administrateur impossible.", { status: 503 });
  }
}

export const Route = createFileRoute("/api/admin/push-subscription")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const userId = await authenticateAdmin(request);
        if (userId instanceof Response) return userId;

        const contentLength = Number(request.headers.get("content-length") ?? 0);
        if (contentLength > 8192) return new Response("Requête trop volumineuse.", { status: 413 });

        const body: unknown = await request.json().catch(() => null);
        const parsed = subscriptionSchema.safeParse(body);
        if (!parsed.success) return new Response("Abonnement invalide.", { status: 400 });

        const { WEB_PUSH_PUBLIC_KEY, WEB_PUSH_PRIVATE_KEY, WEB_PUSH_SUBJECT } = process.env;
        if (!WEB_PUSH_PUBLIC_KEY || !WEB_PUSH_PRIVATE_KEY || !WEB_PUSH_SUBJECT) {
          return new Response("Notifications non configurées sur le serveur.", { status: 503 });
        }
        if (parsed.data.vapidPublicKey !== WEB_PUSH_PUBLIC_KEY) {
          return new Response("La clé publique de notification ne correspond pas.", {
            status: 400,
          });
        }

        try {
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const { error } = await supabaseAdmin.from("admin_push_subscriptions").upsert(
            {
              endpoint: parsed.data.endpoint,
              user_id: userId,
              p256dh: parsed.data.keys.p256dh,
              auth: parsed.data.keys.auth,
            },
            { onConflict: "endpoint" },
          );
          if (error) {
            console.error("[admin-push] Subscription save failed", error);
            return new Response("Impossible d’enregistrer les notifications.", { status: 503 });
          }
        } catch (error) {
          console.error("[admin-push] Subscription save failed", error);
          return new Response("Impossible d’enregistrer les notifications.", { status: 503 });
        }

        return new Response(null, { status: 204 });
      },
      DELETE: async ({ request }) => {
        const userId = await authenticateAdmin(request);
        if (userId instanceof Response) return userId;

        const body: unknown = await request.json().catch(() => null);
        const parsed = endpointSchema.safeParse(body);
        if (!parsed.success) return new Response("Abonnement invalide.", { status: 400 });

        try {
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const { error } = await supabaseAdmin
            .from("admin_push_subscriptions")
            .delete()
            .eq("endpoint", parsed.data.endpoint)
            .eq("user_id", userId);
          if (error) {
            console.error("[admin-push] Subscription removal failed", error);
            return new Response("Impossible de désactiver les notifications.", { status: 503 });
          }
        } catch (error) {
          console.error("[admin-push] Subscription removal failed", error);
          return new Response("Impossible de désactiver les notifications.", { status: 503 });
        }

        return new Response(null, { status: 204 });
      },
    },
  },
});
