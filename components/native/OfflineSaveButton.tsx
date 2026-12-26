// Quiet, zero-popup inline PWA offline install control.
// Captures beforeinstallprompt on Chromium/Android for 1-click install, and
// shows a discreet 1-line "Add to Home Screen" hint on iOS Safari / other browsers.
"use client";

import { useEffect, useState } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function OfflineSaveButton() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia?.("(display-mode: standalone)").matches) {
      setInstalled(true);
      return;
    }

    function onBeforeInstallPrompt(e: Event) {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    }

    function onInstalled() {
      setInstalled(true);
      setDeferredPrompt(null);
      setShowHint(false);
    }

    window.addEventListener("beforeinstallprompt", onBeforeInstallPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstallPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  async function handleClick() {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setInstalled(true);
      }
      setDeferredPrompt(null);
      return;
    }
    setShowHint((prev) => !prev);
  }

  if (installed) {
    return (
      <span className="pseo-badge pseo-badge--ok" role="status">
        ✓ Ready offline on this device
      </span>
    );
  }

  return (
    <span className="offline-save-wrap">
      <button type="button" className="btn-quiet" onClick={handleClick}>
        Save for offline / airplane mode
      </button>
      {showHint ? (
        <span className="fine offline-save-hint" role="status">
          iPhone Safari: tap Share → Add to Home Screen · Android/Chrome: browser menu → Install app. Works offline once saved.
        </span>
      ) : null}
    </span>
  );
}
