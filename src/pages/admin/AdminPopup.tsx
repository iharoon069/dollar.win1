import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { ref, onValue, set } from "firebase/database";
import { toast } from "sonner";
import { Save } from "lucide-react";

const AdminPopup = () => {
  const [text, setText] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [telegram, setTelegram] = useState("");
  const [facebook, setFacebook] = useState("");
  const [youtube, setYoutube] = useState("");

  useEffect(() => {
    return onValue(ref(db, "settings/popup"), (s) => {
      if (s.exists()) {
        const d = s.val();
        setText(d.text || "");
        setWhatsapp(d.whatsapp || "");
        setTelegram(d.telegram || "");
        setFacebook(d.facebook || "");
        setYoutube(d.youtube || "");
      }
    });
  }, []);

  const save = async () => {
    await set(ref(db, "settings/popup"), {
      text,
      ...(whatsapp && { whatsapp }),
      ...(telegram && { telegram }),
      ...(facebook && { facebook }),
      ...(youtube && { youtube }),
    });
    toast.success("Popup updated!");
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Popup Settings</h1>
      <div className="glass-card rounded-2xl p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">Popup Text</label>
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={4}
            className="w-full px-4 py-3 rounded-xl bg-secondary/10 border border-border/20 outline-none resize-none" />
        </div>
        {[
          { label: "WhatsApp Link", value: whatsapp, set: setWhatsapp },
          { label: "Telegram Link", value: telegram, set: setTelegram },
          { label: "Facebook Link", value: facebook, set: setFacebook },
          { label: "YouTube Link", value: youtube, set: setYoutube },
        ].map((f) => (
          <div key={f.label}>
            <label className="block text-sm font-medium mb-2">{f.label} (optional)</label>
            <input type="url" value={f.value} onChange={(e) => f.set(e.target.value)}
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

export default AdminPopup;
