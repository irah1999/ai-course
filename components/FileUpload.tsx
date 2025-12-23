'use client';

import React, { useState, useCallback } from 'react';
import { Upload, FileText, AlertCircle, Loader2 } from 'lucide-react';
import { validatePDFFile } from '@/lib/pdf-utils';

interface FileUploadProps {
    onFileSelect: (file: File) => void;
    isProcessing?: boolean;
}

export default function FileUpload({ onFileSelect, isProcessing = false }: FileUploadProps) {
    const [dragActive, setDragActive] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleDrag = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setDragActive(true);
        } else if (e.type === 'dragleave') {
            setDragActive(false);
        }
    }, []);

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        setError(null);

        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            const file = e.dataTransfer.files[0];
            processFile(file);
        }
    }, []);

    const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        e.preventDefault();
        if (e.target.files && e.target.files[0]) {
            processFile(e.target.files[0]);
        }
    }, []);

    const processFile = (file: File) => {
        const { valid, error } = validatePDFFile(file);
        if (!valid) {
            setError(error || 'Invalid file');
            return;
        }
        onFileSelect(file);
    };

    return (
        <div className="w-full max-w-xl mx-auto">
            <div
                className={`relative group cursor-pointer transition-all duration-300 ease-out
          ${dragActive
                        ? 'scale-[1.02] border-primary bg-surface/80'
                        : 'hover:border-primary/50 bg-surface/50'}
          ${error ? 'border-error/50' : 'border-border'}
          border-2 border-dashed rounded-2xl p-12 text-center
          backdrop-blur-sm`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                onClick={() => document.getElementById('file-upload')?.click()}
            >
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-accent/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                <div className="relative z-10 flex flex-col items-center gap-4">
                    <div className={`p-4 rounded-full bg-surface-elevated shadow-lg transition-transform duration-300 group-hover:scale-110 group-hover:shadow-glow
            ${isProcessing ? 'animate-pulse' : ''}`}>
                        {isProcessing ? (
                            <Loader2 className="w-8 h-8 text-primary animate-spin" />
                        ) : (
                            <Upload className="w-8 h-8 text-primary" />
                        )}
                    </div>

                    <div className="space-y-2">
                        <h3 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-white/70">
                            {isProcessing ? 'Processing Course Material...' : 'Upload Course PDF'}
                        </h3>
                        <p className="text-text-secondary text-sm max-w-xs mx-auto">
                            Drag and drop your slide deck here, or click to browse. Supported format: PDF (max 50MB)
                        </p>
                    </div>

                    {!isProcessing && (
                        <div className="flex items-center gap-2 text-xs text-text-muted mt-2 px-3 py-1 rounded-full bg-surface-elevated/50 border border-white/5">
                            <FileText className="w-3 h-3" />
                            <span>PDF Documents only</span>
                        </div>
                    )}
                </div>

                <input
                    id="file-upload"
                    type="file"
                    className="hidden"
                    accept=".pdf"
                    onChange={handleChange}
                    disabled={isProcessing}
                />
            </div>

            {error && (
                <div className="mt-4 flex items-center gap-2 p-3 rounded-lg bg-error/10 border border-error/20 text-error text-sm animate-fade-in">
                    <AlertCircle className="w-4 h-4" />
                    <span>{error}</span>
                </div>
            )}
        </div>
    );
}
