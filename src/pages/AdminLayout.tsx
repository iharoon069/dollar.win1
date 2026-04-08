import { useState, useEffect } from "react";
import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import LoadingScreen from "@/components/LoadingScreen";
import logo from "@/assets/logo.png";
import {
  LayoutDashboard, Users, ArrowDownToLine, ArrowUpFromLine, LayoutGrid,
  HeadphonesIcon, CheckSquare, CreditCard, Calendar, MessageSquare,
  ToggleLeft, Ban, Menu, X, LogOut
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const adminMenu = [
  { path: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { path: "/admin/users", label: "Users", icon: Users },
  { path: "/admin/deposits", label: "Deposits", icon: ArrowDownToLine },
  { path: "/admin/withdrawals", label: "Withdrawals", icon: ArrowUpFromLine },
  { path: "/admin/plans", label: "Plans", icon: LayoutGrid },
  { path: "/admin/tasks", label: "Tasks", icon: CheckSquare },
  { path: "/admin/accounts", label: "Accounts", icon: CreditCard },
  { path: "/admin/events", label: "Events", icon: Calendar },
  { path: "/admin/popup", label: "Popup", icon: MessageSquare },
  { path: "/admin/support", label: "Support Links", icon: HeadphonesIcon },
  { path: "/admin/withdrawal-control", label: "Withdrawal Control", icon: ToggleLeft },
  { path: "/admin/banned", label: "Banned Users", icon: Ban },
];

const AdminLayout = () => {
  const { userData, loading, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && (!userData || !userData.isAdmin)) navigate("/dashboard");
  }, [loading, userData]);

  useEffect(() => { setMenuOpen(false); }, [location.pathname]);

  if (loading) return <LoadingScreen />;
  if (!userData?.isAdmin) return null;

  return (
    <div className="min-h-screen dark gradient-dark text-foreground">
      {/* Top Nav */}
      <nav className="fixed top-0 w-full z-40 glass-panel">
        <div className="flex items-center justify-between h-14 px-4">
          <div className="flex items-center gap-2">
            <button onClick={() => setMenuOpen(!menuOpen)} className="lg:hidden p-1">
              {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
            <img src={logo} alt="Dollar Win" className="h-8 w-8 object-contain" />
            <span className="font-bold">Dollar <span className="text-primary">Win</span> <span className="text-xs text-muted-foreground ml-1">Admin</span></span>
          </div>
          <button onClick={() => { logout(); navigate("/"); }} className="p-2 text-muted-foreground hover:text-destructive transition-colors">
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </nav>

      {/* Mobile Overlay */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-30 bg-background/20 backdrop-blur-sm lg:hidden" onClick={() => setMenuOpen(false)} />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside className={`fixed top-14 left-0 h-[calc(100vh-3.5rem)] w-64 glass-panel z-30 transform transition-transform lg:translate-x-0 overflow-y-auto ${menuOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="p-3 space-y-1">
          {adminMenu.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link key={item.path} to={item.path}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive ? "bg-primary text-primary-foreground glow-orange-sm" : "text-muted-foreground hover:text-foreground hover:bg-secondary/10"
                }`}>
                <item.icon className="w-5 h-5" />
                {item.label}
              </Link>
            );
          })}
        </div>
      </aside>

      {/* Main */}
      <main className="lg:ml-64 pt-14 min-h-screen">
        <AnimatePresence mode="wait">
          <motion.div key={location.pathname}
            initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }} className="p-4">
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
};

export default AdminLayout;
