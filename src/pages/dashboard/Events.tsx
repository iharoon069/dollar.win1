import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { ref, onValue } from "firebase/database";
import { motion } from "framer-motion";

const Events = () => {
  const [events, setEvents] = useState<any[]>([]);

  useEffect(() => {
    return onValue(ref(db, "events"), (s) => {
      if (s.exists()) setEvents(Object.values(s.val()));
    });
  }, []);

  if (events.length === 0) return null;

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-foreground">Events</h1>
      {events.map((e, i) => (
        <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          className="bg-card rounded-2xl overflow-hidden ds-shadow">
          {e.image && <img src={e.image} alt="Event" className="w-full h-48 object-cover" />}
          <div className="p-5">
            <h3 className="font-bold text-foreground mb-2">{e.title || "Event"}</h3>
            <p className="text-sm text-muted-foreground">{e.text}</p>
          </div>
        </motion.div>
      ))}
    </div>
  );
};

export default Events;
