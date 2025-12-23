# AI Course Teaching Workflow

## Overview
This document describes the automatic teaching workflow implemented in the AI Course Platform.

## Workflow Steps

### 1. **Start Call Button Click**
When the user clicks the "Start Call" button:
- The application connects to the Retell AI agent (Prof. Alex)
- The agent **automatically starts talking** about the current slide content
- No need for the user to say "hello" or initiate conversation

### 2. **Agent Teaches Current Slide**
The agent will:
- Introduce the slide topic
- Explain the content with examples and context
- Engage with questions to check understanding
- Summarize the key points

### 3. **Confirmation Before Moving to Next Slide**
After finishing the current slide explanation:
- Agent asks: "Are you ready to move on to the next slide?"
- Agent **waits for user confirmation** (e.g., "yes", "sure", "go ahead", "next")
- User can also ask questions before confirming

### 4. **Automatic Slide Transition**
Once user confirms:
- Agent says: "Great! Let's explore [next topic]..."
- Agent calls the `change_slide` function
- Slide automatically moves to the next page
- Agent **immediately starts teaching** the new slide content

### 5. **Repeat Until Course Complete**
This cycle continues automatically:
```
Teach Slide → Ask Confirmation → User Confirms → Move Slide → Teach Next Slide → ...
```

## Example Conversation Flow

```
[User clicks "Start Call"]

Agent: "Hello! I'm Professor Alex, and I'll be your instructor today. 
Today we'll be covering Introduction to Artificial Intelligence. 
This course has 10 slides, and we'll go through them together at a 
comfortable pace. Feel free to stop me anytime if you have questions.

Let's start with slide 1. Here we have an overview of what Artificial 
Intelligence is. Now, AI - or Artificial Intelligence - is essentially 
the simulation of human intelligence by machines..."

[Agent explains the slide content]

Agent: "Does this make sense so far? Do you have any questions about 
these concepts?"

[User can ask questions or stay silent]

Agent: "So to recap, we covered what AI is and its three main areas. 
Are you ready to move on to the next slide?"

User: "Yes, let's continue"

Agent: "Excellent! Let's explore the history and evolution of AI."
[Slide changes to page 2]
Agent: "Now on slide 2, we can see the timeline of AI development..."

[Process repeats for all slides]
```

## Key Features

### ✅ Automatic Start
- Agent begins teaching immediately when call starts
- No awkward silence or waiting for user to speak first

### ✅ User-Controlled Pacing
- Agent waits for confirmation before moving to next slide
- User can ask questions at any time
- User controls when to proceed

### ✅ Seamless Transitions
- Smooth flow from one slide to the next
- Agent continues teaching without interruption
- No need for user to manually change slides

### ✅ Interactive Learning
- Agent asks comprehension questions
- User can interrupt with questions
- Personalized teaching experience

## Technical Implementation

### Frontend (page.tsx)
- Handles "Start Call" button click
- Manages session state
- Displays current slide

### Retell Service (retell-service.ts)
- Connects to Retell AI
- Sends initial trigger message
- Handles `change_slide` function calls
- Updates current page state

### Agent Configuration (AGENT_SETUP.md)
- System prompt defines teaching behavior
- Instructs agent to start immediately
- Defines confirmation workflow
- Specifies slide transition protocol

## User Actions

### During a Session:
1. **Listen** - Agent teaches automatically
2. **Ask Questions** - Interrupt anytime for clarification
3. **Confirm** - Say "yes" or "next" to move to next slide
4. **Stop** - Click "Stop Call" to end session

### Confirmation Phrases:
The agent recognizes these as confirmation to proceed:
- "Yes"
- "Sure"
- "Go ahead"
- "Next"
- "Continue"
- "Let's move on"
- "Okay"

## Troubleshooting

### Agent doesn't start talking automatically
- Check that the agent is properly configured with the updated system prompt
- Verify the Retell AI agent ID is correct in `.env.local`
- Check browser console for connection errors

### Slides don't change after confirmation
- Verify the `change_slide` function is configured in Retell AI dashboard
- Check that the function parameters match the schema
- Review browser console for function call logs

### Agent waits for user to speak first
- Update the agent's system prompt in Retell AI dashboard
- Ensure the "START TEACHING IMMEDIATELY" instruction is included
- Test with a fresh call session

## Configuration Files

### Required Updates:
1. **AGENT_SETUP.md** - Contains updated system prompt
2. **retell-service.ts** - Implements automatic start
3. **page.tsx** - Handles UI and session management

### Environment Variables:
```env
RETELL_API_KEY=key_xxxxxxxxxxxxx
NEXT_PUBLIC_RETELL_AGENT_ID=agent_xxxxxxxxxxxxx
```

## Next Steps

1. **Update Agent in Retell AI Dashboard**
   - Copy the updated system prompt from `AGENT_SETUP.md`
   - Paste it into your agent configuration
   - Save and test

2. **Test the Workflow**
   - Upload a sample PDF
   - Click "Start Call"
   - Verify agent starts talking automatically
   - Test confirmation-based slide transitions

3. **Customize as Needed**
   - Adjust agent's teaching style in system prompt
   - Modify confirmation phrases
   - Customize slide transition behavior

---

**Last Updated:** 2025-12-23  
**Version:** 2.0 - Automatic Teaching Workflow
