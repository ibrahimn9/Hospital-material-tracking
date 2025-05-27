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
      coverage: {
        provider: "v8",
        include: ["src/**"],
        exclude: ["src/main.jsx", "src/test/**", "src/**/*.test.{js,jsx}"],
        reporter: ["text-summary", "lcov"],
        // A floor that only goes up as tests are added.
        thresholds: { statements: 42, branches: 72, functions: 52, lines: 42 },
      },
    },
  };
});
