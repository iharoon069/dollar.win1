import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { ref, onValue, set } from "firebase/database";
import { toast } from "sonner";
import { Save } from "lucide-react";

const AdminTasks = () => {
  const [videoUrl, setVideoUrl] = useState("");

  useEffect(() => {
    return onValue(ref(db, "settings/task"), (s) => {
      if (s.exists()) setVideoUrl(s.val().videoUrl || "");
    });
  }, []);

  const save = async () => {
    await set(ref(db, "settings/task"), { videoUrl });
    toast.success("Task updated!");
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Tasks</h1>
      <div className="glass-card rounded-2xl p-6 space-y-4">
        <h2 className="font-bold">YouTube Video Link</h2>
        <input type="url" value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)}
          className="w-full px-4 py-3 rounded-xl bg-secondary/10 border border-border/20 outline-none" placeholder="https://youtube.com/watch?v=..." />
        <button onClick={save} className="px-6 py-3 bg-primary text-primary-foreground rounded-xl font-semibold hover:opacity-90 flex items-center gap-2">
          <Save className="w-5 h-5" /> Save
        </button>
      </div>
    </div>
  );
};

export default AdminTasks;
