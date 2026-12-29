"use client";

import styles from "../auth.module.css";
import Link from "next/link";
import { manropeSans } from "@/app/fonts";
import NavLogo from "@/components/NavLogo";
import { MouseEventHandler, useState } from "react";
import * as api from "@/app/api";
import { useRouter } from "next/navigation";
import { formatApiError } from "@/app/utils";

export default function RegisterPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const router = useRouter();

  const onRegisterClick: MouseEventHandler = async (event) => {
    event.preventDefault();

    try {
      const registerResponse = await api.auth.register({ email, password });
      if ("errors" in registerResponse.data) {
        alert(formatApiError(registerResponse, "L'inscription a échoué"));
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

            <input className={styles.submitButton} type="submit" value="S'inscrire" onClick={onRegisterClick}/>
          </form>
        </section>
        <p>Déjà inscrit ? <Link href="/login">Se connecter</Link></p>
      </main>
    </div>
  );
}
