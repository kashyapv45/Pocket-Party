import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Pocket Party",
    short_name: "Pocket Party",
    description: "Party and board games on your phones. Free, by LunarBloom Games.",
    start_url: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#0E3B2C",
    theme_color: "#0E3B2C",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
  };
}
