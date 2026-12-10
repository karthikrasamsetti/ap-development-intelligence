import "../components/apdi-experience.css";
import type { Metadata } from "next";
import "./globals.css";
import APWorkspace from "../components/APWorkspace";

export const metadata: Metadata = {
  title: "AP Development Intelligence",
  description: "Explore Andhra Pradesh investments, projects, schemes and public impact."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><APWorkspace>{children}</APWorkspace></body></html>;
}
