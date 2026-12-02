import type { Metadata } from "next";
import "./globals.css";
import { interSans } from "@/app/fonts";

export const metadata: Metadata = {
  title: "Abricot",
  description: "",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={interSans.className}>
    <body>{children}</body>
    </html>
  );
}
