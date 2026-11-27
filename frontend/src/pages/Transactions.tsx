import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
    ArrowUpCircle, ArrowDownCircle, Filter, SortDesc,
    Search, CreditCard, Smartphone, Zap, Wifi, Car,
    ShoppingCart, Repeat2, QrCode, TrendingUp, TrendingDown, Activity
} from "lucide-react";
import AppLayout from "@/components/AppLayout";
import { formatCurrency } from "@/utils/formatters";

// ─── Types ───────────────────────────────────────────────────────────────────
interface Transaction {
    id: number;
    type: "CREDIT" | "DEBIT";
    amount: number;
    description: string;
    category: string;
    payment_method: string;
    status: "SUCCESS" | "PENDING" | "FAILED";
    created_at: string;
    from_bank_name?: string;
    to_bank_name?: string;
}

// ─── Mock data (shown when backend is offline) ────────────────────────────────
const mockTransactions: Transaction[] = [
    { id: 1, type: "CREDIT", amount: 85000, description: "Salary - February 2026", category: "Salary", payment_method: "Bank Transfer", status: "SUCCESS", created_at: new Date(Date.now() - 1 * 86400000).toISOString() },
    { id: 2, type: "DEBIT", amount: 1499, description: "Airtel Postpaid Bill", category: "Postpaid Mobile", payment_method: "Razorpay", status: "SUCCESS", created_at: new Date(Date.now() - 2 * 86400000).toISOString() },
    { id: 3, type: "DEBIT", amount: 2200, description: "BESCOM Electricity Bill", category: "Electricity", payment_method: "Razorpay", status: "SUCCESS", created_at: new Date(Date.now() - 3 * 86400000).toISOString() },
    { id: 4, type: "CREDIT", amount: 5000, description: "Received from Rahul via QR", category: "UPI", payment_method: "QR Code", status: "SUCCESS", created_at: new Date(Date.now() - 4 * 86400000).toISOString() },
    { id: 5, type: "DEBIT", amount: 12000, description: "Self Transfer to HDFC account", category: "Self Transfer", payment_method: "Bank Transfer", status: "SUCCESS", created_at: new Date(Date.now() - 5 * 86400000).toISOString() },
    { id: 6, type: "DEBIT", amount: 799, description: "Tata Sky DTH Recharge", category: "DTH / Cable TV", payment_method: "Razorpay", status: "SUCCESS", created_at: new Date(Date.now() - 6 * 86400000).toISOString() },
    { id: 7, type: "CREDIT", amount: 12000, description: "Self Transfer from SBI account", category: "Self Transfer", payment_method: "Bank Transfer", status: "SUCCESS", created_at: new Date(Date.now() - 5 * 86400000).toISOString() },
    { id: 8, type: "DEBIT", amount: 400, description: "FASTag Recharge - NH48", category: "FASTag", payment_method: "Razorpay", status: "SUCCESS", created_at: new Date(Date.now() - 7 * 86400000).toISOString() },
    { id: 9, type: "DEBIT", amount: 560, description: "Google Play - App Purchases", category: "Google Play", payment_method: "Razorpay", status: "SUCCESS", created_at: new Date(Date.now() - 8 * 86400000).toISOString() },
    { id: 10, type: "DEBIT", amount: 3500, description: "Indraprastha Gas Bill", category: "Gas Booking", payment_method: "Razorpay", status: "SUCCESS", created_at: new Date(Date.now() - 9 * 86400000).toISOString() },
    { id: 11, type: "DEBIT", amount: 299, description: "Mobile Recharge - Jio", category: "Mobile Recharge", payment_method: "Razorpay", status: "SUCCESS", created_at: new Date(Date.now() - 10 * 86400000).toISOString() },
    { id: 12, type: "DEBIT", amount: 1200, description: "ACT Broadband Bill", category: "Broadband / Landline", payment_method: "Razorpay", status: "SUCCESS", created_at: new Date(Date.now() - 11 * 86400000).toISOString() },
    { id: 13, type: "CREDIT", amount: 2000, description: "Cashback - HDFC Credit Card", category: "Credit Cards", payment_method: "Bank Transfer", status: "SUCCESS", created_at: new Date(Date.now() - 12 * 86400000).toISOString() },
    { id: 14, type: "DEBIT", amount: 15000, description: "HDFC Credit Card Bill", category: "Credit Cards", payment_method: "Razorpay", status: "SUCCESS", created_at: new Date(Date.now() - 13 * 86400000).toISOString() },
    { id: 15, type: "DEBIT", amount: 399, description: "Mobile Recharge - Vi Prepaid", category: "Mobile Recharge", payment_method: "Razorpay", status: "PENDING", created_at: new Date(Date.now() - 14 * 86400000).toISOString() },
];

