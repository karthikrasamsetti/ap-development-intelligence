import "../components/apdi-experience.css";
import type { Metadata } from "next";
import "./globals.css";
import APWorkspace from "../components/APWorkspace";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://127.0.0.1:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Andhra Pradesh Development Intelligence (APDI) · Encyclopedia, GIS & AI",
  description:
    "Explore 2,200+ years of Andhra Pradesh history, 28 districts on real satellite imagery, 50% Delimitation (263 MLA / 38 MP), Wikimedia photo atlas, live weather/dams & multi-agent AI.",
  openGraph: {
    title: "Andhra Pradesh Development Intelligence (APDI)",
    description:
      "28 Districts GIS, 50% Delimitation Predictor (263/38), Live Weather & Reservoirs, Real Wikimedia Photo Atlas, APTDC Tourism & Multi-Agent AI.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Andhra Pradesh Development Intelligence (APDI)",
    description:
      "28 Districts Satellite GIS, 263 MLA / 38 MP Delimitation, Real Photo Atlas & Swarna Andhra 2047.",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" suppressHydrationWarning><body><APWorkspace>{children}</APWorkspace></body></html>;
}
