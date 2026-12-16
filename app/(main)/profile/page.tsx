"use client";

import * as api from "@/app/api";
import { EditProfileRequestData, updateLoginUserData, useApi } from "@/app/api";
import { useState } from "react";

export default function ProfilePage() {
  const getProfileResponse = useApi(async api => api.auth.getProfile(), null, []);

  const [newName, setNewName] = useState<string>("");
  const [newEmail, setNewEmail] = useState<string>("");
  const [newPassword, setNewPassword] = useState<string>("");

  if (getProfileResponse == null) {
    return null;
  }

  const profile = getProfileResponse.data.user;

  const onSubmitClick = async () => {
    const requestData: EditProfileRequestData = {};
    if (newName.length > 0) requestData.name = newName.trim();
    if (newEmail.length > 0) requestData.email = newEmail.trim();
    if (newPassword.length > 0) requestData.password = newPassword;

    const response = await api.auth.editProfile(requestData);
    if ("errors" in response.data) {
      alert(`Votre profil n'a pas été mis à jour : ${response.message} -- ${JSON.stringify(response.data.errors)}`);
      return;
    }

    if (!response.success) {
      alert(`Votre profil n'a pas été mis à jour : ${response.message}`);
      return;
    }

    updateLoginUserData(response.data.user);
    setNewName("");
    setNewEmail("");
    setNewPassword("");
  };

  return (
    <main className="main-container">
      <div>
        <h2>Mon compte</h2>
        <p>{profile.name}</p>
      </div>

      <form>
        <label htmlFor="name">Nom</label>
        <input type="text" id="name" autoComplete="name" placeholder={profile.name} value={newName}
               onChange={e => setNewName(e.target.value)}/>

        <label htmlFor="email">Email</label>
        <input type="email" id="email" autoComplete="email" placeholder={profile.email} value={newEmail}
               onChange={e => setNewEmail(e.target.value)}/>

        <label htmlFor="password">Mot de passe</label>
        <input type="password" id="password" autoComplete="new-password" placeholder="Mot de passe" value={newPassword}
               onChange={e => setNewPassword(e.target.value)}/>
      </form>

      <div>
        <button onClick={onSubmitClick}>Modifier les informations</button>
      </div>
    </main>
  );
}
