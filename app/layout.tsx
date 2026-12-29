import { Metadata } from "next";
import { interSans, manropeSans } from "@/app/fonts";

export const metadata: Metadata = {
  title: "Abricot",
  description: "",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={[interSans.className, manropeSans.variable].join(" ")}>
    <body>{children}</body>
    </html>)
}
