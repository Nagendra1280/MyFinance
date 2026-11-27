import { useState } from "react";
import { motion } from "framer-motion";
import { Plus, Target, Home, Car, Plane, Shield, GraduationCap, Heart, Trash2 } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import AppLayout from "@/components/AppLayout";
import { formatCurrency, formatCompact } from "@/utils/formatters";

interface Goal {
  id: string;
  name: string;
  category: "emergency" | "house" | "car" | "vacation" | "education" | "other";
  currentAmount: number;
  targetAmount: number;
  monthlyContribution: number;
  deadline: Date;
}

const initialGoals: Goal[] = [
  {
    id: "1",
    name: "Emergency Fund",
    category: "emergency",
    currentAmount: 325000,
    targetAmount: 500000,
    monthlyContribution: 15000,
    deadline: new Date(2026, 11, 1),
  },
  {
    id: "2",
    name: "Dream House Down Payment",
    category: "house",
    currentAmount: 450000,
    targetAmount: 2000000,
    monthlyContribution: 25000,
    deadline: new Date(2028, 11, 1),
  },
  {
    id: "3",
    name: "New Car",
    category: "car",
    currentAmount: 180000,
    targetAmount: 800000,
    monthlyContribution: 20000,
    deadline: new Date(2027, 5, 1),
  },
  {
    id: "4",
    name: "Europe Vacation",
    category: "vacation",
    currentAmount: 85000,
    targetAmount: 300000,
    monthlyContribution: 12000,
    deadline: new Date(2026, 9, 1),
  },
];

const goalIcons = {
  emergency: Shield,
  house: Home,
  car: Car,
  vacation: Plane,
  education: GraduationCap,
  other: Target,
};

const categoryLabels: Record<Goal["category"], string> = {
  emergency: "Emergency Fund",
  house: "House",
  car: "Car",
  vacation: "Vacation",
  education: "Education",
  other: "Other",
};

