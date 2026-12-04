import "@/app/globals.css";
import { interSans } from "@/app/fonts";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={interSans.className}>
    <body>{children}</body>
    </html>
  );
}
