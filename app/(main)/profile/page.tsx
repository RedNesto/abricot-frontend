"use client";

import * as api from "@/app/api";
import { EditProfileRequestData, updateLoginUserData, useApi } from "@/app/api";
import { useState } from "react";

export default function ProfilePage() {
  const getProfileResponse = useApi(async api => api.auth.getProfile(), null, []);

  const [newName, setNewName] = useState<string>("");
  const [newEmail, setNewEmail] = useState<string>("");
  const [newPassword, setNewPassword] = useState<string>("");
  const [currentPassword, setCurrentPassword] = useState<string>("");

  if (getProfileResponse == null) {
    return null;
  }

  const profile = getProfileResponse.data.user;

  const onSubmitClick = async () => {
    const requestData: EditProfileRequestData = {};
    let updateProfile = false;
    if (newName.length > 0) {
      requestData.name = newName.trim();
      updateProfile = true;
    }
    if (newEmail.length > 0) {
      requestData.email = newEmail.trim();
      updateProfile = true;
    }

    if (updateProfile) {
      api.auth.editProfile(requestData).then(response => {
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
      });
    }

    if (currentPassword.length > 0 && newPassword.length > 0) {
      const response = await api.auth.changePassword({ currentPassword, newPassword });
      if (!response.success) {
        alert(`Votre mot de passe n'a pas été mis à jour : ${response.message}`);
        return;
      }

      if (response.data && "errors" in response.data) {
        alert(`Votre mot de passe n'a pas été mis à jour : ${response.message} -- ${JSON.stringify(response.data.errors)}`);
        return;
      }

      setNewPassword("");
      setCurrentPassword("");
      alert("Votre mot de passe a été mis à jour");
    }
  };

  return (
    <main className="main-container">
      <div>
        <h2>Mon compte</h2>
        <p>{profile.name}</p>
      </div>

      <form>
        <label htmlFor="name">Nom</label>
        <input type="text" id="name" autoComplete="name" placeholder={profile.name ?? ""} value={newName}
               onChange={e => setNewName(e.target.value)}/>

        <label htmlFor="email">Email</label>
        <input type="email" id="email" autoComplete="email" placeholder={profile.email} value={newEmail}
               onChange={e => setNewEmail(e.target.value)}/>

        <label htmlFor="new-password">Nouveau mot de passe</label>
        <input type="password" id="new-password" autoComplete="new-password" placeholder="Nouveau mot de passe"
               value={newPassword}
               onChange={e => setNewPassword(e.target.value)}/>

        <label htmlFor="current-password">Mot de passe actuel</label>
        <input type="password" id="current-password" autoComplete="current-password" placeholder="Mot de passe actuel"
               value={currentPassword}
               onChange={e => setCurrentPassword(e.target.value)}/>
      </form>

      <div>
        <button onClick={onSubmitClick}>Modifier les informations</button>
      </div>
    </main>
  );
}
