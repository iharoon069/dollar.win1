import { useState, useEffect } from "react";
import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { motion, AnimatePresence } from "framer-motion";
import DashboardPopup from "@/components/DashboardPopup";
import LoadingScreen from "@/components/LoadingScreen";
import logo from "@/assets/logo.png";
import {
  Wallet, ArrowDownToLine, ArrowUpFromLine, LayoutGrid, CheckSquare,
  Users, Calendar, Clock, HeadphonesIcon, User, LogOut, Menu, X, Home
} from "lucide-react";

const menuItems = [
  { path: "/dashboard", label: "Dashboard", icon: Home },
  { path: "/dashboard/deposit", label: "Deposit", icon: ArrowDownToLine },
  { path: "/dashboard/withdrawal", label: "Withdrawal", icon: ArrowUpFromLine },
  { path: "/dashboard/plans", label: "Plans", icon: LayoutGrid },
  { path: "/dashboard/events", label: "Events", icon: Calendar }, // Events Added
  { path: "/dashboard/tasks", label: "Tasks", icon: CheckSquare },
  { path: "/dashboard/team", label: "Team", icon: Users },
  { path: "/dashboard/history", label: "History", icon: Clock },
  { path: "/dashboard/support", label: "Support", icon: HeadphonesIcon },
  { path: "/dashboard/profile", label: "Profile", icon: User },
];

const DashboardLayout = () => {
  const { userData, loading, logout } = useAuth();
  const [showPopup, setShowPopup] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !userData) navigate("/login");
    if (!loading && userData?.isBanned) { logout(); navigate("/login"); }
    if (!loading && userData?.isAdmin) navigate("/admin");
  }, [loading, userData]);

  useEffect(() => {
    const lastPopup = sessionStorage.getItem("dw_popup");
    if (!lastPopup) {
      setShowPopup(true);
      sessionStorage.setItem("dw_popup", Date.now().toString());
    }
  }, []);

  useEffect(() => { setMenuOpen(false); }, [location.pathname]);

  if (loading) return <LoadingScreen />;
  if (!userData) return null;

  return (
    <div className="min-h-screen bg-secondary/50">
      {showPopup && <DashboardPopup onClose={() => setShowPopup(false)} />}

      <nav className="fixed top-0 w-full z-40 bg-card/80 backdrop-blur-xl border-b border-border">
        <div className="flex items-center justify-between h-14 px-4">
          <div className="flex items-center gap-2">
            <button onClick={() => setMenuOpen(!menuOpen)} className="lg:hidden p-1 text-foreground">
              {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
            <img src={logo} alt="Dollar Win" className="h-8 w-8 object-contain" />
            <span className="font-bold text-foreground">Dollar <span className="text-primary">Win</span></span>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-xs text-muted-foreground">Balance</p>
              <p className="text-sm font-bold text-primary tabular-nums">${userData.wallet.toFixed(2)}</p>
            </div>
          </div>
        </div>
      </nav>

      <AnimatePresence>
        {menuOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-30 bg-foreground/20 backdrop-blur-sm lg:hidden"
            onClick={() => setMenuOpen(false)} />
        )}
      </AnimatePresence>

      <aside className={`fixed top-14 left-0 h-[calc(100vh-3.5rem)] w-64 bg-card border-r border-border z-30 transform transition-transform lg:translate-x-0 ${menuOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="p-4 space-y-1 overflow-y-auto h-full">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link key={item.path} to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  isActive ? "bg-primary text-primary-foreground glow-orange-sm" : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                }`}>
                <item.icon className="w-5 h-5" />
                {item.label}
              </Link>
            );
          })}
          <button onClick={() => setShowLogoutConfirm(true)}
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-destructive hover:bg-destructive/10 w-full transition-colors">
            <LogOut className="w-5 h-5" />
            Logout
          </button>
        </div>
      </aside>

      <main className="lg:ml-64 pt-14 min-h-screen">
        <AnimatePresence mode="wait">
          <motion.div key={location.pathname} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }} className="p-4">
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>

      <AnimatePresence>
        {showLogoutConfirm && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="bg-card rounded-3xl p-8 max-w-sm w-full ds-shadow text-center">
              <LogOut className="w-12 h-12 text-destructive mx-auto mb-4" />
              <h3 className="text-xl font-bold text-foreground mb-2">Logout?</h3>
              <p className="text-muted-foreground mb-6">Are you sure you want to logout?</p>
              <div className="flex gap-3">
                <button onClick={() => setShowLogoutConfirm(false)} className="flex-1 py-3 border border-border rounded-xl font-semibold">Cancel</button>
                <button onClick={() => { logout(); navigate("/"); }} className="flex-1 py-3 bg-destructive text-white rounded-xl font-semibold">Logout</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default DashboardLayout;
