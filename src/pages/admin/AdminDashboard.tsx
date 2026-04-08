import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { ref, onValue } from "firebase/database";
import { motion } from "framer-motion";
import { Users, ArrowDownToLine, ArrowUpFromLine } from "lucide-react";

const AdminDashboard = () => {
  const [stats, setStats] = useState({ users: 0, pendingDeposits: 0, pendingWithdrawals: 0 });

  useEffect(() => {
    const u = onValue(ref(db, "users"), (s) => {
      setStats((p) => ({ ...p, users: s.exists() ? Object.keys(s.val()).length : 0 }));
    });
    const d = onValue(ref(db, "pending_deposits"), (s) => {
      if (s.exists()) {
        const pending = Object.values(s.val()).filter((d: any) => d.status === "pending");
        setStats((p) => ({ ...p, pendingDeposits: pending.length }));
      }
    });
    const w = onValue(ref(db, "pending_withdrawals"), (s) => {
      if (s.exists()) {
        const pending = Object.values(s.val()).filter((d: any) => d.status === "pending");
        setStats((p) => ({ ...p, pendingWithdrawals: pending.length }));
      }
    });
    return () => { u(); d(); w(); };
  }, []);

  const cards = [
    { label: "Total Users", value: stats.users, icon: Users },
    { label: "Pending Deposits", value: stats.pendingDeposits, icon: ArrowDownToLine },
    { label: "Pending Withdrawals", value: stats.pendingWithdrawals, icon: ArrowUpFromLine },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Admin Dashboard</h1>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {cards.map((c, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
            className="glass-card rounded-2xl p-6 glass-card-hover transition-all cursor-default">
            <c.icon className="w-8 h-8 text-primary mb-3" />
            <p className="text-sm text-muted-foreground">{c.label}</p>
            <p className="text-3xl font-bold tabular-nums">{c.value}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default AdminDashboard;
