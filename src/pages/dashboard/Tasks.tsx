import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { db } from "@/lib/firebase";
import { ref, onValue, update, serverTimestamp } from "firebase/database";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Play, Clock, CheckCircle, Loader2, X, ShieldCheck } from "lucide-react";

// YouTube API script loader
const loadYouTubeAPI = () => {
  return new Promise((resolve) => {
    if (window.YT && window.YT.Player) {
      resolve(window.YT);
      return;
    }
    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    const firstScriptTag = document.getElementsByTagName('script')[0];
    firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);
    window.onYouTubeIframeAPIReady = () => resolve(window.YT);
  });
};

const Tasks = () => {
  const { userData, user } = useAuth();
  const [task, setTask] = useState<any>(null);
  const [claiming, setClaiming] = useState<string | null>(null);
  const [timers, setTimers] = useState<Record<string, string>>({});
  const [watchingPlanId, setWatchingPlanId] = useState<string | null>(null);
  const [watchedSeconds, setWatchedSeconds] = useState(0);
  const [player, setPlayer] = useState<any>(null);
  
  // Real Internet Time state (Anti-Cheat)
  const [internetTime, setInternetTime] = useState<number | null>(null);
  const [isTimeLoading, setIsTimeLoading] = useState(true);

  const playerContainerRef = useRef<HTMLDivElement>(null);
  const watchTimerRef = useRef<NodeJS.Timeout>();

  // 1. Fetch Real Server Time Offset (Anti-Cheat Solution)
  // This syncs the local clock with Firebase Server Time
  const fetchRealTime = async () => {
    const offsetRef = ref(db, ".info/serverTimeOffset");
    onValue(offsetRef, (snap) => {
      const offset = snap.val() || 0;
      const serverTime = Date.now() + offset;
      setInternetTime(serverTime);
      setIsTimeLoading(false);
    });
  };

  useEffect(() => {
    fetchRealTime();
    const t = setInterval(() => {
      setInternetTime(prev => (prev !== null ? prev + 1000 : null));
    }, 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    return onValue(ref(db, "settings/task"), (s) => {
      if (s.exists()) setTask(s.val());
    });
  }, []);

  const activePlans = userData?.activePlans ? Object.entries(userData.activePlans) : [];
  const hasActivePlan = activePlans.length > 0;

  // Real-time Countdown based on Server Time Offset (Hours Only)
  useEffect(() => {
    if (!hasActivePlan || internetTime === null) return;
    
    const updateTimers = () => {
      const newTimers: Record<string, string> = {};
      activePlans.forEach(([planId, plan]: any) => {
        if (plan.lastClaimed) {
          const last = typeof plan.lastClaimed === 'number' ? plan.lastClaimed : new Date(plan.lastClaimed).getTime();
          const diff = 24 * 60 * 60 * 1000 - (internetTime - last);
          
          if (diff > 0) {
            const h = Math.ceil(diff / 3600000); // Calculate Hours
            newTimers[planId] = `${h} Hours`;
          }
        }
      });
      setTimers(newTimers);
    };

    updateTimers();
  }, [internetTime, userData]);

  const hasWatchedToday = (plan: any) => {
    if (!plan.lastWatched || internetTime === null) return false;
    const lastWatched = typeof plan.lastWatched === 'number' ? plan.lastWatched : new Date(plan.lastWatched).getTime();
    if (internetTime - lastWatched > 24 * 60 * 60 * 1000) return false;
    
    if (plan.lastClaimed) {
        const lastClaimTime = typeof plan.lastClaimed === 'number' ? plan.lastClaimed : new Date(plan.lastClaimed).getTime();
        if (lastWatched <= lastClaimTime) return false;
    }
    return true;
  };

  const handleVideoWatched = async () => {
    if (!user || !watchingPlanId) return;
    try {
      await update(ref(db), {
        [`users/${user.uid}/activePlans/${watchingPlanId}/lastWatched`]: serverTimestamp()
      });
      toast.success("Video watched! You can now claim.");
      setWatchingPlanId(null);
      setWatchedSeconds(0);
    } catch (err) {
      toast.error("Failed to update status");
    }
  };

  const handleClaim = async (planId: string, dailyProfit: number) => {
    if (!user || !userData || internetTime === null) return;
    setClaiming(planId);
    try {
      const planData = userData.activePlans[planId];
      const updates: Record<string, any> = {};
      
      updates[`users/${user.uid}/wallet`] = (userData.wallet || 0) + dailyProfit;
      updates[`users/${user.uid}/totalCommissions`] = (userData.totalCommissions || 0) + dailyProfit;
      updates[`users/${user.uid}/activePlans/${planId}/lastClaimed`] = serverTimestamp();
      updates[`users/${user.uid}/activePlans/${planId}/daysCompleted`] = (planData.daysCompleted || 0) + 1;

      await update(ref(db), updates);
      toast.success(`Claimed $${dailyProfit.toFixed(2)}!`);
    } catch (err: any) {
      toast.error("Claim failed");
    } finally {
      setClaiming(null);
    }
  };

  const extractVideoId = (url: string) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : '';
  };

  useEffect(() => {
    if (!watchingPlanId || !task?.videoUrl || !playerContainerRef.current) return;
    const initPlayer = async () => {
      const YT: any = await loadYouTubeAPI();
      const newPlayer = new YT.Player(playerContainerRef.current, {
        height: '360', width: '100%',
        videoId: extractVideoId(task.videoUrl),
        playerVars: { autoplay: 1, modestbranding: 1, controls: 1 },
        events: {
          onStateChange: (event: any) => {
            if (event.data === YT.PlayerState.PLAYING) {
              watchTimerRef.current = setInterval(() => {
                const cur = event.target.getCurrentTime();
                setWatchedSeconds(cur);
                if (cur >= 20) handleVideoWatched();
              }, 1000);
            } else {
              clearInterval(watchTimerRef.current);
            }
          },
        },
      });
      setPlayer(newPlayer);
    };
    initPlayer();
    return () => {
        clearInterval(watchTimerRef.current);
        if (player) player?.destroy?.();
    }
  }, [watchingPlanId]);

  if (isTimeLoading) return <div className="p-8 text-center">Verifying Secure Time...</div>;

  if (!hasActivePlan) {
    return (
      <div className="max-w-lg mx-auto p-4">
        <h1 className="text-2xl font-bold mb-6">Daily Tasks</h1>
        <div className="bg-card rounded-2xl p-8 text-center ds-shadow border border-border">
          <p className="text-muted-foreground">Please activate an investment plan first.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto space-y-6 p-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">Daily Tasks</h1>
        <div className="flex items-center gap-1 text-[10px] text-accent font-bold bg-accent/10 px-2 py-1 rounded-full">
            <ShieldCheck size={12} /> Server Synchronized
        </div>
      </div>

      {watchingPlanId && (
        <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-[100] p-4">
          <div className="bg-card rounded-3xl p-4 max-w-2xl w-full shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold">Watch 20 Seconds</h3>
              <button onClick={() => setWatchingPlanId(null)} className="p-2 bg-secondary rounded-full"><X size={20}/></button>
            </div>
            <div ref={playerContainerRef} className="aspect-video bg-black rounded-2xl overflow-hidden" />
            <div className="mt-4 text-center">
              <p className="text-sm font-medium">Progress: {Math.min(Math.floor(watchedSeconds), 20)} / 20s</p>
              <div className="w-full bg-secondary h-2 rounded-full mt-2 overflow-hidden">
                <div className="bg-primary h-full transition-all duration-300" style={{ width: `${(watchedSeconds / 20) * 100}%` }} />
              </div>
            </div>
          </div>
        </div>
      )}

      {activePlans.map(([planId, plan]: any) => {
        const cooldown = timers[planId];
        const watched = hasWatchedToday(plan);
        const canClaim = watched && !cooldown;

        return (
          <motion.div key={planId} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-card rounded-3xl p-6 ds-shadow border border-border">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-lg font-bold">{plan.planName}</h3>
                <p className="text-sm text-muted-foreground">Daily Profit: <span className="text-primary font-bold">${plan.dailyProfitUSD}</span></p>
              </div>
              <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${cooldown ? 'bg-muted text-muted-foreground' : 'bg-primary/10 text-primary'}`}>
                {cooldown ? 'Locked' : 'Available'}
              </div>
            </div>

            <div className="space-y-3">
              <button 
                disabled={!!cooldown || watched}
                onClick={() => setWatchingPlanId(planId)}
                className={`w-full py-3 rounded-xl font-bold flex items-center justify-center gap-2 border-2 transition-all ${watched ? 'border-accent/20 text-accent bg-accent/5' : 'border-primary text-primary hover:bg-primary hover:text-white'}`}
              >
                {watched ? <><CheckCircle size={18}/> Video Watched</> : <><Play size={18}/> Watch Video</>}
              </button>

              <button 
                disabled={!canClaim || !!claiming}
                onClick={() => handleClaim(planId, plan.dailyProfitUSD)}
                className={`w-full py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${canClaim ? 'bg-primary text-white shadow-lg' : 'bg-secondary text-muted-foreground cursor-not-allowed'}`}
              >
                {claiming === planId ? <Loader2 className="animate-spin" /> : cooldown ? <><Clock size={18}/> {cooldown}</> : 'Claim Reward'}
              </button>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};

export default Tasks;
