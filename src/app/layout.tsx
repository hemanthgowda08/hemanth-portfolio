import type { Metadata, Viewport } from "next";
import "./globals.css";
import { profile } from "@/data/profile";
const site = process.env.NEXT_PUBLIC_SITE_URL ?? "https://hemanth-portfolio.vercel.app"; // placeholder until deployed
export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: `${profile.name} | Full Stack Developer`,
  description: `${profile.tagline} ${profile.summary}`,
  openGraph: { title: profile.name, description: profile.roles, type: "website" },
};
export const viewport: Viewport = { themeColor: "#050505" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
