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
import { BookOpen, Settings, AlertTriangle, CloudCog } from 'lucide-react';

export default function Home() {
  // State
  const [file, setFile] = useState<File | null>(null);
  const [pdfDocument, setPdfDocument] = useState<PDFDocument | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSessionActive, setIsSessionActive] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<React.ReactNode | null>(null);

  // Transcript State
  const [transcript, setTranscript] = useState<{ role: 'agent' | 'user', text: string } | null>(null);
  const [isAgentTalking, setIsAgentTalking] = useState(false);

  // Configuration (In a real app, these might come from a DB or specific user inputs)
  const [agentId, setAgentId] = useState<string>(process.env.NEXT_PUBLIC_RETELL_AGENT_ID || '');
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

    retellService.current.onTranscript((role, text) => {
      setTranscript({ role, text });
      // Agent talking state is now handled by onAudioStateChange for better accuracy
    });

    retellService.current.onAudioStateChange((isTalking) => {
      setIsAgentTalking(isTalking);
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
      console.log('PDF Document:', doc);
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

  useEffect(() => {
    const interval = setInterval(async () => {
      const res = await fetch("/api/retell/functions");
      const data = await res.json();
      console.log('AI requested page change to:', data.page_number);
      retellService.current?.goToPage(data.page_number);
      setCurrentPage(data.page_number);
    }, 1000); // every 1 second

    return () => clearInterval(interval);
  }, []);

  // Session Controls
  const startSession = async () => {
    if (!retellService.current || !pdfDocument) return;

    setIsConnecting(true);
    setError(null);
    try {
      await retellService.current.startCall();
      setIsSessionActive(true);
    } catch (err: unknown) {
      console.error('Failed to start session:', err);

      const errorMessage = err instanceof Error ? err.message : String(err);

      if (errorMessage.includes('Microphone access requires HTTPS') || errorMessage.includes('Microphone access is not supported')) {
        setError(
          <div className="flex flex-col gap-1">
            <span>{errorMessage}</span>
            <span className="text-sm font-normal opacity-90">
              Try opening: <a href="http://localhost:3000" className="underline font-bold hover:text-primary">http://localhost:3000</a>
            </span>
          </div>
        );
      } else {
        setError('Failed to connect to AI Instructor. (' + errorMessage + ')');
      }
    } finally {
      setIsConnecting(false);
    }
  };

  const stopSession = async () => {
    if (!retellService.current) return;
    await retellService.current.stopCall();
    setIsSessionActive(false);
    setIsAgentTalking(false);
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
          <div className="mb-8 p-4 rounded-xl bg-error/10 border border-error/20 flex items-start gap-3 text-error animate-slide-up">
            <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <div className="font-medium text-sm md:text-base">{error}</div>
          </div>
        )}

        {/* View: Course Mode */}
        {file && pdfDocument ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fade-in">
            {/* Main Content Area (PDF) */}
            <div className="lg:col-span-8 flex flex-col gap-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-text-primary">{pdfDocument.fileName}</h2>
                  <p className="text-text-muted text-sm">
                    {pdfDocument.numPages} Slides • {isSessionActive ? 'Session in Progress' : 'Ready to Start'}
                  </p>
                </div>

                <button
                  onClick={() => setFile(null)}
                  className="px-4 py-2 text-sm font-medium text-text-muted hover:text-text-primary transition-colors"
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
              {/* Agent Configuration */}
              <div className="p-6 rounded-2xl bg-surface border border-border shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-lg flex items-center gap-2">
                    <Settings className="w-5 h-5 text-primary" />
                    <span className="text-text-primary">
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
                    <span className={`w-2 h-2 rounded-full ${isSessionActive ? 'bg-success animate-pulse' : 'bg-text-muted/50'}`} />
                    <span className="font-mono text-xs opacity-50 truncate">{agentId}</span>
                  </div>
                )}
              </div>

              {/* Live Transcript Card */}
              <div className="flex-1 p-6 rounded-2xl bg-surface border border-border shadow-sm relative overflow-hidden group min-h-[300px] flex flex-col">
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl group-hover:bg-primary/10 transition-colors" />

                <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-accent" />
                  Live Transcript
                </h3>

                <div className="flex-1 relative z-10 font-medium">
                  {transcript ? (
                    <div className="animate-fade-in space-y-2">
                      <div className="flex items-center gap-2 mb-2">
                        <span className={`text-xs font-bold uppercase px-2 py-0.5 rounded-full ${transcript.role === 'agent' ? 'bg-primary/10 text-primary' : 'bg-gray-100 text-gray-600'}`}>
                          {transcript.role === 'agent' ? 'Prof. Alex' : 'You'}
                        </span>
                        {isAgentTalking && (
                          <span className="flex gap-1">
                            <span className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce"></span>
                            <span className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce delay-100"></span>
                            <span className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce delay-200"></span>
                          </span>
                        )}
                      </div>
                      <p className="text-lg text-text-primary leading-relaxed">
                        &quot;{transcript.text}&quot;
                      </p>
                    </div>
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-center text-text-muted p-4">
                      <p className="mb-2">Start a session to talk with Prof. Alex</p>
                      <p className="text-xs opacity-75">I&apos;ll explain the slides and answer your questions here.</p>
                    </div>
                  )}
                </div>

                {/* Current Slide Context (Mini) */}
                <div className="mt-6 pt-4 border-t border-border">
                  <p className="text-xs text-text-muted mb-1">Current Slide Content</p>
                  <p className="text-xs text-text-secondary line-clamp-2 italic">
                    {pdfDocument.pages[currentPage - 1]?.text.substring(0, 100) || 'No text content available.'}...
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* View: Upload Mode */
          <div className="flex flex-col items-center justify-center min-h-[60vh] gap-12 animate-fade-in">
            <div className="text-center space-y-6 max-w-2xl">
              <h1 className="text-5xl md:text-6xl font-bold tracking-tight text-text-primary">
                <span className="block">
                  Transform Any PDF into an
                </span>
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
                <div key={i} className="p-6 rounded-xl bg-surface border border-border hover:border-primary/20 hover:shadow-lg transition-all">
                  <h3 className="font-semibold text-text-primary mb-2">{feature.title}</h3>
                  <p className="text-sm text-text-secondary">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Persistent Controls when active */}
      {file && pdfDocument && (
        <CourseControls
          isActive={isSessionActive}
          isConnecting={isConnecting}
          onStart={startSession}
          onStop={stopSession}
          currentPage={currentPage}
          totalPages={pdfDocument.numPages}
        />
        // <div className="fixed bottom-0 left-0 right-0 z-[100] animate-none">
        //   <span>jhdgb</span>
        // </div>
      )}
    </div>
  );
}
