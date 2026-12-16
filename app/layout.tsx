import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Header } from "./components/Header";
import "../styles/tokens.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Podcaster",
  description: "Browse Apple's top 100 music podcasts and play their episodes.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Header />
        {children}
      </body>
    </html>
  );
}
