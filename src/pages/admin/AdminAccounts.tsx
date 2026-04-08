import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { ref, onValue, set } from "firebase/database";
import { toast } from "sonner";
import { Save } from "lucide-react";

const AdminAccounts = () => {
  const [ep, setEp] = useState({ number: "", title: "" });
  const [jc, setJc] = useState({ number: "", title: "" });

  useEffect(() => {
    return onValue(ref(db, "settings/accounts"), (s) => {
      if (s.exists()) {
        const d = s.val();
        if (d.easypaisa) setEp(d.easypaisa);
        if (d.jazzcash) setJc(d.jazzcash);
      }
    });
  }, []);

  const save = async () => {
    await set(ref(db, "settings/accounts"), { easypaisa: ep, jazzcash: jc });
    toast.success("Accounts updated!");
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Payment Accounts</h1>
      {[
        { label: "EasyPaisa", state: ep, setState: setEp },
        { label: "JazzCash", state: jc, setState: setJc },
      ].map((m) => (
        <div key={m.label} className="glass-card rounded-2xl p-6 space-y-4">
          <h2 className="font-bold">{m.label}</h2>
          <input type="text" value={m.state.number} onChange={(e) => m.setState({ ...m.state, number: e.target.value })}
            className="w-full px-4 py-3 rounded-xl bg-secondary/10 border border-border/20 outline-none" placeholder="Account Number" />
          <input type="text" value={m.state.title} onChange={(e) => m.setState({ ...m.state, title: e.target.value })}
            className="w-full px-4 py-3 rounded-xl bg-secondary/10 border border-border/20 outline-none" placeholder="Account Title" />
        </div>
      ))}
      <button onClick={save} className="px-6 py-3 bg-primary text-primary-foreground rounded-xl font-semibold hover:opacity-90 flex items-center gap-2">
        <Save className="w-5 h-5" /> Save All
      </button>
    </div>
  );
};

export default AdminAccounts;
