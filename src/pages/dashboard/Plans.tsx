import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { db } from "@/lib/firebase";
import { ref, onValue, get, update } from "firebase/database";
import { motion } from "framer-motion";
import { toast } from "sonner";
import LoadingScreen from "@/components/LoadingScreen";
import { Check, Loader2, TrendingUp, Clock, Zap, Wallet } from "lucide-react";

interface Plan { 
  id: string; 
  name: string; 
  priceUSD: number; 
  dailyProfitUSD: number; 
  cycleDays: number; 
  active: boolean; 
}

const Plans = () => {
  const { userData, user } = useAuth();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [activating, setActivating] = useState<string | null>(null);

  useEffect(() => {
    return onValue(ref(db, "plans"), (s) => {
      if (s.exists()) {
        const data = s.val();
        setPlans(Object.entries(data).map(([id, v]: any) => ({ id, ...v })).filter((p: any) => p.active !== false));
      }
      setLoading(false);
    });
  }, []);

  const activatePlan = async (plan: Plan) => {
    if (!user || !userData || activating) return; // Multiple click protection
    if (userData.wallet < plan.priceUSD) return toast.error("Insufficient wallet balance!");
    setActivating(plan.id);

    try {
      const userRef = ref(db, `users/${user.uid}`);
      await update(userRef, {
        wallet: userData.wallet - plan.priceUSD,
        // totalDeposit yahan se remove kar diya gaya hai
        [`activePlans/${plan.id}`]: { 
          planName: plan.name, 
          priceUSD: plan.priceUSD, 
          dailyProfitUSD: plan.dailyProfitUSD,
          cycleDays: plan.cycleDays,
          activatedAt: new Date().toISOString() 
        },
      });

      if (userData.uplineId) {
        const l1Ref = ref(db, `users/${userData.uplineId}`);
        const l1Snap = await get(l1Ref);
        if (l1Snap.exists()) {
          const l1Comm = plan.priceUSD * 0.10;
          await update(l1Ref, { 
            wallet: (l1Snap.val().wallet || 0) + l1Comm, 
            totalCommissions: (l1Snap.val().totalCommissions || 0) + l1Comm 
          });
          await update(ref(db, `teams/${userData.uplineId}/level1/${user.uid}`), { deposit: plan.priceUSD, commission: l1Comm });

          if (l1Snap.val().uplineId) {
            const l2Ref = ref(db, `users/${l1Snap.val().uplineId}`);
            const l2Snap = await get(l2Ref);
            if (l2Snap.exists()) {
              const l2Comm = plan.priceUSD * 0.05;
              await update(l2Ref, { 
                wallet: (l2Snap.val().wallet || 0) + l2Comm, 
                totalCommissions: (l2Snap.val().totalCommissions || 0) + l2Comm 
              });
              await update(ref(db, `teams/${l1Snap.val().uplineId}/level2/${user.uid}`), { deposit: plan.priceUSD, commission: l2Comm });
            }
          }
        }
      }
      toast.success(`${plan.name} activated! Earnings started.`);
    } catch (e) { toast.error("Activation failed"); }
    setActivating(null);
  };

  if (loading) return <LoadingScreen />;

  return (
    <div className="max-w-2xl mx-auto p-4 space-y-8 pb-20">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-extrabold text-foreground tracking-tight">Investment Plans</h1>
        <p className="text-muted-foreground">Choose a plan and start your earning journey today.</p>
      </div>

      <div className="grid gap-6">
        {plans.map((p, i) => {
          const isActive = !!userData?.activePlans?.[p.id];
          const totalReturn = (p.dailyProfitUSD * p.cycleDays).toFixed(2);
          
          return (
            <motion.div 
              key={p.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className={`relative overflow-hidden rounded-3xl border-2 transition-all p-6 ${
                isActive ? "border-primary bg-primary/5 shadow-lg shadow-primary/10" : "border-border bg-card hover:border-primary/50"
              }`}
            >
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="text-xl font-bold text-foreground flex items-center gap-2">
                    <Zap className={isActive ? "text-primary" : "text-muted-foreground"} size={20} />
                    {p.name}
                  </h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-2xl font-black text-primary">${p.priceUSD}</span>
                    <span className="text-sm text-muted-foreground">/ {(p.priceUSD * 300).toLocaleString()} PKR</span>
                  </div>
                </div>
                {isActive && (
                  <span className="bg-primary text-primary-foreground text-[10px] font-black uppercase px-3 py-1 rounded-full">Active Now</span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-secondary/30 p-3 rounded-2xl border border-border/50">
                  <div className="flex items-center gap-2 text-muted-foreground mb-1">
                    <TrendingUp size={14} />
                    <span className="text-xs font-medium">Daily Profit</span>
                  </div>
                  <p className="text-sm font-bold text-foreground">${p.dailyProfitUSD} <span className="text-[10px] text-muted-foreground">({(p.dailyProfitUSD * 300).toFixed(0)} PKR)</span></p>
                </div>

                <div className="bg-secondary/30 p-3 rounded-2xl border border-border/50">
                  <div className="flex items-center gap-2 text-muted-foreground mb-1">
                    <Clock size={14} />
                    <span className="text-xs font-medium">Duration</span>
                  </div>
                  <p className="text-sm font-bold text-foreground">{p.cycleDays} Days</p>
                </div>

                <div className="col-span-2 bg-primary/10 p-3 rounded-2xl border border-primary/20 flex justify-between items-center">
                  <span className="text-xs font-bold text-primary">Total Return:</span>
                  <span className="text-sm font-black text-primary">${totalReturn} ({(parseFloat(totalReturn) * 300).toLocaleString()} PKR)</span>
                </div>
              </div>

              <button 
                disabled={isActive || !!activating} 
                onClick={() => activatePlan(p)}
                className={`w-full py-4 rounded-2xl font-black text-sm uppercase tracking-widest transition-all flex justify-center items-center gap-2 ${
                  isActive 
                    ? "bg-secondary text-muted-foreground cursor-not-allowed" 
                    : "bg-primary text-primary-foreground hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-primary/20"
                }`}
              >
                {activating === p.id ? (
                  <Loader2 className="animate-spin" />
                ) : isActive ? (
                  <><Check size={18} /> Already Active</>
                ) : (
                  <><Wallet size={18} /> Activate This Plan</>
                )}
              </button>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default Plans;