// ─── Category icon map ────────────────────────────────────────────────────────
const categoryIcons: Record<string, any> = {
    "Salary": TrendingUp,
    "Mobile Recharge": Smartphone,
    "Electricity": Zap,
    "DTH / Cable TV": Activity,
    "FASTag": Car,
    "Google Play": ShoppingCart,
    "Credit Cards": CreditCard,
    "Gas Booking": Activity,
    "Broadband / Landline": Wifi,
    "Postpaid Mobile": Smartphone,
    "Self Transfer": Repeat2,
    "UPI": QrCode,
};

// ─── Status pill colors ───────────────────────────────────────────────────────
const statusColors: Record<string, string> = {
    SUCCESS: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    PENDING: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    FAILED: "bg-red-500/10 text-red-400 border-red-500/20",
};

export default function Transactions() {
    const [transactions, setTransactions] = useState<Transaction[]>(mockTransactions);
    const [filter, setFilter] = useState<"ALL" | "CREDIT" | "DEBIT">("ALL");
    const [search, setSearch] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("ALL");
    const [sortOrder] = useState<"desc" | "asc">("desc");

    // Derived categories from transactions
    const categories = ["ALL", ...Array.from(new Set(transactions.map(t => t.category)))];

    // Filtered + sorted transactions
    const filtered = transactions
        .filter(t => {
            if (filter !== "ALL" && t.type !== filter) return false;
            if (categoryFilter !== "ALL" && t.category !== categoryFilter) return false;
            if (search && !t.description.toLowerCase().includes(search.toLowerCase()) &&
                !t.category.toLowerCase().includes(search.toLowerCase())) return false;
            return true;
        })
        .sort((a, b) => {
            const dateA = new Date(a.created_at).getTime();
            const dateB = new Date(b.created_at).getTime();
            return sortOrder === "desc" ? dateB - dateA : dateA - dateB;
        });

    // Summary stats
    const totalCredits = transactions.filter(t => t.type === "CREDIT").reduce((s, t) => s + t.amount, 0);
    const totalDebits = transactions.filter(t => t.type === "DEBIT").reduce((s, t) => s + t.amount, 0);
    const netFlow = totalCredits - totalDebits;

    return (
        <AppLayout>
            <div className="space-y-6">
                {/* Header */}
                <div>
                    <h1 className="text-3xl font-bold font-display text-foreground">Transaction History</h1>
                    <p className="text-muted-foreground">A complete log of all your financial activity.</p>
                </div>

                {/* Summary Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {[
                        { label: "Total Credits", value: totalCredits, icon: ArrowUpCircle, color: "text-emerald-400", bg: "border-emerald-500/20 bg-emerald-500/5" },
                        { label: "Total Debits", value: totalDebits, icon: ArrowDownCircle, color: "text-red-400", bg: "border-red-500/20 bg-red-500/5" },
                        { label: "Net Flow", value: netFlow, icon: netFlow >= 0 ? TrendingUp : TrendingDown, color: netFlow >= 0 ? "text-blue-400" : "text-orange-400", bg: "border-blue-500/20 bg-blue-500/5" },
                    ].map((card, i) => (
                        <motion.div
                            key={card.label}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.07 }}
                            className={`p-5 rounded-2xl border backdrop-blur-xl bg-white/5 ${card.bg} flex items-center gap-4`}
                        >
                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center bg-white/10`}>
                                <card.icon className={`w-6 h-6 ${card.color}`} />
                            </div>
                            <div>
                                <p className="text-xs text-muted-foreground">{card.label}</p>
                                <p className={`text-xl font-bold ${card.color}`}>{formatCurrency(Math.abs(card.value))}</p>
                            </div>
                        </motion.div>
                    ))}
                </div>

                {/* Filters Bar */}
                <div className="p-4 rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10 space-y-3">
                    {/* Search + Sort icon */}
                    <div className="flex gap-3">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <input
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                placeholder="Search transactions…"
                                className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-white/8 border border-white/10 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50"
                            />
                        </div>
                        <div className="flex items-center gap-1 px-3 py-2 rounded-xl bg-white/8 border border-white/10 text-muted-foreground text-sm">
                            <SortDesc className="w-4 h-4" />
                            <span>Latest</span>
                        </div>
                    </div>

                    {/* Type Filter */}
                    <div className="flex items-center gap-2 flex-wrap">
                        <Filter className="w-4 h-4 text-muted-foreground" />
                        {(["ALL", "CREDIT", "DEBIT"] as const).map(f => (
                            <button
                                key={f}
                                onClick={() => setFilter(f)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${filter === f
                                        ? f === "CREDIT" ? "bg-emerald-500 text-white" : f === "DEBIT" ? "bg-red-500 text-white" : "bg-primary text-primary-foreground"
                                        : "text-muted-foreground hover:text-foreground bg-white/5 hover:bg-white/10"
                                    }`}
                            >
                                {f}
                            </button>
                        ))}
                        <span className="mx-1 text-white/20">|</span>
                        <select
                            value={categoryFilter}
                            onChange={e => setCategoryFilter(e.target.value)}
                            className="px-3 py-1.5 rounded-lg text-xs bg-white/5 border border-white/10 text-muted-foreground focus:outline-none focus:border-primary/50"
                        >
                            {categories.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                    </div>
                </div>

                {/* Transaction list */}
                <div className="space-y-2">
                    <p className="text-sm text-muted-foreground">{filtered.length} transaction{filtered.length !== 1 ? 's' : ''}</p>

                    <div className="max-h-[600px] overflow-y-auto pr-1 space-y-2 scrollbar-thin">
                        {filtered.length === 0 ? (
                            <div className="text-center py-16 text-muted-foreground">
                                <Activity className="w-10 h-10 mx-auto mb-3 opacity-30" />
                                <p>No transactions found</p>
                            </div>
                        ) : (
                            filtered.map((tx, i) => {
                                const Icon = categoryIcons[tx.category] || Activity;
                                const isCredit = tx.type === "CREDIT";
                                const date = new Date(tx.created_at);

                                return (
                                    <motion.div
                                        key={tx.id}
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: i * 0.02 }}
                                        className="flex items-center gap-4 p-4 rounded-xl bg-white/5 backdrop-blur-sm border border-white/8 hover:bg-white/10 hover:border-white/15 transition-all group"
                                    >
                                        {/* Icon */}
                                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${isCredit ? "bg-emerald-500/10" : "bg-red-500/10"
                                            }`}>
                                            <Icon className={`w-5 h-5 ${isCredit ? "text-emerald-400" : "text-red-400"}`} />
                                        </div>

                                        {/* Details */}
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-medium text-foreground truncate">{tx.description}</p>
                                            <div className="flex items-center gap-2 mt-0.5">
                                                <span className="text-xs text-muted-foreground">
                                                    {date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                                                </span>
                                                <span className="text-white/20">·</span>
                                                <span className="text-xs text-muted-foreground">{tx.payment_method}</span>
                                                <span className="text-white/20">·</span>
                                                <span className="text-xs text-muted-foreground">{tx.category}</span>
                                            </div>
                                        </div>

                                        {/* Right side */}
                                        <div className="flex flex-col items-end gap-1">
                                            <span className={`text-sm font-bold ${isCredit ? "text-emerald-400" : "text-red-400"}`}>
                                                {isCredit ? "+" : "-"}{formatCurrency(tx.amount)}
                                            </span>
                                            <span className={`text-xs px-2 py-0.5 rounded-full border ${statusColors[tx.status]}`}>
                                                {tx.status}
                                            </span>
                                        </div>
                                    </motion.div>
                                );
                            })
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
