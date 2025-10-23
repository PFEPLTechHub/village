// vite.config.js
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
    strictPort: true,
    // Allow all *.ngrok-free.app and *.ngrok-free.dev plus your current domain
    allowedHosts: [
      ".ngrok-free.app",
      ".ngrok-free.dev",
      "https://unsnug-procrastinatingly-omari.ngrok-free.dev", // 👈 your current URL
    ],
    hmr: {
      protocol: "wss",
      host: "https://unsnug-procrastinatingly-omari.ngrok-free.dev",
      clientPort: 443,
    },
  },
});
