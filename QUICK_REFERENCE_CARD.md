# 🎯 Quick Reference - Automatic Teaching Workflow

## ⚡ TL;DR

**What happens now:**
1. Click "Start Call" → Agent talks immediately
2. Agent teaches slide → Asks "Ready to move on?"
3. You say "Yes" → Slide changes automatically
4. Agent continues teaching → Repeat

---

## 🚀 One-Time Setup (5 Minutes)

### Update Your Retell AI Agent:

1. **Login**: [https://beta.retellai.com/dashboard](https://beta.retellai.com/dashboard)
2. **Find**: Your "Prof. Alex - Course Instructor" agent
3. **Copy**: System prompt from `AGENT_SETUP.md` (lines 46-281)
4. **Paste**: Into "System Prompt" field in Retell dashboard
5. **Save**: Click "Save" or "Update Agent"

**Done!** ✅

---

## 📖 How to Use

### Starting a Session:
```
1. Upload PDF
2. Click "Start Call"
3. Wait 1-2 seconds
4. Agent starts talking automatically
```

### During a Session:
```
👂 LISTEN      → Agent teaches automatically
❓ ASK         → Interrupt with questions anytime
✅ CONFIRM     → Say "yes" to move to next slide
🛑 STOP        → Click "Stop Call" button
```

### Confirmation Phrases:
Say any of these to move to next slide:
- "Yes"
- "Next"
- "Sure"
- "Go ahead"
- "Continue"
- "Let's move on"

---

## 🔧 Troubleshooting

### Agent doesn't start talking:
→ Update system prompt in Retell AI dashboard

### Slides don't change:
→ Check `change_slide` function is configured

### Agent waits for me to speak:
→ Verify "START TEACHING IMMEDIATELY" is in prompt

---

## 📚 Documentation

- **Setup**: `QUICK_SETUP_GUIDE.md`
- **Workflow**: `TEACHING_WORKFLOW.md`
- **Visuals**: `WORKFLOW_VISUAL_GUIDE.md`
- **Summary**: `IMPLEMENTATION_SUMMARY.md`
- **Agent Config**: `AGENT_SETUP.md`

---

## ✅ Quick Test

1. Upload any PDF
2. Click "Start Call"
3. Check:
   - ✅ Agent talks within 2 seconds?
   - ✅ Agent teaches slide content?
   - ✅ Agent asks for confirmation?
   - ✅ Slide changes after "yes"?
   - ✅ Agent continues teaching?

**All checked?** You're ready! 🎉

---

## 🎯 Key Files

| File | Purpose |
|------|---------|
| `QUICK_SETUP_GUIDE.md` | 5-minute setup instructions |
| `TEACHING_WORKFLOW.md` | How the workflow works |
| `AGENT_SETUP.md` | Complete agent configuration |
| `lib/retell-service.ts` | Auto-start implementation |

---

**Need help?** See `QUICK_SETUP_GUIDE.md` → Common Issues section

**Last Updated:** 2025-12-23
