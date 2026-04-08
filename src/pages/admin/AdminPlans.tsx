import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { ref, onValue, push, set, remove, update } from "firebase/database";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Plus, Trash2, Loader2 } from "lucide-react";

const AdminPlans = () => {
  const [plans, setPlans] = useState<any[]>([]);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [profit, setProfit] = useState("");
  const [cycle, setCycle] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    return onValue(ref(db, "plans"), (s) => {
      if (s.exists()) setPlans(Object.entries(s.val()).map(([id, data]: any) => ({ id, ...data })));
      else setPlans([]);
    });
  }, []);

  const addPlan = async () => {
    if (!name || !price || !profit || !cycle) { toast.error("Fill all fields"); return; }
    setLoading(true);
    try {
      await set(push(ref(db, "plans")), {
        name, priceUSD: parseFloat(price), dailyProfitUSD: parseFloat(profit), cycleDays: parseInt(cycle), active: true,
      });
      toast.success("Plan added!");
      setName(""); setPrice(""); setProfit(""); setCycle("");
    } catch (err: any) { toast.error(err.message); }
    finally { setLoading(false); }
  };

  const togglePlan = async (id: string, active: boolean) => {
    await update(ref(db, `plans/${id}`), { active: !active });
    toast.success(active ? "Plan deactivated" : "Plan activated");
  };

  const deletePlan = async (id: string) => {
    await remove(ref(db, `plans/${id}`));
    toast.success("Plan deleted");
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Plans</h1>

      <div className="glass-card rounded-2xl p-6 space-y-4">
        <h2 className="font-bold">Add New Plan</h2>
        <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Plan Name"
          className="w-full px-4 py-3 rounded-xl bg-secondary/10 border border-border/20 outline-none" />
        <div className="grid grid-cols-3 gap-3">
          <input type="number" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Price ($)"
            className="px-4 py-3 rounded-xl bg-secondary/10 border border-border/20 outline-none" />
          <input type="number" step="0.01" value={profit} onChange={(e) => setProfit(e.target.value)} placeholder="Daily Profit ($)"
            className="px-4 py-3 rounded-xl bg-secondary/10 border border-border/20 outline-none" />
          <input type="number" value={cycle} onChange={(e) => setCycle(e.target.value)} placeholder="Cycle (days)"
            className="px-4 py-3 rounded-xl bg-secondary/10 border border-border/20 outline-none" />
        </div>
        <button onClick={addPlan} disabled={loading}
          className="px-6 py-3 bg-primary text-primary-foreground rounded-xl font-semibold hover:opacity-90 flex items-center gap-2">
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Plus className="w-5 h-5" />} Add Plan
        </button>
      </div>

      <div className="space-y-3">
        {plans.map((p) => (
          <motion.div key={p.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="glass-card rounded-xl p-4 flex items-center justify-between">
            <div>
              <p className="font-semibold">{p.name} {p.active === false && <span className="text-xs text-muted-foreground">(Inactive)</span>}</p>
              <p className="text-sm text-muted-foreground">${p.priceUSD} | Daily: ${p.dailyProfitUSD} | {p.cycleDays} days</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => togglePlan(p.id, p.active !== false)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold ${p.active !== false ? "bg-accent/10 text-accent-foreground" : "bg-muted text-muted-foreground"}`}>
                {p.active !== false ? "Active" : "Inactive"}
              </button>
              <button onClick={() => deletePlan(p.id)} className="p-2 rounded-lg hover:bg-destructive/10 text-destructive">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default AdminPlans;
