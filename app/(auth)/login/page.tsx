import styles from "./page.module.css";
import Link from "next/link";
import { manropeSans } from "@/app/fonts";
import NavLogo from "@/components/NavLogo";

export default function LoginPage() {
  return (
    <div className={styles.rootContainer}>
      <main className={styles.mainContent}>
        <NavLogo/>
        <section>
          <h1 className={`${styles.title} ${manropeSans.className}`}>Connexion</h1>
          <form>
            <label htmlFor="email">Email</label>
            <input type="email" id="email"/>

            <label htmlFor="password">Mot de passe</label>
            <input type="password" id="password"/>

            <input type="submit" value="Se connecter"/>
          </form>
          <Link href="#">Mot de passe oublié ?</Link>
        </section>
        <p>Déjà inscrit ? <Link href="/register">Se connecter</Link></p>
      </main>
    </div>
  );
}
