import "@/app/globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import AuthGuard from "@/app/(main)/AuthGuard";
import { Suspense } from "react";

export default function MainLayout({ children }: LayoutProps<"/">) {
  return (
    <Suspense>
      <AuthGuard>
        <Header/>
        {children}
        <Footer/>
      </AuthGuard>
    </Suspense>
  );
}
