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

        if (!file) {
            throw new Error('No file provided');
        }

        // Import pdf-parse dynamically
        const pdfParseModule = await import('pdf-parse');
        // Handle both default export and named export patterns
        // @ts-ignore - Handle various export types
        const PDFParse = pdfParseModule.default?.PDFParse || pdfParseModule.default || pdfParseModule.PDFParse;

        if (!PDFParse) {
            console.error('Failed to import PDFParse class. Exports:', Object.keys(pdfParseModule));
            throw new Error('Failed to load PDF parser library');
        }

        const arrayBuffer = await file.arrayBuffer();
        const uint8Array = new Uint8Array(arrayBuffer);

        // Configure worker
        const path = await import('path');
        let workerPath = path.resolve('node_modules/pdf-parse/dist/pdf-parse/cjs/pdf.worker.mjs').replace(/\\/g, '/');

        // Ensure path logic works for different environments
        if (!workerPath.startsWith('/') && !workerPath.match(/^[a-zA-Z]:/)) {
            workerPath = '/' + workerPath;
        }

        const workerUrl = `file://${workerPath}`;

        // @ts-ignore - setWorker is a static method
        if (typeof PDFParse.setWorker === 'function') {
            PDFParse.setWorker(workerUrl);
        }

        const parser = new PDFParse({
            data: uint8Array
        });

        const textResult = await parser.getText();
        const infoResult = await parser.getInfo();

        // Convert and sanitize
        const pages: PDFPage[] = (textResult.pages || []).map((page: any) => ({
            pageNumber: Number(page.num) || 0,
            text: String(page.text || ''),
            width: 0,
            height: 0
        }));

        const doc: PDFDocument = {
            numPages: Number(textResult.total || infoResult.total || pages.length),
            pages: pages,
            fileName: String(file.name || 'document.pdf')
        };

        return JSON.parse(JSON.stringify(doc)); // Ensure strictly serializable
    } catch (error: any) {
        console.error('SERVER ACTION ERROR:', error);
        throw new Error(`Failed to parse PDF: ${error.message}`);
    }
}

