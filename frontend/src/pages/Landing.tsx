import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, BarChart3, Target, TrendingUp, BookOpen, Trophy, Shield, Mail, Phone, MapPin, Github, Twitter, Linkedin, Instagram } from "lucide-react";
import { SplineScene } from "@/components/ui/splite";
import { Spotlight } from "@/components/ui/spotlight";
import { Card } from "@/components/ui/card";
import Particles from "@/components/ui/Particles";


const features = [
  { icon: BarChart3, title: "Smart Dashboard", desc: "Real-time analytics with interactive charts and widgets." },
  { icon: Target, title: "Goal Tracking", desc: "Set and track personal & professional milestones." },
  { icon: TrendingUp, title: "Stock Insights", desc: "Live market data and personalized watchlists." },
  { icon: BookOpen, title: "Learning Hub", desc: "Curated tutorials and courses with progress tracking." },
  { icon: Trophy, title: "Achievements", desc: "Gamified badges and milestones to stay motivated." },
  { icon: Shield, title: "Secure Auth", desc: "Two-step verification keeps your account safe." },
];

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

// Multiple animation variants for variety - optimized for scroll
const fadeUp = {
  hidden: { opacity: 0, y: 30, scale: 0.95 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.5, type: "spring" as const, bounce: 0.2 } },
};

const slideInLeft = {
  hidden: { opacity: 0, x: -40, rotate: -3 },
  show: { opacity: 1, x: 0, rotate: 0, transition: { duration: 0.5, type: "spring" as const, bounce: 0.2 } },
};

const slideInRight = {
  hidden: { opacity: 0, x: 40, rotate: 3 },
  show: { opacity: 1, x: 0, rotate: 0, transition: { duration: 0.5, type: "spring" as const, bounce: 0.2 } },
};

