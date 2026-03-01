import React from 'react';

export default function MetricsCard({ title, value, difference, icon: Icon, higherIsBetter = true }) {
    const getComparisonColor = () => {
        if (difference === undefined || difference === null || difference === 0) return "text-slate-400";
        if (difference > 0) return higherIsBetter ? "text-emerald-400" : "text-rose-400";
        if (difference < 0) return higherIsBetter ? "text-rose-400" : "text-emerald-400";
        return "text-slate-400";
    };

    const getComparisonText = () => {
        if (difference === undefined || difference === null) return "";
        if (difference === 0) return "No change";
        return `${difference > 0 ? '+' : ''}${difference}`;
    };

    return (
        <div className="bg-dark-800 border border-dark-700 rounded-xl p-5 shadow-sm hover:border-dark-600 transition-colors animate-fade-in">
            <div className="flex justify-between items-start mb-4">
                <h3 className="text-slate-400 font-medium text-sm">{title}</h3>
                {Icon && (
                    <div className="p-2 bg-dark-700/50 rounded-lg text-primary-500">
                        <Icon size={20} />
                    </div>
                )}
            </div>
            <div className="flex items-end gap-3">
                <span className="text-3xl font-bold text-white">{value !== undefined ? value.toLocaleString() : '-'}</span>
                {difference !== undefined && difference !== null && (
                    <span className={`text-sm mb-1 ${getComparisonColor()} font-medium`}>
                        {getComparisonText()}
                    </span>
                )}
            </div>
        </div>
    );
}
