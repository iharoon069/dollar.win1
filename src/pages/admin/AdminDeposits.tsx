import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { ref, onValue, update, remove, set, push } from "firebase/database";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { Check, X, Eye, Image, Loader2, AlertCircle } from "lucide-react";

const AdminDeposits = () => {
  const [deposits, setDeposits] = useState<any[]>([]);
  const [rejectModal, setRejectModal] = useState<any>(null);
  const [approveModal, setApproveModal] = useState<any>(null); // New Approve Confirmation
  const [isProcessing, setIsProcessing] = useState<string | null>(null); // To disable buttons
  const [rejectReason, setRejectReason] = useState("");
  const [viewImage, setViewImage] = useState<string | null>(null);

  useEffect(() => {
    return onValue(ref(db, "pending_deposits"), (s) => {
      if (s.exists()) {
        const arr = Object.entries(s.val())
          .map(([id, data]: any) => ({ id, ...data }))
          .filter((d) => d.status === "pending")
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setDeposits(arr);
      } else {
        setDeposits([]);
      }
    });
  }, []);

  const handleApprove = async () => {
    if (!approveModal || isProcessing) return;
    
    const deposit = approveModal;
    setIsProcessing(deposit.id); // Disable buttons immediately

    try {
      // Add to user wallet
      const userRef = ref(db, `users/${deposit.userId}`);
      const userSnap = await new Promise<any>((res) => onValue(userRef, res, { onlyOnce: true }));
      const userData = userSnap.val();
      
      if (!userData) throw new Error("User data not found");

      await update(userRef, {
        wallet: (userData.wallet || 0) + deposit.amountUSD,
        totalDeposit: (userData.totalDeposit || 0) + deposit.amountUSD,
      });

      // Move to approved
      await set(push(ref(db, "approved_deposits")), { 
        ...deposit, 
        status: "approved", 
        approvedAt: new Date().toISOString() 
      });
      
      await remove(ref(db, `pending_deposits/${deposit.id}`));
      
      toast.success("Deposit approved successfully!");
      setApproveModal(null);
    } catch (err: any) {
      toast.error(err.message || "Something went wrong");
    } finally {
      setIsProcessing(null);
    }
  };

  const handleReject = async () => {
    if (!rejectModal || !rejectReason || isProcessing) return;
    
    setIsProcessing(rejectModal.id);

    try {
      await update(ref(db, `pending_deposits/${rejectModal.id}`), { 
        status: "rejected", 
        rejectionReason: rejectReason 
      });
      
      toast.success("Deposit rejected");
      setRejectModal(null);
      setRejectReason("");
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setIsProcessing(null);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Pending Deposits ({deposits.length})</h1>

      {deposits.length === 0 ? (
        <div className="glass-card rounded-2xl p-8 text-center"><p className="text-muted-foreground">No pending deposits.</p></div>
      ) : (
        <div className="space-y-3">
          {deposits.map((d) => (
            <motion.div key={d.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="glass-card rounded-xl p-4 glass-card-hover transition-all">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-semibold">{d.userName}</p>
                  <p className="text-sm text-muted-foreground">{d.userEmail}</p>
                  <p className="text-sm mt-1">Amount: <span className="font-bold text-primary">${d.amountUSD}</span> ({d.amountPKR} PKR)</p>
                  <p className="text-sm text-muted-foreground">Method: {d.method} | TRX: {d.trxId}</p>
                  <p className="text-xs text-muted-foreground">{new Date(d.createdAt).toLocaleString()}</p>
                </div>
                <div className="flex gap-2">
                  {d.screenshot && (
                    <button onClick={() => setViewImage(d.screenshot)} className="p-2 rounded-lg hover:bg-primary/10 text-primary">
                      <Image className="w-5 h-5" />
                    </button>
                  )}
                  <button 
                    disabled={isProcessing === d.id}
                    onClick={() => setApproveModal(d)} 
                    className="p-2 rounded-lg hover:bg-accent/20 text-accent-foreground bg-accent/10 disabled:opacity-50"
                  >
                    {isProcessing === d.id ? <Loader2 className="w-5 h-5 animate-spin" /> : <Check className="w-5 h-5" />}
                  </button>
                  <button 
                    disabled={isProcessing === d.id}
                    onClick={() => setRejectModal(d)} 
                    className="p-2 rounded-lg hover:bg-destructive/20 text-destructive bg-destructive/10 disabled:opacity-50"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Image View Modal */}
      <AnimatePresence>
        {viewImage && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 cursor-pointer" onClick={() => setViewImage(null)}
            style={{ background: "rgba(0,0,0,0.9)" }}>
            <img src={viewImage} alt="Proof" className="max-w-full max-h-[90vh] rounded-xl object-contain" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Approve Confirmation Modal */}
      <AnimatePresence>
        {approveModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(8px)" }}>
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="glass-card rounded-2xl p-6 max-w-sm w-full text-center">
              <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertCircle className="w-8 h-8 text-accent-foreground" />
              </div>
              <h3 className="text-xl font-bold mb-2">Approve Deposit?</h3>
              <p className="text-muted-foreground mb-6">Are you sure you want to credit <span className="text-foreground font-bold">${approveModal.amountUSD}</span> to {approveModal.userName}'s wallet?</p>
              <div className="flex gap-3">
                <button disabled={isProcessing !== null} onClick={() => setApproveModal(null)} className="flex-1 py-3 border border-border/20 rounded-xl font-semibold">Cancel</button>
                <button disabled={isProcessing !== null} onClick={handleApprove} className="flex-1 py-3 bg-primary text-primary-foreground rounded-xl font-semibold flex items-center justify-center gap-2">
                  {isProcessing !== null && <Loader2 className="w-4 h-4 animate-spin" />}
                  Yes, Approve
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Reject Modal */}
      <AnimatePresence>
        {rejectModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(8px)" }}>
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="glass-card rounded-2xl p-6 max-w-sm w-full">
              <h3 className="text-xl font-bold mb-4">Reject Deposit</h3>
              <p className="text-sm text-muted-foreground mb-4">Please provide a reason for rejecting this deposit of ${rejectModal.amountUSD}.</p>
              <input type="text" value={rejectReason} onChange={(e) => setRejectReason(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-secondary/10 border border-border/20 outline-none mb-4"
                placeholder="Reason (e.g. Invalid TRX ID)" required />
              <div className="flex gap-3">
                <button disabled={isProcessing !== null} onClick={() => setRejectModal(null)} className="flex-1 py-3 border border-border/20 rounded-xl font-semibold">Cancel</button>
                <button disabled={!rejectReason || isProcessing !== null} onClick={handleReject} className="flex-1 py-3 bg-destructive text-destructive-foreground rounded-xl font-semibold disabled:opacity-50">
                  Reject Now
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminDeposits;
