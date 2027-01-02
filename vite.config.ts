import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { llmsRoutingPlugin as Llms } from "./plugins/vite-plugin-llms";
import tsconfigPaths from "vite-tsconfig-paths";
import { viteStaticCopy } from "vite-plugin-static-copy";
import Sitemap from "vite-plugin-sitemap";

import { copyIndexTo404 } from "./plugins/copyIndexTo404";

const routes = [
  "/menu",
  "/boissons",
  "/qr/carte",
  "/privatisation",
  "/reservation",
  "/brunch",
  "/noel",
  "/nouvel-an",
  "/contact",
  "/mentions-legales",
  "/politique-de-confidentialite",
  "/politique-de-cookies",
  "/reviews",
  // English
  "/en",
  "/en/menu",
  "/en/boissons",
  "/en/qr/carte",
  "/en/privatisation",
  "/en/reservation",
  "/en/brunch",
  "/en/noel",
  "/en/nouvel-an",
  "/en/contact",
  "/en/mentions-legales",
  "/en/politique-de-confidentialite",
  "/en/politique-de-cookies",
  "/en/reviews",
  // Spanish
  "/es",
  "/es/menu",
  "/es/boissons",
  "/es/qr/carte",
  "/es/privatisation",
  "/es/reservation",
  "/es/brunch",
  "/es/noel",
  "/es/nouvel-an",
  "/es/contact",
  "/es/mentions-legales",
  "/es/politique-de-confidentialite",
  "/es/politique-de-cookies",
  "/es/reviews",
];

const sitemapRoutes = routes.filter(
  (r) => !r.includes("reviews") && !r.includes("qr/carte") && !r.includes("privatisation"),
);

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    Llms(),
    tsconfigPaths(),
    viteStaticCopy({
      targets: [
        {
          src: "CNAME",
          dest: "./",
        },
      ],
    }),
    copyIndexTo404({ routes }),
    Sitemap({
      hostname: "https://elpadre-narbonne.fr",
      dynamicRoutes: sitemapRoutes,
      outDir: "docs",
      exclude: ["/404", "/reviews", "/en/reviews", "/es/reviews"],
      changefreq: {
        "/": "weekly",
        "/menu": "weekly",
        "/boissons": "weekly",
        "/reservation": "monthly",
        "/brunch": "weekly",
        "/noel": "weekly",
        "/nouvel-an": "weekly",
        "/contact": "monthly",
        "/mentions-legales": "monthly",
        "/politique-de-confidentialite": "monthly",
        "/politique-de-cookies": "monthly",
        // English
        "/en": "weekly",
        "/en/menu": "weekly",
        "/en/boissons": "weekly",
        "/en/reservation": "monthly",
        "/en/brunch": "weekly",
        "/en/noel": "weekly",
        "/en/nouvel-an": "weekly",
        "/en/contact": "monthly",
        "/en/mentions-legales": "monthly",
        "/en/politique-de-confidentialite": "monthly",
        "/en/politique-de-cookies": "monthly",
        // Spanish
        "/es": "weekly",
        "/es/menu": "weekly",
        "/es/boissons": "weekly",
        "/es/reservation": "monthly",
        "/es/brunch": "weekly",
        "/es/noel": "weekly",
        "/es/nouvel-an": "weekly",
        "/es/contact": "monthly",
        "/es/mentions-legales": "monthly",
        "/es/politique-de-confidentialite": "monthly",
        "/es/politique-de-cookies": "monthly",
      },
      priority: {
        "/": 1.0,
        "/reservation": 0.9,
        "/menu": 0.8,
        "/boissons": 0.8,
        "/brunch": 0.8,
        "/noel": 0.8,
        "/nouvel-an": 0.8,
        "/contact": 0.7,
        "/mentions-legales": 0.5,
        "/politique-de-confidentialite": 0.5,
        "/politique-de-cookies": 0.5,
        // English
        "/en": 1.0,
        "/en/reservation": 0.9,
        "/en/menu": 0.8,
        "/en/boissons": 0.8,
        "/en/brunch": 0.8,
        "/en/noel": 0.8,
        "/en/nouvel-an": 0.8,
        "/en/contact": 0.7,
        "/en/mentions-legales": 0.5,
        "/en/politique-de-confidentialite": 0.5,
        "/en/politique-de-cookies": 0.5,
        // Spanish
        "/es": 1.0,
        "/es/reservation": 0.9,
        "/es/menu": 0.8,
        "/es/boissons": 0.8,
        "/es/brunch": 0.8,
        "/es/noel": 0.8,
        "/es/nouvel-an": 0.8,
        "/es/contact": 0.7,
        "/es/mentions-legales": 0.5,
        "/es/politique-de-confidentialite": 0.5,
        "/es/politique-de-cookies": 0.5,
      },
    }),
  ],
  build: {
    outDir: "docs",
  },
  server: {
    allowedHosts: true,
    // Local testing against Dishtributer's staging, used only when the dev
    // server is started with VITE_DISHTRIBUTER_API_BASE=/dishtributer-staging.
    // The API accepts a browser only from the live site's origin, so the dev
    // server makes the call itself and names no origin.
    proxy: {
      "/dishtributer-staging": {
        target: "https://dash-staging.dishtributer.com",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/dishtributer-staging/, "/api/v1"),
        configure: (proxy) => {
          proxy.on("proxyReq", (proxyReq) => {
            proxyReq.removeHeader("origin");
            proxyReq.removeHeader("referer");
          });
        },
      },
    },
  },
});
