import React, { useEffect, useRef, useState } from "react";

interface TurnstileProps {
  onTokenChange: (token: string | null) => void;
}

declare global {
  interface Window {
    onloadTurnstileCallback?: () => void;
    turnstile?: {
      render: (
        container: string | HTMLElement,
        options: {
          sitekey: string;
          callback: (token: string) => void;
          "expired-callback"?: () => void;
          "error-callback"?: () => void;
        }
      ) => string;
      remove: (widgetId: string) => void;
    };
  }
}

export const Turnstile: React.FC<TurnstileProps> = ({ onTokenChange }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  const [scriptLoaded, setScriptLoaded] = useState(false);

  const siteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY || "1x00000000000000000000AA"; // Default local test key

  useEffect(() => {
    // 1. Cek apakah skrip Turnstile sudah ada di dokumen
    const existingScript = document.getElementById("cloudflare-turnstile-script");
    
    if (window.turnstile) {
      setScriptLoaded(true);
    } else if (!existingScript) {
      const script = document.createElement("script");
      script.id = "cloudflare-turnstile-script";
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?onload=onloadTurnstileCallback";
      script.async = true;
      script.defer = true;
      
      window.onloadTurnstileCallback = () => {
        setScriptLoaded(true);
      };

      document.body.appendChild(script);
    } else {
      // Skrip sedang loading, pasang kembali callback jika belum dipasang
      window.onloadTurnstileCallback = () => {
        setScriptLoaded(true);
      };
    }
  }, []);

  useEffect(() => {
    if (!scriptLoaded || !containerRef.current || !window.turnstile) return;

    // Bersihkan widget sebelumnya jika ada
    if (widgetIdRef.current) {
      window.turnstile.remove(widgetIdRef.current);
      widgetIdRef.current = null;
    }

    try {
      // Render widget Turnstile
      const id = window.turnstile.render(containerRef.current, {
        sitekey: siteKey,
        callback: (token: string) => {
          onTokenChange(token);
        },
        "expired-callback": () => {
          onTokenChange(null);
        },
        "error-callback": () => {
          onTokenChange(null);
        },
      });
      widgetIdRef.current = id;
    } catch (err) {
      console.error("Gagal me-render widget Cloudflare Turnstile:", err);
    }

    return () => {
      if (widgetIdRef.current && window.turnstile) {
        window.turnstile.remove(widgetIdRef.current);
      }
    };
  }, [scriptLoaded, siteKey, onTokenChange]);

  return (
    <div className="flex justify-center my-2">
      {/* Container di mana Turnstile akan di-render */}
      <div ref={containerRef} className="cf-turnstile" />
    </div>
  );
};
