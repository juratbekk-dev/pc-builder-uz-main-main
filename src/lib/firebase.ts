import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDY8UvQm3KKpjjnyV5BYgVRggQ6WWFy180",
  authDomain: "pc-shop-302a8.firebaseapp.com",
  projectId: "pc-shop-302a8",
  storageBucket: "pc-shop-302a8.firebasestorage.app",
  messagingSenderId: "961301286524",
  appId: "1:961301286524:web:9138957de114942abc43f9",
  measurementId: "G-XNXYXF3QEJ"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account'
});
