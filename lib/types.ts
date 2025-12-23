/* eslint-disable @typescript-eslint/no-explicit-any */
export interface PDFPage {
  pageNumber: number;
  text: string;
  width: number;
  height: number;
}

export interface PDFDocument {
  numPages: number;
  pages: PDFPage[];
  fileName: string;
}

export interface RetellConfig {
  agentId: string;
  apiKey: string;
}

export interface SlideContent {
  pageNumber: number;
  content: string;
  title?: string;
}

export interface CourseSession {
  id: string;
  pdfDocument: PDFDocument;
  currentPage: number;
  isActive: boolean;
  startTime: Date;
}

export interface RetellFunctionCall {
  name: string;
  arguments: {
    page_number?: number;
    [key: string]: any;
  };
  id?: string;
}

export interface RetellMessage {
  type: 'function_call' | 'text' | 'audio';
  content: any;
}
