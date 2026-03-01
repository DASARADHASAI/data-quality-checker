import React from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from 'recharts';

export default function Charts({ data }) {
    if (!data || data.length === 0) {
        return (
            <div className="bg-dark-800 border border-dark-700 rounded-xl p-6 shadow-sm h-80 flex items-center justify-center">
                <p className="text-slate-400">No data available for visualization.</p>
            </div>
        );
    }

    const formatYAxis = (tickItem) => {
        if (tickItem >= 1000000) return (tickItem / 1000000).toFixed(1) + 'M';
        if (tickItem >= 1000) return (tickItem / 1000).toFixed(0) + 'k';
        return tickItem;
    };

    return (
        <div className="bg-dark-800 border border-dark-700 rounded-xl p-6 shadow-sm animate-fade-in h-96">
            <h3 className="text-white font-semibold mb-6">Before vs After Analysis Metrics</h3>
            <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data} margin={{ top: 20, right: 30, left: 15, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                        <XAxis dataKey="name" stroke="#94a3b8" tickLine={false} axisLine={false} />
                        <YAxis stroke="#94a3b8" tickLine={false} axisLine={false} tickFormatter={formatYAxis} width={50} />
                        <Tooltip
                            contentStyle={{ backgroundColor: '#1E293B', borderColor: '#334155', color: '#f8fafc', borderRadius: '8px' }}
                            itemStyle={{ color: '#f8fafc' }}
                            cursor={{ fill: '#334155', opacity: 0.4 }}
                        />
                        <Legend wrapperStyle={{ paddingTop: '20px' }} />
                        <Bar dataKey="before" name="Before Cleaning" fill="#64748b" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="after" name="After Cleaning" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}
