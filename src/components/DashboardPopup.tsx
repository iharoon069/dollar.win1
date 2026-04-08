import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, MessageCircle, Send, Youtube, Facebook } from "lucide-react";
import { db } from "@/lib/firebase";
import { ref, onValue } from "firebase/database";

interface PopupData {
  text: string;
  whatsapp?: string;
  telegram?: string;
  facebook?: string;
  youtube?: string;
}

const DashboardPopup = ({ onClose }: { onClose: () => void }) => {
  const [data, setData] = useState<PopupData | null>(null);

  useEffect(() => {
    const popupRef = ref(db, "settings/popup");
    return onValue(popupRef, (snap) => {
      if (snap.exists()) setData(snap.val());
      else setData({ text: "Welcome to Dollar Win! Start your earning journey today. Invest smart, earn daily. Join our community for updates and support." });
    });
  }, []);

  if (!data) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        style={{ background: "rgba(15,23,42,0.6)", backdropFilter: "blur(8px)" }}
      >
        <motion.div
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.9, y: 20 }}
          className="bg-card rounded-3xl p-8 max-w-md w-full ds-shadow text-center relative overflow-hidden"
        >
          <div className="absolute top-0 left-0 w-full h-1.5 gradient-orange" />
          <button onClick={onClose} className="absolute top-4 right-4 p-1 text-muted-foreground hover:text-foreground">
            <X className="w-5 h-5" />
          </button>
          <div className="w-20 h-20 bg-accent rounded-full flex items-center justify-center mx-auto mb-6">
            <span className="text-3xl font-bold text-primary">$</span>
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-2">Dollar Win</h2>
          <p className="text-muted-foreground mb-6 leading-relaxed">{data.text}</p>

          <div className="flex justify-center gap-4 mb-6">
            {data.whatsapp && (
              <a href={data.whatsapp} target="_blank" rel="noopener noreferrer" className="w-11 h-11 rounded-xl bg-accent flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors">
                <MessageCircle className="w-5 h-5" />
              </a>
            )}
            {data.telegram && (
              <a href={data.telegram} target="_blank" rel="noopener noreferrer" className="w-11 h-11 rounded-xl bg-accent flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors">
                <Send className="w-5 h-5" />
              </a>
            )}
            {data.facebook && (
              <a href={data.facebook} target="_blank" rel="noopener noreferrer" className="w-11 h-11 rounded-xl bg-accent flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors">
                <Facebook className="w-5 h-5" />
              </a>
            )}
            {data.youtube && (
              <a href={data.youtube} target="_blank" rel="noopener noreferrer" className="w-11 h-11 rounded-xl bg-accent flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors">
                <Youtube className="w-5 h-5" />
              </a>
            )}
          </div>

          <button onClick={onClose} className="w-full py-3.5 bg-foreground text-background rounded-xl font-semibold hover:bg-primary hover:text-primary-foreground transition-colors">
            Continue
          </button>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default DashboardPopup;
