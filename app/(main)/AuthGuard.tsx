"use client";

import { isAuthenticated } from "@/app/api";
import { redirect, RedirectType } from "next/navigation";
import { ReactNode, useEffect, useState } from "react";

export default function AuthGuard({ children }: { children?: ReactNode }) {
  const [authenticated, setAuthenticated] = useState(null as (boolean | null));

  useEffect(() => {
    setAuthenticated(isAuthenticated())
  }, []);

  if (authenticated === null) {
    return null;
  }

  if (!authenticated) {
    redirect("/login", RedirectType.push); // On fait un retour arrière une fois la connexion effectuée
  }

  return children;
}
