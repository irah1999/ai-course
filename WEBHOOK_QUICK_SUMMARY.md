# 🎯 Retell AI Function Endpoint - Quick Summary

## What You Asked About

You asked: **"What is the Retell AI function given API endpoint?"**

## The Answer

When Prof. Alex (your AI agent) calls the `change_slide()` function, Retell AI sends an HTTP POST request to **your webhook endpoint**.

---

## 📍 Your Webhook Endpoint

**File Location:**
```
d:\react-js\ai-learn\app\api\retell\functions\route.ts
```

**URL (Local Development):**
```
http://localhost:3000/api/retell/functions
```

**URL (Production):**
```
https://your-domain.com/api/retell/functions
```

---

## 🔄 How It Works

```
1. Prof. Alex teaches slide 1
   ↓
2. Prof. Alex decides to move to slide 2
   ↓
3. Prof. Alex calls: change_slide(2)
   ↓
4. Retell AI sends POST request to:
   http://localhost:3000/api/retell/functions
   
   Body: {
     "function_name": "change_slide",
     "arguments": { "page_number": 2 }
   }
   ↓
5. Your endpoint responds:
   {
     "result": "Perfect! We're now on slide 2..."
   }
   ↓
6. Prof. Alex speaks the response
   ↓
7. Your app changes the slide (client-side)
```

---

## ⚙️ Configuration in Retell AI Dashboard

When you create the `change_slide` function in Retell AI, you'll see a field for **"Webhook URL"** or **"Endpoint URL"**.

**Enter this:**

### For Local Testing (with ngrok):
```
https://abc123.ngrok.io/api/retell/functions
```

### For Production:
```
https://your-domain.com/api/retell/functions
```

---

## 🚀 Quick Setup Steps

### 1. The Endpoint is Already Created ✅
I've already created the webhook endpoint for you at:
```
app/api/retell/functions/route.ts
```

### 2. Test It Locally
```bash
# Start your app
npm run dev

# Test the endpoint
curl -X POST http://localhost:3000/api/retell/functions \
  -H "Content-Type: application/json" \
  -d '{"function_name":"change_slide","arguments":{"page_number":2}}'

# Expected response:
# {"result":"Perfect! We're now on slide 2. Let me explain what we see here."}
```

### 3. For Local Testing with Retell AI (Use ngrok)
```bash
# Install ngrok: https://ngrok.com/download

# In terminal 1: Start your app
npm run dev

# In terminal 2: Expose to internet
ngrok http 3000

# Copy the ngrok URL (e.g., https://abc123.ngrok.io)
# Use in Retell AI: https://abc123.ngrok.io/api/retell/functions
```

### 4. Configure in Retell AI Dashboard
1. Go to your Prof. Alex agent
2. Find the `change_slide` function
3. Look for "Webhook URL" or "Endpoint URL" field
4. Paste your URL:
   - Local: `https://your-ngrok-url.ngrok.io/api/retell/functions`
   - Production: `https://your-domain.com/api/retell/functions`
5. Save

---

## 💡 Important Notes

### Client-Side vs Server-Side

Your app has **TWO ways** to handle function calls:

#### Option 1: Client-Side (Already Working) ✅
- Handled by `lib/retell-service.ts`
- No webhook needed
- Slides change instantly
- **This is what you're currently using**

#### Option 2: Server-Side (Webhook)
- Handled by `app/api/retell/functions/route.ts`
- Webhook URL required
- Allows server-side logging
- **Optional - use if you need server features**

**Bottom Line:** The webhook is **optional**. Your app already works without it!

---

## 📚 Complete Documentation

For detailed webhook setup, see:
- **[WEBHOOK_SETUP.md](./WEBHOOK_SETUP.md)** - Complete webhook guide
- **[AGENT_SETUP.md](./AGENT_SETUP.md)** - Agent configuration
- **[QUICK_REFERENCE.md](./QUICK_REFERENCE.md)** - Quick setup

---

## ✅ Checklist

- [x] Webhook endpoint created (`app/api/retell/functions/route.ts`)
- [ ] Test endpoint locally with curl
- [ ] (Optional) Set up ngrok for local testing
- [ ] (Optional) Add webhook URL to Retell AI dashboard
- [ ] Test with actual agent conversation

---

## 🎯 Summary

**Question:** What is the Retell AI function API endpoint?

**Answer:** 
- **Local:** `http://localhost:3000/api/retell/functions`
- **Production:** `https://your-domain.com/api/retell/functions`
- **File:** `app/api/retell/functions/route.ts`
- **Status:** Already created ✅
- **Required:** No (client-side handling works)
- **Recommended:** Yes (for logging and validation)

---

*Need more details? Check WEBHOOK_SETUP.md for the complete guide!*
