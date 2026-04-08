import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { db } from "@/lib/firebase";
import { ref, onValue } from "firebase/database";
import { motion } from "framer-motion";
import { Copy, Users as UsersIcon } from "lucide-react";
import { toast } from "sonner";

const Team = () => {
  const { userData, user } = useAuth();
  const [level1, setLevel1] = useState<any[]>([]);
  const [level2, setLevel2] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    const unsub1 = onValue(ref(db, `teams/${user.uid}/level1`), (s) => {
      if (s.exists()) setLevel1(Object.values(s.val()));
      else setLevel1([]);
    });
    const unsub2 = onValue(ref(db, `teams/${user.uid}/level2`), (s) => {
      if (s.exists()) setLevel2(Object.values(s.val()));
      else setLevel2([]);
    });
    return () => { unsub1(); unsub2(); };
  }, [user]);

  const referralLink = `${window.location.origin}/register?ref=${userData?.referralId}`;

  const copyLink = () => {
    navigator.clipboard.writeText(referralLink);
    toast.success("Link copied!");
  };

  const maskEmail = (email: string) => {
    if (!email) return "User";
    const [name, domain] = email.split("@");
    return name.slice(0, 3) + "***" + "@" + domain;
  };

  const MemberCard = ({ member }: { member: any }) => (
    <div className="bg-card rounded-xl p-4 ds-shadow mb-3 border border-border/50">
      <p className="font-semibold text-foreground">{member.name}</p>
      <p className="text-sm text-muted-foreground">{maskEmail(member.email)}</p>
      <div className="flex justify-between items-center mt-3 pt-3 border-t border-border/50">
        <div>
          <p className="text-[10px] uppercase text-muted-foreground">Deposit</p>
          <p className="text-sm font-bold text-foreground">${(member.deposit || 0).toFixed(2)}</p>
        </div>
        <div className="text-right">
          <p className="text-[10px] uppercase text-muted-foreground">My Commission</p>
          <p className="text-sm font-bold text-primary">${(member.commission || 0).toFixed(2)}</p>
          <p className="text-[10px] text-muted-foreground">{(member.commission * 300).toFixed(0)} PKR</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-foreground">My Team</h1>

      <div className="bg-card rounded-2xl p-5 ds-shadow">
        <p className="text-sm font-medium text-foreground mb-2">Your Referral Link</p>
        <div className="flex gap-2">
          <input readOnly value={referralLink} className="flex-1 px-3 py-3 rounded-xl bg-secondary text-foreground text-sm border border-border outline-none" />
          <button onClick={copyLink} className="px-4 py-2 bg-primary text-primary-foreground rounded-xl hover:opacity-90">
            <Copy className="w-5 h-5" />
          </button>
        </div>
        <p className="text-xs text-muted-foreground mt-2 font-bold">Referral ID: {userData?.referralId}</p>
      </div>

      <div className="bg-accent/10 border border-accent/20 rounded-2xl p-5">
        <p className="text-sm font-bold text-foreground mb-3">Team Commission Rates</p>
        <div className="flex gap-4">
          <div className="flex-1 bg-card rounded-xl p-3 text-center ds-shadow">
            <p className="text-2xl font-black text-primary">10%</p>
            <p className="text-xs text-muted-foreground">Level 1</p>
          </div>
          <div className="flex-1 bg-card rounded-xl p-3 text-center ds-shadow">
            <p className="text-2xl font-black text-primary">5%</p>
            <p className="text-xs text-muted-foreground">Level 2</p>
          </div>
        </div>
      </div>

      <div>
        <h2 className="text-lg font-bold text-foreground mb-3 flex items-center gap-2">
          <UsersIcon className="w-5 h-5 text-primary" /> Level 1 ({level1.length})
        </h2>
        {level1.length === 0 ? <p className="text-sm text-muted-foreground bg-card rounded-xl p-4 ds-shadow text-center">No level 1 members yet.</p> : level1.map((m, i) => <MemberCard key={i} member={m} />)}
      </div>

      <div>
        <h2 className="text-lg font-bold text-foreground mb-3 flex items-center gap-2">
          <UsersIcon className="w-5 h-5 text-primary" /> Level 2 ({level2.length})
        </h2>
        {level2.length === 0 ? <p className="text-sm text-muted-foreground bg-card rounded-xl p-4 ds-shadow text-center">No level 2 members yet.</p> : level2.map((m, i) => <MemberCard key={i} member={m} />)}
      </div>
    </div>
  );
};

export default Team;
