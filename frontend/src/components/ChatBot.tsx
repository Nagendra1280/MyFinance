import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Send, Sparkles, User } from "lucide-react";

interface Message {
    id: number;
    role: "assistant" | "user";
    text: string;
    error?: boolean;
}

// ─────────────────────────────────────────────────────────────
// Groq system prompt (used when API key is present)
// ─────────────────────────────────────────────────────────────
const SYSTEM_PROMPT = `You are MyFinance AI — a world-class personal finance assistant.

Your expertise covers:
- Personal finance: budgeting, saving, investing, debt management
- Indian financial markets: NIFTY, Sensex, BSE, NSE, stocks, IPOs, mutual funds
- Global financial news: US Fed, inflation, interest rates, forex, crypto markets
- Investment products: SIP, FD, PPF, NPS, EPF, Bonds, ETFs, ELSS
- Loans & Credit: home loan, car loan, personal loan, CIBIL score, credit cards, EMI
- Taxation: Indian income tax slabs, 80C, 80D, LTCG, STCG, GST, ITR filing
- Insurance: term life, health, ULIPs
- Cryptocurrency & DeFi: Bitcoin, Ethereum, Indian crypto tax (30%)
- Real estate: rent vs buy, RERA, REITs
- Gold: SGB, Gold ETF, digital gold
- Retirement: NPS, EPF, PPF strategies
- Global economics: central bank policies, inflation trends, geopolitical impacts on markets

Rules:
1. Give accurate, practical, actionable advice. Default to India unless asked about global topics.
2. Use ₹ for Indian currency.
3. Format with bullet points and bold key terms.
4. Keep answers under 200 words unless depth is needed.
5. Always mention market risk for investments.
6. Be warm, encouraging, and educational.`;

