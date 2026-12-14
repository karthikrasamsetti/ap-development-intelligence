import "../components/apdi-experience.css";
import type { Metadata } from "next";
import "./globals.css";
import APWorkspace from "../components/APWorkspace";

export const metadata: Metadata = {
  title: "Andhra Pradesh Intelligence, Encyclopedia & Tourism Atlas",
  description: "Explore Andhra Pradesh history, present economy, Swarna Andhra 2047 future projects, 28 districts, official APTDC tourism, and multi-agent AI analysts."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" suppressHydrationWarning><body><APWorkspace>{children}</APWorkspace></body></html>;
}
