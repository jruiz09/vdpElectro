import axios from "axios";

const api = axios.create({
  baseURL: "https://vdpelectro.com.ar/api", // ← UNA SOLA VEZ
  headers: {
    "Content-Type": "application/json",
  },
});

export default api;
