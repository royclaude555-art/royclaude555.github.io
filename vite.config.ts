import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // GitHub Pages can serve this site from either the domain root or a repository
  // subpath. Relative asset URLs work in both cases.
  base: "./",
  server: { allowedHosts: true },
});
