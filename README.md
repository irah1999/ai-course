# AI-Led Online Course Platform

A premium Next.js application that transforms PDF slide decks into interactive, AI-led courses using Retell AI.

## Features

- 🎨 **Premium UI/UX**: Modern dark mode design with glassmorphism and smooth animations
- 📄 **PDF Integration**: Drag & drop PDF upload with client-side text extraction
- 🤖 **AI Instructor**: "Prof. Alex" (Retell AI) teaches slides with engaging explanations
- 🚀 **Automatic Teaching**: Agent starts talking immediately when call begins
- ✅ **Confirmation-Based Navigation**: Agent asks permission before moving to next slide
- 🔄 **Auto-Slide Transitions**: Slides change automatically after user confirmation
- ⚡ **Real-time**: Low-latency voice interaction via WebRTC

## 📚 Documentation

**🚀 Quick Start:** See [`QUICK_SETUP_GUIDE.md`](./QUICK_SETUP_GUIDE.md) for 5-minute setup

**Complete Guides:**
- 📋 **[DOCUMENTATION_INDEX.md](./DOCUMENTATION_INDEX.md)** - Start here! Complete overview and navigation
- 🎯 **[QUICK_SETUP_GUIDE.md](./QUICK_SETUP_GUIDE.md)** - 5-minute setup for automatic teaching workflow
- 📖 **[TEACHING_WORKFLOW.md](./TEACHING_WORKFLOW.md)** - How the automatic teaching workflow works
- ✅ **[IMPLEMENTATION_CHECKLIST.md](./IMPLEMENTATION_CHECKLIST.md)** - Step-by-step setup guide
- 🎓 **[AGENT_SETUP.md](./AGENT_SETUP.md)** - Detailed agent configuration and system prompt
- ⚡ **[QUICK_REFERENCE.md](./QUICK_REFERENCE.md)** - Quick reference for common tasks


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

## Retell AI Agent Setup

**📚 Complete Setup Guide:** See [`AGENT_SETUP.md`](./AGENT_SETUP.md) for the full, detailed agent configuration.

**Quick Summary:**
- **Agent Name:** Prof. Alex - Course Instructor
- **Purpose:** AI voice instructor that teaches from PDF slides
- **Key Feature:** Automatically navigates slides using the `change_slide` function
- **Teaching Style:** Engaging, professional, with real-world examples

The complete system prompt, function definitions, and configuration instructions are in the setup guide.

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
