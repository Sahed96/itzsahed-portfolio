import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "Sahed — Md Golam Rosul Khan | IT Trainer, Bogura",
  description: "IT Trainer in Bogura — Web Design & Development, IT Support and Digital Marketing. 200+ students trained.",
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
