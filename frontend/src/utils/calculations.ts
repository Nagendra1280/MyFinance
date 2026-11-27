import { Transaction, FinancialSummary, ExpenseByCategory, Insight } from '@/types/finance.types';
import { categoryColors } from '@/data/financeData';

export const calculateFinancialSummary = (
    transactions: Transaction[],
    totalInvestments: number,
    totalSIP: number,
    totalSavings: number
): FinancialSummary => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const thisYear = new Date(now.getFullYear(), 0, 1);

    // Calculate daily totals
    const dailyTransactions = transactions.filter(t =>
        t.date >= today
    );
    const dailyIncome = dailyTransactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);
    const dailyExpenses = dailyTransactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);

    // Calculate monthly totals
    const monthlyTransactions = transactions.filter(t =>
        t.date >= thisMonth
    );
    const monthlyIncome = monthlyTransactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);
    const monthlyExpenses = monthlyTransactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);

    // Calculate yearly totals
    const yearlyTransactions = transactions.filter(t =>
        t.date >= thisYear
    );
    const yearlyIncome = yearlyTransactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);
    const yearlyExpenses = yearlyTransactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);

    const netBalance = monthlyIncome - monthlyExpenses - totalInvestments;
    const investmentPercentage = monthlyIncome > 0 ? (totalInvestments / monthlyIncome) * 100 : 0;
    const spendingPercentage = monthlyIncome > 0 ? (monthlyExpenses / monthlyIncome) * 100 : 0;

    return {
        totalIncome: {
            daily: dailyIncome,
            monthly: monthlyIncome,
            yearly: yearlyIncome,
        },
        totalExpenses: {
            daily: dailyExpenses,
            monthly: monthlyExpenses,
            yearly: yearlyExpenses,
        },
        totalInvestments,
        totalSIP,
        totalSavings,
        netBalance,
        investmentPercentage,
        spendingPercentage,
    };
};

export const calculateExpensesByCategory = (transactions: Transaction[]): ExpenseByCategory[] => {
    const expenses = transactions.filter(t => t.type === 'expense');
    const totalExpenses = expenses.reduce((sum, t) => sum + t.amount, 0);

    const categoryMap = new Map<string, number>();
    expenses.forEach(t => {
        const current = categoryMap.get(t.category) || 0;
        categoryMap.set(t.category, current + t.amount);
    });

    return Array.from(categoryMap.entries())
        .map(([category, amount]) => ({
            category,
            amount,
            percentage: totalExpenses > 0 ? (amount / totalExpenses) * 100 : 0,
            color: categoryColors[category] || '#95A5A6',
        }))
        .sort((a, b) => b.amount - a.amount);
};

export const calculateMoneyWasted = (transactions: Transaction[]): number => {
    return transactions
        .filter(t => t.type === 'expense' && !t.isEssential)
        .reduce((sum, t) => sum + t.amount, 0);
};

export const generateInsights = (
    transactions: Transaction[],
    summary: FinancialSummary,
    expensesByCategory: ExpenseByCategory[]
): Insight[] => {
    const insights: Insight[] = [];

    // Spending insights
    if (summary.spendingPercentage > 70) {
        insights.push({
            id: 'high-spending',
            type: 'warning',
            message: `You're spending ${summary.spendingPercentage.toFixed(1)}% of your income. Consider reducing expenses.`,
            icon: 'alert-triangle',
        });
    }

    // Investment insights
    if (summary.investmentPercentage < 20) {
        insights.push({
            id: 'low-investment',
            type: 'tip',
            message: `You're investing only ${summary.investmentPercentage.toFixed(1)}% of your income. Aim for at least 20%.`,
            icon: 'trending-up',
        });
    } else {
        insights.push({
            id: 'good-investment',
            type: 'success',
            message: `Great job! You're investing ${summary.investmentPercentage.toFixed(1)}% of your income.`,
            icon: 'check-circle',
        });
    }

    // Category-specific insights
    if (expensesByCategory.length > 0) {
        const topCategory = expensesByCategory[0];
        if (topCategory.percentage > 30 && topCategory.category !== 'Rent') {
            insights.push({
                id: 'high-category',
                type: 'warning',
                message: `${topCategory.category} expenses are ${topCategory.percentage.toFixed(1)}% of total spending. Consider reducing.`,
                icon: 'alert-circle',
            });
        }
    }

    // Money wasted insight
    const moneyWasted = calculateMoneyWasted(transactions);
    if (moneyWasted > summary.totalExpenses.monthly * 0.2) {
        insights.push({
            id: 'money-wasted',
            type: 'info',
            message: `You could save ₹${moneyWasted.toLocaleString('en-IN')} monthly by reducing non-essential expenses.`,
            icon: 'info',
        });
    }

    return insights;
};
