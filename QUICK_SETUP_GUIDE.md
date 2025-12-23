# Quick Setup Guide - Automatic Teaching Workflow

## 🚀 Quick Start (5 Minutes)

Follow these steps to enable the automatic teaching workflow where the agent starts talking immediately and asks for confirmation before moving slides.

---

## Step 1: Update Your Retell AI Agent (REQUIRED)

### 1.1 Login to Retell AI Dashboard
1. Go to [https://beta.retellai.com/dashboard](https://beta.retellai.com/dashboard)
2. Navigate to **"Agents"** in the sidebar
3. Find and click on your **"Prof. Alex - Course Instructor"** agent

### 1.2 Update the System Prompt
1. Scroll to the **"System Prompt"** section
2. **Replace the entire existing prompt** with the updated version from `AGENT_SETUP.md`
3. The key changes are:
   - **Line 59-66**: Agent now starts teaching immediately when call begins
   - **Line 86-104**: Agent asks for confirmation before moving to next slide

### 1.3 Key Sections to Verify

Make sure these sections are in your system prompt:

```markdown
### 1. INTRODUCTION (First Interaction)
**IMPORTANT: START TEACHING IMMEDIATELY**

When a student first joins the call:
- **Automatically begin speaking** - Don't wait for the student to say hello
- Greet them warmly: "Hello! I'm Professor Alex..."
- **Immediately start teaching the first slide** - Don't ask if they're ready, just begin
```

```markdown
**D. Transition to Next Slide - WITH CONFIRMATION**
**CRITICAL WORKFLOW:**

When you finish explaining a slide:
1. Summarize the current slide
2. **ASK FOR PERMISSION**: "Are you ready to move on to the next slide?"
3. **WAIT for student confirmation** (e.g., "yes", "sure", "go ahead")
4. **ONLY AFTER confirmation**, preview what's next
5. **CALL THE change_slide FUNCTION** with the next page number
6. **IMMEDIATELY start teaching the new slide** - Don't wait for student to speak
```

### 1.4 Save Changes
1. Click **"Save"** or **"Update Agent"** at the bottom
2. Wait for confirmation that changes are saved

---

## Step 2: Test the Workflow

### 2.1 Upload a PDF
1. Go to your application: `https://localhost:3000` or `https://192.168.1.5:3000`
2. Upload a sample PDF (any presentation with multiple slides)
3. Wait for processing to complete

### 2.2 Start a Session
1. Click the **"Start Call"** button
2. **Expected behavior:**
   - Agent should start talking within 1-2 seconds
   - Agent should greet you and immediately begin teaching slide 1
   - You should NOT need to say anything first

### 2.3 Test Slide Transition
1. Listen to the agent explain the first slide
2. When agent asks: "Are you ready to move on to the next slide?"
3. Say: **"Yes"** or **"Sure"** or **"Next"**
4. **Expected behavior:**
   - Slide should automatically change to page 2
   - Agent should immediately start teaching the new slide
   - No pause or waiting for you to speak

### 2.4 Test Questions
1. While agent is teaching, interrupt and ask a question
2. **Expected behavior:**
   - Agent should stop and answer your question
   - Agent should then continue teaching
   - Agent should still ask for confirmation before moving slides

---

## Step 3: Verify Everything Works

### ✅ Checklist

- [ ] Agent starts talking automatically when call begins (no silence)
- [ ] Agent teaches slide 1 content with explanations
- [ ] Agent asks "Are you ready to move on?" before changing slides
- [ ] When you say "yes", slide changes automatically
- [ ] Agent immediately starts teaching the new slide
- [ ] You can ask questions at any time
- [ ] Workflow repeats for all slides

---

## Common Issues & Solutions

### ❌ Agent doesn't start talking automatically

**Solution:**
1. Verify you updated the system prompt in Retell AI dashboard
2. Check that the "START TEACHING IMMEDIATELY" section is included
3. Try stopping and restarting the call
4. Clear browser cache and reload

### ❌ Slides don't change after saying "yes"

**Solution:**
1. Check browser console (F12) for errors
2. Verify `change_slide` function is configured in Retell AI
3. Check that function parameters match the schema in `AGENT_SETUP.md`
4. Ensure your agent ID is correct in `.env.local`

### ❌ Agent waits for me to speak first

**Solution:**
1. The system prompt wasn't updated correctly
2. Go back to Step 1.2 and re-copy the entire prompt
3. Make sure to save changes in Retell AI dashboard
4. Start a new call session

### ❌ Agent moves slides without asking

**Solution:**
1. Check the "Transition to Next Slide" section in system prompt
2. Ensure the "ASK FOR PERMISSION" step is included
3. Save and test again

---

## Expected User Experience

### Perfect Flow Example:

```
[User clicks "Start Call"]
↓
[1-2 seconds]
↓
Agent: "Hello! I'm Professor Alex, and I'll be your instructor today..."
[Agent teaches slide 1]
↓
Agent: "Are you ready to move on to the next slide?"
↓
User: "Yes"
↓
[Slide changes to page 2]
↓
Agent: "Great! Now on slide 2, we can see..."
[Agent teaches slide 2]
↓
[Repeat until course complete]
```

---

## Configuration Files Reference

### Files Modified:
1. ✅ `AGENT_SETUP.md` - Updated system prompt
2. ✅ `lib/retell-service.ts` - Added automatic start trigger
3. ✅ `TEACHING_WORKFLOW.md` - Workflow documentation
4. ✅ `QUICK_SETUP_GUIDE.md` - This file

### Files to Check:
- `.env.local` - Verify agent ID is correct
- `app/page.tsx` - No changes needed
- `components/PDFViewer.tsx` - No changes needed

---

## Next Steps After Setup

### 1. Customize Teaching Style
Edit the system prompt to adjust:
- Agent's personality and tone
- Level of detail in explanations
- Frequency of questions
- Confirmation phrases

### 2. Add More Features
Consider adding:
- Progress tracking
- Quiz questions at end of slides
- Bookmarking favorite slides
- Session recording

### 3. Monitor Performance
Track:
- Average session duration
- Completion rates
- Student questions
- Slide coverage

---

## Need Help?

### Documentation:
- `AGENT_SETUP.md` - Complete agent configuration
- `TEACHING_WORKFLOW.md` - Detailed workflow explanation
- `README.md` - Project overview
- `DEBUGGING_GUIDE.md` - Troubleshooting tips

### Support:
- Check browser console (F12) for errors
- Review Retell AI logs in dashboard
- Test with different PDF files
- Try different browsers (Chrome recommended)

---

## Summary

You've successfully configured the automatic teaching workflow! 

**What changed:**
- ✅ Agent starts teaching immediately when call begins
- ✅ Agent asks for confirmation before moving slides
- ✅ Slides change automatically after confirmation
- ✅ Agent continues teaching new slides without pause

**What to do now:**
1. Update your Retell AI agent's system prompt (Step 1)
2. Test with a sample PDF (Step 2)
3. Verify the checklist (Step 3)
4. Start teaching! 🎓

---

**Last Updated:** 2025-12-23  
**Version:** 2.0  
**Estimated Setup Time:** 5 minutes
