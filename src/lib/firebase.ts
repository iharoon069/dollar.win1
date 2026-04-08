import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyASog1c0yOnxMsDjuP6fMixv9eFmwCcWns",
  authDomain: "dollar-e4e47.firebaseapp.com",
  databaseURL: "https://dollar-e4e47-default-rtdb.firebaseio.com",
  projectId: "dollar-e4e47",
  storageBucket: "dollar-e4e47.firebasestorage.app",
  messagingSenderId: "298775419104",
  appId: "1:298775419104:web:283a1230e722203c3d1885",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getDatabase(app);
export default app;
