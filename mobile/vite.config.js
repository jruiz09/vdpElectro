import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  server: { port: 5180, strictPort: true },
  plugins: [
    react(),
    VitePWA({
      strategies: "injectManifest", // 👈 CLAVE
      srcDir: "src",
      filename: "sw.js",
      registerType: "autoUpdate",
      manifest: {
        name: "VDP Cobranzas",
        short_name: "VDP Cobranzas",
        description: "App de cobro de cuotas VDP",
        theme_color: "#1976d2",
        background_color: "#ffffff",
        display: "standalone",
        start_url: "/",
        icons: [
          {
            src: "/vite.png",
            sizes: "192x192",
            type: "image/png"
          }
        ]
      }
    })
  ]
});
