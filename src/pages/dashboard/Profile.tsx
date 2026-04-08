import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { LogOut, ChevronDown, ChevronUp, Shield } from "lucide-react";

const faqs = [
  { q: "How do I start earning?", a: "Deposit funds, activate a plan, and complete daily tasks to earn." },
  { q: "What is the minimum deposit?", a: "The minimum deposit depends on the plan you choose. Plans start from $1." },
  { q: "How long does withdrawal take?", a: "Withdrawals are processed within 24-48 hours." },
  { q: "What is the minimum withdrawal?", a: "Minimum withdrawal is $0.12 (36 PKR)." },
  { q: "How does the referral system work?", a: "Share your referral link. Earn 10% from Level 1 and 5% from Level 2 deposits." },
  { q: "Can I have multiple plans?", a: "Yes, you can activate multiple plans simultaneously." },
  { q: "Is my money safe?", a: "We use secure payment methods and encrypted data storage." },
  { q: "How do I contact support?", a: "Visit the Support page for contact channels." },
  { q: "Can I change my password?", a: "Contact support for password changes." },
  { q: "What payment methods are accepted?", a: "We accept EasyPaisa and JazzCash." },
];

const Profile = () => {
  const { userData, logout } = useAuth();
  const navigate = useNavigate();
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [showLogout, setShowLogout] = useState(false);

  if (!userData) return null;

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-foreground">Profile</h1>

      <div className="bg-card rounded-2xl p-6 ds-shadow">
        <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
          <span className="text-2xl font-bold text-primary-foreground">{userData.name.charAt(0).toUpperCase()}</span>
        </div>
        <div className="text-center mb-4">
          <h2 className="text-xl font-bold text-foreground">{userData.name}</h2>
          <p className="text-sm text-muted-foreground">{userData.email}</p>
        </div>
        <div className="bg-secondary rounded-xl p-4 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Referral ID</span>
            <span className="font-semibold text-foreground">{userData.referralId}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Joined</span>
            <span className="font-semibold text-foreground">{new Date(userData.createdAt).toLocaleDateString()}</span>
          </div>
        </div>
      </div>

      {/* FAQ */}
      <div className="bg-card rounded-2xl p-6 ds-shadow">
        <h2 className="font-bold text-foreground mb-4">FAQ</h2>
        <div className="space-y-2">
          {faqs.map((f, i) => (
            <div key={i} className="border border-border rounded-xl overflow-hidden">
              <button onClick={() => setOpenFaq(openFaq === i ? null : i)}
                className="w-full flex justify-between items-center p-4 text-sm font-medium text-foreground hover:bg-secondary transition-colors text-left">
                {f.q}
                {openFaq === i ? <ChevronUp className="w-4 h-4 text-muted-foreground shrink-0" /> : <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0" />}
              </button>
              <AnimatePresence>
                {openFaq === i && (
                  <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden">
                    <p className="px-4 pb-4 text-sm text-muted-foreground">{f.a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>

      {/* Privacy Policy */}
      <Link to="/privacy" className="flex items-center gap-3 bg-card rounded-2xl p-5 ds-shadow hover:bg-secondary transition-colors">
        <Shield className="w-5 h-5 text-primary" />
        <span className="font-semibold text-foreground">Privacy Policy</span>
      </Link>

      {/* Logout */}
      <button onClick={() => setShowLogout(true)}
        className="w-full py-3.5 border-2 border-destructive text-destructive rounded-xl font-semibold hover:bg-destructive hover:text-destructive-foreground transition-colors flex items-center justify-center gap-2">
        <LogOut className="w-5 h-5" /> Logout
      </button>

      <AnimatePresence>
        {showLogout && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(15,23,42,0.6)", backdropFilter: "blur(8px)" }}>
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="bg-card rounded-3xl p-8 max-w-sm w-full ds-shadow text-center">
              <h3 className="text-xl font-bold text-foreground mb-2">Confirm Logout</h3>
              <p className="text-muted-foreground mb-6">Are you sure you want to logout?</p>
              <div className="flex gap-3">
                <button onClick={() => setShowLogout(false)} className="flex-1 py-3 border border-border rounded-xl font-semibold text-foreground">Cancel</button>
                <button onClick={() => { logout(); navigate("/"); }} className="flex-1 py-3 bg-destructive text-destructive-foreground rounded-xl font-semibold">Logout</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Profile;
