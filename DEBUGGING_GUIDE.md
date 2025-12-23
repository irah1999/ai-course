# 🔧 Debugging & Testing Guide

## Your Configuration

✅ **API Key:** `key_354b0b2e33d4e4f4dacccacb1b07`  
✅ **Agent ID:** `agent_7ee3d8f02d7bc937e8d0873ec5`  
✅ **Dev Server:** Running on `http://localhost:3000`

---

## 🧪 Testing Steps

### Step 1: Open the Application

1. Open your browser to: **http://localhost:3000**
2. You should see the AI Course Platform homepage

### Step 2: Upload a PDF

1. Drag and drop a PDF file (or click to browse)
2. Wait for processing (should take 2-10 seconds)
3. **Check browser console** (F12) for logs:
   - Should see: "PDF processed successfully"
   - Should see slide count and content

### Step 3: Start Learning Session

1. Click the **"Start Learning Session"** button
2. **Allow microphone access** when prompted
3. **Watch the browser console** for these logs:

```
🚀 Starting Retell call...
Agent ID: agent_7ee3d8f02d7bc937e8d0873ec5
PDF Document: [filename] (X pages)
📄 PDF Context prepared: ...
🔑 Token API called
✅ API Key found: key_354b0b...
📤 Calling Retell API...
📥 Retell API Response Status: 200
✅ Web call created successfully
Access token received: Yes
✅ Access token received
📞 Starting Retell Web Client...
✅ Call started successfully!
Call started
Agent started talking
```

### Step 4: Listen to Prof. Alex

- Prof. Alex should greet you within 3-5 seconds
- You should hear: "Hello! I'm Professor Alex..."
- The agent should start teaching the first slide

---

## 🐛 Common Issues & Solutions

### Issue 1: "Failed to get access token"

**Symptoms:** Error in console about access token

**Check:**
1. Open browser console (F12)
2. Look for the error message
3. Check if API key is correct

**Solution:**
```bash
# Make sure your .env.local file has:
NEXT_PUBLIC_RETELL_API_KEY=key_354b0b2e33d4e4f4dacccacb1b07
NEXT_PUBLIC_RETELL_AGENT_ID=agent_7ee3d8f02d7bc937e8d0873ec5

# Restart the dev server:
# Press Ctrl+C in terminal, then:
npm run dev
```

---

### Issue 2: "Microphone not accessible"

**Symptoms:** Browser blocks microphone access

**Solution:**
1. Click the 🔒 lock icon in browser address bar
2. Allow microphone access
3. Refresh the page
4. Try again

---

### Issue 3: Agent doesn't talk

**Symptoms:** Call starts but no voice

**Possible Causes:**

#### A. Agent not configured in Retell AI Dashboard
**Check:**
- Go to https://beta.retellai.com/dashboard
- Find agent: `agent_7ee3d8f02d7bc937e8d0873ec5`
- Verify it exists and has the system prompt

**Solution:**
- If agent doesn't exist, create it using `AGENT_SETUP.md`
- Copy the complete system prompt from the guide
- Make sure the agent ID matches

#### B. System prompt missing {{course_content}}
**Check:**
- In Retell AI dashboard, view your agent's system prompt
- Search for `{{course_content}}` or `course_content`

**Solution:**
- The prompt should reference the course content variable
- Update the prompt to include instructions to use the course_content

#### C. Voice not selected
**Check:**
- In Retell AI dashboard, check if a voice is selected

**Solution:**
- Select a voice (e.g., "Professional Female" or "Professional Male")
- Save the agent

---

### Issue 4: Slides don't change

**Symptoms:** Agent talks but slides don't navigate

**Check:**
1. Open browser console
2. Look for: "Agent requested page change to: X"

**Solution:**
- This is handled client-side by `RetellService`
- The `change_slide` function should be configured in Retell AI
- Check `AGENT_SETUP.md` Step 4 for function configuration

---

## 📊 Debugging Checklist

Run through this checklist:

- [ ] Dev server is running (`npm run dev`)
- [ ] Browser is open to `http://localhost:3000`
- [ ] PDF uploads successfully
- [ ] Browser console is open (F12)
- [ ] Microphone permission granted
- [ ] Environment variables are set correctly
- [ ] Agent exists in Retell AI dashboard
- [ ] Agent has system prompt configured
- [ ] Agent has voice selected
- [ ] `change_slide` function is configured

---

## 🔍 Console Log Reference

### Expected Logs (Success):

```
// PDF Upload
✅ PDF processed successfully

// Start Session
🚀 Starting Retell call...
Agent ID: agent_7ee3d8f02d7bc937e8d0873ec5
PDF Document: example.pdf (10 pages)
📄 PDF Context prepared: Page 1: Introduction to AI...

// Token API
🔑 Token API called
Agent ID: agent_7ee3d8f02d7bc937e8d0873ec5
PDF Context length: 2500
✅ API Key found: key_354b0b...
📤 Calling Retell API...
Endpoint: https://api.retellai.com/v2/create-web-call
📥 Retell API Response Status: 200
✅ Web call created successfully
Access token received: Yes

// Client
✅ Access token received
📞 Starting Retell Web Client...
✅ Call started successfully!
Call started
Agent started talking
```

### Error Logs (Problems):

```
// API Key Missing
❌ RETELL_API_KEY not found in environment

// Invalid Agent ID
❌ Retell API Error: { error: "Agent not found" }

// Network Error
❌ Failed to start call: TypeError: Failed to fetch

// No Microphone
❌ Retell error: { type: "microphone_error" }
```

---

## 🚀 Quick Fix Commands

### Restart Everything:
```bash
# Stop dev server (Ctrl+C)
# Then:
npm run dev
```

### Clear Browser Cache:
```
1. Open DevTools (F12)
2. Right-click refresh button
3. Click "Empty Cache and Hard Reload"
```

### Test API Endpoint:
```bash
# Test if token API works:
curl -X POST http://localhost:3000/api/retell/token \
  -H "Content-Type: application/json" \
  -d '{"agentId":"agent_7ee3d8f02d7bc937e8d0873ec5","pdfContext":"Test content"}'
```

---

## 📞 Next Steps

1. **Open browser to http://localhost:3000**
2. **Open browser console (F12)**
3. **Upload a test PDF**
4. **Click "Start Learning Session"**
5. **Watch the console logs**
6. **Report any errors you see**

---

## 🆘 Still Not Working?

If you see errors in the console, copy them and we'll fix them together!

Common error patterns:
- `401 Unauthorized` → API key issue
- `404 Not Found` → Agent ID issue
- `Network error` → Internet/firewall issue
- `Microphone error` → Permission issue

---

*Debugging Guide v1.0*
*Last Updated: 2025-12-23*
