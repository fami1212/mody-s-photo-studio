import { Download } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
};

export function PwaRuntime() {
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isIos, setIsIos] = useState(false);
  const [iosInstructionsOpen, setIosInstructionsOpen] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      void navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch((error: unknown) => {
        console.error("[pwa] Service worker registration failed", error);
      });
    }

    const navigatorWithStandalone = navigator as Navigator & { standalone?: boolean };
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      navigatorWithStandalone.standalone === true;
    const appleMobile =
      /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    setIsIos(appleMobile && !isStandalone);

    function onBeforeInstallPrompt(event: Event) {
      event.preventDefault();
      setInstallPrompt(event as BeforeInstallPromptEvent);
    }

    function onAppInstalled() {
      setInstallPrompt(null);
      setIsIos(false);
      setIosInstructionsOpen(false);
    }

    window.addEventListener("beforeinstallprompt", onBeforeInstallPrompt);
    window.addEventListener("appinstalled", onAppInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstallPrompt);
      window.removeEventListener("appinstalled", onAppInstalled);
    };
  }, []);

  async function installApp() {
    if (!installPrompt) {
      setIosInstructionsOpen((open) => !open);
      return;
    }

    try {
      await installPrompt.prompt();
      await installPrompt.userChoice;
    } catch (error) {
      console.error("[pwa] Installation prompt failed", error);
    } finally {
      setInstallPrompt(null);
    }
  }

  if (!installPrompt && !isIos) return null;

  return (
    <div className="fixed bottom-4 left-4 z-[60] max-w-[calc(100vw-2rem)]">
      {iosInstructionsOpen && (
        <p
          className="mb-2 max-w-xs rounded-xl border bg-background p-3 text-sm shadow-lg"
          role="status"
        >
          Dans Safari, touchez Partager, puis « Sur l’écran d’accueil ».
        </p>
      )}
      <Button type="button" size="sm" className="gap-2 shadow-lg" onClick={installApp}>
        <Download aria-hidden="true" className="size-4" />
        Installer l’application
      </Button>
    </div>
  );
}