export default function Goals() {
  const [goals, setGoals] = useState<Goal[]>(initialGoals);
  const [filter, setFilter] = useState<"all" | "personal" | "professional">("all");
  const [dialogOpen, setDialogOpen] = useState(false);

  // Form state
  const [newName, setNewName] = useState("");
  const [newCategory, setNewCategory] = useState<Goal["category"]>("other");
  const [newCurrentAmount, setNewCurrentAmount] = useState("");
  const [newTargetAmount, setNewTargetAmount] = useState("");
  const [newMonthlyContribution, setNewMonthlyContribution] = useState("");
  const [newDeadline, setNewDeadline] = useState("");

  const resetForm = () => {
    setNewName("");
    setNewCategory("other");
    setNewCurrentAmount("");
    setNewTargetAmount("");
    setNewMonthlyContribution("");
    setNewDeadline("");
  };

  const handleAddGoal = () => {
    if (!newName.trim() || !newTargetAmount || !newMonthlyContribution || !newDeadline) return;

    const newGoal: Goal = {
      id: Date.now().toString(),
      name: newName.trim(),
      category: newCategory,
      currentAmount: Number(newCurrentAmount) || 0,
      targetAmount: Number(newTargetAmount),
      monthlyContribution: Number(newMonthlyContribution),
      deadline: new Date(newDeadline),
    };

    setGoals((prev) => [...prev, newGoal]);
    resetForm();
    setDialogOpen(false);
  };

  const handleDeleteGoal = (id: string) => {
    setGoals((prev) => prev.filter((g) => g.id !== id));
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold font-display text-foreground">Goals</h1>
            <p className="text-muted-foreground">Track your personal & professional milestones.</p>
          </div>
          <Button
            className="bg-primary text-primary-foreground hover:opacity-90"
            onClick={() => setDialogOpen(true)}
          >
            <Plus className="w-4 h-4 mr-2" /> Add Goal
          </Button>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2">
          {(["all", "personal", "professional"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-colors ${filter === f
                ? "bg-primary/20 text-primary border border-primary/30"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                }`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Goals Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {goals.map((goal, index) => {
            const progress = (goal.currentAmount / goal.targetAmount) * 100;
            const remaining = goal.targetAmount - goal.currentAmount;
            const GoalIcon = goalIcons[goal.category];

            return (
              <motion.div
                key={goal.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.08 }}
                className="p-6 rounded-xl glass-strong glass-hover border-2 border-white/20 group relative"
              >
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <GoalIcon className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground text-lg">{goal.name}</h3>
                      <p className="text-xs text-muted-foreground">
                        Target: {formatCompact(goal.targetAmount)}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <button
                      onClick={() => handleDeleteGoal(goal.id)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive"
                      title="Delete goal"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <span className="text-sm font-bold text-primary">
                      {Math.round(progress)}%
                    </span>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mb-4">
                  <Progress value={progress} className="h-2 bg-muted/30">
                    <div
                      className="h-full bg-primary rounded-full transition-all"
                      style={{ width: `${progress}%` }}
                    />
                  </Progress>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground text-xs mb-1">Current</p>
                    <p className="font-semibold text-foreground">
                      {formatCompact(goal.currentAmount)}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs mb-1">Remaining</p>
                    <p className="font-semibold text-foreground">
                      {formatCompact(remaining)}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs mb-1">Monthly</p>
                    <p className="font-semibold text-foreground">
                      {formatCompact(goal.monthlyContribution)}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs mb-1">Deadline</p>
                    <p className="font-semibold text-foreground">
                      {goal.deadline.toLocaleDateString("en-IN", {
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Add Goal Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle>Add New Goal</DialogTitle>
            <DialogDescription>
              Set a new financial goal to track your progress.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            {/* Goal Name */}
            <div className="grid gap-2">
              <Label htmlFor="goal-name">Goal Name</Label>
              <Input
                id="goal-name"
                placeholder="e.g. Buy a new laptop"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
              />
            </div>

            {/* Category */}
            <div className="grid gap-2">
              <Label htmlFor="goal-category">Category</Label>
              <Select value={newCategory} onValueChange={(v) => setNewCategory(v as Goal["category"])}>
                <SelectTrigger id="goal-category">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(categoryLabels).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Current Amount */}
            <div className="grid gap-2">
              <Label htmlFor="goal-current">Current Amount (₹)</Label>
              <Input
                id="goal-current"
                type="number"
                min="0"
                placeholder="0"
                value={newCurrentAmount}
                onChange={(e) => setNewCurrentAmount(e.target.value)}
              />
            </div>

            {/* Target Amount */}
            <div className="grid gap-2">
              <Label htmlFor="goal-target">Target Amount (₹)</Label>
              <Input
                id="goal-target"
                type="number"
                min="1"
                placeholder="e.g. 500000"
                value={newTargetAmount}
                onChange={(e) => setNewTargetAmount(e.target.value)}
              />
            </div>

            {/* Monthly Contribution */}
            <div className="grid gap-2">
              <Label htmlFor="goal-monthly">Monthly Contribution (₹)</Label>
              <Input
                id="goal-monthly"
                type="number"
                min="1"
                placeholder="e.g. 10000"
                value={newMonthlyContribution}
                onChange={(e) => setNewMonthlyContribution(e.target.value)}
              />
            </div>

            {/* Deadline */}
            <div className="grid gap-2">
              <Label htmlFor="goal-deadline">Deadline</Label>
              <Input
                id="goal-deadline"
                type="date"
                value={newDeadline}
                onChange={(e) => setNewDeadline(e.target.value)}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => { resetForm(); setDialogOpen(false); }}>
              Cancel
            </Button>
            <Button
              onClick={handleAddGoal}
              disabled={!newName.trim() || !newTargetAmount || !newMonthlyContribution || !newDeadline}
              className="bg-primary text-primary-foreground hover:opacity-90"
            >
              <Plus className="w-4 h-4 mr-2" /> Add Goal
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
