import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, FacebookAuthProvider } from "firebase/auth";

// Configuration Firebase
const firebaseConfig = {
  apiKey: "AIzaSyA9M_-vJ1A1UTQrb8mvsDFjr4VSsqncb1M",
  authDomain: "coetudiant-8317b.firebaseapp.com",
  projectId: "coetudiant-8317b",
  storageBucket: "coetudiant-8317b.firebasestorage.app",
  messagingSenderId: "324126983063",
  appId: "1:324126983063:web:b8715d5d81900a5fc8fad2"
};

// Initialisation de Firebase
const app = initializeApp(firebaseConfig);

// Export des instances pour l'authentification
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const facebookProvider = new FacebookAuthProvider();
