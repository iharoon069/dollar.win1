import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import Index from "./pages/Index";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Privacy from "./pages/Privacy";
import DashboardLayout from "./pages/DashboardLayout";
import DashboardHome from "./pages/dashboard/DashboardHome";
import Deposit from "./pages/dashboard/Deposit";
import Withdrawal from "./pages/dashboard/Withdrawal";
import Plans from "./pages/dashboard/Plans";
import Tasks from "./pages/dashboard/Tasks";
import Team from "./pages/dashboard/Team";
import History from "./pages/dashboard/History";
import Events from "./pages/dashboard/Events";
import Support from "./pages/dashboard/Support";
import Profile from "./pages/dashboard/Profile";
import AdminLayout from "./pages/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminDeposits from "./pages/admin/AdminDeposits";
import AdminWithdrawals from "./pages/admin/AdminWithdrawals";
import AdminPlans from "./pages/admin/AdminPlans";
import AdminTasks from "./pages/admin/AdminTasks";
import AdminAccounts from "./pages/admin/AdminAccounts";
import AdminEvents from "./pages/admin/AdminEvents";
import AdminPopup from "./pages/admin/AdminPopup";
import AdminSupportLinks from "./pages/admin/AdminSupportLinks";
import AdminWithdrawalControl from "./pages/admin/AdminWithdrawalControl";
import AdminBanned from "./pages/admin/AdminBanned";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/dashboard" element={<DashboardLayout />}>
              <Route index element={<DashboardHome />} />
              <Route path="deposit" element={<Deposit />} />
              <Route path="withdrawal" element={<Withdrawal />} />
              <Route path="plans" element={<Plans />} />
              <Route path="tasks" element={<Tasks />} />
              <Route path="team" element={<Team />} />
              <Route path="history" element={<History />} />
              <Route path="events" element={<Events />} />
              <Route path="support" element={<Support />} />
              <Route path="profile" element={<Profile />} />
            </Route>
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminDashboard />} />
              <Route path="users" element={<AdminUsers />} />
              <Route path="deposits" element={<AdminDeposits />} />
              <Route path="withdrawals" element={<AdminWithdrawals />} />
              <Route path="plans" element={<AdminPlans />} />
              <Route path="tasks" element={<AdminTasks />} />
              <Route path="accounts" element={<AdminAccounts />} />
              <Route path="events" element={<AdminEvents />} />
              <Route path="popup" element={<AdminPopup />} />
              <Route path="support" element={<AdminSupportLinks />} />
              <Route path="withdrawal-control" element={<AdminWithdrawalControl />} />
              <Route path="banned" element={<AdminBanned />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
