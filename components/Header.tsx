"use client";

import styles from "./Header.module.css";
import Link from "next/link";
import { usePathname } from "next/navigation";
import NavLogo from "@/components/NavLogo";
import { getLoginUserData } from "@/app/api";
import { useMemo } from "react";

function getInitials(fullname?: string): string {
  if (!fullname) {
    return "ME";
  }

  const words = fullname.split(" ");
  if (words.length === 0) {
    return "ME";
  }

  if (words.length == 1) {
    return words[0].substring(0, 2).toLocaleUpperCase("fr-FR");
  }

  const firstInitial = words[0].charAt(0).toLocaleUpperCase("fr-FR");
  const lastInitial = words[words.length - 1].charAt(0).toLocaleUpperCase("fr-FR");
  return firstInitial + lastInitial;
}

export default function Header() {
  const pathname = usePathname();
  const isInDashboard = pathname.startsWith("/dashboard");
  const isInProjects = pathname.startsWith("/projects");
  const isInMyProfile = pathname.startsWith("/profile");
  const fullname = getLoginUserData()?.name;
  const initials = useMemo(() => getInitials(fullname), [fullname]);

  return (
    <header className={styles.header}>
      <nav>
        <NavLogo className={styles.logo}/>
        <div className={styles.navButtonContainer}>
          <Link href="/" className={`${styles.navButton} ${isInDashboard ? styles.current : ""}`}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M9.25 0H1.75C0.785 0 0 0.785 0 1.75V6.25C0 7.215 0.785 8 1.75 8H9.25C10.215 8 11 7.215 11 6.25V1.75C11 0.785 10.215 0 9.25 0Z" fill="white"/>
              <path d="M9.25 10H1.75C0.785 10 0 10.785 0 11.75V22.25C0 23.215 0.785 24 1.75 24H9.25C10.215 24 11 23.215 11 22.25V11.75C11 10.785 10.215 10 9.25 10Z" fill="white"/>
              <path d="M22.25 16H14.75C13.785 16 13 16.785 13 17.75V22.25C13 23.215 13.785 24 14.75 24H22.25C23.215 24 24 23.215 24 22.25V17.75C24 16.785 23.215 16 22.25 16Z" fill="white"/>
              <path d="M22.25 0H14.75C13.785 0 13 0.785 13 1.75V12.25C13 13.215 13.785 14 14.75 14H22.25C23.215 14 24 13.215 24 12.25V1.75C24 0.785 23.215 0 22.25 0Z" fill="white"/>
            </svg>
            <p>Tableau de bord</p>
          </Link>
          <Link href="/projects" className={`${styles.navButton} ${isInProjects ? styles.current : ""}`}>
            <svg width="29" height="23" viewBox="0 0 29 23" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M26.5791 9.08691C27.4428 9.08698 28.2214 9.51204 28.6621 10.2227C29.0726 10.8866 29.1117 11.6992 28.7646 12.3965L24.3672 21.209C23.9765 21.9918 23.1766 22.4873 22.3018 22.4873H1.83984C0.970986 22.4873 0.240875 21.9031 0.0488281 21.1221L5.13672 10.4561C5.52599 9.62428 6.3926 9.08699 7.3457 9.08691H26.5791ZM8.66699 0C9.25766 6.23612e-05 9.81079 0.279265 10.1455 0.748047L12.0352 3.39062C12.0391 3.3935 12.05 3.39843 12.0654 3.39844H22.626C23.616 3.39852 24.4219 4.17503 24.4219 5.12988V7.44629H6.31055C5.35695 7.44629 4.48933 7.9845 4.10059 8.81641L0 17.4141V1.73145C2.6618e-05 0.776583 0.805427 6.71553e-05 1.7959 0H8.66699Z" fill="white"/>
            </svg>
            <p>Projets</p>
          </Link>
        </div>
        <Link className={`${styles.myAccount} ${isInMyProfile ? styles.current : ""}`} href="/profile">{initials}</Link>
      </nav>

    </header>
  );
}
