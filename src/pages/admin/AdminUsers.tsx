import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { ref, onValue, update, remove, get } from "firebase/database";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { Search, Eye, Wallet, X, Loader2, Trash2, Lock, AlertTriangle, Users } from "lucide-react";

const AdminUsers = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<any>(null);
  const [teamCount, setTeamCount] = useState({ l1: 0, l2: 0 });
  
  const [passwordModal, setPasswordModal] = useState<any>(null);
  const [walletModal, setWalletModal] = useState<any>(null);
  const [deleteModal, setDeleteModal] = useState<any>(null);
  
  const [newPassword, setNewPassword] = useState("");
  const [walletAmount, setWalletAmount] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    return onValue(ref(db, "users"), (s) => {
      if (s.exists()) {
        const arr = Object.entries(s.val()).map(([uid, data]: any) => ({ uid, ...data }));
        setUsers(arr);
      } else {
        setUsers([]);
      }
    });
  }, []);

  // جب کسی یوزر کی ڈیٹیل (Eye Button) پر کلک ہو تو اس کی ٹیم گننا
  const fetchUserDetails = async (user: any) => {
    setSelected(user);
    setTeamCount({ l1: 0, l2: 0 });
    
    try {
      const l1Snap = await get(ref(db, `teams/${user.uid}/level1`));
      const l2Snap = await get(ref(db, `teams/${user.uid}/level2`));
      
      setTeamCount({
        l1: l1Snap.exists() ? Object.keys(l1Snap.val()).length : 0,
        l2: l2Snap.exists() ? Object.keys(l2Snap.val()).length : 0
      });
    } catch (e) {
      console.error("Error fetching team count", e);
    }
  };

  const filtered = users.filter((u) => 
    u.email?.toLowerCase().includes(search.toLowerCase()) || 
    u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.referralId?.toLowerCase().includes(search.toLowerCase())
  );

  const handleUpdatePassword = async () => {
    if (newPassword.length < 6) return toast.error("Min 6 chars");
    setLoading(true);
    await update(ref(db, `users/${passwordModal.uid}`), { password: newPassword });
    toast.success("Password Updated!");
    setPasswordModal(null);
    setNewPassword("");
    setLoading(false);
  };

  const handleUpdateWallet = async () => {
    setLoading(true);
    await update(ref(db, `users/${walletModal.uid}`), { wallet: parseFloat(walletAmount) });
    toast.success("Wallet Updated!");
    setWalletModal(null);
    setLoading(false);
  };

  const handleDelete = async () => {
    setLoading(true);
    await remove(ref(db, `users/${deleteModal.uid}`));
    await remove(ref(db, `teams/${deleteModal.uid}`));
    toast.success("User Deleted!");
    setDeleteModal(null);
    setLoading(false);
  };

  return (
    <div className="p-4 space-y-6">
      <h1 className="text-2xl font-bold">User Management ({filtered.length})</h1>
      
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
        <input 
          className="w-full pl-10 pr-4 py-3 bg-card border rounded-xl outline-none" 
          placeholder="Search by name, email, or Ref ID..." 
          value={search} onChange={(e) => setSearch(e.target.value)} 
        />
      </div>

      <div className="space-y-3">
        {filtered.map((u) => (
          <div key={u.uid} className="bg-card border border-border rounded-2xl p-4 flex items-center justify-between shadow-sm">
            <div className="space-y-1">
              <p className="font-bold text-foreground">{u.name}</p>
              <p className="text-sm text-muted-foreground">{u.email}</p>
              <p className="text-xs font-mono text-primary bg-primary/10 px-2 py-0.5 rounded">Pass: {u.password || "********"}</p>
            </div>
            
            <div className="flex gap-2">
              <button onClick={() => fetchUserDetails(u)} className="p-2 bg-secondary rounded-lg text-primary hover:bg-primary/10"><Eye size={18} /></button>
              <button onClick={() => setPasswordModal(u)} className="p-2 bg-secondary rounded-lg text-orange-500 hover:bg-orange-500/10"><Lock size={18} /></button>
              <button onClick={() => {setWalletModal(u); setWalletAmount(u.wallet || 0)}} className="p-2 bg-secondary rounded-lg text-green-500 hover:bg-green-500/10"><Wallet size={18} /></button>
              <button onClick={() => setDeleteModal(u)} className="p-2 bg-secondary rounded-lg text-destructive hover:bg-destructive/10"><Trash2 size={18} /></button>
            </div>
          </div>
        ))}
      </div>

      {/* Detail Modal (Show All Info) */}
      <AnimatePresence>
        {selected && (
          <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-card w-full max-w-md rounded-3xl p-6 relative shadow-2xl border border-border">
              <button onClick={() => setSelected(null)} className="absolute top-4 right-4 text-muted-foreground hover:text-foreground"><X /></button>
              
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center text-primary font-bold text-xl">
                  {selected.name.charAt(0)}
                </div>
                <div>
                  <h3 className="text-xl font-bold">{selected.name}</h3>
                  <p className="text-xs text-muted-foreground">{selected.email}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <InfoBox label="Wallet Balance" value={`$${(selected.wallet || 0).toFixed(2)}`} color="text-green-500" />
                <InfoBox label="Total Deposit" value={`$${(selected.totalDeposit || 0).toFixed(2)}`} />
                <InfoBox label="Total Withdraw" value={`$${(selected.totalWithdrawals || 0).toFixed(2)}`} color="text-destructive" />
                <InfoBox label="Total Commission" value={`$${(selected.totalCommissions || 0).toFixed(2)}`} color="text-primary" />
                <InfoBox label="Referral ID" value={selected.referralId} />
                <InfoBox label="Upline UID" value={selected.uplineId || "Direct Joined"} isSmall />
                <InfoBox label="Team Level 1" value={teamCount.l1} />
                <InfoBox label="Team Level 2" value={teamCount.l2} />
              </div>

              <div className="mt-6 pt-4 border-t border-border flex justify-between items-center text-xs text-muted-foreground">
                <span>Joined: {new Date(selected.createdAt).toLocaleDateString()}</span>
                <span>Status: {selected.isBanned ? "Banned" : "Active"}</span>
              </div>
            </motion.div>
          </div>
        )}

        {/* Password Modal */}
        {passwordModal && (
          <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="bg-card w-full max-w-sm rounded-3xl p-6 text-center shadow-2xl">
              <Lock className="mx-auto mb-2 text-orange-500" size={32} />
              <h3 className="text-xl font-bold mb-4">Update Password</h3>
              <input 
                className="w-full p-3 bg-secondary rounded-xl mb-4 outline-none border border-border text-center" 
                placeholder="Enter New Password" 
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
              <div className="flex gap-2">
                <button onClick={() => setPasswordModal(null)} className="flex-1 p-3 bg-secondary rounded-xl font-semibold">Cancel</button>
                <button onClick={handleUpdatePassword} disabled={loading} className="flex-1 p-3 bg-primary text-white rounded-xl font-semibold">
                   {loading ? "Saving..." : "Update Now"}
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {/* Wallet Modal */}
        {walletModal && (
          <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="bg-card w-full max-w-sm rounded-3xl p-6 text-center shadow-2xl">
              <Wallet className="mx-auto mb-2 text-green-500" size={32} />
              <h3 className="text-xl font-bold mb-1">Edit Balance</h3>
              <p className="text-xs text-muted-foreground mb-4">Set exact wallet amount</p>
              <input 
                type="number" 
                className="w-full p-3 bg-secondary rounded-xl mb-4 outline-none border border-border text-center text-xl font-bold" 
                value={walletAmount}
                onChange={(e) => setWalletAmount(e.target.value)}
              />
              <div className="flex gap-2">
                <button onClick={() => setWalletModal(null)} className="flex-1 p-3 bg-secondary rounded-xl font-semibold">Cancel</button>
                <button onClick={handleUpdateWallet} disabled={loading} className="flex-1 p-3 bg-primary text-white rounded-xl font-semibold">Update</button>
              </div>
            </motion.div>
          </div>
        )}

        {/* Delete Modal */}
        {deleteModal && (
          <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm text-center">
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="bg-card w-full max-w-sm rounded-3xl p-6 shadow-2xl">
              <AlertTriangle className="mx-auto mb-2 text-destructive" size={40} />
              <h3 className="text-xl font-bold mb-2">Confirm Delete</h3>
              <p className="text-sm text-muted-foreground mb-6">Are you sure you want to delete <b>{deleteModal.name}</b>? This will also wipe their team data.</p>
              <div className="flex gap-2">
                <button onClick={() => setDeleteModal(null)} className="flex-1 p-3 bg-secondary rounded-xl font-semibold">Cancel</button>
                <button onClick={handleDelete} disabled={loading} className="flex-1 p-3 bg-destructive text-white rounded-xl font-semibold">Delete User</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

// Helper Component for Info Grid
const InfoBox = ({ label, value, color = "text-foreground", isSmall = false }: any) => (
  <div className="bg-secondary/30 p-3 rounded-2xl border border-border/50">
    <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">{label}</p>
    <p className={`font-bold ${isSmall ? 'text-[10px] break-all' : 'text-sm'} ${color}`}>{value}</p>
  </div>
);

export default AdminUsers;
