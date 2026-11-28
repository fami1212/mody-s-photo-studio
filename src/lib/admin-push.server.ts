import { sendNotification, setVapidDetails } from "web-push";

import { supabaseAdmin } from "@/integrations/supabase/client.server";

let missingVapidConfigurationReported = false;

function getStatusCode(error: unknown): number | undefined {
  if (typeof error !== "object" || error === null || !("statusCode" in error)) return undefined;
  const statusCode = error.statusCode;
  return typeof statusCode === "number" ? statusCode : undefined;
}

export async function notifyAdminsOfNewBooking() {
  const publicKey = process.env["WEB_PUSH_PUBLIC_KEY"];
  const privateKey = process.env["WEB_PUSH_PRIVATE_KEY"];
  const subject = process.env["WEB_PUSH_SUBJECT"];

  if (!publicKey || !privateKey || !subject) {
    if (!missingVapidConfigurationReported) {
      console.error("[admin-push] VAPID environment variables are not configured.");
      missingVapidConfigurationReported = true;
    }
    return;
  }

  try {
    setVapidDetails(subject, publicKey, privateKey);

    const { data: admins, error: adminsError } = await supabaseAdmin
      .from("user_roles")
      .select("user_id")
      .eq("role", "admin");
    if (adminsError) {
      console.error("[admin-push] Admin lookup failed", adminsError);
      return;
    }

    const userIds = [...new Set((admins ?? []).map((admin) => admin.user_id))];
    if (!userIds.length) return;

    const { data: subscriptions, error: subscriptionsError } = await supabaseAdmin
      .from("admin_push_subscriptions")
      .select("endpoint,p256dh,auth")
      .in("user_id", userIds);
    if (subscriptionsError) {
      console.error("[admin-push] Subscription lookup failed", subscriptionsError);
      return;
    }
    if (!subscriptions?.length) return;

    const payload = JSON.stringify({
      title: "Nouvelle demande de réservation",
      body: "Une nouvelle demande attend dans votre espace Mody.",
      url: "/admin/reservations",
    });

    await Promise.all(
      subscriptions.map(async (subscription) => {
        try {
          await sendNotification(
            {
              endpoint: subscription.endpoint,
              keys: { p256dh: subscription.p256dh, auth: subscription.auth },
            },
            payload,
            { timeout: 5000 },
          );
        } catch (error) {
          const statusCode = getStatusCode(error);
          if (statusCode === 404 || statusCode === 410) {
            const { error: deleteError } = await supabaseAdmin
              .from("admin_push_subscriptions")
              .delete()
              .eq("endpoint", subscription.endpoint);
            if (deleteError) {
              console.error("[admin-push] Expired subscription cleanup failed", deleteError);
            }
            return;
          }
          console.error("[admin-push] Notification delivery failed", {
            statusCode: statusCode ?? "network",
            errorName: error instanceof Error ? error.name : "UnknownError",
          });
        }
      }),
    );
  } catch (error) {
    console.error("[admin-push] Notification dispatch failed", error);
  }
}
