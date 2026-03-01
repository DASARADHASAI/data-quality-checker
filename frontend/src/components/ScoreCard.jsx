import React from 'react';
import { Database } from 'lucide-react';

export default function ScoreCard({ score, previousScore }) {
    const getScoreColor = (s) => {
        if (s >= 90) return 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20';
        if (s >= 70) return 'text-amber-400 bg-amber-400/10 border-amber-400/20';
        return 'text-rose-400 bg-rose-400/10 border-rose-400/20';
    };

    const diff = previousScore && score !== previousScore ? (score - previousScore).toFixed(1) : null;

    return (
        <div className="bg-gradient-to-br from-dark-800 to-dark-900 border border-dark-700 rounded-xl p-6 shadow-xl relative overflow-hidden flex flex-col items-center justify-center animate-fade-in w-full h-full min-h-[250px]">
            <div className="absolute top-0 right-0 p-4 opacity-10">
                <Database size={120} />
            </div>
            <h3 className="text-slate-300 font-medium z-10 mb-2 mt-4 text-sm tracking-wider uppercase">Data Quality Score</h3>
            <div className={`z-10 text-6xl font-black mb-2 px-6 py-4 rounded-2xl border ${getScoreColor(score || 0)} shadow-inner`}>
                {score !== undefined ? score : '-'}
            </div>
            <div className="h-2 w-full bg-dark-700 rounded-full mt-4 overflow-hidden z-10 max-w-[80%]">
                <div
                    className="h-full bg-gradient-to-r from-primary-600 to-emerald-400 transition-all duration-1000 ease-out"
                    style={{ width: `${score || 0}%` }}
                />
            </div>
            {diff && (
                <div className={`mt-4 text-sm font-medium z-10 ${diff > 0 ? 'text-emerald-400' : 'text-slate-400'}`}>
                    {diff > 0 ? `+${diff}% Improvement` : 'No change'}
                </div>
            )}
        </div>
    );
}
