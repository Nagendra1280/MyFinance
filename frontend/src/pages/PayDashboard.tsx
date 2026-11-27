import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Smartphone, Zap, Tv, Car, Gamepad2, CreditCard,
    Flame, Wifi, PhoneCall, Building2, Plus, ArrowLeftRight,
    QrCode, X, CheckCircle2, AlertCircle, RefreshCw
} from "lucide-react";
import AppLayout from "@/components/AppLayout";
import { formatCurrency } from "@/utils/formatters";

// ─── Types ─────────────────────────────────────────────────────────────────
interface BankAccount {
    id: number;
    bank_name: string;
    account_number_last4: string;
    ifsc_code: string;
    account_holder_name: string;
    balance: number;
    is_primary: boolean;
}

// ─── Mock Data ─────────────────────────────────────────────────────────────
const mockAccounts: BankAccount[] = [
    { id: 1, bank_name: "State Bank of India", account_number_last4: "4521", ifsc_code: "SBIN0001234", account_holder_name: "Nagen Kumar", balance: 125430.50, is_primary: true },
    { id: 2, bank_name: "HDFC Bank", account_number_last4: "8823", ifsc_code: "HDFC0002345", account_holder_name: "Nagen Kumar", balance: 67892.00, is_primary: false },
];

const mockCibil = { score: 742, rating: "Good", color: "#3B82F6", description: "Good credit score. Most loan applications will be approved." };
const mockLoanInsight = {
    loanEligibility: 1200000, suggestedEMI: 28000, riskPercentage: 22,
    recommendation: "✅ Good profile. You qualify for personal loans and car loans at competitive rates.",
    loanTypes: [
        { type: "Personal Loan", rate: "10.5%", maxAmount: 360000 },
        { type: "Home Loan", rate: "8.5%", maxAmount: 2400000 },
        { type: "Car Loan", rate: "9%", maxAmount: 600000 },
    ]
};
const mockQR = {
    upiId: "nagen.kumar1234@myfinance", userName: "Nagen Kumar",
    qrDataUrl: null,
};
const mockTransactions = [
    { id: 1, type: "CREDIT", amount: 85000, description: "Salary - Feb 2026", category: "Salary", created_at: new Date(Date.now() - 86400000).toISOString() },
    { id: 2, type: "DEBIT", amount: 1499, description: "Airtel Postpaid", category: "Postpaid Mobile", created_at: new Date(Date.now() - 2 * 86400000).toISOString() },
    { id: 3, type: "DEBIT", amount: 2200, description: "BESCOM Electricity", category: "Electricity", created_at: new Date(Date.now() - 3 * 86400000).toISOString() },
    { id: 4, type: "CREDIT", amount: 5000, description: "Received via QR", category: "UPI", created_at: new Date(Date.now() - 4 * 86400000).toISOString() },
    { id: 5, type: "DEBIT", amount: 799, description: "Tata Sky DTH", category: "DTH / Cable TV", created_at: new Date(Date.now() - 5 * 86400000).toISOString() },
];

// ─── Payment Categories ─────────────────────────────────────────────────────
const payCategories = [
    { id: "mobile", label: "Mobile Recharge", icon: Smartphone, color: "from-violet-500 to-purple-600", hint: "Enter mobile number" },
    { id: "electricity", label: "Electricity", icon: Zap, color: "from-yellow-500 to-orange-500", hint: "Enter BESCOM / consumer ID" },
    { id: "dth", label: "DTH / Cable TV", icon: Tv, color: "from-blue-500 to-cyan-500", hint: "Enter subscriber ID" },
    { id: "fastag", label: "FASTag", icon: Car, color: "from-green-500 to-emerald-500", hint: "Enter vehicle number" },
    { id: "gplay", label: "Google Play", icon: Gamepad2, color: "from-teal-500 to-green-600", hint: "Enter email ID" },
    { id: "creditcard", label: "Credit Cards", icon: CreditCard, color: "from-slate-500 to-gray-600", hint: "Enter card last 4 digits" },
    { id: "gas", label: "Gas Booking", icon: Flame, color: "from-orange-500 to-red-500", hint: "Enter consumer number" },
    { id: "broadband", label: "Broadband", icon: Wifi, color: "from-cyan-500 to-blue-600", hint: "Enter account ID" },
    { id: "postpaid", label: "Postpaid Mobile", icon: PhoneCall, color: "from-pink-500 to-rose-600", hint: "Enter mobile number" },
];

