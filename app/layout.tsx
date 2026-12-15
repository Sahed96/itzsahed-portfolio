import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "Sahed — Md Golam Rosul Khan | IT Trainer, Bogura",
  icons: { icon: [{ url: "/favicon.png", type: "image/png", sizes: "512x512" }], apple: [{ url: "/favicon.png", sizes: "512x512" }] },
  description: "IT Trainer in Bogura — Web Design & Development, IT Support and Digital Marketing. 200+ students trained.",
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>
    {/* Reload starts at hero top: disable browser scroll restoration
        before first paint, so reload never lands mid-page. */}
    <script dangerouslySetInnerHTML={{ __html: "if('scrollRestoration' in history)history.scrollRestoration='manual';window.scrollTo(0,0);" }} />
    {children}</body></html>;
}
