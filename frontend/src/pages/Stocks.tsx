import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Star, TrendingUp, TrendingDown, Search, BrainCircuit, Activity, ShieldAlert, Target, Zap } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area } from "recharts";
import { Input } from "@/components/ui/input";
import AppLayout from "@/components/AppLayout";

const niftyData = [
  { time: "09:15", price: 25300 },
  { time: "10:00", price: 25350 },
  { time: "11:00", price: 25280 },
  { time: "12:00", price: 25420 },
  { time: "13:00", price: 25454 },
  { time: "14:00", price: 25400 },
  { time: "15:30", price: 25454 },
];

const aiInsights = {
  trend: "Bearish (Short-term)",
  momentum: "Weak with declining volume",
  support: "25,200",
  resistance: "25,650",
  outlook: "Index may test support near 25,200. A rebound is possible if buying interest increases.",
  risk: "Medium",
  summary: "Market showing short-term weakness with potential consolidation.",
  probabilities: {
    upside: 42,
    downside: 58
  }
};

const marketData = [
  { symbol: "AAPL", name: "Apple Inc.", price: 198.45, change: 2.34, pct: 1.19, data: [180, 185, 182, 190, 195, 193, 198] },
  { symbol: "GOOGL", name: "Alphabet Inc.", price: 175.23, change: -1.12, pct: -0.64, data: [178, 176, 174, 172, 175, 174, 175] },
  { symbol: "MSFT", name: "Microsoft Corp.", price: 442.57, change: 5.67, pct: 1.30, data: [420, 425, 430, 435, 438, 440, 442] },
  { symbol: "AMZN", name: "Amazon.com Inc.", price: 205.89, change: 3.21, pct: 1.58, data: [195, 198, 200, 202, 201, 204, 205] },
  { symbol: "TSLA", name: "Tesla Inc.", price: 248.33, change: -4.56, pct: -1.80, data: [260, 255, 252, 250, 253, 249, 248] },
  { symbol: "NVDA", name: "NVIDIA Corp.", price: 875.42, change: 12.34, pct: 1.43, data: [840, 850, 855, 860, 865, 870, 875] },
  { symbol: "META", name: "Meta Platforms", price: 520.15, change: 8.90, pct: 1.74, data: [500, 505, 510, 508, 515, 518, 520] },
  { symbol: "NFLX", name: "Netflix Inc.", price: 685.20, change: -2.30, pct: -0.33, data: [690, 688, 686, 687, 685, 686, 685] },
];