// ─────────────────────────────────────────────────────────────
// Offline knowledge base (fallback when no API key)
// ─────────────────────────────────────────────────────────────
const KB: { keywords: string[]; answer: string }[] = [
    { keywords: ["hello", "hi", "hey", "help", "start", "hii", "good morning", "good evening"], answer: "👋 **Hi! I'm MyFinance AI.**\n\nAsk me anything about:\n💰 Budgeting & Saving\n📈 SIP, Stocks, Mutual Funds, FD, PPF\n🏠 Loans & EMI\n📊 CIBIL Score & Credit Cards\n🧾 Income Tax & ITR\n🛡️ Insurance & Gold\n₿ Crypto\n🎯 Retirement Planning\n\nWhat's on your mind?" },
    { keywords: ["budget", "50 30 20", "manage money", "manage expenses", "spending"], answer: "**50/30/20 Budgeting Rule:**\n\n• **50%** → Needs (rent, food, utilities)\n• **30%** → Wants (dining out, entertainment)\n• **20%** → Savings & debt repayment\n\n💡 Track every rupee — awareness alone cuts spending by 10–15%!" },
    { keywords: ["emergency fund", "rainy day", "contingency", "emergency saving"], answer: "**Emergency Fund = 3–6 months of expenses**\n\n• Keep it in a high-yield savings account or liquid mutual fund\n• NOT in stocks (you may need it anytime)\n• Build it before investing elsewhere\n\n🏦 This is your financial safety net — priority #1!" },
    { keywords: ["sip", "systematic investment", "monthly investment", "rupee cost"], answer: "**SIP (Systematic Investment Plan):**\n\n• Invest a fixed amount monthly in mutual funds\n• ₹5,000/month at 12% for 20 years = **₹49.9 lakhs!**\n• Removes emotion — no need to time the market\n• Start from as low as ₹500/month\n\n📊 Increase SIP by 10% every year to beat inflation!" },
    { keywords: ["mutual fund", "mf", "elss", "index fund", "fund house", "nav"], answer: "**Types of Mutual Funds:**\n\n🟢 **Equity Funds** → High returns, high risk (5yr+ horizon)\n🔵 **Debt Funds** → Stable, low risk\n🟡 **ELSS** → Tax saving under 80C, 3yr lock-in\n⚪ **Index Funds** → Track NIFTY/Sensex, very low cost\n\n💡 For beginners: Start with Index Funds!\n\n*Mutual fund investments are subject to market risk.*" },
    { keywords: ["stock", "share", "equity", "nse", "bse", "sensex", "nifty", "demat", "equity market"], answer: "**Stock Market Basics:**\n\n• **BSE Sensex** = Top 30 companies on Bombay Stock Exchange\n• **NSE NIFTY50** = Top 50 companies on National Stock Exchange\n• **Demat Account** = Holds shares electronically\n\n**Key metrics:** P/E ratio, EPS, ROE, Debt-to-Equity\n\n💡 Beginners: Start with index funds before picking individual stocks! 📈" },
    { keywords: ["ipo", "initial public offering", "ipo allotment", "grey market"], answer: "**IPO (Initial Public Offering)** = Company's first share sale to public\n\n**How to apply:**\n1. Demat + Trading account needed\n2. Apply via UPI (ASBA method)\n3. Max retail application: ₹2 lakhs\n\n📌 Not all IPOs give listing gains — research financials first!" },
    { keywords: ["fixed deposit", "fd", "recurring deposit", "rd"], answer: "**Fixed Deposit (FD):**\n• Lock money for fixed period — current rates: **6.5–8.5% p.a.**\n• Senior citizens get 0.25–0.5% extra\n• Interest is taxable as per your income slab\n\n**RD (Recurring Deposit):** Fixed monthly savings — good for building a corpus\n\n💡 Compare rates — small finance banks often offer higher FD rates!" },
    { keywords: ["ppf", "public provident fund"], answer: "**PPF (Public Provident Fund)**\n\n• Rate: **7.1% p.a.** (fully tax-free!)\n• 15-year lock-in | Min ₹500/yr | Max ₹1.5L/yr\n• **EEE status** — exempt on investment, interest & maturity\n\n✅ One of the safest tax-saving investments in India!" },
    { keywords: ["nps", "national pension", "retirement plan", "annuity", "retire"], answer: "**NPS (National Pension System)**\n\n• Extra ₹50,000 deduction under **Section 80CCD(1B)**\n• At 60: Withdraw 60% lump sum (tax-free), 40% → pension\n• Historical returns: 10–12% (equity portion)\n\n💡 Start NPS early — 30+ years of compounding is enormous!" },
    { keywords: ["epf", "provident fund", "pf", "employee provident"], answer: "**EPF (Employee Provident Fund)**\n\n• Employee + employer each contribute **12% of basic salary**\n• Current rate: **8.15% p.a.** (tax-free)\n• Never withdraw EPF early — it kills long-term compounding!" },
    { keywords: ["loan", "emi", "borrow", "debt", "equated monthly"], answer: "**Loan Basics:**\n\n• Total EMIs should NOT exceed **40% of monthly income**\n• Interest rates (approx):\n  - Home Loan: 8.5–10%\n  - Car Loan: 9–11%\n  - Personal Loan: 11–24%\n  - Credit Card: 36–42% ❌\n\n💡 Prepay loans whenever possible to save huge on interest!" },
    { keywords: ["home loan", "housing loan", "mortgage"], answer: "**Home Loan:**\n\n• Rates: **8.4–10% p.a.**\n• Down payment: Min 10–20%\n• Tax benefits: Principal under **80C** (₹1.5L) + Interest under **24(b)** (₹2L)\n\n💡 Even 0.5% rate difference matters a LOT over 20 years — compare banks!" },
    { keywords: ["personal loan", "unsecured loan", "instant loan"], answer: "**Personal Loan — Use Wisely!**\n\n✅ OK for: Medical emergency, debt consolidation\n❌ Avoid for: Vacations, gadgets, investing in stocks\n\n• Rate: 11–24% p.a. | Tenure: 1–5 years\n• Read the fine print: processing fee + prepayment charges!" },
    { keywords: ["cibil", "credit score", "credit history", "credit report", "transunion"], answer: "**CIBIL Score (300–900):**\n\n🟢 750–900 → Excellent, best loan rates\n🔵 700–749 → Good\n🟡 650–699 → Fair, higher interest\n🔴 Below 650 → Likely rejections\n\n**How to improve:**\n1. Pay EMIs/cards on time\n2. Keep utilization below 30%\n3. Don't apply for too many loans at once\n4. Maintain old credit cards" },
    { keywords: ["credit card", "credit limit", "utilisation", "cashback", "reward"], answer: "**Credit Card Golden Rules:**\n\n✅ Always pay the **FULL outstanding** before due date\n✅ Keep utilization below **30%** of limit\n❌ Never withdraw cash from credit card\n❌ Don't pay only the minimum amount\n\n💡 Used responsibly, a credit card builds CIBIL score and earns rewards!" },
    { keywords: ["tax", "income tax", "itr", "80c", "tax slab", "tds", "return", "taxation"], answer: "**Income Tax — New Regime (FY 2024-25):**\n\n• ₹0–3L → Nil\n• ₹3–7L → 5%\n• ₹7–10L → 10%\n• ₹10–15L → 15–20%\n• Above ₹15L → 30%\n\n**Old Regime allows deductions:**\n• **80C** (₹1.5L): PPF, ELSS, EPF, LIC, home loan principal\n• **80D**: Health insurance premium\n\n📝 File ITR by **July 31** every year!" },
    { keywords: ["capital gain", "ltcg", "stcg", "short term", "long term"], answer: "**Capital Gains Tax:**\n\n**Equity/Equity MF:**\n• < 1 year → STCG: 20%\n• > 1 year → LTCG: 12.5% on gains above ₹1.25L\n\n**Real Estate:**\n• < 2 years → STCG (income slab)\n• > 2 years → LTCG: 12.5%\n\n💡 Harvest losses before March 31 to offset gains!" },
    { keywords: ["insurance", "life insurance", "term insurance", "health insurance", "cover", "premium"], answer: "**Must-Have Insurance:**\n\n🔵 **Term Life**: Cover = 10–15× annual income. ₹1Cr at age 30 ≈ ₹6,000–9,000/yr\n🔴 **Health**: Min ₹5–10L per person. Corporate cover is NOT enough!\n\n❌ **Avoid**: ULIPs & endowment plans — mix insurance + investment poorly.\n✅ **Better**: Term + invest the rest in Index Funds!" },
    { keywords: ["crypto", "cryptocurrency", "bitcoin", "btc", "ethereum", "eth", "blockchain"], answer: "**Crypto in India:**\n\n• **30% flat tax** on gains + 1% TDS on transactions\n• Cannot offset losses against other assets\n• Highly volatile — drops of 50–80% are common!\n\n**If you invest:**\n• Max 5–10% of portfolio\n• Only invest what you can afford to lose\n• Never use leverage/futures\n• Store large amounts in hardware wallet 🔐" },
    { keywords: ["gold", "sovereign gold bond", "sgb", "digital gold", "gold etf"], answer: "**Best Ways to Buy Gold:**\n\n1. 🥇 **SGB (Sovereign Gold Bond)** — Govt-backed, +2.5% interest, tax-free after 8 yrs\n2. 🥈 **Gold ETF** — Listed, easy to trade, no storage cost\n3. 🥉 **Digital Gold** — Via apps, but has platform risk\n4. ❌ **Physical Gold** — Making charges 10–25%, not ideal for investment\n\n💡 Allocate 10–15% of portfolio to gold as inflation hedge!" },
    { keywords: ["compound", "compounding", "rule of 72", "power of compounding"], answer: "**The Magic of Compounding:**\n\n**Rule of 72:** Divide 72 by return % = years to double money\n• 6% → doubles in 12 years\n• 12% → doubles in 6 years\n\n**₹10,000/month SIP at 12%:**\n• 10 years → ₹23.2L\n• 20 years → ₹99.9L\n• 30 years → ₹3.5 Crores! 🚀\n\nStart TODAY — time is your biggest asset!" },
    { keywords: ["inflation", "purchasing power", "rbi", "repo rate", "monetary policy", "cpi"], answer: "**Inflation & You:**\n\n• India's average inflation: ~6% per year\n• ₹1L today = only ₹55,839 in purchasing power after 10 years!\n• RBI controls inflation by raising **Repo Rate** (currently ~6.5%)\n\n**Your money MUST earn more than inflation:**\n🔴 Savings account (3–4%) → Losing to inflation\n🟢 Equity (12–15% long-term) → Beats inflation comfortably!" },
    { keywords: ["diversify", "diversification", "asset allocation", "portfolio"], answer: "**Diversification by Age:**\n\n• **Age 25:** 80% Equity | 10% Debt | 10% Gold\n• **Age 40:** 60% Equity | 25% Debt | 15% Gold\n• **Age 55:** 40% Equity | 50% Debt | 10% Gold\n\n**Within Equity:** Large cap (stable) + Mid + Small cap (growth)\n\n💡 Rebalance your portfolio **once a year**!" },
    { keywords: ["real estate", "property", "flat", "rent vs buy", "house", "reit"], answer: "**Rent vs Buy:**\n\nIf **Price-to-Rent ratio > 20** → Often better to rent!\n\n**Example:** ₹1Cr flat, rent ₹25K/month → P/R = 33 → Consider renting!\n\n**Before buying, check:**\n✅ RERA registration\n✅ Clear title / encumbrance certificate\n✅ Builder's track record\n✅ OC & CC approvals" },
    { keywords: ["upi", "gpay", "phonepe", "paytm", "digital payment", "qr"], answer: "**UPI Safety Tips:**\n\n🔐 Never share your UPI PIN with anyone\n🔐 QR codes are for **paying**, not receiving\n🔐 No company asks you to pay to receive a refund!\n🔐 Enable auto-pay for SIPs so you never miss a payment\n\n**Limits:** ₹1L/day (most banks), ₹5L for verified merchants" },
    { keywords: ["thank", "thanks", "awesome", "great", "helpful", "useful", "perfect"], answer: "You're welcome! 😊\n\n💡 *\"Financial freedom is available to those who learn about it and work for it.\"*\n— Robert Kiyosaki\n\nFeel free to ask more finance questions anytime! 🚀" },
];

