import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "SimCapture UPCH",
    short_name: "SimCapture",
    description: "Sistema de simulacion y captura UPCH",
    start_url: "/",
    display: "standalone",
    background_color: "#f8fafc",
    theme_color: "#032B5B",
    icons: [
      {
        src: "/icon-192x192.svg",
        sizes: "192x192",
        type: "image/svg+xml",
      },
      {
        src: "/icon-512x512.svg",
        sizes: "512x512",
        type: "image/svg+xml",
      },
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
