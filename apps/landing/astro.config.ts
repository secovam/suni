import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://suni.com.mx",
  vite: { plugins: [tailwindcss()] },
});