function offlineResponse(input: string): string {
    const lower = input.toLowerCase();
    let best = 0;
    let answer = "";
    for (const { keywords, answer: a } of KB) {
        const score = keywords.filter((kw) => lower.includes(kw)).length;
        if (score > best) { best = score; answer = a; }
    }
    return best > 0
        ? answer
        : "I specialise in **personal finance**. Try asking about:\n\n• SIP, Mutual Funds, Stocks, FD, PPF\n• CIBIL Score, Loans, EMI, Credit Cards\n• Income Tax, 80C, ITR\n• Insurance, Gold, Crypto\n• Budgeting, Emergency Fund, Retirement\n\nWhat would you like to know? 💬";
}

// ─────────────────────────────────────────────────────────────
// Groq API call (live AI)
// ─────────────────────────────────────────────────────────────
interface ApiMessage { role: "user" | "assistant" | "system"; content: string; }

async function askGroq(history: ApiMessage[], userMessage: string): Promise<string> {
    const key = import.meta.env.VITE_GROQ_API_KEY;
    const messages: ApiMessage[] = [
        { role: "system", content: SYSTEM_PROMPT },
        ...history,
        { role: "user", content: userMessage },
    ];
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
        body: JSON.stringify({ model: "llama-3.3-70b-versatile", messages, max_tokens: 1024, temperature: 0.7 }),
    });
    if (!res.ok) {
        const err = await res.json().catch(() => ({})) as { error?: { message?: string } };
        throw new Error(err?.error?.message ?? `HTTP ${res.status}`);
    }
    const data = await res.json() as { choices: { message: { content: string } }[] };
    return data.choices[0].message.content.trim();
}

