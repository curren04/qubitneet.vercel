import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import { defineConfig } from "vite";
import { nitro } from "nitro/vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

const srcDir = fileURLToPath(new URL("./src", import.meta.url));

export default defineConfig({
  resolve: { alias: { "@": srcDir } },
  plugins: [
    tanstackStart({ srcDirectory: "src" }),
    nitro({ cloudflare: { wrangler: { previews: {} } } }),
    react(),
  ],
});
