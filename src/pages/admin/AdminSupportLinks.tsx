import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { ref, onValue, set } from "firebase/database";
import { toast } from "sonner";
import { Save } from "lucide-react";

const AdminSupport = () => {
  const [links, setLinks] = useState<Record<string, string>>({});

  useEffect(() => {
    return onValue(ref(db, "settings/social"), (s) => {
      if (s.exists()) setLinks(s.val());
    });
  }, []);

  const save = async () => {
    const clean = Object.fromEntries(Object.entries(links).filter(([, v]) => v));
    await set(ref(db, "settings/social"), clean);
    toast.success("Links updated!");
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Support Links</h1>
      <div className="glass-card rounded-2xl p-6 space-y-4">
        {["telegram", "whatsapp", "youtube", "facebook", "tiktok"].map((k) => (
          <div key={k}>
            <label className="block text-sm font-medium mb-2 capitalize">{k}</label>
            <input type="url" value={links[k] || ""} onChange={(e) => setLinks({ ...links, [k]: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-secondary/10 border border-border/20 outline-none" placeholder={`https://...`} />
          </div>
        ))}
        <button onClick={save} className="px-6 py-3 bg-primary text-primary-foreground rounded-xl font-semibold hover:opacity-90 flex items-center gap-2">
          <Save className="w-5 h-5" /> Save
        </button>
      </div>
    </div>
  );
};

export default AdminSupport;
