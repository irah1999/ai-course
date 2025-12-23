# Retell AI Function Webhook Setup Guide

## Overview

When Prof. Alex (your Retell AI agent) calls a function like `change_slide(page_number)`, Retell AI needs to know **where to send that function call**. This is done through a **webhook endpoint** in your application.

---

## 🔄 How It Works

```
┌─────────────────┐
│   Prof. Alex    │  1. Agent decides to change slide
│   (AI Agent)    │     Calls: change_slide(2)
└────────┬────────┘
         │
         │ 2. Retell AI sends HTTP POST request
         ↓
┌─────────────────────────────────────────┐
│  YOUR WEBHOOK ENDPOINT                  │
│  https://your-app.com/api/retell/       │
│  functions                              │
│                                         │
│  - Receives function call               │
│  - Validates parameters                 │
│  - Processes the request                │
│  - Returns response to AI               │
└────────┬────────────────────────────────┘
         │
         │ 3. Returns result
         ↓
┌─────────────────┐
│   Prof. Alex    │  4. AI speaks the response
│   (AI Agent)    │     "Perfect! We're now on slide 2..."
└─────────────────┘
```

---

## 📍 Your Webhook Endpoint

I've created the endpoint at:
```
d:\react-js\ai-learn\app\api\retell\functions\route.ts
```

**URL (when deployed):**
```
https://your-domain.com/api/retell/functions
```

**Local development URL:**
```
http://localhost:3000/api/retell/functions
```

---

## 🔧 Configuring in Retell AI Dashboard

### Step 1: Get Your Webhook URL

#### For Local Testing (using ngrok or similar):
```bash
# Install ngrok (if not already installed)
# Download from: https://ngrok.com/download

# Start your Next.js app
npm run dev

# In another terminal, expose your local server
ngrok http 3000

# You'll get a URL like:
# https://abc123.ngrok.io
```

Your webhook URL will be:
```
https://abc123.ngrok.io/api/retell/functions
```

#### For Production:
```
https://your-domain.com/api/retell/functions
```

### Step 2: Configure in Retell AI Dashboard

1. **Go to your Agent settings** in Retell AI Dashboard
2. **Find the "Functions" or "Tools" section**
3. **For the `change_slide` function**, add these settings:

**Function Configuration:**
```json
{
  "name": "change_slide",
  "description": "Changes the current slide being displayed to the student. Call this when you finish explaining the current slide and are ready to move to the next topic.",
  "url": "https://your-domain.com/api/retell/functions",
  "parameters": {
    "type": "object",
    "properties": {
      "page_number": {
        "type": "integer",
        "description": "The page number to navigate to (1-based index)",
        "minimum": 1
      }
    },
    "required": ["page_number"]
  },
  "speaking": {
    "mode": "while_speaking"
  }
}
```

**Important Settings:**
- **URL**: Your webhook endpoint
- **Method**: POST (default)
- **Speaking Mode**: `while_speaking` (AI continues talking while function executes)

---

## 📨 Request Format

When Retell AI calls your webhook, it sends a POST request with this format:

```json
{
  "call_id": "call_abc123xyz",
  "function_name": "change_slide",
  "arguments": {
    "page_number": 2
  },
  "call_context": {
    "current_page": 1,
    "total_pages": 10
  }
}
```

---

## 📤 Response Format

Your endpoint should return a JSON response:

### Success Response:
```json
{
  "result": "Perfect! We're now on slide 2. Let me explain what we see here."
}
```

The AI will **speak this result** to the student.

### Error Response:
```json
{
  "result": "I apologize, but I couldn't change the slide. Let me continue with the current slide.",
  "error": "Invalid page number"
}
```

---

## 🔐 Security (Optional but Recommended)

### Add Webhook Signature Verification

Retell AI can sign webhook requests. Update your endpoint:

```typescript
import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';

function verifyWebhookSignature(
  request: NextRequest,
  body: string
): boolean {
  const signature = request.headers.get('x-retell-signature');
  const webhookSecret = process.env.RETELL_WEBHOOK_SECRET;

  if (!signature || !webhookSecret) {
    return false;
  }

  const expectedSignature = crypto
    .createHmac('sha256', webhookSecret)
    .update(body)
    .digest('hex');

  return signature === expectedSignature;
}

export async function POST(request: NextRequest) {
  const bodyText = await request.text();
  
  // Verify signature
  if (!verifyWebhookSignature(request, bodyText)) {
    return NextResponse.json(
      { error: 'Invalid signature' },
      { status: 401 }
    );
  }

  const body = JSON.parse(bodyText);
  // ... rest of your code
}
```

Add to `.env.local`:
```env
RETELL_WEBHOOK_SECRET=your_webhook_secret_from_retell
```

---

## 🧪 Testing Your Webhook

### Test 1: Direct HTTP Request

```bash
# Test with curl
curl -X POST http://localhost:3000/api/retell/functions \
  -H "Content-Type: application/json" \
  -d '{
    "call_id": "test_call_123",
    "function_name": "change_slide",
    "arguments": {
      "page_number": 2
    }
  }'
```

**Expected Response:**
```json
{
  "result": "Perfect! We're now on slide 2. Let me explain what we see here."
}
```

### Test 2: Using Postman or Insomnia