export default function Landing() {
  return (
    <div className="min-h-screen bg-transparent overflow-hidden text-foreground">
      {/* Particles Background */}
      <div className="fixed inset-0 -z-10">
        <Particles
          particleColors={["#ffffff", "#a78bfa", "#818cf8"]}
          particleCount={200}
          particleSpread={10}
          speed={0.1}
          particleBaseSize={100}
          moveParticlesOnHover
          alphaParticles={false}
          disableRotation={false}
          pixelRatio={1}
        />
      </div>
      {/* Glassmorphic Navbar */}
      <nav className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[95%] max-w-6xl">
        <div className="flex items-center justify-between py-4 px-8 rounded-3xl bg-black/50 backdrop-blur-xl border border-white/10 shadow-lg">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary/80 to-accent/80 flex items-center justify-center">
              <span className="text-white font-bold text-sm">M</span>
            </div>
            <span className="font-display font-bold text-lg text-white drop-shadow-sm">MyFinance</span>
          </Link>

          {/* Center Navigation */}
          <div className="hidden md:flex items-center gap-8">
            <a href="#hero" className="text-sm font-medium text-gray-300 hover:text-primary transition-colors">Home</a>
            <a href="#features" className="text-sm font-medium text-gray-300 hover:text-primary transition-colors">Services</a>
            <a href="#cta" className="text-sm font-medium text-gray-300 hover:text-primary transition-colors">Download</a>
            <a href="#footer" className="text-sm font-medium text-gray-300 hover:text-primary transition-colors">Contact</a>
          </div>

          {/* Auth Buttons */}
          <div className="flex items-center gap-3">
            <Link
              to="/signin"
              className="text-sm font-medium text-gray-300 hover:text-primary px-5 py-2 rounded-full transition-colors"
            >
              Sign in
            </Link>
            <Link
              to="/signup"
              className="text-sm font-medium bg-primary text-white px-6 py-2 rounded-full hover:bg-primary/90 transition-all shadow-md hover:shadow-lg"
            >
              Sign up
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero with Spline 3D */}
      <section id="hero" className="container mx-auto px-6 pt-32 pb-20">
        <Card className="w-full min-h-[500px] bg-card border-white/10 shadow-xl overflow-hidden relative">
          <Spotlight className="-top-40 left-0 md:left-60 md:-top-20" fill="hsl(152, 100%, 41%)" />
          <div className="flex flex-col lg:flex-row h-full min-h-[500px]">
            {/* Left content */}
            <div className="flex-1 p-8 lg:p-12 relative z-10 flex flex-col justify-center">
              <motion.div
                initial={{ opacity: 0, x: -40 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.7 }}
                className="space-y-6"
              >
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/10 bg-white/5 text-xs font-medium text-gray-300">
                  <span className="w-2 h-2 rounded-full bg-primary animate-pulse-glow" />
                  Now with Two-Step Verification
                </div>
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold font-display leading-tight text-white">
                  Your Personal
                  <span className="text-gradient block">Growth Engine</span>
                </h1>
                <p className="text-lg text-gray-400 max-w-lg">
                  Track goals, monitor stocks, level up skills, and unlock achievements — all in one powerful dashboard.
                </p>
                <motion.div
                  className="flex gap-3 pt-2"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5, duration: 0.5 }}
                >
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Link
                      to="/signup"
                      className="inline-flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary/90 transition-all shadow-lg"
                    >
                      Get Started <ArrowRight className="w-4 h-4" />
                    </Link>
                  </motion.div>
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Link
                      to="/signin"
                      className="inline-flex items-center gap-2 border border-white/10 text-white bg-white/5 px-6 py-3 rounded-lg font-semibold hover:bg-white/10 transition-colors"
                    >
                      Sign In
                    </Link>
                  </motion.div>
                </motion.div>
              </motion.div>
            </div>

            {/* Right - 3D Scene */}
            <div className="flex-1 relative min-h-[300px] lg:min-h-0">
              <SplineScene
                scene="https://prod.spline.design/kZDDjO5HuC9GJUM2/scene.splinecode"
                className="w-full h-full"
              />
            </div>
          </div>
        </Card>
      </section>

      {/* Features */}
      <section id="features" className="container mx-auto px-6 py-20">
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.3 }}
          transition={{ duration: 0.4 }}
        >
          <h2 className="text-3xl md:text-4xl font-bold font-display text-white">
            Everything You Need
          </h2>
          <p className="text-gray-400 mt-3 max-w-md mx-auto">
            One platform to track, learn, invest, and grow.
          </p>
        </motion.div>
        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: false, amount: 0.2 }}
        >
          {features.map((f, index) => {
            // Alternate animation variants for visual variety
            // Pattern: slideInLeft, fadeUp, slideInRight, slideInLeft, fadeUp, slideInRight
            const animationVariant =
              index % 3 === 0 ? slideInLeft :
                index % 3 === 1 ? fadeUp :
                  slideInRight;

            return (
              <motion.div
                key={f.title}
                variants={animationVariant}
                whileHover={{ scale: 1.05, y: -8, transition: { duration: 0.3 } }}
                className="p-6 rounded-xl border border-white/10 bg-card shadow-lg hover:shadow-xl transition-shadow group cursor-pointer"
              >
                <motion.div
                  className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors"
                  whileHover={{ rotate: 360, scale: 1.1 }}
                  transition={{ duration: 0.5 }}
                >
                  <f.icon className="w-5 h-5 text-primary" />
                </motion.div>
                <h3 className="font-semibold text-white mb-2">{f.title}</h3>
                <p className="text-sm text-gray-400">{f.desc}</p>
              </motion.div>
            );
          })}
        </motion.div>
      </section>

      {/* CTA */}
      <section id="cta" className="container mx-auto px-6 py-20 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.3 }}
          transition={{ duration: 0.4 }}
          className="max-w-xl mx-auto space-y-6"
        >
          <h2 className="text-3xl md:text-4xl font-bold font-display text-white">
            Ready to Level Up?
          </h2>
          <p className="text-gray-400">
            Join thousands who are taking control of their growth journey.
          </p>
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Link
              to="/signup"
              className="inline-flex items-center gap-2 bg-primary text-white px-8 py-3.5 rounded-lg font-semibold hover:bg-primary/90 transition-opacity text-lg shadow-lg hover:shadow-xl"
            >
              Start Free <ArrowRight className="w-5 h-5" />
            </Link>
          </motion.div>
        </motion.div>
      </section>

      {/* ─── Footer ─── */}
      <footer id="footer" className="relative border-t border-white/10 bg-black/40 backdrop-blur-xl mt-10">
        <div className="container mx-auto px-6 py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">

            {/* Brand */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="space-y-4"
            >
              <Link to="/" className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary/80 to-accent/80 flex items-center justify-center shadow-lg">
                  <span className="text-white font-bold">M</span>
                </div>
                <span className="font-display font-bold text-lg text-white">MyFinance</span>
              </Link>
              <p className="text-sm text-gray-400 leading-relaxed">
                Your all-in-one personal finance & growth platform — track, learn, invest, and achieve.
              </p>
              <div className="flex items-center gap-3 pt-1">
                {[
                  { icon: Github, href: "https://github.com", label: "GitHub" },
                  { icon: Twitter, href: "https://twitter.com", label: "Twitter" },
                  { icon: Linkedin, href: "https://linkedin.com", label: "LinkedIn" },
                  { icon: Instagram, href: "https://instagram.com", label: "Instagram" },
                ].map(({ icon: Icon, href, label }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="w-9 h-9 rounded-full border border-white/10 bg-white/5 flex items-center justify-center text-gray-400 hover:text-primary hover:border-primary/40 hover:bg-primary/10 transition-all"
                  >
                    <Icon className="w-4 h-4" />
                  </a>
                ))}
              </div>
            </motion.div>

            {/* Quick Links */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="space-y-4"
            >
              <h4 className="text-sm font-semibold text-white uppercase tracking-wider">Quick Links</h4>
              <ul className="space-y-2.5">
                {[
                  { label: "Home", href: "#hero" },
                  { label: "Services", href: "#features" },
                  { label: "Download", href: "#cta" },
                  { label: "Sign In", href: "/signin" },
                  { label: "Sign Up", href: "/signup" },
                ].map(({ label, href }) => (
                  <li key={label}>
                    {href.startsWith("/") ? (
                      <Link to={href} className="text-sm text-gray-400 hover:text-primary transition-colors flex items-center gap-1.5 group">
                        <span className="w-1 h-1 rounded-full bg-primary/50 group-hover:bg-primary transition-colors" />
                        {label}
                      </Link>
                    ) : (
                      <a href={href} className="text-sm text-gray-400 hover:text-primary transition-colors flex items-center gap-1.5 group">
                        <span className="w-1 h-1 rounded-full bg-primary/50 group-hover:bg-primary transition-colors" />
                        {label}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </motion.div>

            {/* Services */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="space-y-4"
            >
              <h4 className="text-sm font-semibold text-white uppercase tracking-wider">Services</h4>
              <ul className="space-y-2.5">
                {["Smart Dashboard", "Goal Tracking", "Stock Insights", "Learning Hub", "UPI Payments", "CIBIL Score"].map((s) => (
                  <li key={s}>
                    <span className="text-sm text-gray-400 flex items-center gap-1.5">
                      <span className="w-1 h-1 rounded-full bg-primary/40" />
                      {s}
                    </span>
                  </li>
                ))}
              </ul>
            </motion.div>

            {/* Contact */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="space-y-4"
            >
              <h4 className="text-sm font-semibold text-white uppercase tracking-wider">Contact Us</h4>
              <ul className="space-y-3">
                <li>
                  <a href="mailto:support@myfinance.app" className="flex items-start gap-3 text-sm text-gray-400 hover:text-primary transition-colors group">
                    <Mail className="w-4 h-4 mt-0.5 text-primary/60 group-hover:text-primary shrink-0" />
                    support@myfinance.app
                  </a>
                </li>
                <li>
                  <a href="tel:+918000000000" className="flex items-start gap-3 text-sm text-gray-400 hover:text-primary transition-colors group">
                    <Phone className="w-4 h-4 mt-0.5 text-primary/60 group-hover:text-primary shrink-0" />
                    +91 80000 00000
                  </a>
                </li>
                <li>
                  <span className="flex items-start gap-3 text-sm text-gray-400">
                    <MapPin className="w-4 h-4 mt-0.5 text-primary/60 shrink-0" />
                    Bengaluru, Karnataka, India
                  </span>
                </li>
              </ul>
              <div className="pt-2">
                <a
                  href="mailto:support@myfinance.app"
                  className="inline-flex items-center gap-2 text-xs font-medium bg-primary/10 border border-primary/20 text-primary px-4 py-2 rounded-full hover:bg-primary/20 transition-all"
                >
                  <Mail className="w-3.5 h-3.5" /> Send us a message
                </a>
              </div>
            </motion.div>
          </div>

          {/* Bottom bar */}
          <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500">
            <p>© 2026 MyFinance. All rights reserved. Built with passion in India.</p>
            <div className="flex items-center gap-5">
              <a href="#" className="hover:text-primary transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-primary transition-colors">Terms of Service</a>
              <a href="#" className="hover:text-primary transition-colors">Cookie Policy</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
