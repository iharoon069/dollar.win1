import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { ref, onValue, set } from "firebase/database";
import { toast } from "sonner";
import { Save } from "lucide-react";

const AdminWithdrawalControl = () => {
  const [disabled, setDisabled] = useState(false);
  const [reason, setReason] = useState("");

  useEffect(() => {
    return onValue(ref(db, "settings/withdrawal"), (s) => {
      if (s.exists()) {
        setDisabled(s.val().disabled || false);
        setReason(s.val().reason || "");
      }
    });
  }, []);

  const save = async () => {
    await set(ref(db, "settings/withdrawal"), { disabled, reason });
    toast.success("Updated!");
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Withdrawal Control</h1>
      <div className="glass-card rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <span className="font-medium">Disable Withdrawals</span>
          <button onClick={() => setDisabled(!disabled)}
            className={`w-14 h-7 rounded-full relative transition-colors ${disabled ? "bg-destructive" : "bg-accent"}`}>
            <div className={`absolute top-0.5 w-6 h-6 rounded-full bg-card transition-transform ${disabled ? "left-7" : "left-0.5"}`} />
          </button>
        </div>
        {disabled && (
          <div>
            <label className="block text-sm font-medium mb-2">Reason</label>
            <input type="text" value={reason} onChange={(e) => setReason(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-secondary/10 border border-border/20 outline-none" placeholder="Reason for disabling" />
          </div>
        )}
        <button onClick={save} className="px-6 py-3 bg-primary text-primary-foreground rounded-xl font-semibold hover:opacity-90 flex items-center gap-2">
          <Save className="w-5 h-5" /> Save
        </button>
      </div>
    </div>
  );
};

export default AdminWithdrawalControl;
