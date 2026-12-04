import styles from "./Footer.module.css";
import NavLogo from "@/components/NavLogo";

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <NavLogo className={styles.logo}/>
      <p className={styles.copyright}>Abricot 2025</p>
    </footer>
  );
}
