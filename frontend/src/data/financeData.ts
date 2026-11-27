import { Transaction, Investment, SIP, SavingsGoal } from '@/types/finance.types';

// Sample transactions for the last 90 days
export const transactions: Transaction[] = [
    // January Income
    { id: '1', date: new Date('2026-01-01'), type: 'income', category: 'Salary', amount: 85000, description: 'Monthly Salary', isEssential: true },
    { id: '2', date: new Date('2026-01-15'), type: 'income', category: 'Freelance', amount: 25000, description: 'Freelance Project', isEssential: true },

    // January Expenses
    { id: '3', date: new Date('2026-01-02'), type: 'expense', category: 'Rent', amount: 25000, description: 'House Rent', isEssential: true },
    { id: '4', date: new Date('2026-01-05'), type: 'expense', category: 'Food', amount: 3500, description: 'Groceries', isEssential: true },
    { id: '5', date: new Date('2026-01-08'), type: 'expense', category: 'Entertainment', amount: 2500, description: 'Movie & Dinner', isEssential: false },
    { id: '6', date: new Date('2026-01-10'), type: 'expense', category: 'Bills', amount: 4500, description: 'Electricity & Water', isEssential: true },
    { id: '7', date: new Date('2026-01-12'), type: 'expense', category: 'Travel', amount: 1800, description: 'Fuel', isEssential: true },
    { id: '8', date: new Date('2026-01-15'), type: 'expense', category: 'Shopping', amount: 8500, description: 'Clothing', isEssential: false },
    { id: '9', date: new Date('2026-01-18'), type: 'expense', category: 'Food', amount: 4200, description: 'Dining Out', isEssential: false },
    { id: '10', date: new Date('2026-01-20'), type: 'expense', category: 'Subscriptions', amount: 1500, description: 'Netflix, Spotify', isEssential: false },
    { id: '11', date: new Date('2026-01-25'), type: 'expense', category: 'Healthcare', amount: 3200, description: 'Medical Checkup', isEssential: true },

    // February Income
    { id: '12', date: new Date('2026-02-01'), type: 'income', category: 'Salary', amount: 85000, description: 'Monthly Salary', isEssential: true },
    { id: '13', date: new Date('2026-02-10'), type: 'income', category: 'Bonus', amount: 15000, description: 'Performance Bonus', isEssential: true },

    // February Expenses
    { id: '14', date: new Date('2026-02-02'), type: 'expense', category: 'Rent', amount: 25000, description: 'House Rent', isEssential: true },
    { id: '15', date: new Date('2026-02-04'), type: 'expense', category: 'Food', amount: 3800, description: 'Groceries', isEssential: true },
    { id: '16', date: new Date('2026-02-07'), type: 'expense', category: 'Travel', amount: 12000, description: 'Weekend Trip', isEssential: false },
    { id: '17', date: new Date('2026-02-09'), type: 'expense', category: 'Bills', amount: 4200, description: 'Utilities', isEssential: true },
    { id: '18', date: new Date('2026-02-11'), type: 'expense', category: 'Entertainment', amount: 3500, description: 'Concert Tickets', isEssential: false },
    { id: '19', date: new Date('2026-02-14'), type: 'expense', category: 'Shopping', amount: 5500, description: 'Valentine\'s Day', isEssential: false },
    { id: '20', date: new Date('2026-02-16'), type: 'expense', category: 'Food', amount: 2800, description: 'Restaurants', isEssential: false },
];

// Investment portfolio
export const investments: Investment[] = [
    {
        id: 'inv1',
        name: 'Reliance Industries',
        type: 'stocks',
        amount: 50000,
        currentValue: 62000,
        purchaseDate: new Date('2025-06-15'),
        returns: 24,
    },
    {
        id: 'inv2',
        name: 'HDFC Mid Cap Fund',
        type: 'mutual_funds',
        amount: 75000,
        currentValue: 85000,
        purchaseDate: new Date('2025-03-10'),
        returns: 13.33,
    },
    {
        id: 'inv3',
        name: 'Digital Gold',
        type: 'gold',
        amount: 30000,
        currentValue: 33500,
        purchaseDate: new Date('2025-08-20'),
        returns: 11.67,
    },
    {
        id: 'inv4',
        name: 'Bitcoin',
        type: 'crypto',
        amount: 25000,
        currentValue: 28000,
        purchaseDate: new Date('2025-11-05'),
        returns: 12,
    },
    {
        id: 'inv5',
        name: 'Fixed Deposit - SBI',
        type: 'fixed_deposit',
        amount: 100000,
        currentValue: 107000,
        purchaseDate: new Date('2025-01-01'),
        returns: 7,
    },
];

// SIP investments
export const sips: SIP[] = [
    {
        id: 'sip1',
        name: 'Axis Bluechip Fund',
        monthlyAmount: 5000,
        totalInvested: 60000,
        currentValue: 68000,
        startDate: new Date('2025-02-01'),
        expectedReturn: 12,
    },
    {
        id: 'sip2',
        name: 'SBI Small Cap Fund',
        monthlyAmount: 3000,
        totalInvested: 36000,
        currentValue: 40500,
        startDate: new Date('2025-02-01'),
        expectedReturn: 15,
    },
    {
        id: 'sip3',
        name: 'ICICI Prudential Balanced Fund',
        monthlyAmount: 2000,
        totalInvested: 24000,
        currentValue: 26000,
        startDate: new Date('2025-02-01'),
        expectedReturn: 10,
    },
];

// Savings goals
export const savingsGoals: SavingsGoal[] = [
    {
        id: 'goal1',
        name: 'Emergency Fund',
        targetAmount: 500000,
        currentAmount: 325000,
        deadline: new Date('2026-12-31'),
        category: 'emergency',
        monthlyContribution: 15000,
    },
    {
        id: 'goal2',
        name: 'Dream House Down Payment',
        targetAmount: 2000000,
        currentAmount: 450000,
        deadline: new Date('2028-12-31'),
        category: 'house',
        monthlyContribution: 25000,
    },
    {
        id: 'goal3',
        name: 'New Car',
        targetAmount: 800000,
        currentAmount: 180000,
        deadline: new Date('2027-06-30'),
        category: 'car',
        monthlyContribution: 20000,
    },
    {
        id: 'goal4',
        name: 'Europe Vacation',
        targetAmount: 300000,
        currentAmount: 85000,
        deadline: new Date('2026-10-31'),
        category: 'travel',
        monthlyContribution: 12000,
    },
    {
        id: 'goal5',
        name: 'Retirement Fund',
        targetAmount: 10000000,
        currentAmount: 850000,
        deadline: new Date('2050-12-31'),
        category: 'retirement',
        monthlyContribution: 30000,
    },
];

// Category colors
export const categoryColors: Record<string, string> = {
    Food: '#FF6B6B',
    Rent: '#4ECDC4',
    Travel: '#45B7D1',
    Entertainment: '#FFA07A',
    Shopping: '#DDA15E',
    Bills: '#BC6C25',
    Subscriptions: '#9B59B6',
    Healthcare: '#E74C3C',
    Education: '#3498DB',
    Others: '#95A5A6',
};
