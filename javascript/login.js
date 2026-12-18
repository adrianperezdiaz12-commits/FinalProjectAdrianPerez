import { auth } from "./firebase-config.js";
import {
  signInWithEmailAndPassword,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.7.0/firebase-auth.js";

const form = document.querySelector("#login-form");
const statusElement = document.querySelector("#login-status");

onAuthStateChanged(auth, (user) => {
  if (user) window.location.replace("./admin.html");
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  statusElement.textContent = "Signing in...";
  try {
    await signInWithEmailAndPassword(auth, form.email.value.trim(), form.password.value);
  } catch (error) {
    statusElement.textContent = error.code === "auth/invalid-credential"
      ? "The email or password is incorrect."
      : error.message;
  }
});
