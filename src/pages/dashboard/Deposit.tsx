import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { db } from "@/lib/firebase";
import { ref, onValue, push, set } from "firebase/database";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Loader2, Upload } from "lucide-react";
import { useNavigate } from "react-router-dom";
import easypaisa from "@/assets/easypaisa.png";
import jazzcash from "@/assets/jazzcash.png";

const IMAGEBB_KEY = "357436b3bf96f0b19b4a0e5aecb66fac";

const Deposit = () => {
  const { userData, user } = useAuth();
  const navigate = useNavigate();
  const [method, setMethod] = useState<"easypaisa" | "jazzcash" | null>(null);
  const [accounts, setAccounts] = useState<any>({});
  const [trxId, setTrxId] = useState("");
  const [amount, setAmount] = useState("");
  const [screenshot, setScreenshot] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    return onValue(ref(db, "settings/accounts"), (s) => {
      if (s.exists()) setAccounts(s.val());
    });
  }, []);

  const uploadToImageBB = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append("image", file);
    const res = await fetch(`https://api.imgbb.com/1/upload?key=${IMAGEBB_KEY}`, { method: "POST", body: formData });
    const data = await res.json();
    if (!data.success) throw new Error("Upload failed");
    return data.data.url;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!method || !screenshot || !user) return;
    setLoading(true);
    try {
      const imageUrl = await uploadToImageBB(screenshot);
      const depositRef = push(ref(db, "pending_deposits"));
      await set(depositRef, {
        userId: user.uid,
        userName: userData?.name,
        userEmail: userData?.email,
        method,
        trxId,
        amountUSD: parseFloat(amount),
        amountPKR: parseFloat(amount) * 300,
        screenshot: imageUrl,
        status: "pending",
        createdAt: new Date().toISOString(),
      });
      toast.success("Deposit submitted successfully!");
      navigate("/dashboard/history");
    } catch (err: any) {
      toast.error(err.message || "Failed to submit deposit");
    } finally {
      setLoading(false);
    }
  };

  const acc = method ? accounts[method] : null;

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-foreground">Deposit</h1>

      {/* Method Selection */}
      {!method ? (
        <div className="grid grid-cols-2 gap-4">
          {[
            { id: "easypaisa" as const, img: easypaisa, label: "EasyPaisa" },
            { id: "jazzcash" as const, img: jazzcash, label: "JazzCash" },
          ].map((m) => (
            <motion.button key={m.id} whileTap={{ scale: 0.97 }} onClick={() => setMethod(m.id)}
              className="bg-card rounded-2xl p-6 ds-shadow hover:shadow-lg transition-all flex flex-col items-center gap-3">
              <img src={m.img} alt={m.label} className="w-16 h-16 object-contain" />
              <span className="font-semibold text-foreground">{m.label}</span>
            </motion.button>
          ))}
        </div>
      ) : (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <button onClick={() => setMethod(null)} className="text-sm text-primary font-medium mb-4 hover:underline">← Change method</button>

          {acc && (
            <div className="bg-accent rounded-2xl p-5 mb-5 space-y-2">
              <p className="text-sm font-medium text-foreground">Instructions:</p>
              <p className="text-sm text-muted-foreground">1. Send the exact amount to the account below.</p>
              <p className="text-sm text-muted-foreground">2. Take a screenshot of the transaction.</p>
              <p className="text-sm text-muted-foreground">3. Enter the TRX ID and upload the screenshot.</p>
              <div className="mt-3 p-3 bg-card rounded-xl">
                <p className="text-xs text-muted-foreground">Account Number</p>
                <p className="font-bold text-foreground">{acc.number || "Not set"}</p>
                <p className="text-xs text-muted-foreground mt-2">Account Title</p>
                <p className="font-bold text-foreground">{acc.title || "Not set"}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="bg-card rounded-2xl p-6 ds-shadow space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">TRX ID</label>
              <input type="text" value={trxId} onChange={(e) => setTrxId(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-secondary text-foreground border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                placeholder="Transaction ID" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Amount (USD)</label>
              <input type="number" step="0.01" min="0.01" value={amount} onChange={(e) => setAmount(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-secondary text-foreground border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                placeholder="e.g. 1.00" required />
              {amount && <p className="text-sm text-primary font-medium mt-2">= {(parseFloat(amount || "0") * 300).toFixed(0)} PKR</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Payment Screenshot</label>
              <label className="flex items-center gap-3 px-4 py-3 rounded-xl bg-secondary border border-border cursor-pointer hover:border-primary transition-colors">
                <Upload className="w-5 h-5 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">{screenshot ? screenshot.name : "Choose file"}</span>
                <input type="file" accept="image/*" onChange={(e) => setScreenshot(e.target.files?.[0] || null)} className="hidden" required />
              </label>
            </div>
            <button type="submit" disabled={loading}
              className="w-full py-3.5 bg-primary text-primary-foreground rounded-xl font-semibold hover:opacity-90 transition-opacity glow-orange-sm disabled:opacity-50 flex items-center justify-center gap-2">
              {loading && <Loader2 className="w-5 h-5 animate-spin" />}
              Submit Deposit
            </button>
          </form>
        </motion.div>
      )}
    </div>
  );
};

export default Deposit;
