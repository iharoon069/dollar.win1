import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import logo from "@/assets/logo.png";
import hero1 from "@/assets/hero-1.jpg";
import hero2 from "@/assets/hero-2.jpg";
import hero3 from "@/assets/hero-3.jpg";
import hero4 from "@/assets/hero-4.jpg";
import hero5 from "@/assets/hero-5.jpg";
import { Shield, TrendingUp, Users, Smartphone, DollarSign, ChevronRight } from "lucide-react";

const slides = [hero1, hero2, hero3, hero4, hero5];

const HomePage = () => {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setCurrent((p) => (p + 1) % slides.length), 3500);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      {/* Navbar */}
      <nav className="fixed top-0 w-full z-50 bg-background/80 backdrop-blur-xl border-b border-border">
        <div className="container mx-auto flex items-center justify-between h-16 px-4">
          <Link to="/" className="flex items-center gap-2">
            <img src={logo} alt="Dollar Win" className="h-10 w-10 object-contain" />
            <span className="text-xl font-bold text-foreground">Dollar <span className="text-primary">Win</span></span>
          </Link>
          <div className="flex items-center gap-3">
            <Link to="/login" className="px-5 py-2 text-sm font-semibold text-foreground border border-border rounded-xl hover:bg-muted transition-colors">
              Login
            </Link>
            <Link to="/register" className="px-5 py-2 text-sm font-semibold bg-primary text-primary-foreground rounded-xl hover:opacity-90 transition-opacity glow-orange-sm">
              Register
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Slider */}
      <section className="pt-16">
        <div className="relative w-full h-[50vh] sm:h-[60vh] overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.img
              key={current}
              src={slides[current]}
              alt="Dollar Win Banner"
              className="absolute inset-0 w-full h-full object-cover"
              initial={{ opacity: 0, scale: 1.05 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6 }}
            />
          </AnimatePresence>
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
          {/* Dots */}
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
            {slides.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrent(i)}
                className={`w-2.5 h-2.5 rounded-full transition-all ${i === current ? "bg-primary w-8" : "bg-primary/30"}`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="container mx-auto px-4 py-16">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
          <h1 className="text-3xl sm:text-4xl font-bold text-foreground mb-4 text-balance">
            Welcome to <span className="text-primary">Dollar Win</span>
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Your trusted partner in smart investments. Join thousands of successful investors and grow your wealth with our proven plans. Start earning today with as little as $1.
          </p>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-16">
          {[
            { icon: DollarSign, title: "Smart Earnings", desc: "Daily returns on your investment" },
            { icon: Shield, title: "Secure Platform", desc: "Bank-grade security for your funds" },
            { icon: TrendingUp, title: "Growth Plans", desc: "Multiple plans to suit your goals" },
            { icon: Users, title: "Referral Rewards", desc: "Earn from your team network" },
            { icon: Smartphone, title: "Mobile Friendly", desc: "Invest anytime, anywhere" },
            { icon: ChevronRight, title: "Fast Withdrawals", desc: "Quick and easy cash out" },
          ].map((f, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="p-6 rounded-2xl bg-card ds-shadow hover:shadow-lg transition-all group"
            >
              <div className="w-12 h-12 rounded-xl bg-accent flex items-center justify-center mb-3 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                <f.icon className="w-6 h-6 text-accent-foreground group-hover:text-primary-foreground" />
              </div>
              <h3 className="font-semibold text-foreground mb-1">{f.title}</h3>
              <p className="text-sm text-muted-foreground">{f.desc}</p>
            </motion.div>
          ))}
        </div>

        {/* Trust Section */}
        <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="bg-card rounded-3xl p-8 ds-shadow">
          <h2 className="text-2xl font-bold text-foreground mb-4">About Dollar Win</h2>
          <div className="space-y-4 text-muted-foreground leading-relaxed">
            <p>
              Dollar Win is a premier online investment platform designed to empower individuals with smart earning opportunities. Founded with the mission of making financial growth accessible to everyone, we provide transparent and reliable investment plans that deliver consistent daily returns.
            </p>
            <p>
              Our platform operates on a multi-level referral system that rewards you for building your network. With Level 1 commissions at 10% and Level 2 at 5%, your earnings grow as your team grows. We support EasyPaisa and JazzCash for seamless deposits and withdrawals in Pakistan.
            </p>
            <p>
              At Dollar Win, we prioritize security, transparency, and user satisfaction. Every transaction is tracked, every plan is clearly defined, and our support team is always available to assist you. Join our growing community of successful investors today.
            </p>
          </div>
        </motion.div>

        {/* User Agreement */}
        <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="mt-8 bg-accent/50 rounded-3xl p-8">
          <h2 className="text-xl font-bold text-foreground mb-4">User Agreement</h2>
          <div className="text-sm text-muted-foreground space-y-2 leading-relaxed">
            <p>By registering on Dollar Win, you agree to the following terms:</p>
            <ul className="list-disc list-inside space-y-1">
              <li>You must be at least 18 years old to use this platform.</li>
              <li>All investments carry risk. Past returns do not guarantee future results.</li>
              <li>Users are responsible for maintaining account security.</li>
              <li>Fraudulent activity will result in immediate account suspension.</li>
              <li>Withdrawal requests are processed within 24-48 hours.</li>
              <li>Dollar Win reserves the right to modify plans and policies with prior notice.</li>
            </ul>
          </div>
        </motion.div>

        {/* CTA */}
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mt-16">
          <Link to="/register" className="inline-flex items-center gap-2 px-8 py-4 bg-primary text-primary-foreground rounded-2xl text-lg font-bold hover:opacity-90 transition-opacity glow-orange">
            Get Started Today <ChevronRight className="w-5 h-5" />
          </Link>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8 mt-8">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} Dollar Win. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;
