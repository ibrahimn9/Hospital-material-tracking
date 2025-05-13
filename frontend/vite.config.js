import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_");
  return {
    plugins: [react()],
    // Path the app is served under, such as /reactapp/dist/ behind an
    // existing site; the root by default.
    base: env.VITE_BASE_PATH || "/",
    test: {
      environment: "jsdom",
      setupFiles: "./src/test/setup.js",
    },
  };
});