// ─────────────────────────────────────────────────────────────
const INITIAL_MESSAGES: Message[] = [
    { id: 0, role: "assistant", text: "👋 **Hi! I'm MyFinance AI.**\n\nAsk me **anything about finance** — markets, investments, loans, taxes, crypto, global news, and more!\n\nHow can I help you today? 💰" },
];

const QUICK_CHIPS = [
    "How to start SIP?",
    "What is CIBIL score?",
    "Best tax saving options",
    "Term vs health insurance",
    "How does SGB work?",
];

function fmt(text: string): string {
    return text
        .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
        .replace(/\*(.*?)\*/g, "<em>$1</em>")
        .replace(/\n/g, "<br/>");
}

// ─────────────────────────────────────────────────────────────
export default function ChatBot() {
    const [open, setOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES);
    const [input, setInput] = useState("");
    const [typing, setTyping] = useState(false);
    const endRef = useRef<HTMLDivElement>(null);
    const apiHistory = useRef<ApiMessage[]>([]);

    const hasGroqKey = (() => {
        const k = import.meta.env.VITE_GROQ_API_KEY;
        return k && k !== "your_groq_api_key_here";
    })();

    useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, typing]);

    const sendMessage = async (text?: string) => {
        const trimmed = (text ?? input).trim();
        if (!trimmed || typing) return;
        setMessages((prev) => [...prev, { id: Date.now(), role: "user", text: trimmed }]);
        setInput("");
        setTyping(true);

        try {
            let reply: string;
            if (hasGroqKey) {
                reply = await askGroq(apiHistory.current, trimmed);
                apiHistory.current = [
                    ...apiHistory.current,
                    { role: "user" as const, content: trimmed },
                    { role: "assistant" as const, content: reply },
                ].slice(-20);
            } else {
                // Simulate a short delay for offline responses
                await new Promise((r) => setTimeout(r, 400 + Math.random() * 400));
                reply = offlineResponse(trimmed);
            }
            setMessages((prev) => [...prev, { id: Date.now() + 1, role: "assistant", text: reply }]);
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : "Unknown error";
            setMessages((prev) => [
                ...prev,
                { id: Date.now() + 1, role: "assistant", text: `⚠️ **Error:** ${msg}`, error: true },
            ]);
        } finally {
            setTyping(false);
        }
    };

    const handleKey = (e: React.KeyboardEvent) => {
        if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }
    };

    return (
        <div className="fixed bottom-6 right-6 z-50">
            {/* Floating button */}
            <AnimatePresence>
                {!open && (
                    <motion.button
                        initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0, opacity: 0 }} whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }}
                        onClick={() => setOpen(true)}
                        className="relative w-14 h-14 rounded-full shadow-2xl overflow-hidden"
                    >
                        <div className="w-full h-full bg-gradient-to-br from-primary/90 to-accent/90 flex items-center justify-center">
                            <span className="font-extrabold text-2xl text-white leading-none">M</span>
                        </div>
                        <span className="absolute inset-0 rounded-full animate-ping bg-primary/30 pointer-events-none" />
                        <span className="absolute -top-1 -right-1 bg-blue-500 text-white text-[8px] font-bold px-1.5 py-0.5 rounded-full shadow leading-tight">AI</span>
                    </motion.button>
                )}
            </AnimatePresence>

            {/* Chat window */}
            <AnimatePresence>
                {open && (
                    <motion.div
                        initial={{ opacity: 0, y: 20, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.9 }}
                        transition={{ type: "spring", bounce: 0.25, duration: 0.4 }}
                        className="w-[340px] sm:w-[400px] h-[560px] flex flex-col rounded-2xl shadow-2xl overflow-hidden border border-white/10 bg-black/85 backdrop-blur-2xl"
                        style={{ transformOrigin: "bottom right" }}
                    >
                        {/* Header */}
                        <div className="flex items-center gap-3 px-4 py-3 bg-gradient-to-r from-primary/20 to-accent/20 border-b border-white/10 shrink-0">
                            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary/90 to-accent/90 flex items-center justify-center shadow shrink-0">
                                <span className="font-extrabold text-base text-white leading-none">M</span>
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2">
                                    <p className="text-sm font-semibold text-white">MyFinance AI</p>
                                    <span className="text-[9px] bg-violet-500/20 text-violet-300 border border-violet-500/30 px-1.5 py-0.5 rounded-full font-medium whitespace-nowrap">
                                        {hasGroqKey ? "Llama 3.3 · Groq" : "Finance Expert"}
                                    </span>
                                </div>
                                <p className="text-xs text-green-400 flex items-center gap-1 mt-0.5">
                                    <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                                    Always Online · Ask Anything
                                </p>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                                <Sparkles className="w-3.5 h-3.5 text-violet-400/70" />
                                <button onClick={() => setOpen(false)} className="w-7 h-7 rounded-full hover:bg-white/10 flex items-center justify-center text-gray-400 hover:text-white transition-colors">
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                        </div>

                        {/* Messages */}
                        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
                            {messages.map((msg) => (
                                <motion.div key={msg.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                                    className={`flex gap-2 ${msg.role === "user" ? "flex-row-reverse" : ""}`}>
                                    <div className={`w-7 h-7 rounded-full shrink-0 flex items-center justify-center
                    ${msg.role === "assistant" ? "bg-gradient-to-br from-primary/90 to-accent/90" : "bg-white/10 border border-white/20"}`}>
                                        {msg.role === "assistant"
                                            ? <span className="font-bold text-xs text-white leading-none">M</span>
                                            : <User className="w-3.5 h-3.5 text-gray-300" />}
                                    </div>
                                    <div className={`max-w-[83%] px-3 py-2.5 rounded-xl text-sm leading-relaxed
                    ${msg.role === "assistant"
                                            ? msg.error ? "bg-red-500/10 border border-red-500/20 text-red-300" : "bg-white/8 border border-white/10 text-gray-200"
                                            : "bg-gradient-to-br from-primary to-primary/80 text-white"}`}
                                        dangerouslySetInnerHTML={{ __html: fmt(msg.text) }} />
                                </motion.div>
                            ))}

                            {typing && (
                                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-2 items-end">
                                    <div className="w-7 h-7 rounded-full bg-gradient-to-br from-primary/90 to-accent/90 flex items-center justify-center">
                                        <span className="font-bold text-xs text-white leading-none">M</span>
                                    </div>
                                    <div className="bg-white/8 border border-white/10 px-4 py-3 rounded-xl flex gap-1 items-center">
                                        {[0, 1, 2].map((i) => (
                                            <motion.span key={i} animate={{ y: [0, -4, 0] }}
                                                transition={{ repeat: Infinity, duration: 0.6, delay: i * 0.15 }}
                                                className="w-1.5 h-1.5 rounded-full bg-violet-400/70 block" />
                                        ))}
                                    </div>
                                </motion.div>
                            )}
                            <div ref={endRef} />
                        </div>

                        {/* Quick chips */}
                        {messages.length <= 1 && !typing && (
                            <div className="px-3 pb-2 flex flex-wrap gap-1.5 shrink-0">
                                {QUICK_CHIPS.map((chip) => (
                                    <button key={chip} onClick={() => sendMessage(chip)}
                                        className="text-xs px-3 py-1 rounded-full border border-primary/30 bg-primary/10 text-primary hover:bg-primary/20 transition-colors">
                                        {chip}
                                    </button>
                                ))}
                            </div>
                        )}

                        {/* Input */}
                        <div className="px-4 py-3 border-t border-white/10 bg-black/30 shrink-0">
                            <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-3 py-2">
                                <input type="text" value={input} onChange={(e) => setInput(e.target.value)}
                                    onKeyDown={handleKey} placeholder="Ask any finance question..."
                                    disabled={typing}
                                    className="flex-1 bg-transparent text-sm text-white placeholder-gray-500 outline-none disabled:opacity-60" />
                                <button onClick={() => sendMessage()} disabled={!input.trim() || typing}
                                    className="w-7 h-7 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white disabled:opacity-40 hover:opacity-80 transition-opacity shrink-0">
                                    <Send className="w-3.5 h-3.5" />
                                </button>
                            </div>
                            <p className="text-center text-[10px] text-gray-600 mt-1.5">
                                MyFinance AI · Press Enter to send
                            </p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
