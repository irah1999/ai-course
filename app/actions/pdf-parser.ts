/* eslint-disable */
'use server';

import { PDFDocument, PDFPage } from '@/lib/types';

// Polyfill DOMMatrix for pdfjs-dist in Node.js
if (!global.DOMMatrix) {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const DM = require('dommatrix');
    global.DOMMatrix = DM.DOMMatrix || DM.default || DM;
}

export async function parsePdfAction(formData: FormData): Promise<PDFDocument> {
    const file = formData.get('file') as File;

    if (!file) {
        throw new Error('No file provided');
    }

    // Dynamic import for ES module pdf-parse
    const { PDFParse } = await import('pdf-parse');

    const arrayBuffer = await file.arrayBuffer();
    // pdf-parse v2 requires Uint8Array, not Buffer
    const uint8Array = new Uint8Array(arrayBuffer);

    // Configure worker for server-side usage
    // Using absolute file:// URL to help Next.js/Turbopack find the worker file on Windows
    const path = await import('path');
    let workerPath = path.resolve('node_modules/pdf-parse/dist/pdf-parse/cjs/pdf.worker.mjs').replace(/\\/g, '/');
    if (!workerPath.startsWith('/')) workerPath = '/' + workerPath;
    const workerUrl = `file://${workerPath}`;

    // @ts-ignore - setWorker is a static method in PDFParse v2
    PDFParse.setWorker(workerUrl);

    // Create parser instance with options object
    const parser = new PDFParse({
        data: uint8Array
    });

    // Get text content with page-by-page breakdown
    const textResult = await parser.getText();

    // Get document info for metadata
    const infoResult = await parser.getInfo();

    // Convert PageTextResult array to our PDFPage format
    const pages: PDFPage[] = textResult.pages.map((page) => ({
        pageNumber: page.num,
        text: page.text,
        width: 0, // pdf-parse v2 doesn't provide dimensions in getText, setting 0 is acceptable for AI context
        height: 0
    }));

    return {
        numPages: textResult.total || infoResult.total,
        pages: pages,
        fileName: file.name
    };
}

