import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { db } from "@/lib/firebase";
import { ref, onValue } from "firebase/database";
import { motion } from "framer-motion";
import { ArrowDownCircle, ArrowUpCircle } from "lucide-react";

const History = () => {
  const { user } = useAuth();
  const [tab, setTab] = useState<"deposit" | "withdrawal">("deposit");
  const [deposits, setDeposits] = useState<any[]>([]);
  const [withdrawals, setWithdrawals] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;

    // Use maps to deduplicate by id (firebase push key)
    const depositsMap = new Map();
    const withdrawalsMap = new Map();

    const handleDeposit = (snapshot: any, targetMap: Map<string, any>) => {
      if (snapshot.exists()) {
        Object.entries(snapshot.val()).forEach(([key, value]: [string, any]) => {
          if (value.userId === user.uid) {
            targetMap.set(key, { ...value, id: key });
          }
        });
      }
    };

    const handleWithdrawal = (snapshot: any, targetMap: Map<string, any>) => {
      if (snapshot.exists()) {
        Object.entries(snapshot.val()).forEach(([key, value]: [string, any]) => {
          if (value.userId === user.uid) {
            targetMap.set(key, { ...value, id: key });
          }
        });
      }
    };

    const unsubscribes = [
      onValue(ref(db, "pending_deposits"), (s) => {
        handleDeposit(s, depositsMap);
        setDeposits(Array.from(depositsMap.values()).sort((a, b) => 
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        ));
      }),
      onValue(ref(db, "approved_deposits"), (s) => {
        handleDeposit(s, depositsMap);
        setDeposits(Array.from(depositsMap.values()).sort((a, b) => 
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        ));
      }),
      onValue(ref(db, "pending_withdrawals"), (s) => {
        handleWithdrawal(s, withdrawalsMap);
        setWithdrawals(Array.from(withdrawalsMap.values()).sort((a, b) => 
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        ));
      }),
      onValue(ref(db, "approved_withdrawals"), (s) => {
        handleWithdrawal(s, withdrawalsMap);
        setWithdrawals(Array.from(withdrawalsMap.values()).sort((a, b) => 
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        ));
      }),
    ];

    return () => unsubscribes.forEach(unsub => unsub());
  }, [user]);

  const statusColor = (status: string) => {
    switch (status) {
      case "approved": return "bg-green-500/20 text-green-600 dark:text-green-400";
      case "rejected": return "bg-red-500/20 text-red-600 dark:text-red-400";
      default: return "bg-yellow-500/20 text-yellow-600 dark:text-yellow-400";
    }
  };

  const items = tab === "deposit" ? deposits : withdrawals;

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-foreground">History</h1>

      {/* Tabs */}
      <div className="flex gap-2 bg-card rounded-xl p-1 ds-shadow">
        {(["deposit", "withdrawal"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all flex items-center justify-center gap-2 ${
              tab === t 
                ? "bg-primary text-primary-foreground" 
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {t === "deposit" ? <ArrowDownCircle className="w-4 h-4" /> : <ArrowUpCircle className="w-4 h-4" />}
            {t === "deposit" ? "Deposits" : "Withdrawals"}
          </button>
        ))}
      </div>

      {/* Empty state */}
      {items.length === 0 ? (
        <div className="bg-card rounded-2xl p-8 ds-shadow text-center">
          <p className="text-muted-foreground">No {tab} history yet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item: any, i) => (
            <motion.div
              key={item.id || i}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className={`rounded-xl p-4 ds-shadow border-l-4 ${
                tab === "deposit" 
                  ? "bg-green-500/5 border-green-500" 
                  : "bg-red-500/5 border-red-500"
              }`}
            >
              <div className="flex justify-between items-start mb-2">
                <div className="flex items-center gap-2">
                  {tab === "deposit" 
                    ? <ArrowDownCircle className="w-5 h-5 text-green-500" />
                    : <ArrowUpCircle className="w-5 h-5 text-red-500" />
                  }
                  <div>
                    <p className="font-bold text-foreground tabular-nums">
                      ${item.amountUSD?.toFixed(2)}
                    </p>
                    <p className="text-xs text-muted-foreground tabular-nums">
                      {item.amountPKR?.toFixed(0)} PKR
                    </p>
                  </div>
                </div>
                <span className={`px-2.5 py-1 rounded-lg text-xs font-bold capitalize ${statusColor(item.status)}`}>
                  {item.status}
                </span>
              </div>

              {/* Withdrawal account details if any */}
              {tab === "withdrawal" && item.accountDetails && (
                <div className="text-xs text-muted-foreground mb-2 bg-background/50 p-2 rounded">
                  <p className="font-medium">Account: {item.accountDetails}</p>
                </div>
              )}

              <div className="flex justify-between text-xs text-muted-foreground">
                <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                <span>{new Date(item.createdAt).toLocaleTimeString()}</span>
              </div>

              {item.rejectionReason && (
                <p className="text-xs text-red-500 mt-2 bg-red-500/10 p-2 rounded-lg">
                  Reason: {item.rejectionReason}
                </p>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default History;
