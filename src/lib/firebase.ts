import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyDIfdQc2wVr94GP7qYvVcALeDSNS2m-dxc",
  authDomain: "cashnov-eb9f7.firebaseapp.com",
  databaseURL: "https://cashnov-eb9f7-default-rtdb.firebaseio.com",
  projectId: "cashnov-eb9f7",
  storageBucket: "cashnov-eb9f7.firebasestorage.app",
  messagingSenderId: "515861849274",
  appId: "1:515861849274:web:d9f88a684e2c5c79858e83"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getDatabase(app);

export default app;
