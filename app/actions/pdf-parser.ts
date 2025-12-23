/* eslint-disable */
'use server';

import { PDFDocument, PDFPage } from '@/lib/types';

// Polyfill DOMMatrix for pdfjs-dist in Node.js
if (!global.DOMMatrix) {
    const DM = require('dommatrix');
    global.DOMMatrix = DM.DOMMatrix || DM.default || DM;
}

export async function parsePdfAction(formData: FormData): Promise<PDFDocument> {
    try {
        const file = formData.get('file') as File;
        if (!file) throw new Error('No file provided');

        // Import pdfjs-dist dynamically
        const pdfjsLib = await import('pdfjs-dist');

        // Fix: Explicitly load the worker source for Node.js environment
        // pdfjs-dist requires the worker file path even for "fake worker" (main thread) execution
        const path = await import('path');

        let workerSrc = '';

        try {
            // Robustly finding the worker file using Node's resolution algorithm
            const { createRequire } = await import('module');
            // @ts-ignore - import.meta is available in ESM contexts
            const require = createRequire(import.meta.url);

            const pdfjsDistPkg = require.resolve('pdfjs-dist/package.json');
            const pdfjsDistDir = path.dirname(pdfjsDistPkg);
            workerSrc = path.join(pdfjsDistDir, 'build', 'pdf.worker.mjs');
        } catch (resolveError) {
            console.warn('Could not resolve pdfjs-dist worker path, trying default...', resolveError);
            // Fallback for environments where resolution might fail
            workerSrc = 'pdfjs-dist/build/pdf.worker.mjs';
        }

        // Fix: Convert absolute path to file:// URL for Windows/Node ESM compatibility
        // The error "Only URLs with a scheme in: file, data, and node are supported" occurs if we pass a drive letter path
        if (workerSrc.match(/^[a-zA-Z]:/) || path.isAbsolute(workerSrc)) {
            const { pathToFileURL } = await import('url');
            workerSrc = pathToFileURL(workerSrc).href;
        }

        if (pdfjsLib.GlobalWorkerOptions) {
            pdfjsLib.GlobalWorkerOptions.workerSrc = workerSrc;
        }

        const arrayBuffer = await file.arrayBuffer();
        const uint8Array = new Uint8Array(arrayBuffer);

        // Load document with options optimized for server-side text extraction
        const loadingTask = pdfjsLib.getDocument({
            data: uint8Array,
            useSystemFonts: true, // Avoid font loading issues
            disableFontFace: true, // Avoid canvas/font compilation
            verbosity: 0 // Reduce logging
        });

        const pdf = await loadingTask.promise;
        const numPages = pdf.numPages;
        const pages: PDFPage[] = [];

        // Iterate through all pages
        for (let i = 1; i <= numPages; i++) {
            try {
                const page = await pdf.getPage(i);
                const textContent = await page.getTextContent();

                // Extract text from items
                // @ts-ignore - items has str property in TextItem
                const text = textContent.items
                    .map((item: any) => item.str || '')
                    .join(' ');

                pages.push({
                    pageNumber: i,
                    text: text.replace(/\0/g, '').trim(), // Sanitize
                    width: 0,
                    height: 0
                });

                // Clean up page resources
                page.cleanup();
            } catch (pageError) {
                console.warn(`Failed to parse page ${i}`, pageError);
                // Continue with other pages even if one fails
                pages.push({
                    pageNumber: i,
                    text: '[Error parsing page content]',
                    width: 0,
                    height: 0
                });
            }
        }

        // Clean up document
        if (pdf.destroy) {
            pdf.destroy();
        }

        const doc: PDFDocument = {
            numPages,
            pages,
            fileName: String(file.name || 'document.pdf')
        };

        return JSON.parse(JSON.stringify(doc));
    } catch (error: any) {
        console.error('PDF PROCESSING ERROR:', error);
        throw new Error(error.message || 'Failed to parse PDF');
    }
}

