'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import { ChevronLeft, ChevronRight, Maximize2, Minimize2, ZoomIn, ZoomOut } from 'lucide-react';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

// Configure worker locally if needed, though we set it globally in utils
if (!pdfjs.GlobalWorkerOptions.workerSrc) {
    pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;
}

interface PDFViewerProps {
    file: File | string | null;
    currentPage: number;
    onPageChange?: (page: number) => void;
    onLoadSuccess?: (numPages: number) => void;
}

export default function PDFViewer({
    file,
    currentPage = 1,
    onPageChange,
    onLoadSuccess
}: PDFViewerProps) {
    const [numPages, setNumPages] = useState<number>(0);
    const [scale, setScale] = useState(1.0);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);
    const [containerWidth, setContainerWidth] = useState<number>(0);

    useEffect(() => {
        if (!containerRef.current) return;

        const resizeObserver = new ResizeObserver((entries) => {
            for (const entry of entries) {
                setContainerWidth(entry.contentRect.width);
            }
        });

        resizeObserver.observe(containerRef.current);
        return () => resizeObserver.disconnect();
    }, []);

    function onDocumentLoadSuccess({ numPages }: { numPages: number }) {
        setNumPages(numPages);
        if (onLoadSuccess) onLoadSuccess(numPages);
    }

    const handleZoomIn = () => setScale(prev => Math.min(prev + 0.1, 2.0));
    const handleZoomOut = () => setScale(prev => Math.max(prev - 0.1, 0.5));

    const toggleFullscreen = () => {
        if (!containerRef.current) return;

        if (!document.fullscreenElement) {
            containerRef.current.requestFullscreen();
            setIsFullscreen(true);
        } else {
            document.exitFullscreen();
            setIsFullscreen(false);
        }
    };

    return (
        <div
            ref={containerRef}
            className={`relative flex flex-col items-center justify-center bg-surface-elevated rounded-2xl overflow-hidden border border-border transition-all duration-300 ${isFullscreen ? 'h-screen w-screen rounded-none z-50' : 'h-[600px] w-full shadow-2xl'}`}
        >
            {/* Controls Overlay */}
            <div className="absolute top-4 right-4 z-20 flex items-center gap-2 p-1.5 rounded-lg bg-surface/90 backdrop-blur-md border border-border shadow-lg opacity-0 hover:opacity-100 transition-opacity duration-200">
                <button
                    onClick={handleZoomOut}
                    className="p-1.5 rounded-md hover:bg-text-primary/5 text-text-secondary hover:text-text-primary transition-colors"
                    title="Zoom Out"
                >
                    <ZoomOut className="w-4 h-4" />
                </button>
                <span className="text-xs font-mono text-text-muted min-w-[3ch] text-center">
                    {Math.round(scale * 100)}%
                </span>
                <button
                    onClick={handleZoomIn}
                    className="p-1.5 rounded-md hover:bg-text-primary/5 text-text-secondary hover:text-text-primary transition-colors"
                    title="Zoom In"
                >
                    <ZoomIn className="w-4 h-4" />
                </button>
                <div className="w-px h-4 bg-border mx-1" />
                <button
                    onClick={toggleFullscreen}
                    className="p-1.5 rounded-md hover:bg-text-primary/5 text-text-secondary hover:text-text-primary transition-colors"
                    title={isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
                >
                    {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </button>
            </div>

            {file ? (
                <div className="relative w-full h-full flex items-center justify-center overflow-auto p-8 custom-scrollbar">
                    <Document
                        file={file}
                        onLoadSuccess={onDocumentLoadSuccess}
                        className="flex justify-center shadow-2xl"
                        loading={
                            <div className="flex flex-col items-center gap-4 animate-pulse">
                                <div className="w-12 h-16 bg-surface-elevated rounded-md" />
                                <span className="text-sm text-text-muted">Loading PDF...</span>
                            </div>
                        }
                    >
                        <Page
                            pageNumber={currentPage}
                            width={containerWidth ? Math.min(containerWidth - 64, 1000) * scale : undefined}
                            className="shadow-2xl rounded-lg overflow-hidden border border-border"
                            loading={
                                <div className="w-[600px] h-[400px] bg-surface-elevated animate-pulse rounded-lg flex items-center justify-center">
                                    <span className="text-sm text-text-muted">Loading Slide...</span>
                                </div>
                            }
                            renderTextLayer={false}
                            renderAnnotationLayer={false}
                        />
                    </Document>
                </div>
            ) : (
                <div className="flex flex-col items-center gap-4 text-text-muted">
                    <div className="w-16 h-20 border-2 border-dashed border-border rounded-lg flex items-center justify-center">
                        <span className="text-2xl font-bold opacity-20">PDF</span>
                    </div>
                    <span>No document loaded</span>
                </div>
            )}

            {/* Navigation Overlay */}
            {numPages > 0 && (
                <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex items-center gap-4 px-4 py-2 rounded-full bg-surface/90 backdrop-blur-md border border-border shadow-xl">
                    <button
                        onClick={() => onPageChange?.(Math.max(1, currentPage - 1))}
                        disabled={currentPage <= 1}
                        className="p-2 rounded-full hover:bg-text-primary/5 text-text-secondary hover:text-text-primary disabled:opacity-30 disabled:hover:bg-transparent transition-all"
                    >
                        <ChevronLeft className="w-5 h-5" />
                    </button>

                    <span className="font-medium text-sm text-text-primary font-mono">
                        {currentPage} <span className="text-text-muted">/</span> {numPages}
                    </span>

                    <button
                        onClick={() => onPageChange?.(Math.min(numPages, currentPage + 1))}
                        disabled={currentPage >= numPages}
                        className="p-2 rounded-full hover:bg-text-primary/5 text-text-secondary hover:text-text-primary disabled:opacity-30 disabled:hover:bg-transparent transition-all"
                    >
                        <ChevronRight className="w-5 h-5" />
                    </button>
                </div>
            )}
        </div>
    );
}
