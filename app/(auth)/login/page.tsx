"use client";

import styles from "../auth.module.css";
import Link from "next/link";
import { manropeSans } from "@/app/fonts";
import NavLogo from "@/components/NavLogo";
import { MouseEventHandler, useState } from "react";
import * as api from "@/app/api";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const router = useRouter();

  const onConnectClick: MouseEventHandler = async (event) => {
    event.preventDefault();

    try {
      const loginResponse = await api.auth.login({ email, password });
      if (!loginResponse.success) {
        alert(`La connexion a échoué : ${loginResponse.message}`);
        return;
      }

      router.back();
    } catch (e: any) {
      const message = typeof e === "string" ? e : e.message;
      alert("Une erreur est survenue : " + message);
      console.error(e);
    }
  };

  return (
    <div className={styles.rootContainer}>
      <main className={styles.mainContent}>
        <NavLogo/>
        <section>
          <h1 className={`${styles.title} ${manropeSans.className}`}>Connexion</h1>
          <form>
            <label htmlFor="email">Email</label>
            <input type="email" id="email" value={email} onChange={(e) => setEmail(e.target.value)}/>

            <label htmlFor="password">Mot de passe</label>
            <input type="password" id="password" value={password} onChange={(e) => setPassword(e.target.value)}/>

            <input type="submit" value="Se connecter" onClick={onConnectClick}/>
          </form>
          <Link href="#">Mot de passe oublié ?</Link>
        </section>
        <p>Pas encore de compte ? <Link href="/register">Créer un compte</Link></p>
      </main>
    </div>
  );
}
