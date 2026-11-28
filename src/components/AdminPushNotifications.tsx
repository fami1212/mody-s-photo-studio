import { Bell, BellOff } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

type PushState =
  "checking" | "ready" | "enabled" | "denied" | "unsupported" | "unconfigured" | "error";

const publicKey = import.meta.env["VITE_WEB_PUSH_PUBLIC_KEY"];

function decodeApplicationServerKey(value: string) {
  const padding = "=".repeat((4 - (value.length % 4)) % 4);
  const base64 = (value + padding).replace(/-/g, "+").replace(/_/g, "/");
  return Uint8Array.from(window.atob(base64), (character) => character.charCodeAt(0));
}

async function saveSubscription(subscription: PushSubscription) {
  const { data, error } = await supabase.auth.getSession();
  if (error || !data.session) throw new Error("Connectez-vous à nouveau à l’espace admin.");

  const response = await fetch("/api/admin/push-subscription", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${data.session.access_token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ ...subscription.toJSON(), vapidPublicKey: publicKey }),
  });
  if (!response.ok) {
    throw new Error(`Impossible d’enregistrer les notifications (${response.status}).`);
  }
}

export function AdminPushNotifications() {
  const [state, setState] = useState<PushState>("checking");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;

    async function checkSubscription() {
      if (!publicKey) {
        setState("unconfigured");
        return;
      }
      if (
        !("serviceWorker" in navigator) ||
        !("PushManager" in window) ||
        !("Notification" in window)
      ) {
        setState("unsupported");
        return;
      }
      if (Notification.permission === "denied") {
        setState("denied");
        return;
      }

      try {
        const registration = await navigator.serviceWorker.register("/sw.js", { scope: "/" });
        const subscription = await registration.pushManager.getSubscription();
        if (subscription) {
          await saveSubscription(subscription);
          if (active) setState("enabled");
        } else if (active) {
          setState("ready");
        }
      } catch (error) {
        console.error("[admin-push] Could not inspect the browser subscription", error);
        if (active) setState("error");
      }
    }

    void checkSubscription();
    return () => {
      active = false;
    };
  }, []);

  async function toggleNotifications() {
    if (busy) return;
    setBusy(true);

    try {
      if (!publicKey) {
        setState("unconfigured");
        return;
      }

      if (state === "enabled") {
        const { data, error } = await supabase.auth.getSession();
        if (error || !data.session) throw new Error("Connectez-vous à nouveau à l’espace admin.");
        const registration = await navigator.serviceWorker.ready;
        const subscription = await registration.pushManager.getSubscription();
        if (subscription) {
          const response = await fetch("/api/admin/push-subscription", {
            method: "DELETE",
            headers: {
              Authorization: `Bearer ${data.session.access_token}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ endpoint: subscription.endpoint }),
          });
          if (!response.ok) {
            throw new Error(`Impossible de désactiver les notifications (${response.status}).`);
          }
          await subscription.unsubscribe();
        }
        setState("ready");
        return;
      }

      if (Notification.permission === "denied") {
        setState("denied");
        return;
      }
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setState(permission === "denied" ? "denied" : "ready");
        return;
      }

      const registration = await navigator.serviceWorker.register("/sw.js", { scope: "/" });
      const subscription =
        (await registration.pushManager.getSubscription()) ??
        (await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: decodeApplicationServerKey(publicKey),
        }));
      await saveSubscription(subscription);
      setState("enabled");
    } catch (error) {
      console.error("[admin-push] Could not update notification subscription", error);
      setState("error");
    } finally {
      setBusy(false);
    }
  }

  const enabled = state === "enabled";
  const disabled =
    busy || state === "checking" || state === "unsupported" || state === "unconfigured";

  return (
    <div className="flex flex-col items-end gap-1">
      <Button
        type="button"
        size="sm"
        variant={enabled ? "secondary" : "outline"}
        className="admin-touch-target gap-1.5 px-2 sm:px-3"
        onClick={() => void toggleNotifications()}
        disabled={disabled}
        aria-label={
          enabled ? "Désactiver les notifications admin" : "Activer les notifications admin"
        }
        aria-pressed={enabled}
        title={enabled ? "Notifications activées — cliquer pour désactiver" : undefined}
      >
        {enabled ? (
          <BellOff aria-hidden="true" className="size-4" />
        ) : (
          <Bell aria-hidden="true" className="size-4" />
        )}
        <span className="hidden sm:inline">
          {enabled ? "Alertes activées" : "Activer les alertes"}
        </span>
      </Button>
      {(state === "denied" ||
        state === "unconfigured" ||
        state === "unsupported" ||
        state === "error") && (
        <span
          className="max-w-40 text-right text-[0.65rem] leading-tight text-muted-foreground"
          role={state === "error" ? "alert" : undefined}
        >
          {state === "denied"
            ? "Autorisez les notifications dans votre navigateur."
            : state === "unconfigured"
              ? "Clés VAPID à configurer."
              : state === "unsupported"
                ? "Notifications non prises en charge."
                : "Notifications indisponibles pour le moment."}
        </span>
      )}
    </div>
  );
}
