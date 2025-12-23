'use client';

import React from 'react';
import { Mic, Square, Play, Activity } from 'lucide-react';

interface CourseControlsProps {
    isActive: boolean;
    isConnecting: boolean;
    onStart: () => void;
    onStop: () => void;
    currentPage: number;
    totalPages: number;
}

export default function CourseControls({
    isActive,
    isConnecting,
    onStart,
    onStop,
    currentPage,
    totalPages
}: CourseControlsProps) {
    const progress = (currentPage / totalPages) * 100;

    return (
        <div className="w-full bg-surface border-t border-border p-4 lg:p-6 shadow-2xl z-40">
            <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">

                {/* Helper Status */}
                <div className="flex items-center gap-4 w-full md:w-auto">
                    <div className={`relative w-12 h-12 rounded-full flex items-center justify-center transition-all duration-500
            ${isActive
                            ? 'bg-primary/10 border-2 border-primary shadow-glow'
                            : 'bg-surface-elevated border border-border'}`}>
                        {isActive ? (
                            <div className="relative">
                                <span className="absolute -top-1 -right-1 w-3 h-3 bg-success rounded-full animate-pulse shadow-glow" />
                                <Activity className="w-6 h-6 text-primary animate-pulse" />
                            </div>
                        ) : (
                            <Mic className="w-6 h-6 text-text-muted" />
                        )}
                    </div>

                    <div className="flex flex-col">
                        <h3 className="font-semibold text-text-primary">
                            {isActive ? 'Prof. Alex is live' : 'AI Instructor Ready'}
                        </h3>
                        <span className="text-xs text-text-muted flex items-center gap-1">
                            {isActive ? (
                                <span className="text-success flex items-center gap-1">
                                    <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
                                    Listening & Teaching
                                </span>
                            ) : (
                                'Waiting to start session'
                            )}
                        </span>
                    </div>
                </div>

                {/* Action Button */}
                <div className="w-full md:w-auto flex justify-center">
                    <button
                        onClick={isActive ? onStop : onStart}
                        disabled={isConnecting}
                        className={`
              relative overflow-hidden group w-full md:w-48 py-3 rounded-xl font-bold text-sm tracking-wide transition-all duration-300
              ${isActive
                                ? 'bg-surface-elevated text-error border border-error/20 hover:bg-error/10 hover:border-error/50'
                                : 'bg-gradient-to-r from-primary to-accent text-white shadow-lg hover:shadow-glow hover:-translate-y-0.5'}
              disabled:opacity-50 disabled:cursor-not-allowed
            `}
                    >
                        <div className="flex items-center justify-center gap-2 relative z-10">
                            {isConnecting ? (
                                <>
                                    <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                                    <span>Connecting...</span>
                                </>
                            ) : isActive ? (
                                <>
                                    <Square className="w-4 h-4 fill-current" />
                                    <span>End Session</span>
                                </>
                            ) : (
                                <>
                                    <Play className="w-4 h-4 fill-current" />
                                    <span>Start Class</span>
                                </>
                            )}
                        </div>

                        {!isActive && <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />}
                    </button>
                </div>

                {/* Progress */}
                <div className="w-full md:w-64 hidden md:block">
                    <div className="flex items-center justify-between text-xs text-text-muted mb-2">
                        <span>Course Progress</span>
                        <span>{Math.round(progress)}%</span>
                    </div>
                    <div className="h-2 bg-surface-elevated rounded-full overflow-hidden border border-border">
                        <div
                            className="h-full bg-gradient-to-r from-primary to-accent transition-all duration-500 ease-out"
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                </div>

            </div>
        </div>
    );
}
