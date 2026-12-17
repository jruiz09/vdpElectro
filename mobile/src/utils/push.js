import axios from "axios";

const VAPID_PUBLIC_KEY = "BKx7ftYwWfOdKUHoSwcUigpmly7f8-e1FA8-To2xteIgdfNbRY0ms4iNlCciNlEB-svGOA2Wq5Qguwo7wht_Wqc";

const urlBase64ToUint8Array = (base64String) => {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding)
    .replace(/\-/g, "+")
    .replace(/_/g, "/");

  const rawData = window.atob(base64);
  return Uint8Array.from([...rawData].map((char) => char.charCodeAt(0)));
};

export const suscribirseAPush = async (cobradorId) => {
  try {
    if (!("serviceWorker" in navigator)) return;

    const permission = await Notification.requestPermission();
    if (permission !== "granted") {
      console.log("Permiso denegado");
      return;
    }

    const registration = await navigator.serviceWorker.ready;

    const subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
    });

    await axios.post("https://vdpelectro.com.ar/api/api/push/suscribir", {
      cobradorId,
      subscription,
    });

    console.log("📲 Suscripción guardada correctamente");
  } catch (error) {
    console.error("Error suscribiendo push", error);
  }
};
