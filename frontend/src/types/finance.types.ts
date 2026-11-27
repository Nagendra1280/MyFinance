export interface Transaction {
    id: string;
    date: Date;
    type: 'income' | 'expense';
    category: string;
    amount: number;
    description: string;
    isEssential: boolean;
}

export interface Investment {
    id: string;
    name: string;
    type: 'stocks' | 'mutual_funds' | 'gold' | 'crypto' | 'fixed_deposit' | 'other';
    amount: number;
    currentValue: number;
    purchaseDate: Date;
    returns: number;
}

export interface SIP {
    id: string;
    name: string;
    monthlyAmount: number;
    totalInvested: number;
    currentValue: number;
    startDate: Date;
    expectedReturn: number;
}

export interface SavingsGoal {
    id: string;
    name: string;
    targetAmount: number;
    currentAmount: number;
    deadline: Date;
    category: 'house' | 'car' | 'travel' | 'retirement' | 'emergency' | 'other';
    monthlyContribution: number;
}

export interface FinancialSummary {
    totalIncome: {
        daily: number;
        monthly: number;
        yearly: number;
    };
    totalExpenses: {
        daily: number;
        monthly: number;
        yearly: number;
    };
    totalInvestments: number;
    totalSIP: number;
    totalSavings: number;
    netBalance: number;
    investmentPercentage: number;
    spendingPercentage: number;
}

export interface ExpenseByCategory {
    category: string;
    amount: number;
    percentage: number;
    color: string;
}

export interface MonthlyData {
    month: string;
    income: number;
    expenses: number;
    savings: number;
}

export interface Insight {
    id: string;
    type: 'warning' | 'success' | 'info' | 'tip';
    message: string;
    icon: string;
}
