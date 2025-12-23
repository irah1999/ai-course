import { PDFDocument, PDFPage } from './types';


// Client-side extraction removed in favor of Server Action (pdf-parser.ts)


/**
 * Format PDF pages for AI context
 */
export function formatPDFForAI(pdfDocument: PDFDocument): string {
    return pdfDocument.pages
        .map((page) => {
            return `[Page ${page.pageNumber}]\n${page.text}\n`;
        })
        .join('\n---\n\n');
}

/**
 * Get specific page content
 */
export function getPageContent(pdfDocument: PDFDocument, pageNumber: number): string {
    const page = pdfDocument.pages.find((p) => p.pageNumber === pageNumber);
    return page?.text || '';
}

/**
 * Validate PDF file
 */
export function validatePDFFile(file: File): { valid: boolean; error?: string } {
    if (!file) {
        return { valid: false, error: 'No file provided' };
    }

    if (file.type !== 'application/pdf') {
        return { valid: false, error: 'File must be a PDF' };
    }

    // 50MB limit
    if (file.size > 50 * 1024 * 1024) {
        return { valid: false, error: 'File size must be less than 50MB' };
    }

    return { valid: true };
}

/**
 * Create slide context for AI
 */
export function createSlideContext(pdfDocument: PDFDocument, currentPage: number): string {
    const currentPageContent = getPageContent(pdfDocument, currentPage);
    const nextPageContent = currentPage < pdfDocument.numPages
        ? getPageContent(pdfDocument, currentPage + 1)
        : '';

    return `
Current Slide (Page ${currentPage}/${pdfDocument.numPages}):
${currentPageContent}

${nextPageContent ? `Next Slide Preview (Page ${currentPage + 1}):\n${nextPageContent.substring(0, 200)}...` : 'This is the last slide.'}
  `.trim();
}
