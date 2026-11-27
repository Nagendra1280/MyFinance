import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';
import { formatCompact, formatPercentage } from '@/utils/formatters';

interface KPICardProps {
    label: string;
    value: string | number;
    change?: string;
    trend?: 'up' | 'down' | 'neutral';
    icon: LucideIcon;
    colorScheme?: 'green' | 'red' | 'blue' | 'purple';
    isCompact?: boolean;
}

const colorClasses = {
    green: {
        bg: 'bg-emerald-500/10',
        icon: 'text-emerald-500',
        trend: 'text-emerald-500',
    },
    red: {
        bg: 'bg-red-500/10',
        icon: 'text-red-500',
        trend: 'text-red-500',
    },
    blue: {
        bg: 'bg-blue-500/10',
        icon: 'text-blue-500',
        trend: 'text-blue-500',
    },
    purple: {
        bg: 'bg-purple-500/10',
        icon: 'text-purple-500',
        trend: 'text-purple-500',
    },
};

export default function KPICard({
    label,
    value,
    change,
    trend = 'neutral',
    icon: Icon,
    colorScheme = 'blue',
    isCompact = false,
}: KPICardProps) {
    const colors = colorClasses[colorScheme];
    const displayValue = typeof value === 'number' ? (isCompact ? formatCompact(value) : value.toLocaleString('en-IN')) : value;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-5 rounded-xl bg-white/10 backdrop-blur-xl border border-white/20 shadow-2xl hover:bg-white/15 transition-all duration-300 hover:shadow-[0_0_30px_rgba(255,255,255,0.1)] hover:scale-105"
        >
            <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-muted-foreground font-medium">{label}</span>
                <div className={`w-10 h-10 rounded-lg ${colors.bg} flex items-center justify-center`}>
                    <Icon className={`w-5 h-5 ${colors.icon}`} />
                </div>
            </div>
            <p className="text-2xl font-bold text-foreground mb-1">{displayValue}</p>
            {change && (
                <div className="flex items-center gap-1">
                    <span className={`text-xs font-medium ${colors.trend}`}>{change}</span>
                </div>
            )}
        </motion.div>
    );
}
