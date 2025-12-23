import { RetellWebClient } from 'retell-client-js-sdk';
import { RetellConfig, PDFDocument, RetellFunctionCall } from './types';
import { formatPDFForAI, createSlideContext } from './pdf-utils';

export class RetellService {
    private client: RetellWebClient | null = null;
    private config: RetellConfig;
    private pdfDocument: PDFDocument | null = null;
    private currentPage: number = 1;
    private onPageChangeCallback: ((page: number) => void) | null = null;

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
        });

        this.client.on('agent_stop_talking', () => {
            console.log('Agent stopped talking');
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

        try {
            // Get access token from your backend
            const response = await fetch('/api/retell/token', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    agentId: this.config.agentId,
                    pdfContext: formatPDFForAI(this.pdfDocument),
                }),
            });

            const { accessToken } = await response.json();

            // Start the call
            await this.client.startCall({
                accessToken,
                sampleRate: 24000,
                captureDeviceId: 'default',
            });
        } catch (error) {
            console.error('Failed to start call:', error);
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
