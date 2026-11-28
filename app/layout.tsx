import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Suspense, ViewTransition } from "react";
import { RetoursSiTesteuse } from "@/components/retours/RetoursSiTesteuse";
import "./globals.css";

const dmSans = localFont({
  src: [
    { path: "./fonts/DMSans.woff2", style: "normal", weight: "100 1000" },
    { path: "./fonts/DMSans-Italic.woff2", style: "italic", weight: "100 1000" },
  ],
  variable: "--font-dm-sans",
  display: "swap",
});

// Provisoire, en attendant la typo de Stéphanie.
const anton = localFont({
  src: "./fonts/Anton.woff2",
  variable: "--font-anton",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Présente !",
  description: "Le parcours de Liberté, Chérie !",
  robots: { index: false, follow: false },
  // Ajouté à l'écran d'accueil de l'iPhone : plein écran, et ce nom sous l'icône (app/manifest.ts pour Android).
  appleWebApp: { capable: true, title: "Présente !", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#e6361d",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${dmSans.variable} ${anton.variable}`}>
      <body>
        {/* Changement de page : un fondu très court (150 ms) quand le navigateur sait le faire (brief V0.8). */}
        <ViewTransition>{children}</ViewTransition>
        {/* « Un retour ? » : l'équipe et les testeuses seulement (brief V0.13). */}
        <Suspense fallback={null}>
          <RetoursSiTesteuse />
        </Suspense>
      </body>
    </html>
  );
}
