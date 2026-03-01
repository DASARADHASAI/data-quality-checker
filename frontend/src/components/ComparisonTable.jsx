import React from 'react';

export default function ComparisonTable({ before, after }) {
    if (!before || !after) return null;

    const metrics = [
        { label: 'Total Rows', b: before.total_rows, a: after.total_rows, diff: after.total_rows - before.total_rows, isScore: false, descAfter: 'Rows after removing duplicates' },
        { label: 'Total Columns', b: before.total_columns, a: after.total_columns, diff: after.total_columns - before.total_columns, isScore: false, descAfter: 'Final Columns' },
        { label: 'Missing Values', b: before.missing, a: after.missing, diff: after.missing - before.missing, isScore: false, descAfter: 'Remaining Missing' },
        { label: 'Duplicate Rows', b: before.duplicates, a: after.duplicates, diff: after.duplicates - before.duplicates, isScore: false, descAfter: 'Final duplicates after full cleaning' },
        { label: 'Outliers (IQR)', b: before.outliers, a: after.outliers, diff: after.outliers - before.outliers, isScore: false, descAfter: 'Outliers capped' },
        { label: 'Anomalies Detected', b: before.anomalies, a: after.anomalies, diff: after.anomalies - before.anomalies, isScore: false, descAfter: 'Remaining Anomalies' },
        { label: 'Data Quality Score', b: before.quality_score, a: after.quality_score, diff: parseFloat((after.quality_score - before.quality_score).toFixed(2)), isScore: true, descAfter: 'Final Score' }
    ];

    return (
        <div className="bg-dark-800 border border-dark-700 rounded-xl overflow-hidden shadow-sm animate-fade-in">
            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-300">
                    <thead className="bg-dark-900/50 text-slate-400 text-xs uppercase border-b border-dark-700">
                        <tr>
                            <th scope="col" className="px-6 py-4 font-medium">Metric</th>
                            <th scope="col" className="px-6 py-4 font-medium">Before Cleaning</th>
                            <th scope="col" className="px-6 py-4 font-medium">After Cleaning</th>
                            <th scope="col" className="px-6 py-4 font-medium">Description (After)</th>
                            <th scope="col" className="px-6 py-4 font-medium text-right">Difference</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-dark-700">
                        {metrics.map((metric, idx) => {
                            const diffColor = metric.isScore
                                ? (metric.diff > 0 ? 'text-emerald-400' : metric.diff < 0 ? 'text-rose-400' : 'text-slate-500')
                                : (metric.diff < 0 ? 'text-emerald-400' : metric.diff > 0 ? 'text-rose-400' : 'text-slate-500');

                            const diffText = metric.diff > 0 ? `+${metric.diff}` : metric.diff === 0 ? '-' : metric.diff;

                            return (
                                <tr key={idx} className="hover:bg-dark-700/30 transition-colors">
                                    <td className="px-6 py-4 font-medium text-white">{metric.label}</td>
                                    <td className="px-6 py-4">{metric.b.toLocaleString()}</td>
                                    <td className="px-6 py-4 font-medium text-slate-200">{metric.a.toLocaleString()}</td>
                                    <td className="px-6 py-4 text-xs text-slate-400">{metric.descAfter}</td>
                                    <td className={`px-6 py-4 text-right font-medium ${diffColor}`}>
                                        {diffText}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
