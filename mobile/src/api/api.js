import axios from "axios";

// npm run dev -> API local; npm run build -> producción.
// Para apuntar a otra API: VITE_API_URL en mobile/.env.development.local
export const API_BASE =
  import.meta.env.VITE_API_URL ??
  (import.meta.env.DEV ? "http://localhost:3001" : "https://vdpelectro.com.ar/api");

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    "Content-Type": "application/json",
  },
});

export default api;
