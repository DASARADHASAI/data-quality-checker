import React, { useState } from 'react';
import { Database, Upload as UploadIcon, BarChart3, Settings2, Columns, GitCompare, Network } from 'lucide-react';
import { apiService } from '../services/api';

// Components
import UploadArea from '../components/Upload';
import MetricsCard from '../components/MetricsCard';
import ScoreCard from '../components/ScoreCard';
import ComparisonTable from '../components/ComparisonTable';
import Charts from '../components/Charts';

export default function Dashboard() {
    const [activeTab, setActiveTab] = useState('upload');

    // State
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const [fileData, setFileData] = useState(null);
    const [analysisData, setAnalysisData] = useState(null);
    const [cleanData, setCleanData] = useState(null);

    // 1. Upload
    const handleUpload = async (file) => {
        setLoading(true);
        setError(null);
        try {
            const resp = await apiService.uploadFile(file);
            setFileData(resp);
            setActiveTab('profile');
        } catch (err) {
            setError(err.response?.data?.detail || err.message);
        } finally {
            setLoading(false);
        }
    };

    // 2. Analyze
    const handleAnalyze = async () => {
        if (!fileData) return;
        setLoading(true);
        setError(null);
        try {
            const resp = await apiService.analyzeData(fileData.filename);
            setAnalysisData(resp);
            setActiveTab('metrics');
        } catch (err) {
            setError(err.response?.data?.detail || err.message);
        } finally {
            setLoading(false);
        }
    };

    // 3. Clean
    const handleClean = async () => {
        if (!fileData) return;
        setLoading(true);
        setError(null);
        try {
            const resp = await apiService.cleanData(fileData.filename);
            setCleanData(resp);
            setActiveTab('comparison');
        } catch (err) {
            setError(err.response?.data?.detail || err.message);
        } finally {
            setLoading(false);
        }
    };

    // Chart Formatting
    const formatChartData = () => {
        if (!cleanData) return [];
        return [
            { name: 'Missing', before: cleanData.before.missing, after: cleanData.after.missing },
            { name: 'Duplicates', before: cleanData.before.duplicates, after: cleanData.after.duplicates },
            { name: 'Outliers', before: cleanData.before.outliers, after: cleanData.after.outliers },
            { name: 'Anomalies', before: cleanData.before.anomalies, after: cleanData.after.anomalies },
        ];
    };

    const navItems = [
        { id: 'upload', icon: UploadIcon, label: 'Upload Dataset', disabled: false },
        { id: 'profile', icon: Database, label: 'Data Profile', disabled: !fileData },
        { id: 'metrics', icon: BarChart3, label: 'Quality Metrics', disabled: !analysisData },
        { id: 'clean', icon: Settings2, label: 'Cleaning Results', disabled: !cleanData },
        { id: 'comparison', icon: GitCompare, label: 'Comparison View', disabled: !cleanData },
    ];

    return (
        <div className="flex h-screen bg-dark-900 text-slate-200 overflow-hidden font-sans">
            {/* Sidebar Navigation */}
            <div className="w-64 bg-dark-800 border-r border-dark-700 flex flex-col shrink-0">
                <div className="p-6 border-b border-dark-700 flex items-center gap-3">
                    <div className="p-2 bg-gradient-to-br from-primary-500 to-indigo-600 rounded-lg text-white shadow-lg shadow-primary-500/20">
                        <Database size={24} />
                    </div>
                    <h1 className="font-bold tracking-tight text-white text-lg">
                        Data<span className="text-primary-400">Q</span> Check
                    </h1>
                </div>

                <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
                    {navItems.map((item) => (
                        <button
                            key={item.id}
                            disabled={item.disabled}
                            onClick={() => setActiveTab(item.id)}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all 
                ${item.disabled ? 'opacity-40 cursor-not-allowed' : ''} 
                ${activeTab === item.id
                                    ? 'bg-primary-500/10 text-primary-400 font-medium'
                                    : 'text-slate-400 hover:bg-dark-700/50 hover:text-slate-200'}`}
                        >
                            <item.icon size={18} />
                            {item.label}
                        </button>
                    ))}
                </nav>
            </div>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col h-full overflow-y-auto">
                <header className="h-16 border-b border-dark-700 bg-dark-900/50 backdrop-blur-sm sticky top-0 z-20 flex items-center px-8">
                    <h2 className="text-xl font-semibold text-white capitalize">
                        {navItems.find(i => i.id === activeTab)?.label}
                    </h2>
                </header>

                <main className="flex-1 p-8">

                    {/* SECTION: UPLOAD */}
                    {activeTab === 'upload' && (
                        <UploadArea onUpload={handleUpload} isUploading={loading} error={error} />
                    )}

                    {/* SECTION: DATA PROFILE */}
                    {activeTab === 'profile' && fileData && (
                        <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                <MetricsCard title="Total Rows" value={fileData.profile.total_rows} icon={Database} />
                                <MetricsCard title="Total Columns" value={fileData.profile.total_columns} icon={Columns} />
                            </div>

                            <div className="bg-dark-800 border border-dark-700 rounded-xl p-6">
                                <h3 className="text-white font-semibold mb-4">Dataset Schema</h3>
                                <div className="flex gap-4 mb-4">
                                    <button onClick={handleAnalyze} disabled={loading} className="bg-primary-600 hover:bg-primary-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow flex items-center gap-2">
                                        {loading ? 'Analyzing...' : 'Run Quality Analysis'}
                                    </button>
                                </div>
                                {error && <p className="text-rose-400 text-sm mb-4">{error}</p>}

                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-sm text-slate-300">
                                        <thead className="bg-dark-900/50 text-slate-400 text-xs uppercase border-b border-dark-700">
                                            <tr>
                                                <th className="px-4 py-3">Column Name</th>
                                                <th className="px-4 py-3">Data Type</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-dark-700">
                                            {fileData.profile.columns.map(col => (
                                                <tr key={col}>
                                                    <td className="px-4 py-3 font-medium text-slate-200">{col}</td>
                                                    <td className="px-4 py-3 font-mono text-emerald-400/90 text-xs">
                                                        {fileData.profile.data_types[col]}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* SECTION: METRICS (BEFORE) */}
                    {activeTab === 'metrics' && analysisData && (
                        <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
                            <div className="flex justify-between items-center mb-6">
                                <div>
                                    <h3 className="text-lg font-medium text-white mb-1">Baseline Quality Assessment</h3>
                                    <p className="text-slate-400 text-sm">Reviewing the dataset before any modifications</p>
                                </div>
                                <button onClick={handleClean} disabled={loading} className="bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-2.5 rounded-xl text-sm font-medium transition-colors shadow-lg flex items-center gap-2">
                                    {loading ? 'Cleaning...' : 'Apply Intelligent Auto-Clean'}
                                </button>
                            </div>

                            {error && <p className="text-rose-400 text-sm mb-4">{error}</p>}

                            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                                <div className="lg:col-span-1 border border-dark-700 rounded-xl overflow-hidden shadow-sm">
                                    <ScoreCard score={analysisData.score_before} />
                                </div>
                                <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <MetricsCard title="Total Rows" value={analysisData.before.total_rows} />
                                    <MetricsCard title="Total Columns" value={analysisData.before.total_columns} />
                                    <MetricsCard title="Missing Values" value={analysisData.before.missing} higherIsBetter={false} />
                                    <MetricsCard title="Duplicate Rows" value={analysisData.before.duplicates} higherIsBetter={false} />
                                    <MetricsCard title="Outliers (IQR)" value={analysisData.before.outliers} higherIsBetter={false} />
                                    <MetricsCard title="Anomalies Detected" value={analysisData.before.anomalies} higherIsBetter={false} />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* SECTION: CLEANING RESULTS */}
                    {activeTab === 'clean' && cleanData && (
                        <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
                            <div className="mb-6">
                                <h3 className="text-lg font-medium text-white mb-1">Post-Cleaning Quality Evaluation</h3>
                                <p className="text-slate-400 text-sm">Showing improved dataset metrics</p>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                                <div className="lg:col-span-1 border border-dark-700 rounded-xl overflow-hidden shadow-sm">
                                    <ScoreCard score={cleanData.score_after} previousScore={cleanData.score_before} />
                                </div>
                                <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    <MetricsCard title="Rows after removing duplicates" value={cleanData.after.total_rows} difference={cleanData.after.total_rows - cleanData.before.total_rows} />
                                    <MetricsCard title="Duplicates after cleaning" value={cleanData.after.duplicates} difference={cleanData.after.duplicates - cleanData.before.duplicates} higherIsBetter={false} />
                                    <MetricsCard title="Outliers Capped" value={cleanData.before.outliers - cleanData.after.outliers} />
                                    <MetricsCard title="Final duplicates after full cleaning" value={cleanData.after.duplicates} />
                                    <MetricsCard title="Updated Missing" value={cleanData.after.missing} difference={cleanData.after.missing - cleanData.before.missing} higherIsBetter={false} />
                                    <MetricsCard title="Updated Anomalies" value={cleanData.after.anomalies} difference={cleanData.after.anomalies - cleanData.before.anomalies} higherIsBetter={false} />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* SECTION: COMPARISON VIEW */}
                    {activeTab === 'comparison' && cleanData && (
                        <div className="max-w-6xl mx-auto space-y-6 animate-fade-in pb-10">
                            {/* Full Width Table */}
                            <div className="bg-dark-800 border border-dark-700 rounded-xl p-6 shadow-sm w-full">
                                <h3 className="text-white font-semibold mb-4">Quality Improvement Breakdown</h3>
                                <ComparisonTable before={cleanData.before} after={cleanData.after} />
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                <div className="lg:col-span-2">
                                    <Charts data={formatChartData()} />
                                </div>

                                {/* Export Options */}
                                <div className="bg-dark-800 border border-dark-700/80 rounded-xl p-5 shadow-sm w-full h-[inherit] flex flex-col justify-center">
                                    <h3 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Export Results</h3>
                                    <div className="flex flex-col gap-3">
                                        <a
                                            href={`http://127.0.0.1:8000${cleanData.json_report_url}`}
                                            target="_blank" rel="noreferrer"
                                            className="w-full flex justify-center items-center gap-2 bg-dark-700 hover:bg-dark-600 text-white px-4 py-3 rounded-lg text-sm font-medium transition-colors border border-dark-600"
                                        >
                                            Download JSON Report
                                        </a>
                                        <a
                                            href={`http://127.0.0.1:8000${cleanData.cleaned_file_url}`}
                                            target="_blank" rel="noreferrer"
                                            className="w-full flex justify-center items-center gap-2 bg-primary-600 hover:bg-primary-500 text-white px-4 py-3 rounded-lg text-sm font-medium transition-colors shadow-sm"
                                        >
                                            Download Cleaned CSV
                                        </a>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                </main>
            </div>
        </div>
    );
}
