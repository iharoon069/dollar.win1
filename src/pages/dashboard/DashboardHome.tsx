import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { motion, AnimatePresence } from "framer-motion";
import { Wallet, ArrowDownToLine, ArrowUpFromLine, DollarSign } from "lucide-react";
import { db } from "@/lib/firebase";
import { ref, onValue } from "firebase/database";
import hero1 from "@/assets/hero-1.jpg";
import hero2 from "@/assets/hero-2.jpg";
import hero3 from "@/assets/hero-3.jpg";
import hero4 from "@/assets/hero-4.jpg";
import hero5 from "@/assets/hero-5.jpg";

const slides = [hero1, hero2, hero3, hero4, hero5];

const DashboardHome = () => {
  const { userData, user } = useAuth();
  const [current, setCurrent] = useState(0);
  const [teamCommission, setTeamCommission] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setCurrent((p) => (p + 1) % slides.length), 4000);
    return () => clearInterval(t);
  }, []);

  // Real-time calculation of team commissions only
  useEffect(() => {
    if (!user) return;
    const teamRef = ref(db, `teams/${user.uid}`);
    return onValue(teamRef, (s) => {
      let total = 0;
      if (s.exists()) {
        const data = s.val();
        // Sum Level 1
        if (data.level1) {
          Object.values(data.level1).forEach((m: any) => {
            total += (m.commission || 0);
          });
        }
        // Sum Level 2
        if (data.level2) {
          Object.values(data.level2).forEach((m: any) => {
            total += (m.commission || 0);
          });
        }
      }
      setTeamCommission(total);
    });
  }, [user]);

  if (!userData) return null;

  const cards = [
    { label: "Wallet Balance", value: `$${userData.wallet.toFixed(2)}`, sub: `${(userData.wallet * 300).toFixed(0)} PKR`, icon: Wallet, color: "bg-primary" },
    { label: "Total Deposit", value: `$${userData.totalDeposit.toFixed(2)}`, sub: `${(userData.totalDeposit * 300).toFixed(0)} PKR`, icon: ArrowDownToLine, color: "bg-accent" },
    { label: "Total Withdrawals", value: `$${userData.totalWithdrawals.toFixed(2)}`, sub: `${(userData.totalWithdrawals * 300).toFixed(0)} PKR`, icon: ArrowUpFromLine, color: "bg-accent" },
    { label: "Total Commissions", value: `$${teamCommission.toFixed(2)}`, sub: `${(teamCommission * 300).toFixed(0)} PKR`, icon: DollarSign, color: "bg-accent" },
  ];

  return (
    <div className="space-y-6">
      <div className="relative w-full h-40 sm:h-52 rounded-2xl overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.img key={current} src={slides[current]} alt="Banner" className="absolute inset-0 w-full h-full object-cover"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }} />
        </AnimatePresence>
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
          {slides.map((_, i) => (
            <div key={i} className={`w-2 h-2 rounded-full transition-all ${i === current ? "bg-primary w-6" : "bg-primary/30"}`} />
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {cards.map((c, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
            className="bg-card rounded-2xl p-4 ds-shadow relative overflow-hidden">
            <div className={`w-10 h-10 rounded-xl ${c.color} flex items-center justify-center mb-3`}>
              <c.icon className="w-5 h-5 text-white" />
            </div>
            <p className="text-xs text-muted-foreground font-medium">{c.label}</p>
            <p className="text-xl font-bold text-foreground tabular-nums">{c.value}</p>
            <p className="text-xs text-muted-foreground tabular-nums">{c.sub}</p>
          </motion.div>
        ))}
      </div>

      <div className="bg-card rounded-2xl p-5 ds-shadow">
        <h2 className="font-bold text-foreground mb-1">Welcome, {userData.name}! 👋</h2>
        <p className="text-sm text-muted-foreground">Investment balance only updates after Admin approval. Happy Earning!</p>
      </div>
    </div>
  );
};

export default DashboardHome;
