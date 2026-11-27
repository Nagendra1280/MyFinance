import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  PlayCircle, CheckCircle2, Trophy,
  Calculator, Lightbulb, ArrowRight, Brain, Target, Star
} from "lucide-react";
import { Button } from "@/components/ui/button";
import AppLayout from "@/components/AppLayout";
import { transactions, investments, sips, savingsGoals } from "@/data/financeData";
import { formatCurrency, formatCompact } from "@/utils/formatters";

// --- Types ---
type Level = "Beginner" | "Intermediate" | "Advanced";

interface Lesson {
  id: string;
  title: string;
  topic: string;
  explanation: string;
  mathBreakdown: { label: string; value: string; formula?: string }[];
  quiz: {
    question: string;
    options: string[];
    correctIndex: number;
    feedback: string;
  };
  challenge: string;
  getRealLifeExample: (data: any) => React.ReactNode;
}

// --- Video Data ---
const videoRecommendations: Record<Level, { id: string; title: string; channel: string }[]> = {
  Beginner: [
    { id: "dQw4w9WgXcQ", title: "Personal Finance Basics", channel: "The Simple Dollar" },
    { id: "Xn7KWR9EOGQ", title: "Budgeting Tips That Actually Work", channel: "Practical Wisdom" },
    { id: "0kF5Q_X3f3M", title: "12 Ways To Be Better With Money", channel: "The Financial Diet" },
    { id: "Xn18f1pP_xY", title: "Simplest Budgeting Method", channel: "Nate O'Brien" },
    { id: "sUfN-Bw_o6s", title: "10 Simple Steps to Financial Freedom", channel: "Minority Mindset" },
    { id: "y-e-f7J4y0k", title: "How To Get Good With Money In A Year", channel: "The Financial Diet" },
    { id: "R9kF40eZpgo", title: "3 Money Tips for Effortless Saving", channel: "The Financial Diet" },
    { id: "Kk6y19g6f_o", title: "The BEST ways to invest your first $1000", channel: "Graham Stephan" },
    { id: "cM_g0222-6g", title: "How To Go From 0 - $100,000", channel: "Minority Mindset" },
  ],
  Intermediate: [
    { id: "4j2emMn7UaI", title: "Compound Interest Explained", channel: "Practical Engineering" },
    { id: "PHe0bXAIuk0", title: "How The Stock Market Works", channel: "TED-Ed" },
    { id: "p7HKvqRI_Bo", title: "Investing For Beginners", channel: "Ali Abdaal" },
    { id: "Yf-R1rE7y3o", title: "Index Fund Investing For Beginners", channel: "Graham Stephan" },
    { id: "p0U-n4_aLms", title: "10 Years of Investing In 10 Minutes", channel: "Andrei Jikh" },
    { id: "Jm3fA3sU45s", title: "How To Invest For Students", channel: "Andrei Jikh" },
    { id: "aG-t-hY216U", title: "Building For The Future | Real Estate", channel: "WhiteBoard Finance" },
    { id: "hGjA_M_o-X4", title: "How I Built 5 Income Sources", channel: "Nate O'Brien" },
    { id: "8Ij7A1VCB3M", title: "Building Wealth From Scratch", channel: "Ali Abdaal" },
  ],
  Advanced: [
    { id: "QYg2z5k6gHk", title: "Valuation in Four Lessons", channel: "Aswath Damodaran" },
    { id: "b2o0P2rS2Qc", title: "Laws of Valuation", channel: "Aswath Damodaran" },
    { id: "x-wB5Z96458", title: "Investing 101: Factor Investing", channel: "Ben Felix" },
    { id: "MOjS2zuQMdo", title: "The Most Important Lessons in Investing", channel: "Ben Felix" },
    { id: "tQ_1lVl-T5k", title: "Lessons from Financial History", channel: "Patrick Boyle" },
    { id: "O1S7519Z1c0", title: "Private Equity's Quiet Crisis", channel: "Patrick Boyle" },
    { id: "r30IeXyS3YI", title: "THIS is What a Financial Strategy Looks Like", channel: "The Money Guy" },
    { id: "oV15Nf2pYjU", title: "Build a Financial Plan In Your 30s/40s", channel: "The Money Guy" },
    { id: "t_o71mK0uD8", title: "Getting Rid of Debt & Buying Property", channel: "WhiteBoard Finance" },
  ],
};

