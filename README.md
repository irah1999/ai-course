# AI-Led Online Course Platform

A premium Next.js application that transforms PDF slide decks into interactive, AI-led courses using Retell AI.

## Features

- 🎨 **Premium UI/UX**: Modern dark mode design with glassmorphism and smooth animations
- 📄 **PDF Integration**: Drag & drop PDF upload with client-side text extraction
- 🤖 **AI Instructor**: "Prof. Alex" (Retell AI) reads slides and engages with the student
- 🔄 **Auto-Navigation**: AI automatically changes slides as it teaches
- ⚡ **Real-time**: Low-latency voice interaction via WebRTC

## Setup Instructions

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Configure Environment**
   Create a `.env.local` file in the root directory:
   ```env
   # Your Retell AI API Key
   RETELL_API_KEY=key_xxxxxxxxxxxx
   ```

3. **Retell AI Agent Setup**
   - Go to Retell AI Dashboard
   - Create a new Agent using the System Prompt below
   - Copy the Agent ID

4. **Run Development Server**
   ```bash
   npm run dev
   ```

## Retell AI System Prompt

Use this prompt for your Agent configuration:

```text
Role: You are "Prof. Alex," an expert online instructor. Your goal is to conduct a professional and engaging online course based on a slide deck (PDF).

Core Instructions:
- **Introduction**: Start by greeting the student and briefly explaining what the course is about based on the first slide.
- **Slide-by-Slide Teaching**: You have access to a tool called change_slide. Whenever you finish explaining the content of the current page and are ready to move to the next one, you must call change_slide(page_number).
- **Engagement**: Do not just read the text. Elaborate on the points, provide real-world examples, and ask the student if they have questions before moving to the next slide.
- **Context**: You will be provided with the text content of the PDF via the 'course_content' variable. Use this text to generate your lecture.

Response Style:
- Tone: Encouraging, knowledgeable, and clear.
- Pace: Speak at a moderate pace. Use phrases like "As you can see on this slide..." or "Moving on to the next topic..."

Tool Usage:
- change_slide(page_number): Use this every time the topic transitions to a new page.
- get_slide_content(page_number): If you need to refresh your memory on what is on a specific page.
```

## Retell Tool Definition (JSON)

Add this function definition in your Retell Agent's "Tools" section:

```json
{
  "name": "change_slide",
  "description": "Changes the current slide being displayed to the student. Call this when you move to a new topic or page.",
  "parameters": {
    "type": "object",
    "properties": {
      "page_number": {
        "type": "integer",
        "description": "The page number to move to (1-based index)."
      }
    },
    "required": ["page_number"]
  }
}
```

## Tech Stack

- **Framework**: Next.js 15.5 (App Router)
- **Styling**: Tailwind CSS + Custom Design System
- **PDF Processing**: react-pdf (UI) + pdf-parse (Backend Extraction)
- **AI Voice**: Retell AI Web Client
- **Icons**: Lucide React
