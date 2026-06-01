// ==========================================
// Payment Service — Integrasi Midtrans Snap
// ==========================================

/**
 * Muat script Midtrans Snap.js secara dinamis.
 * Hanya dimuat sekali dan di-cache di window.
 */
export function loadMidtransSnap(): Promise<void> {
  return new Promise((resolve, reject) => {
    // Cek apakah sudah dimuat
    if (window.snap) {
      resolve();
      return;
    }

    const isProduction =
      import.meta.env.VITE_MIDTRANS_IS_PRODUCTION === "true";
    const scriptUrl = isProduction
      ? "https://app.midtrans.com/snap/snap.js"
      : "https://app.sandbox.midtrans.com/snap/snap.js";

    const clientKey = import.meta.env.VITE_MIDTRANS_CLIENT_KEY;

    if (!clientKey) {
      reject(new Error("VITE_MIDTRANS_CLIENT_KEY belum dikonfigurasi"));
      return;
    }

    const script = document.createElement("script");
    script.src = scriptUrl;
    script.setAttribute("data-client-key", clientKey);
    script.onload = () => resolve();
    script.onerror = () =>
      reject(new Error("Gagal memuat Midtrans Snap.js"));

    document.head.appendChild(script);
  });
}

/** Callback tipe dari Midtrans Snap */
interface SnapCallbacks {
  onSuccess?: (result: Record<string, unknown>) => void;
  onPending?: (result: Record<string, unknown>) => void;
  onError?: (result: Record<string, unknown>) => void;
  onClose?: () => void;
}

/**
 * Buka popup pembayaran Midtrans Snap.
 * @param snapToken - Token dari Edge Function create-payment
 * @param callbacks - Callback handler untuk setiap status
 */
export async function openSnapPayment(
  snapToken: string,
  callbacks: SnapCallbacks
): Promise<void> {
  await loadMidtransSnap();

  if (!window.snap) {
    throw new Error("Midtrans Snap tidak tersedia");
  }

  window.snap.pay(snapToken, {
    onSuccess: callbacks.onSuccess,
    onPending: callbacks.onPending,
    onError: callbacks.onError,
    onClose: callbacks.onClose,
  });
}

// ==========================================
// Tambahkan deklarasi tipe Snap di window
// ==========================================
declare global {
  interface Window {
    snap?: {
      pay: (
        snapToken: string,
        callbacks: {
          onSuccess?: (result: Record<string, unknown>) => void;
          onPending?: (result: Record<string, unknown>) => void;
          onError?: (result: Record<string, unknown>) => void;
          onClose?: () => void;
        }
      ) => void;
    };
  }
}
