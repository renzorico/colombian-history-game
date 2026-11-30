import { defineConfig } from "astro/config";
import react from "@astrojs/react";

export default defineConfig({
  integrations: [react()],
  // The dev toolbar sits over the game's bottom controls while play-testing.
  devToolbar: { enabled: false },
  vite: {
    // MapLibre finds its worker file next to its own module (import.meta.url).
    // Vite's dependency pre-bundling moves the module and breaks that lookup in dev.
    optimizeDeps: { exclude: ["maplibre-gl"] },
  },
});