// ─── Bank Card Colors ───────────────────────────────────────────────────────
const bankCardColors = [
    "from-blue-600 to-indigo-700",
    "from-emerald-600 to-teal-700",
    "from-purple-600 to-pink-700",
    "from-orange-500 to-red-600",
];

function getBankInitials(name: string) { return name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase(); }

function CIBILGauge({ score }: { score: number }) {
    const pct = ((score - 300) / 600) * 100;
    const color = score >= 750 ? "#10B981" : score >= 700 ? "#3B82F6" : score >= 650 ? "#F59E0B" : "#EF4444";
    const rating = score >= 750 ? "Excellent" : score >= 700 ? "Good" : score >= 650 ? "Fair" : "Poor";
    return (
        <div className="flex flex-col items-center gap-2">
            <div className="relative w-28 h-28">
                <svg viewBox="0 0 100 60" className="w-full">
                    <path d="M10 55 A40 40 0 0 1 90 55" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="10" strokeLinecap="round" />
                    <path d="M10 55 A40 40 0 0 1 90 55" fill="none" stroke={color} strokeWidth="10" strokeLinecap="round"
                        strokeDasharray={`${pct * 1.257} 200`} />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-end pb-1">
                    <span className="text-2xl font-bold text-foreground">{score}</span>
                </div>
            </div>
            <span className="text-sm font-semibold" style={{ color }}>{rating}</span>
        </div>
    );
}

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
    return (
        <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
        >
            <motion.div
                initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }}
                className="bg-[#0f1a2e] border border-white/15 rounded-2xl p-6 w-full max-w-md shadow-2xl"
                onClick={e => e.stopPropagation()}
            >
                <div className="flex items-center justify-between mb-5">
                    <h3 className="font-bold text-lg text-foreground">{title}</h3>
                    <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition-colors">
                        <X className="w-4 h-4 text-foreground" />
                    </button>
                </div>
                {children}
            </motion.div>
        </motion.div>
    );
}

