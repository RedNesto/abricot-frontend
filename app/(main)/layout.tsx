import type { Metadata } from "next";
import "@/app/globals.css";
import { interSans } from "@/app/fonts";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "Abricot",
  description: "",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={interSans.className}>
    <body>
    <Header/>
    {children}
    <Footer/>
    </body>
    </html>
  );
}