export default function Stocks() {
  const [search, setSearch] = useState("");
  const [watchlist, setWatchlist] = useState<string[]>(["AAPL", "NVDA", "MSFT"]);
  const [tab, setTab] = useState<"market" | "watchlist">("market");
  const [niftyPrices, setNiftyPrices] = useState<any[]>(niftyData);
  const [currentNifty, setCurrentNifty] = useState({ price: 25454.00, change: -1.41 });
  const [isLoading, setIsLoading] = useState(false);

  const [selectedPeriod, setSelectedPeriod] = useState("1D");

  useEffect(() => {
    const fetchNiftyData = async () => {
      setIsLoading(true);
      try {
        // Map display period to API period
        const periodMap: { [key: string]: string } = {
          "1D": "1d",
          "1W": "5d",
          "1M": "1mo",
          "ALL": "max"
        };
        const apiPeriod = periodMap[selectedPeriod] || "1d";

        const response = await fetch(`https://military-jobye-haiqstudios-14f59639.koyeb.app/stock?symbol=^NSEI&res=num&period=${apiPeriod}`);
        if (!response.ok) throw new Error("API response not ok");
        const data = await response.json();

        if (data && data.price) {
          setCurrentNifty({
            price: data.price,
            change: data.change_percent || -1.41
          });

          if (data.history && Array.isArray(data.history)) {
            const formattedHistory = data.history.map((item: any, idx: number) => ({
              time: item.time || idx.toString(),
              price: item.price
            }));
            setNiftyPrices(formattedHistory);
          } else if (data.data && Array.isArray(data.data)) {
            const formattedData = data.data.map((item: any, idx: number) => ({
              time: item.time || idx.toString(),
              price: typeof item === 'number' ? item : item.price
            }));
            setNiftyPrices(formattedData);
          }
        }
      } catch (error) {
        console.error("Error fetching NIFTY data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchNiftyData();
    const interval = setInterval(fetchNiftyData, 60000); // Update every minute
    return () => clearInterval(interval);
  }, [selectedPeriod]);

  const toggleWatchlist = (symbol: string) => {
    setWatchlist((prev) => (prev.includes(symbol) ? prev.filter((s) => s !== symbol) : [...prev, symbol]));
  };

  const stocks = tab === "watchlist" ? marketData.filter((s) => watchlist.includes(s.symbol)) : marketData;
  const filtered = stocks.filter(
    (s) => s.symbol.toLowerCase().includes(search.toLowerCase()) || s.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AppLayout>
      <div className="space-y-6">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold font-display text-foreground tracking-tight">Stocks & Markets</h1>
            <p className="text-muted-foreground">Monitor the global markets and your personal watchlist.</p>
          </div>
        </header>

        {/* NIFTY 50 & AI Insights Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* NIFTY Graph Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="lg:col-span-2 relative overflow-hidden rounded-3xl border border-white/20 bg-white/5 backdrop-blur-xl p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between mb-8">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-primary/20 text-primary uppercase tracking-wider">Index</span>
                  <h2 className="text-xl font-bold text-foreground">NIFTY 50</h2>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-bold text-foreground tracking-tighter">
                    {currentNifty.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                  <span className={`text-sm font-medium flex items-center gap-0.5 ${currentNifty.change >= 0 ? "text-primary" : "text-destructive"}`}>
                    {currentNifty.change >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                    {currentNifty.change > 0 ? "+" : ""}{currentNifty.change}%
                  </span>
                </div>
              </div>
              <div className="flex gap-2">
                {["1D", "1W", "1M", "ALL"].map((period) => (
                  <button
                    key={period}
                    onClick={() => setSelectedPeriod(period)}
                    className={`px-3 py-1 rounded-full text-[10px] font-bold transition-all ${selectedPeriod === period
                        ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20"
                        : "bg-white/5 text-muted-foreground hover:bg-white/10"
                      }`}
                  >
                    {period}
                  </button>
                ))}
              </div>
            </div>

            <div className="h-[250px] w-full mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={niftyPrices}>
                  <defs>
                    <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <YAxis hide domain={['auto', 'auto']} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "rgba(23, 23, 23, 0.8)",
                      borderRadius: "12px",
                      border: "1px solid rgba(255, 255, 255, 0.1)",
                      backdropFilter: "blur(8px)",
                      color: "white"
                    }}
                    itemStyle={{ color: "white" }}
                    formatter={(value: any) => [value.toLocaleString(undefined, { minimumFractionDigits: 2 }), "Price"]}
                  />
                  <Area
                    type="monotone"
                    dataKey="price"
                    stroke="hsl(var(--primary))"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#colorPrice)"
                    animationDuration={1500}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* AI Insights Panel */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="rounded-3xl border border-white/20 bg-white/5 backdrop-blur-xl p-6 shadow-2xl flex flex-col"
          >
            <div className="flex items-center gap-2 mb-6">
              <div className="p-2 rounded-xl bg-primary/20 text-primary">
                <BrainCircuit className="w-5 h-5" />
              </div>
              <h2 className="text-xl font-bold text-foreground">AI Insights</h2>
            </div>

            <div className="space-y-5 flex-1">
              <div className="flex items-center justify-between p-3 rounded-2xl bg-white/5 border border-white/5">
                <div className="flex items-center gap-3">
                  <Activity className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm font-medium text-muted-foreground">Trend</span>
                </div>
                <span className="text-sm font-bold text-destructive">{aiInsights.trend}</span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-2xl bg-white/5 border border-white/5">
                  <div className="flex items-center gap-2 mb-1">
                    <ShieldAlert className="w-3.5 h-3.5 text-blue-400" />
                    <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Support</span>
                  </div>
                  <span className="text-sm font-bold text-foreground">{aiInsights.support}</span>
                </div>
                <div className="p-3 rounded-2xl bg-white/5 border border-white/5">
                  <div className="flex items-center gap-2 mb-1">
                    <Target className="w-3.5 h-3.5 text-orange-400" />
                    <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Resistance</span>
                  </div>
                  <span className="text-sm font-bold text-foreground">{aiInsights.resistance}</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-primary/5 border border-primary/10">
                <div className="flex items-center gap-2 mb-2 text-primary">
                  <Zap className="w-4 h-4" />
                  <span className="text-xs font-bold uppercase tracking-wider">Analyst Outlook</span>
                </div>
                <p className="text-sm leading-relaxed text-foreground/80 italic">
                  "{aiInsights.outlook}"
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                  <span>Probability</span>
                </div>
                <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden flex">
                  <div
                    className="h-full bg-primary transition-all duration-1000"
                    style={{ width: `${aiInsights.probabilities.upside}%` }}
                  />
                  <div
                    className="h-full bg-destructive transition-all duration-1000"
                    style={{ width: `${aiInsights.probabilities.downside}%` }}
                  />
                </div>
                <div className="flex justify-between text-[10px] font-medium text-muted-foreground mt-1">
                  <span className="text-primary">Upside {aiInsights.probabilities.upside}%</span>
                  <span className="text-destructive">Downside {aiInsights.probabilities.downside}%</span>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-white/5">
              <p className="text-[10px] text-muted-foreground text-center">
                Insights generated by AI Technical Analyst • {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </motion.div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between pt-4">
          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search stocks..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 bg-white/5 border-white/10 h-10 rounded-xl"
            />
          </div>
          <div className="flex p-1 bg-white/5 rounded-xl border border-white/5">
            {(["market", "watchlist"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-6 py-1.5 rounded-lg text-xs font-bold capitalize transition-all ${tab === t
                  ? "bg-white shadow-sm text-background"
                  : "text-muted-foreground hover:text-foreground"
                  }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((stock, i) => (
            <motion.div
              key={stock.symbol}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.04 }}
              className="group p-5 rounded-2xl border border-white/10 bg-white/5 hover:bg-white/10 transition-all cursor-pointer overflow-hidden relative"
            >
              <div className="absolute top-0 right-0 p-4 transform translate-x-2 -translate-y-2 group-hover:translate-x-0 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all">
                <button onClick={() => toggleWatchlist(stock.symbol)}>
                  <Star
                    className={`w-5 h-5 transition-colors ${watchlist.includes(stock.symbol) ? "text-chart-4 fill-chart-4" : "text-muted-foreground"
                      }`}
                  />
                </button>
              </div>

              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-lg ${stock.change >= 0 ? "bg-primary/10 text-primary" : "bg-destructive/10 text-destructive"
                  }`}>
                  {stock.symbol[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-col">
                    <span className="font-bold text-foreground tracking-tight">{stock.symbol}</span>
                    <span className="text-xs text-muted-foreground truncate">{stock.name}</span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-foreground text-lg">${stock.price.toFixed(2)}</p>
                  <div className={`flex items-center justify-end gap-1 text-[10px] font-bold ${stock.change >= 0 ? "text-primary" : "text-destructive"}`}>
                    {stock.change >= 0 ? "+" : ""}{stock.pct.toFixed(2)}%
                  </div>
                </div>
              </div>

              <div className="mt-4 h-[40px] w-full opacity-50 group-hover:opacity-100 transition-opacity">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={stock.data.map((v, j) => ({ v, i: j }))}>
                    <Line
                      type="monotone"
                      dataKey="v"
                      stroke={stock.change >= 0 ? "hsl(152, 100%, 41%)" : "hsl(0, 84%, 60%)"}
                      strokeWidth={2}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </AppLayout>
  );
}
