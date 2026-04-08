import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { ref, onValue, push, set, remove } from "firebase/database";
import { toast } from "sonner";
import { Plus, Trash2, Loader2 } from "lucide-react";

const IMAGEBB_KEY = "357436b3bf96f0b19b4a0e5aecb66fac";

const AdminEvents = () => {
  const [events, setEvents] = useState<any[]>([]);
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    return onValue(ref(db, "events"), (s) => {
      if (s.exists()) setEvents(Object.entries(s.val()).map(([id, data]: any) => ({ id, ...data })));
      else setEvents([]);
    });
  }, []);

  const addEvent = async () => {
    if (!title || !text) { toast.error("Fill title and text"); return; }
    setLoading(true);
    try {
      let imageUrl = "";
      if (image) {
        const fd = new FormData();
        fd.append("image", image);
        const res = await fetch(`https://api.imgbb.com/1/upload?key=${IMAGEBB_KEY}`, { method: "POST", body: fd });
        const data = await res.json();
        imageUrl = data.data?.url || "";
      }
      await set(push(ref(db, "events")), { title, text, image: imageUrl, createdAt: new Date().toISOString() });
      toast.success("Event created!");
      setTitle(""); setText(""); setImage(null);
    } catch (err: any) { toast.error(err.message); }
    finally { setLoading(false); }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Events</h1>
      <div className="glass-card rounded-2xl p-6 space-y-4">
        <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Event Title"
          className="w-full px-4 py-3 rounded-xl bg-secondary/10 border border-border/20 outline-none" />
        <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Event Description" rows={3}
          className="w-full px-4 py-3 rounded-xl bg-secondary/10 border border-border/20 outline-none resize-none" />
        <input type="file" accept="image/*" onChange={(e) => setImage(e.target.files?.[0] || null)}
          className="text-sm text-muted-foreground" />
        <button onClick={addEvent} disabled={loading}
          className="px-6 py-3 bg-primary text-primary-foreground rounded-xl font-semibold hover:opacity-90 flex items-center gap-2">
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Plus className="w-5 h-5" />} Create Event
        </button>
      </div>
      {events.map((e) => (
        <div key={e.id} className="glass-card rounded-xl p-4 flex items-start justify-between">
          <div>
            <p className="font-semibold">{e.title}</p>
            <p className="text-sm text-muted-foreground">{e.text}</p>
          </div>
          <button onClick={() => { remove(ref(db, `events/${e.id}`)); toast.success("Deleted"); }}
            className="p-2 text-destructive"><Trash2 className="w-4 h-4" /></button>
        </div>
      ))}
    </div>
  );
};

export default AdminEvents;
