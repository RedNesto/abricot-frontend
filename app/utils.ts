"use client";

export function getInitials(fullname: string | null | unknown): string {
  if (fullname == null) {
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
