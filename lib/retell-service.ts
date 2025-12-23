import { RetellWebClient } from 'retell-client-js-sdk';
import { RetellConfig, PDFDocument, RetellFunctionCall } from './types';
import { formatPDFForAI, createSlideContext } from './pdf-utils';

export class RetellService {
    private client: RetellWebClient | null = null;
    private config: RetellConfig;
    private pdfDocument: PDFDocument | null = null;
    private currentPage: number = 1;
    private onPageChangeCallback: ((page: number) => void) | null = null;
    private onTranscriptCallback: ((role: 'agent' | 'user', text: string) => void) | null = null;
    private onAudioStateChangeCallback: ((isTalking: boolean) => void) | null = null;

    constructor(config: RetellConfig) {
        this.config = config;
    }

    /**
     * Initialize Retell client
     */
    async initialize(pdfDocument: PDFDocument): Promise<void> {
        this.pdfDocument = pdfDocument;
        this.currentPage = 1;

        this.client = new RetellWebClient();

        // Set up event listeners
        this.setupEventListeners();
    }

    /**
     * Set up Retell event listeners
     */
    private setupEventListeners(): void {
        if (!this.client) return;

        this.client.on('call_started', () => {
            console.log('Call started');
        });

        this.client.on('call_ended', () => {
            console.log('Call ended');
        });

        this.client.on('agent_start_talking', () => {
            console.log('Agent started talking');
            if (this.onAudioStateChangeCallback) this.onAudioStateChangeCallback(true);
        });

        this.client.on('agent_stop_talking', () => {
            console.log('Agent stopped talking');
            if (this.onAudioStateChangeCallback) this.onAudioStateChangeCallback(false);
        });

        this.client.on('error', (error) => {
            console.error('Retell error:', error);
        });

        // Listen for function calls from the AI
        this.client.on('update', (update) => {
            if (update.functionCall) {
                this.handleFunctionCall(update.functionCall);
            }
        });

        // Listen for transcript updates
        this.client.on('transcript', (transcript) => {
            console.log('📝 Transcript:', transcript);
            if (this.onTranscriptCallback && transcript.role && transcript.content) {
                this.onTranscriptCallback(transcript.role, transcript.content);
            }
        });
    }

    /**
     * Handle function calls from Retell AI
     */
    private handleFunctionCall(functionCall: RetellFunctionCall): void {
        const { name, arguments: args } = functionCall;

        switch (name) {
            case 'change_slide':
                if (args.page_number) {
                    this.changePage(args.page_number);
                }
                break;

            case 'get_slide_content':
                if (args.page_number && this.pdfDocument && functionCall.id) {
                    const content = createSlideContext(this.pdfDocument, args.page_number);
                    // Send content back to AI
                    this.sendFunctionResponse(functionCall.id, { content });
                }
                break;

            default:
                console.warn('Unknown function call:', name);
        }
    }

    /**
     * Send function response back to Retell
     */
    private sendFunctionResponse(callId: string, response: Record<string, unknown>): void {
        // This would be implemented based on Retell's API
        console.log('Function response:', callId, response);
    }

    /**
     * Change current page
     */
    private changePage(pageNumber: number): void {
        if (!this.pdfDocument) return;

        if (pageNumber >= 1 && pageNumber <= this.pdfDocument.numPages) {
            this.currentPage = pageNumber;

            if (this.onPageChangeCallback) {
                this.onPageChangeCallback(pageNumber);
            }

            // Update AI context with new page
            this.updateAIContext();
        }
    }

    /**
     * Update AI context with current page information
     */
    private updateAIContext(): void {
        if (!this.pdfDocument) return;

        const context = createSlideContext(this.pdfDocument, this.currentPage);
        // Send updated context to AI
        console.log('Updated context:', context);
    }

