import type { MetadataRoute } from "next";

/**
 * Présente ! sur l'écran d'accueil du téléphone, sans passer par un store : iPhone (Safari, Partager,
 * « Sur l'écran d'accueil ») et Android (Chrome, « Installer l'application »). Le site s'ouvre en plein écran.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Présente !",
    short_name: "Présente !",
    description: "Le parcours de Liberté, Chérie !",
    lang: "fr",
    start_url: "/chemin",
    scope: "/",
    display: "standalone",
    background_color: "#fdf0f4",
    theme_color: "#e6361d",
    icons: [
      { src: "/icone-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icone-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icone-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
