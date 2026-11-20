import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://suni.com.mx",
  // The whole stylesheet is small, so inlining it removes the only render-blocking request.
  build: { inlineStylesheets: "always" },
  vite: { plugins: [tailwindcss()] },
});
