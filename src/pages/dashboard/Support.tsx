import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { ref, onValue } from "firebase/database";
import { MessageCircle, Send, Youtube, Facebook, Music } from "lucide-react";

const Support = () => {
  const [links, setLinks] = useState<any>({});

  useEffect(() => {
    return onValue(ref(db, "settings/social"), (s) => {
      if (s.exists()) setLinks(s.val());
    });
  }, []);

  const socials = [
    { key: "telegram", icon: Send, label: "Telegram" },
    { key: "whatsapp", icon: MessageCircle, label: "WhatsApp" },
    { key: "youtube", icon: Youtube, label: "YouTube" },
    { key: "facebook", icon: Facebook, label: "Facebook" },
    { key: "tiktok", icon: Music, label: "TikTok" },
  ].filter((s) => links[s.key]);

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-foreground">Support</h1>
      <div className="bg-card rounded-2xl p-6 ds-shadow space-y-3">
        <h2 className="font-bold text-foreground mb-2">How to reach us</h2>
        {[
          "For any issues, please contact our support team through the channels below.",
          "Our team is available 24/7 to assist you.",
          "For deposit issues, include your TRX ID and screenshot.",
          "For withdrawal issues, mention your account number and amount.",
          "Allow 24-48 hours for withdrawal processing.",
          "For referral commission queries, mention your referral ID.",
          "Do not share your login credentials with anyone.",
          "Report suspicious activity immediately.",
          "Check our FAQ section for quick answers.",
          "Thank you for choosing Dollar Win!",
        ].map((t, i) => (
          <p key={i} className="text-sm text-muted-foreground">{i + 1}. {t}</p>
        ))}
      </div>
      {socials.length > 0 && (
        <div className="flex flex-wrap gap-3">
          {socials.map((s) => (
            <a key={s.key} href={links[s.key]} target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-2 px-5 py-3 bg-card rounded-xl ds-shadow hover:bg-primary hover:text-primary-foreground transition-colors font-medium text-sm">
              <s.icon className="w-5 h-5" /> {s.label}
            </a>
          ))}
        </div>
      )}
    </div>
  );
};

export default Support;
