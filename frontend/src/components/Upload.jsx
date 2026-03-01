import React, { useState } from 'react';
import { Upload, FileCheck, RefreshCw, AlertCircle } from 'lucide-react';

export default function UploadArea({ onUpload, isUploading, error }) {
    const [dragActive, setDragActive] = useState(false);
    const [file, setFile] = useState(null);

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") setDragActive(true);
        else if (e.type === "dragleave") setDragActive(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            const droppedFile = e.dataTransfer.files[0];
            if (droppedFile.name.endsWith('.csv')) {
                setFile(droppedFile);
            }
        }
    };

    const handleProcess = () => {
        if (file) {
            onUpload(file);
        }
    };

    const formatFileSize = (bytes) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    return (
        <div className="max-w-3xl mx-auto w-full">
            <div
                className={`border-2 border-dashed rounded-2xl p-16 text-center transition-all duration-300 flex flex-col items-center justify-center min-h-[400px]
          ${dragActive ? 'border-primary-400 bg-primary-500/5 scale-[1.02]' : 'border-dark-700 bg-dark-800/50 hover:border-dark-600'}
          ${file ? 'border-emerald-500/50 bg-emerald-500/5' : ''}
        `}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
            >
                {!file ? (
                    <>
                        <div className="w-20 h-20 bg-dark-800 rounded-full flex items-center justify-center text-slate-400 mb-6 shadow-xl border border-dark-700">
                            <Upload size={32} />
                        </div>
                        <h3 className="text-2xl font-semibold text-white mb-3">Upload your dataset</h3>
                        <p className="text-slate-400 mb-8 max-w-sm text-center">Drag and drop your CSV file here, or click the button below to browse.</p>

                        <label className="cursor-pointer bg-primary-600 hover:bg-primary-500 text-white px-6 py-3 rounded-xl font-medium transition-colors shadow-lg shadow-primary-500/25">
                            Browse Files
                            <input type="file" className="hidden" accept=".csv" onChange={(e) => setFile(e.target.files[0])} />
                        </label>
                    </>
                ) : (
                    <>
                        <div className="w-20 h-20 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mb-6 shadow-xl border border-emerald-500/30">
                            <FileCheck size={32} />
                        </div>
                        <h3 className="text-2xl font-semibold text-white mb-2 text-emerald-400">{file.name}</h3>
                        <p className="text-slate-400 mb-8">{formatFileSize(file.size)} • Ready to upload</p>

                        <div className="flex gap-4">
                            <button
                                onClick={() => setFile(null)}
                                className="px-6 py-3 rounded-xl font-medium border border-dark-600 text-slate-300 hover:bg-dark-700 transition-colors bg-dark-800"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleProcess} disabled={isUploading}
                                className="px-8 py-3 rounded-xl font-medium bg-primary-600 text-white hover:bg-primary-500 transition-colors shadow-lg shadow-primary-500/25 flex items-center gap-2 disabled:opacity-50 disabled:cursor-wait"
                            >
                                {isUploading && <RefreshCw size={18} className="animate-spin" />}
                                {isUploading ? 'Uploading...' : 'Launch Analysis'}
                            </button>
                        </div>
                    </>
                )}
            </div>

            {error && (
                <div className="mt-6 p-4 bg-rose-500/10 border border-rose-500/20 rounded-xl flex items-start gap-3 text-rose-400 animate-fade-in">
                    <AlertCircle className="shrink-0 mt-0.5" size={18} />
                    <div>
                        <h4 className="font-semibold text-sm mb-1">Upload Failed</h4>
                        <p className="text-sm opacity-90">{error}</p>
                    </div>
                </div>
            )}
        </div>
    );
}
