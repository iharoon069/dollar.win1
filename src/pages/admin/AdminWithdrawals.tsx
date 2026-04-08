import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { ref, onValue, update, remove, set, push, get } from "firebase/database";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { Check, X, Loader2, AlertCircle, Mail, DollarSign, Wallet2 } from "lucide-react";

const AdminWithdrawalRequests = () => {
  const [requests, setRequests] = useState<any[]>([]);
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const [modal, setModal] = useState<{data: any, type: 'approve' | 'reject'} | null>(null);

  useEffect(() => {
    return onValue(ref(db, "pending_withdrawals"), (s) => {
      if (s.exists()) {
        const arr = Object.entries(s.val()).map(([id, data]: any) => ({ id, ...data }));
        // Pending requests ko filter aur sort karein
        setRequests(arr.filter(r => r.status === "pending").sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
      } else {
        setRequests([]);
      }
    });
  }, []);

  const handleAction = async () => {
    if (!modal || isProcessing) return;
    const { data, type } = modal;
    setIsProcessing(data.id);

    try {
      const userRef = ref(db, `users/${data.userId}`);
      const userSnap = await get(userRef);
      const userData = userSnap.val();

      if (!userData) throw new Error("User not found");

      if (type === 'approve') {
        // Approve: User stats update karein (paisa withdraw page par hi kat chuka hai)
        await update(userRef, { 
          totalWithdrawals: (userData.totalWithdrawals || 0) + data.amountUSD 
        });
        await set(push(ref(db, "approved_withdrawals")), { 
          ...data, 
          status: "approved", 
          approvedAt: new Date().toISOString() 
        });
      } else {
        // Reject: Balance foran wapis (Refund) karein
        await update(userRef, { 
          wallet: (userData.wallet || 0) + data.amountUSD 
        });
        await set(push(ref(db, "rejected_withdrawals")), { 
          ...data, 
          status: "rejected", 
          rejectedAt: new Date().toISOString() 
        });
      }

      // Pending se remove karein
      await remove(ref(db, `pending_withdrawals/${data.id}`));
      
      toast.success(type === 'approve' ? "Approved Successfully!" : "Rejected & Refunded!");
      setModal(null);
    } catch (e: any) {
      toast.error(e.message || "Failed to process");
    } finally {
      setIsProcessing(null);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Withdrawal Requests ({requests.length})</h1>

      {requests.length === 0 ? (
        <div className="glass-card rounded-2xl p-8 text-center text-muted-foreground">
          No pending requests found.
        </div>
      ) : (
        <div className="space-y-3">
          {requests.map((r) => (
            <motion.div key={r.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className="glass-card rounded-2xl p-5 border border-border/10">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <p className="font-bold text-lg">{r.userName}</p>
                    <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full uppercase font-bold">{r.accountType}</span>
                  </div>
                  
                  {/* User Email Show ho raha hai */}
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Mail size={14} /> {r.userEmail}
                  </div>

                  <div className="text-sm font-medium">
                    Number: <span className="text-primary">{r.accountNumber}</span>
                  </div>

                  {/* USD aur PKR Amount (Rate: 300) */}
                  <div className="flex items-center gap-2 mt-2">
                    <div className="bg-primary/10 px-3 py-1 rounded-lg flex items-center gap-1 text-primary font-black">
                      <DollarSign size={14} /> {r.amountUSD.toFixed(2)}
                    </div>
                    <div className="bg-secondary/30 px-3 py-1 rounded-lg flex items-center gap-1 text-muted-foreground font-bold">
                      <Wallet2 size={14} /> Rs. {(r.amountUSD * 300).toFixed(0)}
                    </div>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button 
                    disabled={!!isProcessing} 
                    onClick={() => setModal({data: r, type: 'approve'})}
                    className="p-3 bg-primary/10 text-primary hover:bg-primary hover:text-white rounded-xl transition-all"
                  >
                    <Check size={20} />
                  </button>
                  <button 
                    disabled={!!isProcessing} 
                    onClick={() => setModal({data: r, type: 'reject'})}
                    className="p-3 bg-destructive/10 text-destructive hover:bg-destructive hover:text-white rounded-xl transition-all"
                  >
                    <X size={20} />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Confirmation Modal */}
      <AnimatePresence>
        {modal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}
              className="bg-card p-6 rounded-3xl max-w-sm w-full text-center border border-border/10 shadow-2xl">
              <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${modal.type === 'approve' ? 'bg-primary/10 text-primary' : 'bg-destructive/10 text-destructive'}`}>
                <AlertCircle size={32} />
              </div>
              <h3 className="text-xl font-bold mb-4">
                {modal.type === 'approve' ? 'Approve Withdrawal?' : 'Reject & Refund?'}
              </h3>
              <p className="text-sm text-muted-foreground mb-6">
                User: {modal.data.userName} <br/>
                Amount: <span className="text-foreground font-bold">${modal.data.amountUSD} (Rs. {modal.data.amountUSD * 300})</span>
              </p>
              <div className="flex gap-3">
                <button onClick={() => setModal(null)} className="flex-1 py-3 border border-border rounded-xl font-bold">Cancel</button>
                <button 
                  disabled={!!isProcessing} 
                  onClick={handleAction} 
                  className={`flex-1 py-3 rounded-xl font-bold text-white ${modal.type === 'approve' ? 'bg-primary' : 'bg-destructive'}`}
                >
                  {isProcessing ? <Loader2 className="animate-spin mx-auto w-5 h-5"/> : 'Confirm'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminWithdrawalRequests;
