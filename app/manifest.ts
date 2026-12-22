import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Project Sofia — Planeador académico",
    short_name: "Sofia",
    description: "Um espaço para organizar tudo, sem esquecer de viver.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    lang: "pt-PT",
    background_color: "#F7F5EF",
    theme_color: "#233B30",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
  };
}
