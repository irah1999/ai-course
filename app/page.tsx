'use client';

import React, { useState, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import Header from '@/components/Header';
import FileUpload from '@/components/FileUpload';
import CourseControls from '@/components/CourseControls';

const PDFViewer = dynamic(() => import('@/components/PDFViewer'), { ssr: false });
import { parsePdfAction } from '@/app/actions/pdf-parser';
import { RetellService } from '@/lib/retell-service';
import { PDFDocument } from '@/lib/types';
import { BookOpen, Settings, AlertTriangle } from 'lucide-react';

export default function Home() {
  // State
  const [file, setFile] = useState<File | null>(null);
  const [pdfDocument, setPdfDocument] = useState<PDFDocument | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSessionActive, setIsSessionActive] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Configuration (In a real app, these might come from a DB or specific user inputs)
  const [agentId, setAgentId] = useState('YOUR_RETELL_AGENT_ID');
  const [showConfig, setShowConfig] = useState(false);

  // Service Ref
  const retellService = useRef<RetellService | null>(null);

  // Initialize Retell Service on Mount
  useEffect(() => {
    retellService.current = new RetellService({
      agentId: agentId,
      apiKey: '', // API Key is handled in backend
    });

    retellService.current.onPageChange((page) => {
      console.log('AI requested page change to:', page);
      setCurrentPage(page);
    });

    return () => {
      retellService.current?.destroy();
    };
  }, [agentId]);

  // Handle File Upload
  const handleFileSelect = async (selectedFile: File) => {
    setIsProcessing(true);
    setError(null);
    try {
      // 1. Set File for Viewer
      setFile(selectedFile);

      // 2. Extract Text for AI via Server Action (Backend)
      const formData = new FormData();
      formData.append('file', selectedFile);

      const doc = await parsePdfAction(formData);
      setPdfDocument(doc);

      // 3. Initialize Service with Doc
      if (retellService.current) {
        await retellService.current.initialize(doc);
      }
    } catch (err) {
      console.error('Error processing PDF:', err);
      setError('Failed to process PDF. Please try another file.');
      setFile(null);
    } finally {
      setIsProcessing(false);
    }
  };

  // Session Controls
  const startSession = async () => {
    if (!retellService.current || !pdfDocument) return;

    setIsConnecting(true);
    setError(null);
    try {
      await retellService.current.startCall();
      setIsSessionActive(true);
    } catch (err) {
      console.error('Failed to start session:', err);
      setError('Failed to connect to AI Instructor. Please check your Agent ID and try again.');
    } finally {
      setIsConnecting(false);
    }
  };

  const stopSession = async () => {
    if (!retellService.current) return;
    await retellService.current.stopCall();
    setIsSessionActive(false);
  };

  const handleManualPageChange = (page: number) => {
    setCurrentPage(page);
    // Optional: Notify AI of manual change if the API supports it
    retellService.current?.goToPage(page);
  };

  return (
    <div className="min-h-screen bg-background text-text-primary selection:bg-primary/30">
      <Header />

      <main className="pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto min-h-[calc(100vh-80px)]">

        {/* Error Banner */}
        {error && (
          <div className="mb-8 p-4 rounded-xl bg-error/10 border border-error/20 flex items-center gap-3 text-error animate-slide-up">
            <AlertTriangle className="w-5 h-5 flex-shrink-0" />
            <span className="font-medium">{error}</span>
          </div>
        )}

        {/* View: Course Mode */}
        {file && pdfDocument ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fade-in">
            {/* Main Content Area (PDF) */}
            <div className="lg:col-span-8 flex flex-col gap-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-white">{pdfDocument.fileName}</h2>
                  <p className="text-text-muted text-sm">
                    {pdfDocument.numPages} Slides • {isSessionActive ? 'Session in Progress' : 'Ready to Start'}
                  </p>
                </div>

                <button
                  onClick={() => setFile(null)}
                  className="px-4 py-2 text-sm font-medium text-text-muted hover:text-white transition-colors"
                >
                  Change File
                </button>
              </div>

              <PDFViewer
                file={file}
                currentPage={currentPage}
                onPageChange={handleManualPageChange}
              />
            </div>

            {/* Sidebar (Context & Controls) */}
            <div className="lg:col-span-4 flex flex-col gap-6">
              {/* Agent Configuration (Temporary for Demo) */}
              <div className="p-6 rounded-2xl bg-surface border border-border">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-lg flex items-center gap-2">
                    <Settings className="w-5 h-5 text-primary" />
                    <span className="bg-clip-text text-transparent bg-gradient-to-r from-white to-white/70">
                      Configuration
                    </span>
                  </h3>
                  <button
                    onClick={() => setShowConfig(!showConfig)}
                    className="text-xs text-primary hover:underline"
                  >
                    {showConfig ? 'Hide' : 'Edit'}
                  </button>
                </div>

                {showConfig ? (
                  <div className="space-y-4 animate-slide-up">
                    <div>
                      <label className="block text-xs font-medium text-text-muted mb-1.5 uppercase tracking-wider">
                        Retell Agent ID
                      </label>
                      <input
                        type="text"
                        value={agentId}
                        onChange={(e) => setAgentId(e.target.value)}
                        placeholder="e.g. agent_..."
                        className="input font-mono text-sm"
                      />
                      <p className="mt-2 text-xs text-text-muted">
                        Enter your Retell AI Agent ID here to connect using the configured system prompt.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-sm text-text-secondary">
                    <span className="w-2 h-2 rounded-full bg-success/50" />
                    <span className="font-mono text-xs opacity-50 truncate">{agentId}</span>
                  </div>
                )}
              </div>

              {/* Course Context Card */}
              <div className="flex-1 p-6 rounded-2xl bg-gradient-to-b from-surface to-surface-elevated border border-border relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl group-hover:bg-primary/10 transition-colors" />

                <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-accent" />
                  Current Slide Context
                </h3>

                <div className="space-y-4 relative z-10">
                  <div className="p-4 rounded-xl bg-background/50 border border-white/5 backdrop-blur-sm">
                    <span className="text-xs font-medium text-primary mb-1 block">Slide {currentPage}</span>
                    <p className="text-sm text-text-secondary line-clamp-6 leading-relaxed">
                      {pdfDocument.pages[currentPage - 1]?.text || 'No text content available for this slide.'}
                    </p>
                  </div>

                  {currentPage < pdfDocument.numPages && (
                    <div className="p-4 rounded-xl bg-surface-elevated/50 border border-white/5/50 border-dashed">
                      <span className="text-xs font-medium text-text-muted mb-1 block">Coming Up Next</span>
                      <p className="text-xs text-text-muted line-clamp-2">
                        {pdfDocument.pages[currentPage]?.text.substring(0, 100)}...
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* View: Upload Mode */
          <div className="flex flex-col items-center justify-center min-h-[60vh] gap-12 animate-fade-in">
            <div className="text-center space-y-6 max-w-2xl">
              <h1 className="text-5xl md:text-6xl font-bold tracking-tight">
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-white via-white to-white/50">
                  Transform Any PDF into an
                </span>
                <br />
                <span className="gradient-text">Interactive AI Course</span>
              </h1>
              <p className="text-lg text-text-secondary leading-relaxed max-w-xl mx-auto">
                Upload your slide deck and let our AI instructor &quot;Prof. Alex&quot; guide you through the material with real-time explanations and interactive pacing.
              </p>
            </div>

            <FileUpload
              onFileSelect={handleFileSelect}
              isProcessing={isProcessing}
            />

            {/* Features Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-4xl mt-8">
              {[
                { title: 'Smart Parsing', desc: 'Extracts slide content automatically' },
                { title: 'Interactive Voice', desc: 'Real-time conversation with Retell AI' },
                { title: 'Auto-Navigation', desc: 'AI controls the slides as it teaches' }
              ].map((feature, i) => (
                <div key={i} className="p-6 rounded-xl bg-surface border border-white/5 hover:border-white/10 transition-colors">
                  <h3 className="font-semibold text-white mb-2">{feature.title}</h3>
                  <p className="text-sm text-text-muted">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Persistent Controls when active */}
      {file && pdfDocument && (
        <div className="fixed bottom-0 left-0 right-0 z-50 animate-slide-up">
          <CourseControls
            isActive={isSessionActive}
            isConnecting={isConnecting}
            onStart={startSession}
            onStop={stopSession}
            currentPage={currentPage}
            totalPages={pdfDocument.numPages}
          />
        </div>
      )}
    </div>
  );
}