    /**
     * Start a call with the AI instructor
     */
    async startCall(): Promise<void> {
        if (!this.client || !this.pdfDocument) {
            throw new Error('Retell client not initialized');
        }

        // Environment Check: Ensure standard browser APIs are available
        if (typeof window === 'undefined' || typeof navigator === 'undefined') {
            throw new Error('This application must run in a browser environment');
        }

        // Microphone Check: Ensure media devices API is available using a robust check
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            // Detailed error for common "insecure context" issue
            if (window.location.protocol === 'http:' && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
                throw new Error('Microphone access requires HTTPS (Secure Context). You are currently on HTTP. Please use localhost or set up SSL.');
            }
            throw new Error('Microphone access is not supported in this browser. Please use a modern browser like Chrome, Edge, or Firefox.');
        }

        try {
            console.log('🚀 Starting Retell call...');
            console.log('Agent ID:', this.config.agentId);
            console.log('PDF Document:', this.pdfDocument.fileName, `(${this.pdfDocument.numPages} pages)`);

            // Get access token from your backend
            const pdfContext = formatPDFForAI(this.pdfDocument);
            console.log('📄 PDF Context prepared:', pdfContext.substring(0, 200) + '...');

            const response = await fetch('/api/retell/token', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    agentId: this.config.agentId,
                    pdfContext: pdfContext,
                }),
            });

            if (!response.ok) {
                const errorText = await response.text();
                console.error('❌ Token API Error:', response.status, errorText);
                throw new Error(`Failed to get access token: ${response.status} ${errorText}`);
            }

            const data = await response.json();
            console.log('✅ Access token received');

            if (!data.accessToken) {
                console.error('❌ No access token in response:', data);
                throw new Error('No access token received from server');
            }

            // Start the call
            console.log('📞 Starting Retell Web Client...');
            await this.client.startCall({
                accessToken: data.accessToken,
                sampleRate: 24000,
                captureDeviceId: 'default',
            });

            console.log('✅ Call started successfully!');

            // Send initial message to trigger agent to start teaching
            setTimeout(() => {
                this.sendInitialMessage();
            }, 1000); // Wait 1 second for connection to stabilize
        } catch (error) {
            console.error('❌ Failed to start call:', error);
            throw error;
        }
    }

    /**
     * Stop the current call
     */
    async stopCall(): Promise<void> {
        if (this.client) {
            await this.client.stopCall();
        }
    }

    /**
     * Set callback for page changes
     */
    onPageChange(callback: (page: number) => void): void {
        this.onPageChangeCallback = callback;
    }

    /**
     * Set callback for transcript updates
     */
    onTranscript(callback: (role: 'agent' | 'user', text: string) => void): void {
        this.onTranscriptCallback = callback;
    }

    /**
     * Set callback for audio state changes
     */
    onAudioStateChange(callback: (isTalking: boolean) => void): void {
        this.onAudioStateChangeCallback = callback;
    }

    /**
     * Get current page number
     */
    getCurrentPage(): number {
        return this.currentPage;
    }

    /**
     * Manually navigate to a page
     */
    goToPage(pageNumber: number): void {
        this.changePage(pageNumber);
    }

    /**
     * Send initial message to trigger agent to start teaching
     */
    private sendInitialMessage(): void {
        if (!this.client || !this.pdfDocument) return;

        console.log('📢 Sending initial message to trigger agent...');
        // Send a greeting to trigger the agent to start teaching
        this.sendMessage("Hello Professor! I'm ready to start learning.");
    }

    /**
     * Send a message to the agent programmatically
     */
    private sendMessage(message: string): void {
        if (!this.client) return;

        // Note: The Retell SDK doesn't have a direct sendMessage method
        // The agent will start talking automatically based on the system prompt
        // This is a placeholder for future implementation if needed
        console.log('💬 Message queued:', message);
    }

    /**
     * Clean up resources
     */
    destroy(): void {
        if (this.client) {
            this.stopCall();
            this.client = null;
        }
        this.pdfDocument = null;
        this.onPageChangeCallback = null;
    }
}
