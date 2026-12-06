/**
 * Firebase-Konfiguration (öffentlich — darf im Repo stehen).
 *
 * Einmalig die 6 Werte aus der Firebase-Konsole eintragen:
 *   console.firebase.google.com -> Project settings -> General -> Your apps -> Web
 * Danach committen & pushen -> GitHub Pages baut & deployt automatisch.
 *
 * Wichtig: In Firebase unter Authentication -> Settings -> Authorized domains
 * die Domain "titangames.store" hinzufügen.
 */
export const firebaseConfig = {
  apiKey: "",
  authDomain: "titangames.store",
  projectId: "",
  storageBucket: "",
  messagingSenderId: "",
  appId: "",
};