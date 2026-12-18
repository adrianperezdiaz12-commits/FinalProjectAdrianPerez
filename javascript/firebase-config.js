import { initializeApp } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-auth.js";
import { getDatabase } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-database.js";

// Replace these values with the Firebase web app configuration from Firebase Console.
export const firebaseConfig = {
  apiKey: "AIzaSyDRIww1F_BYkSRyN6UO-8j_ENlJc7C3qQk",
  authDomain: "finalprojectadrianperez.firebaseapp.com",
  projectId: "finalprojectadrianperez",
  storageBucket: "finalprojectadrianperez.firebasestorage.app",
  messagingSenderId: "219181130966",
  appId: "1:219181130966:web:15ee259fab32ce80d65577",
  measurementId: "G-778NR9681V"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const database = getDatabase(app);
