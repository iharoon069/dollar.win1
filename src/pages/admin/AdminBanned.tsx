import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { ref, onValue, update } from "firebase/database";
import { toast } from "sonner";
import { motion } from "framer-motion";

const AdminBanned = () => {
  const [banned, setBanned] = useState<any[]>([]);

  useEffect(() => {
    return onValue(ref(db, "users"), (s) => {
      if (s.exists()) {
        const arr = Object.entries(s.val())
          .map(([uid, data]: any) => ({ uid, ...data }))
          .filter((u) => u.isBanned);
        setBanned(arr);
      }
    });
  }, []);

  const unban = async (uid: string) => {
    await update(ref(db, `users/${uid}`), { isBanned: false, banReason: "" });
    toast.success("User unbanned");
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Banned Users ({banned.length})</h1>
      {banned.length === 0 ? (
        <div className="glass-card rounded-2xl p-8 text-center"><p className="text-muted-foreground">No banned users.</p></div>
      ) : (
        <div className="space-y-3">
          {banned.map((u) => (
            <motion.div key={u.uid} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="glass-card rounded-xl p-4 flex items-center justify-between">
              <div>
                <p className="font-semibold">{u.name}</p>
                <p className="text-sm text-muted-foreground">{u.email}</p>
                {u.banReason && <p className="text-xs text-destructive mt-1">Reason: {u.banReason}</p>}
              </div>
              <button onClick={() => unban(u.uid)}
                className="px-4 py-2 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90">Unban</button>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminBanned;