export default function Learning() {
  const [currentLevel, setCurrentLevel] = useState<Level>("Beginner");
  const [currentLessonIndex, setCurrentLessonIndex] = useState(0);
  const [lessonStep, setLessonStep] = useState<"intro" | "learn" | "quiz" | "complete">("intro");
  const [quizSelected, setQuizSelected] = useState<number | null>(null);
  const [quizResult, setQuizResult] = useState<"correct" | "incorrect" | null>(null);

  // --- Financial Data Calculation for Personalization ---
  const financialData = useMemo(() => {
    const totalIncome = transactions
      .filter(t => t.type === "income")
      .reduce((acc, t) => acc + t.amount, 0);

    const totalExpenses = transactions
      .filter(t => t.type === "expense")
      .reduce((acc, t) => acc + t.amount, 0);

    const savings = totalIncome - totalExpenses;
    const savingsRate = totalIncome > 0 ? (savings / totalIncome) * 100 : 0;

    const needsExpenses = transactions
      .filter(t => t.type === "expense" && t.isEssential)
      .reduce((acc, t) => acc + t.amount, 0);

    const wantsExpenses = transactions
      .filter(t => t.type === "expense" && !t.isEssential)
      .reduce((acc, t) => acc + t.amount, 0);

    const emergencyFund = savingsGoals.find(g => g.category === 'emergency')?.currentAmount || 0;
    const totalInvested = investments.reduce((acc, i) => acc + i.currentValue, 0)
      + sips.reduce((acc, s) => acc + s.currentValue, 0);

    return {
      totalIncome,
      totalExpenses,
      savings,
      savingsRate,
      needsExpenses,
      wantsExpenses,
      emergencyFund,
      totalInvested
    };
  }, []);

  // --- Curriculum Data ---
  const lessons: Record<Level, Lesson[]> = {
    Beginner: [
      {
        id: "b1",
        title: "The 50/30/20 Logic",
        topic: "Budgeting",
        explanation: "The 50/30/20 rule is a simple way to budget. 50% of income goes to Needs (Rent, Food), 30% to Wants (Entertainment, Dining), and 20% to Savings & Debt.",
        getRealLifeExample: (data) => (
          <div className="space-y-2">
            <p>Based on your recent transactions:</p>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div className="p-2 bg-white/5 rounded">
                <span className="text-gray-400">Total Income:</span>
                <div className="font-semibold text-green-400">{formatCompact(data.totalIncome)}</div>
              </div>
              <div className="p-2 bg-white/5 rounded">
                <span className="text-gray-400">Total Spent:</span>
                <div className="font-semibold text-red-400">{formatCompact(data.totalExpenses)}</div>
              </div>
            </div>
            <p className="text-sm mt-2">
              Your "Needs" (Rent, Bills) should ideally be around {formatCompact(data.totalIncome * 0.5)}.
            </p>
          </div>
        ),
        mathBreakdown: [
          { label: "50% Needs", value: formatCompact(financialData.totalIncome * 0.5), formula: "Income × 0.50" },
          { label: "30% Wants", value: formatCompact(financialData.totalIncome * 0.3), formula: "Income × 0.30" },
          { label: "20% Savings", value: formatCompact(financialData.totalIncome * 0.2), formula: "Income × 0.20" },
        ],
        quiz: {
          question: "If your monthly income is ₹50,000, how much should go to 'Wants'?",
          options: ["₹10,000", "₹15,000", "₹25,000", "₹5,000"],
          correctIndex: 1,
          feedback: "Correct! 30% of 50,000 is 15,000. This covers hobbies, dining out, and fun.",
        },
        challenge: "Categorize your last 5 transactions into Needs, Wants, or Savings.",
      },
      {
        id: "b2",
        title: "Building an Iron Shield",
        topic: "Emergency Fund",
        explanation: "An emergency fund covers 3-6 months of essential expenses. It prevents you from going into debt when unexpected things happen (job loss, medical issue).",
        getRealLifeExample: (data) => (
          <div>
            <p className="mb-2">Your current essential expenses (Needs) are approximately <span className="text-red-300">{formatCompact(data.needsExpenses)}/month</span>.</p>
            <p>Your goal should be <span className="text-green-300">{formatCompact(data.needsExpenses * 6)}</span> (6 months).</p>
            <p className="mt-2 text-sm text-gray-400">Current Fund: {formatCompact(data.emergencyFund)}</p>
          </div>
        ),
        mathBreakdown: [
          { label: "Monthly Needs", value: formatCompact(financialData.needsExpenses), formula: "Rent + Food + Bills" },
          { label: "3-Month Target", value: formatCompact(financialData.needsExpenses * 3), formula: "Needs × 3" },
          { label: "6-Month Target", value: formatCompact(financialData.needsExpenses * 6), formula: "Needs × 6" },
        ],
        quiz: {
          question: "Why should you keep your emergency fund in a separate account?",
          options: ["To earn higher interest", "To avoid spending it on daily wants", "To hide it from taxes", "It doesn't matter"],
          correctIndex: 1,
          feedback: "Exactly! Keeping it separate removes the temptation to spend it on non-emergencies.",
        },
        challenge: "Set up an auto-transfer of ₹5,000 to your Emergency Fund goal this month.",
      },
    ],
    Intermediate: [
      {
        id: "i1",
        title: "Magic of Compound Interest",
        topic: "Wealth Building",
        explanation: "Compound interest is earning interest on your interest. It's the secret to exponential growth. The earlier you start, the more you make.",
        getRealLifeExample: (data) => (
          <div>
            <p>You have <span className="text-blue-300">{formatCompact(data.totalInvested)}</span> invested currently.</p>
            <p className="mt-2 text-sm">If you stop adding money but let it grow at 12% for 20 years:</p>
            <div className="bg-white/5 p-2 rounded mt-1 text-center font-mono text-lg text-primary">
              {formatCompact(data.totalInvested * Math.pow(1.12, 20))}
            </div>
            <p className="text-xs text-center text-gray-500">vs {formatCompact(data.totalInvested)} (Principal)</p>
          </div>
        ),
        mathBreakdown: [
          { label: "Year 1", value: "₹1,12,000", formula: "1L + 12%" },
          { label: "Year 10", value: "₹3,10,584", formula: "1L × (1.12)^10" },
          { label: "Year 20", value: "₹9,64,629", formula: "1L × (1.12)^20" },
        ],
        quiz: {
          question: "Which factor impacts compound interest the most?",
          options: ["The Interest Rate", "The Principal Amount", "Time", "The Bank"],
          correctIndex: 2,
          feedback: "Spot on! Time is the biggest multiplier. Starting 10 years earlier can double or triple your result.",
        },
        challenge: "Check the 'expected return' of your SIPs in the Dashboard.",
      }
    ],
    Advanced: [
      {
        id: "a1",
        title: "Inflation: The Silent Killer",
        topic: "Economics",
        explanation: "Inflation reduces the purchasing power of money. If inflation is 6%, your ₹100 will only buy ₹94 worth of goods next year.",
        getRealLifeExample: (data) => (
          <div>
            <p>Your Annual Expenses are approx <span className="text-red-300">{formatCompact(data.totalExpenses * 12)}</span>.</p>
            <p className="mt-2">In 20 years, with 6% inflation, to maintain the SAME lifestyle, you will need:</p>
            <div className="bg-white/5 p-2 rounded mt-1 text-center font-mono text-lg text-red-400">
              {formatCompact((data.totalExpenses * 12) * Math.pow(1.06, 20))}
            </div>
          </div>
        ),
        mathBreakdown: [
          { label: "Current Cost", value: "₹100", formula: "Base" },
          { label: "10 Years @ 6%", value: "₹179", formula: "Cost × 1.79" },
          { label: "20 Years @ 6%", value: "₹320", formula: "Cost × 3.20" },
        ],
        quiz: {
          question: "To beat inflation, your investments must...",
          options: ["Be safe in a locker", "Earn returns higher than the inflation rate", "Be in cash", "Be in government bonds only"],
          correctIndex: 1,
          feedback: "Correct. Real Growth = Returns - Inflation. If returns < inflation, you are losing purchashing power.",
        },
        challenge: "Review your portfolio to ensure at least 60% is in assets that beat inflation (Equity/Gold).",
      }
    ]
  };

  const activeLesson = lessons[currentLevel][currentLessonIndex];

  // --- Handlers ---
  const handleQuizAnswer = (index: number) => {
    setQuizSelected(index);
    if (index === activeLesson.quiz.correctIndex) {
      setQuizResult("correct");
    } else {
      setQuizResult("incorrect");
    }
  };

  const handleNext = () => {
    if (lessonStep === "intro") setLessonStep("learn");
    else if (lessonStep === "learn") setLessonStep("quiz");
    else if (lessonStep === "quiz" && quizResult === "correct") setLessonStep("complete");
    else if (lessonStep === "complete") {
      // Calculate next lesson or level
      const currentLevelLessons = lessons[currentLevel];
      if (currentLessonIndex < currentLevelLessons.length - 1) {
        setCurrentLessonIndex(prev => prev + 1);
        setLessonStep("intro");
        setQuizSelected(null);
        setQuizResult(null);
      } else {
        // Level Up logic (simplified)
        if (currentLevel === "Beginner") setCurrentLevel("Intermediate");
        else if (currentLevel === "Intermediate") setCurrentLevel("Advanced");
        setCurrentLessonIndex(0);
        setLessonStep("intro");
        setQuizSelected(null);
        setQuizResult(null);
      }
    }
  };

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-8 pb-10">

        {/* Level Header with Progress */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold font-display text-white">Financial Academy</h1>
            <p className="text-gray-400">Master your money, one level at a time.</p>
          </div>
          <div className="flex gap-2 p-1 bg-white/5 rounded-full border border-white/10">
            {(["Beginner", "Intermediate", "Advanced"] as Level[]).map((l) => (
              <button
                key={l}
                onClick={() => { setCurrentLevel(l); setCurrentLessonIndex(0); setLessonStep("intro"); }}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${currentLevel === l
                  ? "bg-primary text-primary-foreground shadow-lg"
                  : "text-gray-400 hover:text-white"
                  }`}
              >
                {l}
              </button>
            ))}
          </div>
        </div>

        {/* Main Interactive Lesson Card */}
        <motion.div
          key={activeLesson.id + lessonStep}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
          className="relative overflow-hidden p-6 md:p-10 rounded-3xl bg-card border border-white/10 shadow-2xl min-h-[500px] flex flex-col"
        >
          {/* Progress Bar inside Card */}
          <div className="absolute top-0 left-0 w-full h-1 bg-white/5">
            <motion.div
              className="h-full bg-primary"
              initial={{ width: "0%" }}
              animate={{
                width: lessonStep === "intro" ? "10%" :
                  lessonStep === "learn" ? "50%" :
                    lessonStep === "quiz" ? "80%" : "100%"
              }}
            />
          </div>

          <div className="flex-1 flex flex-col items-center justify-center text-center max-w-2xl mx-auto space-y-6">

            {lessonStep === "intro" && (
              <>
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center mb-4 shadow-glow">
                  <Brain className="w-8 h-8 text-white" />
                </div>
                <h2 className="text-4xl font-bold font-display text-white">{activeLesson.title}</h2>
                <p className="text-xl text-gray-400">Topic: {activeLesson.topic}</p>
                <div className="pt-6">
                  <Button onClick={handleNext} className="h-12 px-8 text-lg rounded-full bg-white text-black hover:bg-gray-200">
                    Start Lesson <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                </div>
              </>
            )}

            {lessonStep === "learn" && (
              <div className="w-full text-left space-y-8">
                {/* Explanation */}
                <section>
                  <h3 className="flex items-center gap-2 text-xl font-semibold text-primary mb-3">
                    <Lightbulb className="w-5 h-5" /> The Concept
                  </h3>
                  <p className="text-lg text-gray-300 leading-relaxed bg-white/5 p-4 rounded-xl border border-white/5">
                    {activeLesson.explanation}
                  </p>
                </section>

                <div className="grid md:grid-cols-2 gap-6">
                  {/* Real Life Example */}
                  <section className="bg-blue-500/10 p-5 rounded-xl border border-blue-500/20">
                    <h3 className="flex items-center gap-2 text-lg font-semibold text-blue-400 mb-3">
                      <Target className="w-5 h-5" /> Your Numbers
                    </h3>
                    <div className="text-gray-300">
                      {activeLesson.getRealLifeExample(financialData)}
                    </div>
                  </section>

                  {/* Math Breakdown */}
                  <section className="bg-purple-500/10 p-5 rounded-xl border border-purple-500/20">
                    <h3 className="flex items-center gap-2 text-lg font-semibold text-purple-400 mb-3">
                      <Calculator className="w-5 h-5" /> The Math
                    </h3>
                    <ul className="space-y-3">
                      {activeLesson.mathBreakdown.map((item, idx) => (
                        <li key={idx} className="flex justify-between items-center border-b border-white/5 pb-2 last:border-0 last:pb-0">
                          <span className="text-gray-400 text-sm">{item.label}</span>
                          <div className="text-right">
                            <span className="block font-semibold text-white">{item.value}</span>
                            <span className="text-xs text-gray-500">{item.formula}</span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </section>
                </div>

                <div className="flex justify-end pt-4">
                  <Button onClick={handleNext} className="bg-primary hover:bg-primary/90 text-white rounded-full px-6">
                    Next: Quiz <ArrowRight className="ml-2 w-4 h-4" />
                  </Button>
                </div>
              </div>
            )}

            {lessonStep === "quiz" && (
              <div className="w-full text-left max-w-xl mx-auto">
                <h3 className="text-2xl font-bold text-white mb-6 text-center">Quick Check</h3>
                <div className="p-6 bg-white/5 rounded-2xl border border-white/10">
                  <p className="text-lg text-gray-200 mb-6 font-medium">{activeLesson.quiz.question}</p>
                  <div className="space-y-3">
                    {activeLesson.quiz.options.map((option, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleQuizAnswer(idx)}
                        disabled={quizResult === "correct"}
                        className={`w-full p-4 rounded-xl text-left border transition-all flex justify-between items-center ${quizSelected === idx
                          ? quizResult === "correct"
                            ? "bg-green-500/20 border-green-500 text-green-300"
                            : "bg-red-500/20 border-red-500 text-red-300"
                          : "bg-black/20 border-white/10 hover:bg-white/10 text-gray-300"
                          }`}
                      >
                        {option}
                        {quizSelected === idx && (
                          quizResult === "correct" ? <CheckCircle2 className="w-5 h-5 text-green-500" /> : null
                        )}
                      </button>
                    ))}
                  </div>

                  <AnimatePresence>
                    {quizResult && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        className={`mt-6 p-4 rounded-lg md:text-center ${quizResult === "correct" ? "bg-green-500/10 text-green-300" : "bg-red-500/10 text-red-300"}`}
                      >
                        <p className="font-medium mb-1">{quizResult === "correct" ? "That's Correct!" : "Not quite."}</p>
                        <p className="text-sm opacity-90">{activeLesson.quiz.feedback}</p>
                        {quizResult === "incorrect" && (
                          <div className="mt-2 text-xs text-gray-400">Try again!</div>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {quizResult === "correct" && (
                  <div className="flex justify-center mt-8">
                    <Button onClick={handleNext} className="bg-white text-black hover:bg-gray-200 rounded-full px-8 py-6 text-lg">
                      Finish Lesson <Star className="ml-2 w-5 h-5 fill-current" />
                    </Button>
                  </div>
                )}
              </div>
            )}

            {lessonStep === "complete" && (
              <>
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", bounce: 0.5 }}
                >
                  <Trophy className="w-24 h-24 text-yellow-500 drop-shadow-glow" />
                </motion.div>
                <h2 className="text-3xl font-bold font-display text-white">Lesson Complete!</h2>
                <div className="bg-white/5 p-6 rounded-2xl max-w-md border border-white/10">
                  <h3 className="text-primary font-semibold mb-2 flex items-center justify-center gap-2">
                    <Star className="w-4 h-4 fill-primary" /> Challenge
                  </h3>
                  <p className="text-gray-300">{activeLesson.challenge}</p>
                </div>
                <div className="flex gap-4 pt-4">
                  <Button
                    variant="outline"
                    onClick={() => { setLessonStep("intro"); setQuizSelected(null); setQuizResult(null); }}
                    className="border-white/20 text-white hover:bg-white/10"
                  >
                    Replay
                  </Button>
                  <Button onClick={handleNext} className="bg-primary hover:bg-primary/90 text-white rounded-full px-8">
                    Next Lesson <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                </div>
              </>
            )}

          </div>
        </motion.div>

        {/* Video Recommendations */}
        <div className="space-y-4">
          <h2 className="text-2xl font-bold font-display text-white flex items-center gap-2">
            <PlayCircle className="w-6 h-6 text-red-500" /> Recommended Videos for {currentLevel}s
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {videoRecommendations[currentLevel].map((video, idx) => (
              <motion.div
                key={video.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="group relative rounded-xl overflow-hidden border border-white/10 bg-card hover:border-primary/50 transition-all cursor-pointer"
                onClick={() => window.open(`https://www.youtube.com/watch?v=${video.id}`, '_blank')}
              >
                {/* Thumbnail Placeholder logic since we don't have real images */}
                <div className="aspect-video bg-black/50 relative flex items-center justify-center group-hover:bg-black/40 transition-colors">
                  <img
                    src={`https://img.youtube.com/vi/${video.id}/hqdefault.jpg`}
                    alt={video.title}
                    className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-12 h-12 rounded-full bg-red-600 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                      <PlayCircle className="w-6 h-6 text-white fill-white" />
                    </div>
                  </div>
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-white line-clamp-2 group-hover:text-primary transition-colors">{video.title}</h3>
                  <p className="text-sm text-gray-500 mt-1">{video.channel}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

      </div>
    </AppLayout>
  );
}
