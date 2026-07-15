import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

// Vite does not substitute %VAR% placeholders in index.html automatically;
// that only happens for values actually present in process.env at HTML-
// transform time. This small plugin feeds every loaded env var (VITE_-
// prefixed or not) into that substitution so %VITE_APP_NAME% in index.html
// resolves to the real app name instead of leaking the literal placeholder
// into the browser tab title.
function htmlEnvPlugin(env) {
  return {
    name: "html-env-vars",
    transformIndexHtml: {
      order: "pre",
      handler(html) {
        return html.replace(/%(.*?)%/g, (match, key) => {
          return key in env ? env[key] : match;
        });
      },
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  return {
  plugins: [react(), htmlEnvPlugin(env)],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },

  server: {
    port: 3000,
    open: true,
  },
  build: {
    outDir: "build",
    chunkSizeWarningLimit: 1100,
    // Suppress the known-safe "both statically and dynamically imported" warning for
    // authSlice/store. The dynamic import in apiClient.js intentionally breaks the
    // authSlice -> authService -> apiClient -> authSlice circular dependency at
    // module-load time. Since other files also import authSlice statically, Vite
    // can’t split it into a separate chunk — but the circular-dep fix itself works correctly.
    onwarn(warning, defaultHandler) {
      if (
        warning.code === "MODULE_LEVEL_DIRECTIVE" ||
        (warning.code === "MIXED_EXPORTS" &&
          warning.message?.includes("authSlice")) ||
        (warning.message?.includes("dynamically imported") &&
          (warning.message?.includes("authSlice") ||
            warning.message?.includes("store/index")))
      ) {
        return;
      }
      defaultHandler(warning);
    },
    rollupOptions: {
      output: {
        manualChunks: {
          "vendor-react": ["react", "react-dom", "react-router-dom"],
          "vendor-charts": ["chart.js"],
        },
      },
    },
  },
  };
});
