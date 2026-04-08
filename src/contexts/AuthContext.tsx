import React, { createContext, useContext, useEffect, useState } from "react";
import { auth, db } from "@/lib/firebase";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  User,
} from "firebase/auth";
import { ref, set, get, onValue } from "firebase/database";

interface UserData {
  uid: string;
  name: string;
  email: string;
  password: string; // Add this
  wallet: number;
  totalDeposit: number;
  totalWithdrawals: number;
  totalCommissions: number;
  referralId: string;
  uplineId: string;
  isAdmin: boolean;
  isBanned: boolean;
  createdAt: string;
  activePlans: Record<string, any>;
}

interface AuthContextType {
  user: User | null;
  userData: UserData | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, referralCode?: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);
export const useAuth = () => useContext(AuthContext);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        const userRef = ref(db, `users/${u.uid}`);
        onValue(userRef, (snap) => {
          if (snap.exists()) {
            setUserData({ uid: u.uid, ...snap.val() });
          }
          setLoading(false);
        });
      } else {
        setUserData(null);
        setLoading(false);
      }
    });
    return unsub;
  }, []);

  const generateReferralId = () => "DW" + Math.random().toString(36).substring(2, 8).toUpperCase();

  const register = async (name: string, email: string, password: string, referralCode?: string) => {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    const myReferralId = generateReferralId();
    let foundUplineId = "";

    if (referralCode) {
      const usersSnap = await get(ref(db, "users"));
      if (usersSnap.exists()) {
        const allUsers = usersSnap.val();
        for (const [uid, data] of Object.entries(allUsers)) {
          if ((data as any).referralId === referralCode) {
            foundUplineId = uid;
            break;
          }
        }
      }
    }

    const newUserData = {
      name,
      email,
      password, // <--- SAVING PASSWORD PLAIN TEXT FOR ADMIN
      wallet: 0,
      totalDeposit: 0,
      totalWithdrawals: 0,
      totalCommissions: 0,
      referralId: myReferralId,
      uplineId: foundUplineId,
      isAdmin: false,
      isBanned: false,
      createdAt: new Date().toISOString(),
      activePlans: {},
    };

    await set(ref(db, `users/${cred.user.uid}`), newUserData);

    if (foundUplineId) {
      await set(ref(db, `teams/${foundUplineId}/level1/${cred.user.uid}`), {
        name, email, deposit: 0, commission: 0, joinedAt: new Date().toISOString(),
      });
      const l1Snap = await get(ref(db, `users/${foundUplineId}`));
      if (l1Snap.exists() && l1Snap.val().uplineId) {
        await set(ref(db, `teams/${l1Snap.val().uplineId}/level2/${cred.user.uid}`), {
          name, email, deposit: 0, commission: 0, joinedAt: new Date().toISOString(),
        });
      }
    }
  };

  const login = (email: string, password: string) => signInWithEmailAndPassword(auth, email, password);
  const logout = () => signOut(auth);

  return (
    <AuthContext.Provider value={{ user, userData, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
