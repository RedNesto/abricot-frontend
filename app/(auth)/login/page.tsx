"use client";

import styles from "../auth.module.css";
import Link from "next/link";
import { manropeSans } from "@/app/fonts";
import NavLogo from "@/components/NavLogo";
import { MouseEventHandler, useState } from "react";
import * as api from "@/app/api";
import { useRouter } from "next/navigation";
import { formatApiError } from "@/app/utils";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const router = useRouter();

  const onConnectClick: MouseEventHandler = async (event) => {
    event.preventDefault();

    try {
      const loginResponse = await api.auth.login({ email, password });
      if (!loginResponse.success) {
        alert(formatApiError(loginResponse, "La connexion a échoué"));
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
          <form className="form">
            <label>Email<br/>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}/>
            </label>

            <label>Mot de passe<br/>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}/>
            </label>

            <input className={styles.submitButton} type="submit" value="Se connecter" onClick={onConnectClick}/>
          </form>
          <Link className={styles.forgottenPasswordLink} href="#">Mot de passe oublié ?</Link>
        </section>
        <p>Pas encore de compte ? <Link href="/register">Créer un compte</Link></p>
      </main>
    </div>
  );
}
