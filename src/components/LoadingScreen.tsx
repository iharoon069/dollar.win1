import { DollarSign, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import logo from "@/assets/logo.png";

const LoadingScreen = () => (
  <div className="min-h-screen bg-background flex items-center justify-center">
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      className="text-center"
    >
      <div className="relative w-24 h-24 mx-auto mb-4">
        <div className="absolute inset-0 rounded-full border-4 border-border border-t-primary animate-spin" />
        <div className="absolute inset-2 flex items-center justify-center">
          <img src={logo} alt="Dollar Win" className="w-14 h-14 object-contain" />
        </div>
      </div>
      <p className="text-muted-foreground font-medium">Loading...</p>
    </motion.div>
  </div>
);

export default LoadingScreen;
