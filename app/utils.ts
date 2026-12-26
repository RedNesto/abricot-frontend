"use client";

import { ApiResponse, ValidationErrorData } from "@/app/api";

export function getInitials(fullname: string | null | undefined): string {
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

export function formatApiError(response: ApiResponse<unknown>, genericMessage?: string): string | null {
  if (response.error === "VALIDATION_ERROR" && response.data) {
    let validationErrors = (response.data as ValidationErrorData).errors.map(e => "- " + e.message);
    return `${response.message} :\n${validationErrors.join("\n")}`;
  }

  return (genericMessage ?? "Une erreur est survenue") + " : " + response.message;
}