1. **Method**: POST
2. **URL**: `http://localhost:3000/api/retell/functions`
3. **Headers**: `Content-Type: application/json`
4. **Body**:
```json
{
  "call_id": "test_call_123",
  "function_name": "change_slide",
  "arguments": {
    "page_number": 2
  }
}
```

### Test 3: From Retell AI Dashboard

1. Go to your Agent in Retell AI Dashboard
2. Click "Test Agent"
3. Start a conversation
4. When the AI calls `change_slide()`, check your server logs
5. Verify the webhook is being called

---

## 🔍 Debugging

### Check Server Logs

Your endpoint logs function calls:
```typescript
console.log('Retell Function Call Received:', {
  function: body.function_name,
  arguments: body.arguments,
  call_id: body.call_id
});
```

**In your terminal (where `npm run dev` is running), you'll see:**
```
Retell Function Call Received: {
  function: 'change_slide',
  arguments: { page_number: 2 },
  call_id: 'call_abc123xyz'
}
```

### Common Issues

| Issue | Solution |
|-------|----------|
| Webhook not called | Verify URL is correct in Retell AI dashboard |
| 404 Error | Check endpoint path: `/api/retell/functions` |
| CORS Error | Add CORS headers (Next.js handles this automatically) |
| Timeout | Ensure response is sent within 5 seconds |
| Function not working | Check function name matches exactly: `change_slide` |

---

## 🚀 Advanced: Real-time Updates

For real-time slide updates, you have two options:

### Option 1: Client-Side Handling (Current Implementation)

Your `RetellService` already handles this:
```typescript
// In lib/retell-service.ts
this.client.on('update', (update) => {
  if (update.functionCall) {
    this.handleFunctionCall(update.functionCall);
  }
});
```

**Pros:**
- ✅ No server needed
- ✅ Instant updates
- ✅ Simpler architecture

**Cons:**
- ❌ Can't validate server-side
- ❌ Can't log to database

### Option 2: Server-Side with WebSocket/SSE

Update your webhook to broadcast changes:

```typescript
// app/api/retell/functions/route.ts
import { NextRequest, NextResponse } from 'next/server';

// In-memory store (use Redis in production)
const activeSessions = new Map<string, any>();

export async function POST(request: NextRequest) {
  const body = await request.json();
  
  if (body.function_name === 'change_slide') {
    const pageNumber = body.arguments.page_number;
    
    // Broadcast to connected clients via WebSocket/SSE
    broadcastPageChange(body.call_id, pageNumber);
    
    return NextResponse.json({
      result: `Perfect! We're now on slide ${pageNumber}.`
    });
  }
}

function broadcastPageChange(callId: string, pageNumber: number) {
  // Implement WebSocket or Server-Sent Events
  // to notify the frontend in real-time
}
```

**Pros:**
- ✅ Server-side validation
- ✅ Can log to database
- ✅ Can trigger other actions

**Cons:**
- ❌ More complex
- ❌ Requires WebSocket/SSE setup

---

## 📊 Production Deployment

### Environment Variables

Add to your production environment:
```env
# Retell AI Configuration
RETELL_API_KEY=key_xxxxxxxxxxxxx
RETELL_WEBHOOK_SECRET=webhook_secret_xxxxxxxxxxxxx

# Your App URL (for webhook)
NEXT_PUBLIC_APP_URL=https://your-domain.com
```

### Update Retell AI Dashboard

1. **Go to Agent Settings**
2. **Update Function URL** to production:
   ```
   https://your-domain.com/api/retell/functions
   ```
3. **Save changes**

### Verify Deployment

```bash
# Test production webhook
curl -X POST https://your-domain.com/api/retell/functions \
  -H "Content-Type: application/json" \
  -d '{
    "call_id": "test_call_123",
    "function_name": "change_slide",
    "arguments": {
      "page_number": 2
    }
  }'
```

---

## 📝 Complete Configuration Checklist

- [ ] Webhook endpoint created: `/app/api/retell/functions/route.ts`
- [ ] Local server running: `npm run dev`
- [ ] Ngrok (or similar) set up for local testing
- [ ] Webhook URL configured in Retell AI dashboard
- [ ] Function `change_slide` configured with webhook URL
- [ ] Test webhook with curl/Postman
- [ ] Test with Retell AI dashboard
- [ ] Verify logs show function calls
- [ ] Verify AI speaks the response
- [ ] Verify slides change in your app
- [ ] Production webhook URL updated
- [ ] Environment variables set
- [ ] Security (signature verification) implemented

---

## 🎯 Quick Reference

### Webhook URL Format:
```
https://your-domain.com/api/retell/functions
```

### Function Configuration in Retell AI:
```json
{
  "name": "change_slide",
  "url": "https://your-domain.com/api/retell/functions",
  "parameters": { ... }
}
```

### Test Command:
```bash
curl -X POST http://localhost:3000/api/retell/functions \
  -H "Content-Type: application/json" \
  -d '{"function_name":"change_slide","arguments":{"page_number":2}}'
```

---

## 🆘 Need Help?

1. **Check server logs** for incoming requests
2. **Verify webhook URL** in Retell AI dashboard
3. **Test with curl** to isolate issues
4. **Check Retell AI docs**: [docs.retellai.com](https://docs.retellai.com)

---

*Webhook Setup Guide v1.0*
*Last Updated: 2025-12-23*
