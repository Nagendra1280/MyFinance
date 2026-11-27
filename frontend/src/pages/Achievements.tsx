import { motion } from "framer-motion";
import { Trophy, Flame, Zap, Star, Award, Target, BookOpen, TrendingUp } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import AppLayout from "@/components/AppLayout";

const badges = [
  { icon: Flame, title: "7-Day Streak", desc: "Learn 7 days in a row", unlocked: true, color: "text-chart-4" },
  { icon: Zap, title: "Quick Learner", desc: "Complete 5 lessons in one day", unlocked: true, color: "text-primary" },
  { icon: Star, title: "First Investment", desc: "Add your first stock to watchlist", unlocked: true, color: "text-chart-4" },
  { icon: Target, title: "Goal Setter", desc: "Create your first 3 goals", unlocked: true, color: "text-accent" },
  { icon: BookOpen, title: "Bookworm", desc: "Complete 5 courses", unlocked: false, color: "text-muted-foreground" },
  { icon: TrendingUp, title: "Bull Run", desc: "Achieve 20% portfolio growth", unlocked: false, color: "text-muted-foreground" },
  { icon: Award, title: "Completionist", desc: "Finish all available courses", unlocked: false, color: "text-muted-foreground" },
  { icon: Trophy, title: "Grand Master", desc: "Unlock all achievements", unlocked: false, color: "text-muted-foreground" },
];

const milestones = [
  { title: "Level 5 Explorer", current: 450, target: 500, desc: "Earn 500 XP to reach Level 5" },
  { title: "Course Marathon", current: 2, target: 5, desc: "Complete 5 courses" },
  { title: "30-Day Streak", current: 14, target: 30, desc: "Maintain a 30-day learning streak" },
];

const xpHistory = [
  { action: "Completed TypeScript lesson", xp: 50, time: "2h ago" },
  { action: "Added goal: Read 24 books", xp: 20, time: "5h ago" },
  { action: "Unlocked '7-Day Streak' badge", xp: 100, time: "1d ago" },
  { action: "Reviewed AAPL stock analysis", xp: 15, time: "1d ago" },
  { action: "Completed React quiz", xp: 75, time: "2d ago" },
];

export default function Achievements() {
  const totalXP = 450;
  const level = 4;
  const unlockedCount = badges.filter((b) => b.unlocked).length;

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold font-display text-foreground">Achievements</h1>
          <p className="text-muted-foreground">Track your progress and unlock rewards.</p>
        </div>

        {/* XP Bar */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="p-6 rounded-xl border border-border bg-card">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-primary flex items-center justify-center">
                <span className="font-display font-bold text-primary-foreground text-lg">{level}</span>
              </div>
              <div>
                <h3 className="font-semibold text-foreground">Level {level} Explorer</h3>
                <p className="text-sm text-muted-foreground">{totalXP} / 500 XP to Level {level + 1}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-gradient">{totalXP}</p>
              <p className="text-xs text-muted-foreground">Total XP</p>
            </div>
          </div>
          <Progress value={(totalXP / 500) * 100} className="h-3 mt-3" />
        </motion.div>

        {/* Badges */}
        <div>
          <h2 className="font-semibold text-foreground mb-3">Badges ({unlockedCount}/{badges.length})</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {badges.map((badge, i) => (
              <motion.div
                key={badge.title}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
                className={`p-4 rounded-xl border text-center transition-shadow ${
                  badge.unlocked ? "border-border bg-card hover:shadow-glow" : "border-border/50 bg-card/50 opacity-50"
                }`}
              >
                <badge.icon className={`w-8 h-8 mx-auto mb-2 ${badge.color}`} />
                <h4 className="text-sm font-medium text-foreground">{badge.title}</h4>
                <p className="text-xs text-muted-foreground mt-1">{badge.desc}</p>
                {badge.unlocked && <span className="text-xs text-primary mt-2 inline-block">✓ Unlocked</span>}
              </motion.div>
            ))}
          </div>
        </div>

        {/* Milestones & XP History */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-3">
            <h2 className="font-semibold text-foreground">Milestones</h2>
            {milestones.map((m) => (
              <div key={m.title} className="p-4 rounded-xl border border-border bg-card">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-medium text-foreground">{m.title}</h4>
                  <span className="text-xs text-muted-foreground">{m.current}/{m.target}</span>
                </div>
                <p className="text-xs text-muted-foreground mb-2">{m.desc}</p>
                <Progress value={(m.current / m.target) * 100} className="h-1.5" />
              </div>
            ))}
          </div>

          <div className="space-y-3">
            <h2 className="font-semibold text-foreground">XP History</h2>
            <div className="p-4 rounded-xl border border-border bg-card space-y-3">
              {xpHistory.map((item, i) => (
                <div key={i} className="flex items-center gap-3 py-1">
                  <Zap className="w-4 h-4 text-primary shrink-0" />
                  <span className="text-sm text-foreground flex-1">{item.action}</span>
                  <span className="text-xs font-medium text-primary">+{item.xp} XP</span>
                  <span className="text-xs text-muted-foreground">{item.time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
