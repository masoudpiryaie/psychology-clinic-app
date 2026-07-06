import type { MetadataRoute } from "next";
import { clinicConfig } from "@/config/clinic";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: clinicConfig.faName,
    short_name: "MindCare",
    description: clinicConfig.description,
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#F7F8FA",
    theme_color: "#4A90E2",
    icons: [
      {
        src: "/icon.svg",
        sizes: "512x512",
        type: "image/svg+xml",
        purpose: "maskable",
      },
    ],
  };
}
