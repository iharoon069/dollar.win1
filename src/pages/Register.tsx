import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { motion } from "framer-motion";
import logo from "@/assets/logo.png";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { toast } from "sonner";

const Register = () => {
  const [searchParams] = useSearchParams();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [referral, setReferral] = useState(searchParams.get("ref") || "");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) { navigate("/dashboard"); }
  }, [user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) { toast.error("Password must be at least 6 characters"); return; }
    setLoading(true);
    try {
      // Pass the name, email, password, and referral
      await register(name, email, password, referral || "");
      toast.success("Registration successful!");
    } catch (err: any) {
      toast.error(err.message || "Registration failed");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/"><img src={logo} alt="Logo" className="h-16 mx-auto mb-4" /></Link>
          <h1 className="text-2xl font-bold">Create Account</h1>
        </div>

        <form onSubmit={handleSubmit} className="bg-card rounded-3xl p-8 ds-shadow space-y-5">
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full px-4 py-3 rounded-xl bg-secondary outline-none" placeholder="Full Name" required />
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-4 py-3 rounded-xl bg-secondary outline-none" placeholder="Email" required />
          <div className="relative">
            <input type={showPass ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-4 py-3 rounded-xl bg-secondary outline-none" placeholder="Password" required />
            <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-4 top-1/2 -translate-y-1/2">{showPass ? <EyeOff /> : <Eye />}</button>
          </div>
          <input type="text" value={referral} onChange={(e) => setReferral(e.target.value)} className="w-full px-4 py-3 rounded-xl bg-secondary outline-none" placeholder="Referral Code (Optional)" />
          
          <button type="submit" disabled={loading} className="w-full py-3.5 bg-primary text-white rounded-xl font-semibold flex items-center justify-center gap-2">
            {loading && <Loader2 className="animate-spin" />} Create Account
          </button>
          <p className="text-center text-sm">Already have an account? <Link to="/login" className="text-primary font-semibold">Login</Link></p>
        </form>
      </motion.div>
    </div>
  );
};

export default Register;