export default function PayDashboard() {
    const [accounts, setAccounts] = useState<BankAccount[]>(mockAccounts);
    const [totalBalance] = useState(mockAccounts.reduce((s, a) => s + a.balance, 0));
    const [cibil] = useState(mockCibil);
    const [loanInsight] = useState(mockLoanInsight);
    const [qrData] = useState(mockQR);
    const [transactions] = useState(mockTransactions);

    // Modal states
    const [addBankOpen, setAddBankOpen] = useState(false);
    const [transferOpen, setTransferOpen] = useState(false);
    const [payModalOpen, setPayModalOpen] = useState<string | null>(null);
    const [qrSimOpen, setQrSimOpen] = useState(false);
    const [successMsg, setSuccessMsg] = useState<string | null>(null);

    // Add Bank form
    const [bankForm, setBankForm] = useState({ bankName: "", accountNumber: "", ifscCode: "", holderName: "", balance: "" });
    const [bankLoading, setBankLoading] = useState(false);

    // Transfer form
    const [xferForm, setXferForm] = useState({ fromId: "", toId: "", amount: "", desc: "" });
    const [xferLoading, setXferLoading] = useState(false);

    // Pay form
    const [payForm, setPayForm] = useState({ detail: "", amount: "" });
    const [payLoading, setPayLoading] = useState(false);

    // QR simulate
    const [qrAmount, setQrAmount] = useState("");
    const [qrLoading, setQrLoading] = useState(false);

    const showSuccess = (msg: string) => {
        setSuccessMsg(msg);
        setTimeout(() => setSuccessMsg(null), 3000);
    };

    const handleAddBank = async () => {
        if (!bankForm.bankName || !bankForm.accountNumber || !bankForm.ifscCode || !bankForm.holderName) return;
        setBankLoading(true);
        await new Promise(r => setTimeout(r, 800));
        const newAcc: BankAccount = {
            id: Date.now(), bank_name: bankForm.bankName, account_number_last4: bankForm.accountNumber.slice(-4),
            ifsc_code: bankForm.ifscCode, account_holder_name: bankForm.holderName,
            balance: parseFloat(bankForm.balance) || 0, is_primary: false
        };
        setAccounts(prev => [...prev, newAcc]);
        setBankLoading(false);
        setAddBankOpen(false);
        setBankForm({ bankName: "", accountNumber: "", ifscCode: "", holderName: "", balance: "" });
        showSuccess("Bank account linked successfully!");
    };

    const handleTransfer = async () => {
        if (!xferForm.fromId || !xferForm.toId || !xferForm.amount) return;
        if (xferForm.fromId === xferForm.toId) return;
        setXferLoading(true);
        await new Promise(r => setTimeout(r, 900));
        const amt = parseFloat(xferForm.amount);
        setAccounts(prev => prev.map(a => {
            if (a.id === parseInt(xferForm.fromId)) return { ...a, balance: a.balance - amt };
            if (a.id === parseInt(xferForm.toId)) return { ...a, balance: a.balance + amt };
            return a;
        }));
        setXferLoading(false);
        setTransferOpen(false);
        setXferForm({ fromId: "", toId: "", amount: "", desc: "" });
        showSuccess(`₹${amt.toLocaleString("en-IN")} transferred successfully!`);
    };

    const handlePay = async (catLabel: string) => {
        if (!payForm.amount || parseFloat(payForm.amount) <= 0) return;
        setPayLoading(true);
        await new Promise(r => setTimeout(r, 1200));
        setPayLoading(false);
        setPayModalOpen(null);
        setPayForm({ detail: "", amount: "" });
        showSuccess(`Payment of ₹${parseFloat(payForm.amount).toLocaleString("en-IN")} successful for ${catLabel}!`);
    };

    const handleQRSim = async () => {
        if (!qrAmount || parseFloat(qrAmount) <= 0) return;
        setQrLoading(true);
        await new Promise(r => setTimeout(r, 800));
        setQrLoading(false);
        setQrSimOpen(false);
        setQrAmount("");
        showSuccess(`₹${parseFloat(qrAmount).toLocaleString("en-IN")} received via QR!`);
    };

    const userName = "Nagen Kumar";

    return (
        <AppLayout>
            <div className="space-y-6 max-w-4xl mx-auto">

                {/* Success toast */}
                <AnimatePresence>
                    {successMsg && (
                        <motion.div
                            initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
                            className="fixed top-24 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-500 text-white shadow-2xl text-sm font-medium"
                        >
                            <CheckCircle2 className="w-4 h-4" /> {successMsg}
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* ── Header: User + Total Balance ─────────────────────────────── */}
                <motion.div
                    initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
                    className="relative overflow-hidden rounded-3xl p-7 bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-800 shadow-2xl"
                >
                    {/* Decorative circles */}
                    <div className="absolute -top-10 -right-10 w-48 h-48 rounded-full bg-white/5" />
                    <div className="absolute -bottom-8 -left-8 w-36 h-36 rounded-full bg-white/5" />

                    <div className="relative">
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-blue-200 text-sm font-medium">Good evening,</p>
                                <h1 className="text-white text-2xl font-bold mt-0.5">{userName} 👋</h1>
                            </div>
                            <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center">
                                <span className="text-white font-bold text-lg">{userName.split(" ").map(n => n[0]).join("")}</span>
                            </div>
                        </div>
                        <div className="mt-5">
                            <p className="text-blue-200 text-xs uppercase tracking-wider">Total Balance Across Banks</p>
                            <p className="text-white text-4xl font-bold mt-1">{formatCurrency(accounts.reduce((s, a) => s + a.balance, 0))}</p>
                            <p className="text-blue-200 text-sm mt-1">{accounts.length} linked account{accounts.length !== 1 ? "s" : ""}</p>
                        </div>
                    </div>
                </motion.div>

                {/* ── Quick Actions ─────────────────────────────────────────────── */}
                <div className="grid grid-cols-2 gap-3">
                    <button onClick={() => setAddBankOpen(true)}
                        className="flex items-center gap-3 p-4 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all group">
                        <div className="w-10 h-10 rounded-xl bg-blue-500/20 group-hover:bg-blue-500/30 flex items-center justify-center transition-colors">
                            <Plus className="w-5 h-5 text-blue-400" />
                        </div>
                        <span className="text-sm font-medium text-foreground">Add Bank Account</span>
                    </button>
                    <button onClick={() => setTransferOpen(true)}
                        className="flex items-center gap-3 p-4 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all group">
                        <div className="w-10 h-10 rounded-xl bg-emerald-500/20 group-hover:bg-emerald-500/30 flex items-center justify-center transition-colors">
                            <ArrowLeftRight className="w-5 h-5 text-emerald-400" />
                        </div>
                        <span className="text-sm font-medium text-foreground">Self Transfer</span>
                    </button>
                </div>

                {/* ── Linked Bank Accounts ──────────────────────────────────────── */}
                <section>
                    <h2 className="text-base font-semibold text-foreground mb-3 flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-blue-400" /> Linked Bank Accounts
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {accounts.map((acc, i) => (
                            <motion.div key={acc.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
                                className={`relative overflow-hidden rounded-2xl p-5 bg-gradient-to-br ${bankCardColors[i % bankCardColors.length]}`}>
                                <div className="absolute top-0 right-0 w-24 h-24 rounded-full bg-white/5 -translate-y-6 translate-x-6" />
                                <div className="flex justify-between items-start">
                                    <div>
                                        <p className="text-white/70 text-xs uppercase tracking-wider">{acc.bank_name}</p>
                                        <p className="text-white font-semibold text-sm mt-0.5">•••• •••• {acc.account_number_last4}</p>
                                    </div>
                                    <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                                        <span className="text-white font-bold text-xs">{getBankInitials(acc.bank_name)}</span>
                                    </div>
                                </div>
                                <div className="mt-4">
                                    <p className="text-white/60 text-xs mb-1">Available Balance</p>
                                    <p className="text-white text-2xl font-bold">{formatCurrency(acc.balance)}</p>
                                </div>
                                <div className="flex items-center justify-between mt-3">
                                    <p className="text-white/60 text-xs">{acc.account_holder_name}</p>
                                    {acc.is_primary && (
                                        <span className="text-xs bg-white/20 text-white px-2 py-0.5 rounded-full">Primary</span>
                                    )}
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </section>

                {/* ── CIBIL Score + AI Loan Insights ───────────────────────────── */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* CIBIL Card */}
                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}
                        className="p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xl">
                        <h3 className="text-sm font-semibold text-foreground mb-4">CIBIL Credit Score</h3>
                        <div className="flex items-center gap-6">
                            <CIBILGauge score={cibil.score} />
                            <div className="flex-1">
                                <p className="text-xs text-muted-foreground leading-relaxed">{cibil.description}</p>
                                <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                                    {[{ label: "Poor", range: "600-649", c: "text-red-400" }, { label: "Fair", range: "650-699", c: "text-amber-400" },
                                    { label: "Good", range: "700-749", c: "text-blue-400" }, { label: "Excellent", range: "750+", c: "text-emerald-400" }]
                                        .map(r => (
                                            <div key={r.label} className="flex items-center gap-1">
                                                <span className={`w-1.5 h-1.5 rounded-full ${r.c} bg-current`} />
                                                <span className="text-muted-foreground">{r.label}: {r.range}</span>
                                            </div>
                                        ))}
                                </div>
                            </div>
                        </div>
                    </motion.div>

                    {/* AI Loan Insights Card */}
                    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 }}
                        className="p-6 rounded-2xl bg-gradient-to-br from-indigo-600/10 to-purple-600/10 border border-indigo-500/20 backdrop-blur-xl">
                        <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
                            <span>🤖</span> AI Loan Insights
                        </h3>
                        <div className="grid grid-cols-2 gap-3 mb-3">
                            {[
                                { label: "Loan Eligibility", value: formatCurrency(loanInsight.loanEligibility) },
                                { label: "Suggested EMI", value: formatCurrency(loanInsight.suggestedEMI) + "/mo" },
                                { label: "Risk Score", value: `${loanInsight.riskPercentage}%` },
                                { label: "CIBIL Used", value: String(cibil.score) },
                            ].map(m => (
                                <div key={m.label} className="bg-white/5 rounded-xl p-2.5">
                                    <p className="text-xs text-muted-foreground">{m.label}</p>
                                    <p className="text-sm font-bold text-foreground">{m.value}</p>
                                </div>
                            ))}
                        </div>
                        <p className="text-xs text-muted-foreground leading-relaxed">{loanInsight.recommendation}</p>
                    </motion.div>
                </div>

                {/* ── Payment Categories Grid ───────────────────────────────────── */}
                <section>
                    <h2 className="text-base font-semibold text-foreground mb-4">Pay Bills & Recharges</h2>
                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
                        {payCategories.map((cat, i) => (
                            <motion.button
                                key={cat.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: i * 0.04 }} onClick={() => { setPayModalOpen(cat.id); setPayForm({ detail: "", amount: "" }); }}
                                className="flex flex-col items-center gap-2.5 p-4 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 hover:scale-105 transition-all group"
                            >
                                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${cat.color} flex items-center justify-center shadow-lg`}>
                                    <cat.icon className="w-6 h-6 text-white" />
                                </div>
                                <span className="text-xs font-medium text-center text-muted-foreground group-hover:text-foreground leading-tight">{cat.label}</span>
                            </motion.button>
                        ))}
                    </div>
                </section>

                {/* ── Personal QR Code ─────────────────────────────────────────── */}
                <section>
                    <h2 className="text-base font-semibold text-foreground mb-4 flex items-center gap-2">
                        <QrCode className="w-4 h-4 text-blue-400" /> Your Personal QR Code
                    </h2>
                    <div className="flex gap-4 items-start flex-wrap">
                        <div className="p-5 rounded-2xl bg-white flex flex-col items-center gap-3 shadow-xl">
                            {/* QR Placeholder */}
                            <div className="w-44 h-44 bg-white relative flex items-center justify-center">
                                <svg viewBox="0 0 200 200" className="w-44 h-44" xmlns="http://www.w3.org/2000/svg">
                                    {/* Simplified UPI QR visual pattern */}
                                    <rect width="200" height="200" fill="white" />
                                    {/* Top-left finder */}
                                    <rect x="10" y="10" width="60" height="60" rx="8" fill="#1e3a5f" />
                                    <rect x="20" y="20" width="40" height="40" rx="4" fill="white" />
                                    <rect x="28" y="28" width="24" height="24" rx="2" fill="#1e3a5f" />
                                    {/* Top-right finder */}
                                    <rect x="130" y="10" width="60" height="60" rx="8" fill="#1e3a5f" />
                                    <rect x="140" y="20" width="40" height="40" rx="4" fill="white" />
                                    <rect x="148" y="28" width="24" height="24" rx="2" fill="#1e3a5f" />
                                    {/* Bottom-left finder */}
                                    <rect x="10" y="130" width="60" height="60" rx="8" fill="#1e3a5f" />
                                    <rect x="20" y="140" width="40" height="40" rx="4" fill="white" />
                                    <rect x="28" y="148" width="24" height="24" rx="2" fill="#1e3a5f" />
                                    {/* Data modules */}
                                    {[84, 96, 100, 108, 112].map(x => [84, 88, 100, 108, 116, 124, 140, 148, 156].map(y =>
                                        <rect key={`${x}${y}`} x={x} y={y} width="8" height="8" fill="#1e3a5f" opacity={Math.random() > 0.4 ? 1 : 0} />
                                    ))}
                                    {/* Center UPI logo area */}
                                    <rect x="80" y="80" width="40" height="40" rx="8" fill="#1e3a5f" />
                                    <text x="100" y="106" textAnchor="middle" fill="white" fontSize="16" fontWeight="bold">UPI</text>
                                </svg>
                            </div>
                            <p className="text-[10px] text-gray-500 text-center">Scan to pay</p>
                        </div>
                        <div className="flex-1 space-y-3 min-w-[180px]">
                            <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                                <p className="text-xs text-muted-foreground mb-1">UPI ID</p>
                                <p className="text-sm font-mono font-semibold text-foreground">{qrData.upiId}</p>
                            </div>
                            <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                                <p className="text-xs text-muted-foreground mb-1">Name</p>
                                <p className="text-sm font-semibold text-foreground">{qrData.userName}</p>
                            </div>
                            <button onClick={() => setQrSimOpen(true)}
                                className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-sm font-semibold hover:opacity-90 transition-opacity flex items-center justify-center gap-2">
                                <RefreshCw className="w-4 h-4" /> Simulate Payment Received
                            </button>
                        </div>
                    </div>
                </section>

                {/* ── Recent Transactions ───────────────────────────────────────── */}
                <section>
                    <h2 className="text-base font-semibold text-foreground mb-3">Recent Transactions</h2>
                    <div className="space-y-2">
                        {mockTransactions.map((tx, i) => (
                            <motion.div key={tx.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}
                                className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/8 hover:bg-white/8 transition-colors">
                                <div className="flex items-center gap-3">
                                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${tx.type === "CREDIT" ? "bg-emerald-500/10" : "bg-red-500/10"}`}>
                                        {tx.type === "CREDIT"
                                            ? <svg viewBox="0 0 24 24" className="w-4 h-4 text-emerald-400 fill-current"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" /></svg>
                                            : <svg viewBox="0 0 24 24" className="w-4 h-4 text-red-400 fill-current"><path d="M12 22c5.521 0 10-4.48 10-10S17.521 2 12 2 2 6.48 2 12s4.479 10 10 10zm1-11v4h-2v-4H8l4-4 4 4h-3z" /></svg>
                                        }
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-foreground">{tx.description}</p>
                                        <p className="text-xs text-muted-foreground">{new Date(tx.created_at).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })} • {tx.category}</p>
                                    </div>
                                </div>
                                <span className={`text-sm font-bold ${tx.type === "CREDIT" ? "text-emerald-400" : "text-red-400"}`}>
                                    {tx.type === "CREDIT" ? "+" : "-"}{formatCurrency(tx.amount)}
                                </span>
                            </motion.div>
                        ))}
                    </div>
                </section>

                {/* ══ MODALS ════════════════════════════════════════════════════════ */}
                <AnimatePresence>

                    {/* Add Bank Modal */}
                    {addBankOpen && (
                        <Modal title="Link Bank Account" onClose={() => setAddBankOpen(false)}>
                            <div className="space-y-3">
                                {[
                                    { key: "bankName", label: "Bank Name", ph: "e.g. HDFC Bank" },
                                    { key: "accountNumber", label: "Account Number", ph: "Enter account number" },
                                    { key: "ifscCode", label: "IFSC Code", ph: "e.g. HDFC0001234" },
                                    { key: "holderName", label: "Account Holder Name", ph: "Full name as in passbook" },
                                    { key: "balance", label: "Current Balance (₹)", ph: "e.g. 50000" },
                                ].map(f => (
                                    <div key={f.key}>
                                        <label className="text-xs text-muted-foreground mb-1 block">{f.label}</label>
                                        <input
                                            value={bankForm[f.key as keyof typeof bankForm]}
                                            onChange={e => setBankForm(p => ({ ...p, [f.key]: e.target.value }))}
                                            placeholder={f.ph}
                                            className="w-full px-3 py-2.5 rounded-xl bg-white/8 border border-white/10 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50"
                                        />
                                    </div>
                                ))}
                                <button onClick={handleAddBank} disabled={bankLoading}
                                    className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold transition-colors mt-2">
                                    {bankLoading ? "Linking…" : "Link Account"}
                                </button>
                            </div>
                        </Modal>
                    )}

                    {/* Self Transfer Modal */}
                    {transferOpen && (
                        <Modal title="Self Transfer" onClose={() => setTransferOpen(false)}>
                            <div className="space-y-3">
                                <div>
                                    <label className="text-xs text-muted-foreground mb-1 block">From Account</label>
                                    <select value={xferForm.fromId} onChange={e => setXferForm(p => ({ ...p, fromId: e.target.value }))}
                                        className="w-full px-3 py-2.5 rounded-xl bg-white/8 border border-white/10 text-sm text-foreground focus:outline-none focus:border-primary/50">
                                        <option value="">Select account</option>
                                        {accounts.map(a => <option key={a.id} value={a.id}>{a.bank_name} (•••{a.account_number_last4}) — {formatCurrency(a.balance)}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="text-xs text-muted-foreground mb-1 block">To Account</label>
                                    <select value={xferForm.toId} onChange={e => setXferForm(p => ({ ...p, toId: e.target.value }))}
                                        className="w-full px-3 py-2.5 rounded-xl bg-white/8 border border-white/10 text-sm text-foreground focus:outline-none focus:border-primary/50">
                                        <option value="">Select account</option>
                                        {accounts.filter(a => String(a.id) !== xferForm.fromId).map(a => <option key={a.id} value={a.id}>{a.bank_name} (•••{a.account_number_last4})</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="text-xs text-muted-foreground mb-1 block">Amount (₹)</label>
                                    <input value={xferForm.amount} onChange={e => setXferForm(p => ({ ...p, amount: e.target.value }))}
                                        type="number" placeholder="e.g. 10000"
                                        className="w-full px-3 py-2.5 rounded-xl bg-white/8 border border-white/10 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50" />
                                </div>
                                <div>
                                    <label className="text-xs text-muted-foreground mb-1 block">Note (optional)</label>
                                    <input value={xferForm.desc} onChange={e => setXferForm(p => ({ ...p, desc: e.target.value }))}
                                        placeholder="Transfer reason"
                                        className="w-full px-3 py-2.5 rounded-xl bg-white/8 border border-white/10 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50" />
                                </div>
                                <button onClick={handleTransfer} disabled={xferLoading || !xferForm.fromId || !xferForm.toId || !xferForm.amount}
                                    className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-sm font-semibold transition-colors mt-2">
                                    {xferLoading ? "Processing…" : "Transfer Now"}
                                </button>
                            </div>
                        </Modal>
                    )}

                    {/* Payment Category Modal */}
                    {payModalOpen && (() => {
                        const cat = payCategories.find(c => c.id === payModalOpen)!;
                        return (
                            <Modal title={cat.label} onClose={() => setPayModalOpen(null)}>
                                <div className="space-y-3">
                                    <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${cat.color} flex items-center justify-center mx-auto mb-4`}>
                                        <cat.icon className="w-8 h-8 text-white" />
                                    </div>
                                    <div>
                                        <label className="text-xs text-muted-foreground mb-1 block">{cat.hint}</label>
                                        <input value={payForm.detail} onChange={e => setPayForm(p => ({ ...p, detail: e.target.value }))}
                                            placeholder={cat.hint}
                                            className="w-full px-3 py-2.5 rounded-xl bg-white/8 border border-white/10 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50" />
                                    </div>
                                    <div>
                                        <label className="text-xs text-muted-foreground mb-1 block">Amount (₹)</label>
                                        <input value={payForm.amount} onChange={e => setPayForm(p => ({ ...p, amount: e.target.value }))}
                                            type="number" placeholder="Enter amount"
                                            className="w-full px-3 py-2.5 rounded-xl bg-white/8 border border-white/10 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50" />
                                    </div>
                                    <div className="text-xs text-muted-foreground bg-white/5 rounded-lg p-3 flex items-start gap-2">
                                        <AlertCircle className="w-3.5 h-3.5 text-amber-400 mt-0.5 flex-shrink-0" />
                                        <span>This will use Razorpay test mode. No real money will be deducted.</span>
                                    </div>
                                    <button onClick={() => handlePay(cat.label)} disabled={payLoading || !payForm.amount}
                                        className={`w-full py-3 rounded-xl bg-gradient-to-r ${cat.color} disabled:opacity-60 text-white text-sm font-semibold transition-opacity hover:opacity-90`}>
                                        {payLoading ? "Processing payment…" : `Pay ₹${payForm.amount || "0"} via Razorpay`}
                                    </button>
                                </div>
                            </Modal>
                        );
                    })()}

                    {/* QR Simulate Modal */}
                    {qrSimOpen && (
                        <Modal title="Simulate Incoming Payment" onClose={() => setQrSimOpen(false)}>
                            <div className="space-y-3">
                                <div className="text-xs text-muted-foreground bg-white/5 rounded-lg p-3 flex items-start gap-2">
                                    <QrCode className="w-3.5 h-3.5 text-blue-400 mt-0.5 flex-shrink-0" />
                                    <span>Simulate a payment received via your UPI QR code. This creates a credit transaction record.</span>
                                </div>
                                <div>
                                    <label className="text-xs text-muted-foreground mb-1 block">Amount Received (₹)</label>
                                    <input value={qrAmount} onChange={e => setQrAmount(e.target.value)}
                                        type="number" placeholder="e.g. 500"
                                        className="w-full px-3 py-2.5 rounded-xl bg-white/8 border border-white/10 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50" />
                                </div>
                                <button onClick={handleQRSim} disabled={qrLoading || !qrAmount}
                                    className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 disabled:opacity-60 text-white text-sm font-semibold hover:opacity-90 transition-opacity mt-2">
                                    {qrLoading ? "Simulating…" : "Simulate Payment Received"}
                                </button>
                            </div>
                        </Modal>
                    )}

                </AnimatePresence>
            </div>
        </AppLayout>
    );
}
