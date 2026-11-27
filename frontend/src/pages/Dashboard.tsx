import { motion } from "framer-motion";
import {
  Wallet, TrendingDown, TrendingUp, PiggyBank, Target,
  DollarSign, Percent, Calendar, AlertCircle, CheckCircle,
  Info, Lightbulb, Home, Car, Plane, Shield
} from "lucide-react";
import {
  PieChart, Pie, Cell, BarChart, Bar, LineChart, Line,
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend
} from "recharts";
import AppLayout from "@/components/AppLayout";
import KPICard from "@/components/dashboard/KPICard";
import { transactions, investments, sips, savingsGoals } from "@/data/financeData";
import {
  calculateFinancialSummary,
  calculateExpensesByCategory,
  calculateMoneyWasted,
  generateInsights
} from "@/utils/calculations";
import { formatCurrency, formatCompact, formatPercentage } from "@/utils/formatters";
import { Progress } from "@/components/ui/progress";

export default function Dashboard() {
  // Calculate all financial metrics
  const totalInvestments = investments.reduce((sum, inv) => sum + inv.currentValue, 0);
  const totalSIPInvested = sips.reduce((sum, sip) => sum + sip.totalInvested, 0);
  const totalSIPValue = sips.reduce((sum, sip) => sum + sip.currentValue, 0);
  const totalSavings = savingsGoals.reduce((sum, goal) => sum + goal.currentAmount, 0);

  const summary = calculateFinancialSummary(transactions, totalInvestments, totalSIPInvested, totalSavings);
  const expensesByCategory = calculateExpensesByCategory(transactions);
  const moneyWasted = calculateMoneyWasted(transactions);
  const insights = generateInsights(transactions, summary, expensesByCategory);

  // Monthly comparison data
  const monthlyData = [
    { month: 'Jan', income: 110000, expenses: 54700, savings: 55300 },
    { month: 'Feb', income: 100000, expenses: 56800, savings: 43200 },
  ];

  // Daily trend data (last 30 days sample)
  const dailyData = Array.from({ length: 30 }, (_, i) => {
    const day = i + 1;
    // Use day number as seed for consistent random values
    const seed = day * 137; // Simple pseudo-random
    return {
      day: day,
      expenses: 1000 + (seed % 2000) + Math.floor(Math.sin(day) * 500 + 500),
    };
  });

  // Investment allocation
  const investmentAllocation = [
    { name: 'Stocks', value: 62000, color: '#3B82F6' },
    { name: 'Mutual Funds', value: 85000, color: '#10B981' },
    { name: 'Gold', value: 33500, color: '#F59E0B' },
    { name: 'Crypto', value: 28000, color: '#8B5CF6' },
    { name: 'Fixed Deposit', value: 107000, color: '#06B6D4' },
  ];

  // Goal icons
  const goalIcons: Record<string, any> = {
    emergency: Shield,
    house: Home,
    car: Car,
    travel: Plane,
    retirement: PiggyBank,
    other: Target,
  };

  return (
    <AppLayout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold font-display text-foreground">Financial Dashboard</h1>
          <p className="text-muted-foreground">Complete overview of your finances</p>
        </div>

        {/* 1. Overview Summary Section - KPI Cards */}
        <section>
          <h2 className="text-xl font-semibold mb-4 text-foreground">Overview Summary</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <KPICard
              label="Monthly Income"
              value={summary.totalIncome.monthly}
              icon={Wallet}
              colorScheme="green"
              isCompact
            />
            <KPICard
              label="Monthly Expenses"
              value={summary.totalExpenses.monthly}
              icon={TrendingDown}
              colorScheme="red"
              isCompact
            />
            <KPICard
              label="Total Investments"
              value={totalInvestments}
              icon={TrendingUp}
              colorScheme="blue"
              isCompact
            />
            <KPICard
              label="Total Savings"
              value={totalSavings}
              icon={PiggyBank}
              colorScheme="green"
              isCompact
            />
            <KPICard
              label="Total SIP Value"
              value={totalSIPValue}
              icon={Target}
              colorScheme="purple"
              isCompact
            />
            <KPICard
              label="Net Balance"
              value={summary.netBalance}
              icon={DollarSign}
              colorScheme={summary.netBalance > 0 ? "green" : "red"}
              isCompact
            />
            <KPICard
              label="Investment Rate"
              value={formatPercentage(summary.investmentPercentage)}
              icon={Percent}
              colorScheme="blue"
            />
            <KPICard
              label="Spending Rate"
              value={formatPercentage(summary.spendingPercentage)}
              icon={Percent}
              colorScheme={summary.spendingPercentage > 70 ? "red" : "green"}
            />
          </div>
        </section>

        {/* 2. Expense Breakdown Section */}
        <section>
          <h2 className="text-xl font-semibold mb-4 text-foreground">Expense Breakdown</h2>

          {/* Highlight Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-5 rounded-xl bg-white/10 backdrop-blur-xl border border-red-500/30 shadow-2xl"
            >
              <div className="flex items-center gap-2 mb-2">
                <AlertCircle className="w-5 h-5 text-red-500" />
                <span className="text-sm font-medium text-red-500">Money Wasted</span>
              </div>
              <p className="text-2xl font-bold text-foreground">{formatCompact(moneyWasted)}</p>
              <p className="text-xs text-muted-foreground mt-1">Non-essential expenses</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="p-5 rounded-xl bg-white/10 backdrop-blur-xl border border-blue-500/30 shadow-2xl"
            >
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-5 h-5 text-blue-500" />
                <span className="text-sm font-medium text-blue-500">Top Category</span>
              </div>
              <p className="text-2xl font-bold text-foreground">{expensesByCategory[0]?.category || 'N/A'}</p>
              <p className="text-xs text-muted-foreground mt-1">
                {formatCompact(expensesByCategory[0]?.amount || 0)} ({formatPercentage(expensesByCategory[0]?.percentage || 0)})
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="p-5 rounded-xl bg-white/10 backdrop-blur-xl border border-purple-500/30 shadow-2xl"
            >
              <div className="flex items-center gap-2 mb-2">
                <Calendar className="w-5 h-5 text-purple-500" />
                <span className="text-sm font-medium text-purple-500">Highest Month</span>
              </div>
              <p className="text-2xl font-bold text-foreground">January</p>
              <p className="text-xs text-muted-foreground mt-1">{formatCompact(54700)} spent</p>
            </motion.div>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Pie Chart */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-6 rounded-xl bg-white/10 backdrop-blur-xl border border-white/20 shadow-2xl"
            >
              <h3 className="font-semibold text-foreground mb-4">Category Distribution</h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={expensesByCategory}
                    dataKey="amount"
                    nameKey="category"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    label={(entry) => `${entry.category}: ${formatPercentage(entry.percentage)}`}
                  >
                    {expensesByCategory.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: any) => formatCurrency(value)}
                    contentStyle={{
                      background: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: 8
                    }}
                    labelStyle={{ color: "#ffffff" }}
                    itemStyle={{ color: "#ffffff" }}
                  />
                  <Legend
                    verticalAlign="bottom"
                    height={36}
                    formatter={(value) => <span style={{ fontSize: '12px' }}>{value}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            </motion.div>

            {/* Daily Trend */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="p-6 rounded-xl bg-white/10 backdrop-blur-xl border border-white/20 shadow-2xl"
            >
              <h3 className="font-semibold text-foreground mb-4">Daily Spending Trend</h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={dailyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis
                    dataKey="day"
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={11}
                    interval={0}
                    angle={-45}
                    textAnchor="end"
                    height={60}
                    tick={{ fontSize: 10 }}
                  />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <Tooltip
                    formatter={(value: any) => formatCurrency(value)}
                    contentStyle={{
                      background: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: 8
                    }}
                    labelStyle={{ color: "#ffffff" }}
                    itemStyle={{ color: "#ffffff" }}
                  />
                  <Line
                    type="monotone"
                    dataKey="expenses"
                    stroke="#EF4444"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </motion.div>
          </div>
        </section>

        {/* 3. Income vs Expense Analysis */}
        <section>
          <h2 className="text-xl font-semibold mb-4 text-foreground">Income vs Expense Analysis</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-6 rounded-xl bg-white/10 backdrop-blur-xl border border-white/20 shadow-2xl"
            >
              <h3 className="font-semibold text-foreground mb-4">Monthly Comparison</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <Tooltip
                    formatter={(value: any) => formatCurrency(value)}
                    contentStyle={{
                      background: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: 8
                    }}
                    labelStyle={{ color: "#ffffff" }}
                    itemStyle={{ color: "#ffffff" }}
                  />
                  <Legend />
                  <Bar dataKey="income" fill="#10B981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="expenses" fill="#EF4444" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="savings" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="p-6 rounded-xl bg-white/10 backdrop-blur-xl border border-white/20 shadow-2xl"
            >
              <h3 className="font-semibold text-foreground mb-4">Trend Over Time</h3>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={monthlyData}>
                  <defs>
                    <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorExpenses" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#EF4444" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <Tooltip
                    formatter={(value: any) => formatCurrency(value)}
                    contentStyle={{
                      background: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: 8
                    }}
                    labelStyle={{ color: "#ffffff" }}
                    itemStyle={{ color: "#ffffff" }}
                  />
                  <Legend />
                  <Area
                    type="monotone"
                    dataKey="income"
                    stroke="#10B981"
                    fillOpacity={1}
                    fill="url(#colorIncome)"
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="expenses"
                    stroke="#EF4444"
                    fillOpacity={1}
                    fill="url(#colorExpenses)"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </motion.div>
          </div>
        </section>

        {/* 4. Investment & SIP Tracking */}
        <section>
          <h2 className="text-xl font-semibold mb-4 text-foreground">Investment & SIP Tracking</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-6 rounded-xl bg-white/10 backdrop-blur-xl border border-white/20 shadow-2xl"
            >
              <h3 className="font-semibold text-foreground mb-4">Asset Allocation</h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={investmentAllocation}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    label={(entry) => `${entry.name}: ${formatCompact(entry.value)}`}
                  >
                    {investmentAllocation.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: any) => formatCurrency(value)}
                    contentStyle={{
                      background: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: 8
                    }}
                    labelStyle={{ color: "#ffffff" }}
                    itemStyle={{ color: "#ffffff" }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="p-6 rounded-xl bg-white/10 backdrop-blur-xl border border-white/20 shadow-2xl"
            >
              <h3 className="font-semibold text-foreground mb-4">SIP Details</h3>
              <div className="space-y-4">
                {sips.map((sip) => {
                  const returns = ((sip.currentValue - sip.totalInvested) / sip.totalInvested) * 100;
                  return (
                    <div key={sip.id} className="p-4 rounded-lg bg-muted/50">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="font-medium text-foreground">{sip.name}</p>
                          <p className="text-xs text-muted-foreground">₹{sip.monthlyAmount.toLocaleString('en-IN')}/month</p>
                        </div>
                        <span className={`text-sm font-semibold ${returns > 0 ? 'text-green-500' : 'text-red-500'}`}>
                          {returns > 0 ? '+' : ''}{formatPercentage(returns)}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Invested: {formatCompact(sip.totalInvested)}</span>
                        <span className="text-foreground font-medium">Current: {formatCompact(sip.currentValue)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </div>
        </section>

        {/* 5. Savings & Funding Goals */}
        <section>
          <h2 className="text-xl font-semibold mb-4 text-foreground">Savings & Funding Goals</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {savingsGoals.map((goal) => {
              const progress = (goal.currentAmount / goal.targetAmount) * 100;
              const GoalIcon = goalIcons[goal.category];
              const remaining = goal.targetAmount - goal.currentAmount;

              return (
                <motion.div
                  key={goal.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-6 rounded-xl bg-white/10 backdrop-blur-xl border border-white/20 shadow-2xl hover:bg-white/15 hover:shadow-[0_0_30px_rgba(255,255,255,0.1)] transition-all"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                        <GoalIcon className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-foreground">{goal.name}</h3>
                        <p className="text-xs text-muted-foreground">
                          Target: {formatCompact(goal.targetAmount)}
                        </p>
                      </div>
                    </div>
                    <span className="text-sm font-semibold text-primary">{formatPercentage(progress)}</span>
                  </div>

                  <Progress value={progress} className="h-2 mb-3" />

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground text-xs">Current</p>
                      <p className="font-semibold text-foreground">{formatCompact(goal.currentAmount)}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground text-xs">Remaining</p>
                      <p className="font-semibold text-foreground">{formatCompact(remaining)}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground text-xs">Monthly</p>
                      <p className="font-semibold text-foreground">{formatCompact(goal.monthlyContribution)}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground text-xs">Deadline</p>
                      <p className="font-semibold text-foreground">
                        {goal.deadline.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}
                      </p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* 6. Insights Section */}
        <section>
          <h2 className="text-xl font-semibold mb-4 text-foreground">AI-Powered Insights</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {insights.map((insight) => {
              const iconMap: Record<string, any> = {
                'alert-triangle': AlertCircle,
                'check-circle': CheckCircle,
                'info': Info,
                'alert-circle': AlertCircle,
              };
              const Icon = iconMap[insight.icon] || Lightbulb;

              const colorMap = {
                warning: { bg: 'bg-white/10 backdrop-blur-xl shadow-2xl', border: 'border-red-500/30', icon: 'text-red-500' },
                success: { bg: 'bg-white/10 backdrop-blur-xl shadow-2xl', border: 'border-green-500/30', icon: 'text-green-500' },
                info: { bg: 'bg-white/10 backdrop-blur-xl shadow-2xl', border: 'border-blue-500/30', icon: 'text-blue-500' },
                tip: { bg: 'bg-white/10 backdrop-blur-xl shadow-2xl', border: 'border-purple-500/30', icon: 'text-purple-500' },
              };
              const colors = colorMap[insight.type];

              return (
                <motion.div
                  key={insight.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={`p-5 rounded-xl border ${colors.border} ${colors.bg}`}
                >
                  <div className="flex items-start gap-3">
                    <Icon className={`w-5 h-5 ${colors.icon} mt-0.5 flex-shrink-0`} />
                    <p className="text-sm text-foreground">{insight.message}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </section>
      </div>
    </AppLayout>
  );
}
