import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { db } from "@/lib/firebase";
import { ref, onValue, push, set, update } from "firebase/database";
import { toast } from "sonner";
import { Loader2, AlertCircle, Lock } from "lucide-react";
import { useNavigate } from "react-router-dom";

const Withdrawal = () => {
  const { userData, user } = useAuth();
  const navigate = useNavigate();
  const [accountType, setAccountType] = useState("easypaisa");
  const [accountNumber, setAccountNumber] = useState("");
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [withdrawalSettings, setWithdrawalSettings] = useState<any>({});

  useEffect(() => {
    return onValue(ref(db, "settings/withdrawal"), (s) => {
      if (s.exists()) setWithdrawalSettings(s.val());
    });
  }, []);

  // Helper function to check if user has any active plan
  const hasActivePlan = () => {
    if (!userData?.activePlans) return false;
    return Object.keys(userData.activePlans).length > 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !userData) return;

    // 1. SABSE PEHLE PLAN CHECK (Double Security)
    if (!hasActivePlan()) {
      toast.error("Access Denied", {
        description: "You must have an active investment plan to withdraw funds.",
        action: {
          label: "Buy Plan",
          onClick: () => navigate("/dashboard/plans")
        }
      });
      return;
    }

    const amt = parseFloat(amount);
    if (amt < 0.12) { toast.error("Minimum withdrawal is $0.12"); return; }
    if (amt > userData.wallet) { toast.error("Insufficient balance"); return; }
    if (withdrawalSettings.disabled) { toast.error(withdrawalSettings.reason || "Withdrawals are temporarily disabled"); return; }

    setLoading(true);
    try {
      // 2. Wallet se paise cut
      const userRef = ref(db, `users/${user.uid}`);
      await update(userRef, {
        wallet: userData.wallet - amt
      });

      // 3. Request submit
      const wRef = push(ref(db, "pending_withdrawals"));
      await set(wRef, {
        userId: user.uid,
        userName: userData.name,
        userEmail: userData.email,
        accountType,
        accountNumber,
        amountUSD: amt,
        amountPKR: amt * 300,
        status: "pending",
        createdAt: new Date().toISOString(),
      });
      toast.success("Withdrawal submitted successfully!");
      navigate("/dashboard/history");
    } catch (err: any) {
      toast.error(err.message || "Failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-foreground">Withdrawal</h1>

      <div className="bg-card rounded-2xl p-5 ds-shadow">
        <p className="text-sm text-muted-foreground">Available Balance</p>
        <p className="text-3xl font-bold text-foreground tabular-nums">${userData?.wallet.toFixed(2)}</p>
        <p className="text-sm text-muted-foreground tabular-nums">{((userData?.wallet || 0) * 300).toFixed(0)} PKR</p>
      </div>

      {/* PLAN STATUS MESSAGE */}
      {!hasActivePlan() && (
        <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-500 mt-0.5" />
          <div>
            <p className="text-sm font-bold text-amber-500">No Active Plan Detected</p>
            <p className="text-xs text-amber-500/80 mt-1">Withdrawals are restricted for users without an active investment plan. Please activate a plan to continue.</p>
          </div>
        </div>
      )}

      {withdrawalSettings.disabled && (
        <div className="bg-destructive/10 border border-destructive/20 rounded-2xl p-4">
          <p className="text-sm font-medium text-destructive">Withdrawals are currently disabled</p>
          {withdrawalSettings.reason && <p className="text-sm text-destructive/80 mt-1">{withdrawalSettings.reason}</p>}
        </div>
      )}

      <div className="bg-accent rounded-2xl p-5 space-y-2">
        <p className="text-sm font-medium text-foreground">Instructions:</p>
        <p className="text-sm text-muted-foreground">1. Minimum withdrawal: $0.12 (36 PKR)</p>
        <p className="text-sm text-muted-foreground">2. Enter your account details correctly.</p>
        <p className="text-sm text-muted-foreground">3. Withdrawals are processed within 24-48 hours.</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-card rounded-2xl p-6 ds-shadow space-y-4">
        <div className={!hasActivePlan() ? "opacity-50 pointer-events-none" : ""}>
          <label className="block text-sm font-medium text-foreground mb-2">Account Type</label>
          <select value={accountType} onChange={(e) => setAccountType(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-secondary text-foreground border border-border focus:border-primary outline-none">
            <option value="easypaisa">EasyPaisa</option>
            <option value="jazzcash">JazzCash</option>
          </select>
        </div>
        <div className={!hasActivePlan() ? "opacity-50 pointer-events-none" : ""}>
          <label className="block text-sm font-medium text-foreground mb-2">Account Number</label>
          <input type="text" value={accountNumber} onChange={(e) => setAccountNumber(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-secondary text-foreground border border-border focus:border-primary outline-none"
            placeholder="03XXXXXXXXX" required />
        </div>
        <div className={!hasActivePlan() ? "opacity-50 pointer-events-none" : ""}>
          <label className="block text-sm font-medium text-foreground mb-2">Amount (USD)</label>
          <input type="number" step="0.01" min="0.12" value={amount} onChange={(e) => setAmount(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-secondary text-foreground border border-border focus:border-primary outline-none"
            placeholder="Min $0.12" required />
          {amount && <p className="text-sm text-primary font-medium mt-2">= {(parseFloat(amount || "0") * 300).toFixed(0)} PKR</p>}
        </div>
        
        <button type="submit" 
          disabled={loading || withdrawalSettings.disabled || !hasActivePlan()}
          className="w-full py-3.5 bg-primary text-primary-foreground rounded-xl font-semibold hover:opacity-90 transition-opacity glow-orange-sm disabled:opacity-50 flex items-center justify-center gap-2">
          {loading ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : !hasActivePlan() ? (
            <><Lock className="w-5 h-5" /> Plan Required</>
          ) : (
            "Submit Withdrawal"
          )}
        </button>
      </form>
    </div>
  );
};

export default Withdrawal;
