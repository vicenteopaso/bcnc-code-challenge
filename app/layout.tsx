import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Header } from "./components/Header";
import { NavigationStatus } from "./NavigationStatus";
import { CatalogProvider } from "./providers/CatalogProvider";
import { loadTopPodcasts } from "./server-data";
import "../styles/tokens.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Podcaster",
  description: "Browse Apple's top 100 music podcasts and play their episodes.",
};

// Render per request so ITUNES_API_BASE_URL is read at runtime; data is still cached for a day.
export const dynamic = "force-dynamic";

export default async function RootLayout({ children }: { children: ReactNode }) {
  const podcasts = await loadTopPodcasts();

  return (
    <html lang="en">
      <body>
        <CatalogProvider initialPodcasts={podcasts}>
          <Header indicator={<NavigationStatus />} />
          {children}
        </CatalogProvider>
      </body>
    </html>
  );
}
