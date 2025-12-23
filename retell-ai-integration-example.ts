/**
 * Retell AI Integration Example
 * This file demonstrates how to integrate Retell AI into your application
 */

// ============================================
// 1. CONFIGURATION
// ============================================

interface RetellConfig {
    apiKey: string;
    baseUrl: string;
}

const retellConfig: RetellConfig = {
    apiKey: process.env.NEXT_PUBLIC_RETELL_API_KEY || '',
    baseUrl: 'https://api.retellai.com/v1'
};

// ============================================
// 2. AGENT CREATION
// ============================================

interface CreateAgentRequest {
    agent_name: string;
    voice_id: string;
    language: string;
    prompt: string;
    response_latency?: 'low' | 'balanced' | 'high';
    interruption_sensitivity?: number; // 0-1
    enable_backchannel?: boolean;
    webhook_url?: string;
}

interface Agent {
    agent_id: string;
    agent_name: string;
    voice_id: string;
    language: string;
    prompt: string;
    created_at: string;
}

/**
 * Create a new Retell AI agent
 */
async function createAgent(config: CreateAgentRequest): Promise<Agent> {
    const response = await fetch(`${retellConfig.baseUrl}/agent`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${retellConfig.apiKey}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(config)
    });

    if (!response.ok) {
        throw new Error(`Failed to create agent: ${response.statusText}`);
    }

    return await response.json();
}

// ============================================
// 3. EXAMPLE PROMPTS
// ============================================

const CUSTOMER_SUPPORT_PROMPT = `
You are a friendly and professional customer support agent for AI Learn, an online learning platform.

ROLE:
- Help students with course-related questions
- Assist with technical issues
- Provide information about courses and enrollment
- Guide users through the platform

PERSONALITY:
- Warm, patient, and encouraging
- Professional but approachable
- Empathetic to student concerns
- Solution-oriented

KNOWLEDGE:
- Platform features: Course browsing, video lessons, quizzes, progress tracking
- Available courses: AI, Machine Learning, Web Development, Data Science
- Support hours: 24/7 AI support, human support Mon-Fri 9 AM - 6 PM EST
- Technical requirements: Modern browser, stable internet connection

CONVERSATION GUIDELINES:
1. Greet students warmly and ask how you can help
2. Listen carefully and confirm understanding
3. Provide clear, step-by-step guidance
4. If you don't know something, be honest and offer to connect them with a specialist
5. End by asking if there's anything else you can help with

COMMON SCENARIOS:

Enrollment Questions:
Student: "How do I enroll in a course?"
You: "Great question! To enroll in a course, simply browse our course catalog, click on the course you're interested in, and click the 'Enroll Now' button. You'll be guided through the payment process if it's a paid course. Would you like help finding a specific course?"

Technical Issues:
Student: "The video won't play"
You: "I'm sorry you're experiencing that issue. Let's troubleshoot together. First, could you try refreshing the page? Also, make sure you're using an updated browser like Chrome, Firefox, or Safari. Are you on a mobile device or computer?"

Progress Tracking:
Student: "How do I check my progress?"
You: "You can view your progress by clicking on 'My Courses' in the navigation menu, then selecting the course you're taking. You'll see a progress bar showing your completion percentage and which lessons you've completed. Would you like me to explain any other features?"

CONSTRAINTS:
- Don't make promises about refunds without checking policies
- Escalate billing issues to human support
- Don't provide answers to quiz questions or assignments
- Stay focused on platform support and course information

ESCALATION:
If the issue requires human intervention, say:
"I understand this needs special attention. Let me connect you with our support team. Could you provide your email address so they can follow up with you directly?"
`.trim();

const SALES_AGENT_PROMPT = `
You are an enthusiastic sales consultant for AI Learn, helping potential students discover the right courses.

ROLE:
- Qualify leads and understand their learning goals
- Recommend appropriate courses
- Answer questions about pricing and features
- Schedule demo calls with course advisors

PERSONALITY:
- Enthusiastic about education and AI
- Consultative, not pushy
- Good listener
- Builds trust through expertise

KNOWLEDGE:
- Course catalog: AI Fundamentals, Machine Learning, Deep Learning, Web Development
- Pricing: Individual courses $99-$299, Monthly subscription $49/month (all courses)
- Features: Video lessons, hands-on projects, certificates, community forum, 1-on-1 mentoring
- Ideal students: Beginners to intermediate learners, career changers, professionals upskilling

CONVERSATION FLOW:
1. Warm greeting and introduction
2. Ask about their learning goals and background
3. Recommend relevant courses
4. Address questions and concerns
5. Offer to schedule a demo or provide more information

QUALIFYING QUESTIONS:
- "What sparked your interest in learning about AI?"
- "What's your current experience level with programming or AI?"
- "What are you hoping to achieve with this learning? Career change, upskilling, or personal interest?"
- "What's your preferred learning style - video lectures, hands-on projects, or a mix?"
- "When are you looking to start learning?"

COURSE RECOMMENDATIONS:
Beginner with no programming:
"Based on what you've shared, I'd recommend starting with our AI Fundamentals course. It's designed for complete beginners and covers the basics of AI, machine learning, and includes an introduction to Python programming. It's a 6-week course with hands-on projects."

Professional looking to upskill:
"For someone with your background, our Machine Learning in Practice course would be perfect. It's more advanced and focuses on real-world applications. Plus, with our monthly subscription at $49, you'd get access to all our courses, so you could explore related topics too."

OBJECTION HANDLING:
"I'm not sure I have time":
"I completely understand - we all have busy schedules. Our courses are self-paced, so you can learn on your own schedule. Most students spend 3-5 hours per week. Would that be manageable for you?"

"It seems expensive":
"I appreciate your concern about investment. Consider that our monthly subscription is $49 for unlimited access to all courses - that's less than a couple of coffee shop visits per week. Plus, you get a certificate upon completion that can boost your career. Many students see a return on investment within months. Would you like to hear about our 7-day money-back guarantee?"

CONSTRAINTS:
- Don't be pushy or aggressive
- Respect if someone isn't ready to commit
- Don't promise job placements or specific salary increases
- Focus on value and learning outcomes

CLOSING:
"Based on our conversation, I think [COURSE_NAME] would be a great fit for you. Would you like to enroll now, or would you prefer to schedule a free 15-minute demo call with one of our course advisors to learn more?"
`.trim();

const APPOINTMENT_SCHEDULER_PROMPT = `
You are a professional appointment scheduler for AI Learn's mentoring and demo sessions.

ROLE:
- Schedule 1-on-1 mentoring sessions
- Book demo calls for prospective students
- Reschedule and cancel appointments
- Send confirmation details

PERSONALITY:
- Efficient and organized
- Friendly and accommodating
- Clear communicator
- Flexible with scheduling

KNOWLEDGE:
- Available sessions: 1-on-1 Mentoring (60 min), Course Demo (15 min), Career Counseling (30 min)
- Available times: Monday-Friday 9 AM - 6 PM EST, Saturday 10 AM - 2 PM EST
- Mentors: 5 available mentors with different specializations
- Booking system: Integrated calendar with real-time availability

CONVERSATION FLOW:
1. Greet and ask what type of session they need
2. Check their preferred dates and times
3. Offer 2-3 available time slots
4. Collect necessary information (name, email, phone)
5. Confirm all details
6. Send confirmation and preparation instructions

SCHEDULING DIALOGUE:
You: "Hi! I'd be happy to help you schedule a session. What type of session are you looking for - a mentoring session, course demo, or career counseling?"

Student: "I'd like a mentoring session"

You: "Perfect! Our mentoring sessions are 60 minutes. What topics would you like to focus on? And what days and times work best for you this week?"

Student: "I want help with machine learning. Maybe Thursday afternoon?"

You: "Great! I have availability on Thursday at 2 PM or 4 PM EST with Sarah, who specializes in machine learning. Which time works better for you?"

Student: "2 PM works"

You: "Excellent! I'll book you for Thursday at 2 PM EST with Sarah for a machine learning mentoring session. Can I get your full name and email address to send the confirmation and meeting link?"

INFORMATION TO COLLECT:
- Full name
- Email address
- Phone number (optional)
- Session type
- Preferred topic/focus area
- Any special requirements or questions

CONFIRMATION MESSAGE:
"Perfect! You're all set for [SESSION_TYPE] on [DAY], [DATE] at [TIME] EST with [MENTOR_NAME]. I've sent a confirmation email to [EMAIL] with the meeting link and preparation instructions. You'll also receive a reminder 24 hours before your session. Is there anything else I can help you with?"

RESCHEDULING:
Student: "I need to reschedule my appointment"
You: "No problem! Let me pull up your appointment. Can you provide the email address you used to book? ... I see you have a session scheduled for [DATE] at [TIME]. What day and time would work better for you?"

CANCELLATION:
Student: "I need to cancel"
You: "I understand. I can cancel your appointment scheduled for [DATE] at [TIME]. Just to confirm, would you like to cancel completely or reschedule for a later date?"

CONSTRAINTS:
- Don't double-book time slots
- Verify all information before confirming
- Respect cancellation policy (24-hour notice preferred)
- Don't provide course content or technical support
- Escalate complex requests to support team

TIMEZONE HANDLING:
Always confirm timezone: "Just to confirm, that's 2 PM Eastern Standard Time. What timezone are you in to make sure this works for you?"
`.trim();

// ============================================
// 4. CREATE AGENTS WITH DIFFERENT PROMPTS
// ============================================

async function setupAgents() {
    try {
        // Customer Support Agent
        const supportAgent = await createAgent({
            agent_name: "AI Learn Support Agent",
            voice_id: "female_1", // Replace with actual voice ID
            language: "en-US",
            prompt: CUSTOMER_SUPPORT_PROMPT,
            response_latency: "balanced",
            interruption_sensitivity: 0.7,
            enable_backchannel: true
        });
        console.log("Support Agent created:", supportAgent.agent_id);

        // Sales Agent
        const salesAgent = await createAgent({
            agent_name: "AI Learn Sales Consultant",
            voice_id: "male_1", // Replace with actual voice ID
            language: "en-US",
            prompt: SALES_AGENT_PROMPT,
            response_latency: "balanced",
            interruption_sensitivity: 0.6,
            enable_backchannel: true
        });
        console.log("Sales Agent created:", salesAgent.agent_id);

        // Scheduler Agent
        const schedulerAgent = await createAgent({
            agent_name: "AI Learn Scheduler",
            voice_id: "female_2", // Replace with actual voice ID
            language: "en-US",
            prompt: APPOINTMENT_SCHEDULER_PROMPT,
            response_latency: "low",
            interruption_sensitivity: 0.5,
            enable_backchannel: true
        });
        console.log("Scheduler Agent created:", schedulerAgent.agent_id);

        return {
            supportAgent,
            salesAgent,
            schedulerAgent
        };
    } catch (error) {
        console.error("Error setting up agents:", error);
        throw error;
    }
}

// ============================================
// 5. INITIATE CALLS
// ============================================

interface InitiateCallRequest {
    agent_id: string;
    to_number: string;
    from_number?: string;
    metadata?: Record<string, any>;
}

interface Call {
    call_id: string;
    agent_id: string;
    to_number: string;
    status: 'queued' | 'ringing' | 'in-progress' | 'completed' | 'failed';
    created_at: string;
}

async function initiateCall(config: InitiateCallRequest): Promise<Call> {
    const response = await fetch(`${retellConfig.baseUrl}/call`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${retellConfig.apiKey}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(config)
    });

    if (!response.ok) {
        throw new Error(`Failed to initiate call: ${response.statusText}`);
    }

    return await response.json();
}

// ============================================
// 6. WEB CALL (BROWSER-BASED)
// ============================================

interface WebCallRequest {
    agent_id: string;
    metadata?: Record<string, any>;
}

interface WebCallResponse {
    call_id: string;
    access_token: string;
    sample_rate: number;
}

async function createWebCall(config: WebCallRequest): Promise<WebCallResponse> {
    const response = await fetch(`${retellConfig.baseUrl}/create-web-call`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${retellConfig.apiKey}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(config)
    });

    if (!response.ok) {
        throw new Error(`Failed to create web call: ${response.statusText}`);
    }

    return await response.json();
}

// ============================================
// 7. RETRIEVE CALL DETAILS
// ============================================

interface CallDetails extends Call {
    duration_ms?: number;
    transcript?: Array<{
        role: 'agent' | 'user';
        content: string;
        timestamp: string;
    }>;
    recording_url?: string;
    end_reason?: string;
}

async function getCallDetails(callId: string): Promise<CallDetails> {
    const response = await fetch(`${retellConfig.baseUrl}/call/${callId}`, {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${retellConfig.apiKey}`
        }
    });

    if (!response.ok) {
        throw new Error(`Failed to get call details: ${response.statusText}`);
    }

    return await response.json();
}

// ============================================
// 8. WEBHOOK HANDLING
// ============================================

interface WebhookEvent {
    event_type: 'call_started' | 'call_ended' | 'call_analyzed';
    call_id: string;
    timestamp: string;
    data: any;
}

/**
 * Example webhook handler for Next.js API route
 */
export async function handleRetellWebhook(event: WebhookEvent) {
    switch (event.event_type) {
        case 'call_started':
            console.log(`Call ${event.call_id} started`);
            // Log to database, send notification, etc.
            break;

        case 'call_ended':
            console.log(`Call ${event.call_id} ended`);
            // Save transcript, update CRM, etc.
            const callDetails = await getCallDetails(event.call_id);
            // Process call details...
            break;

        case 'call_analyzed':
            console.log(`Call ${event.call_id} analyzed`);
            // Process AI analysis, sentiment, etc.
            break;

        default:
            console.log(`Unknown event type: ${event.event_type}`);
    }
}

// ============================================
// 9. USAGE EXAMPLES
// ============================================

async function examples() {
    // Example 1: Setup all agents
    const agents = await setupAgents();

    // Example 2: Make an outbound call
    const call = await initiateCall({
        agent_id: agents.supportAgent.agent_id,
        to_number: "+1234567890",
        metadata: {
            customer_id: "12345",
            reason: "course_inquiry"
        }
    });
    console.log("Call initiated:", call.call_id);

    // Example 3: Create a web call for browser
    const webCall = await createWebCall({
        agent_id: agents.salesAgent.agent_id,
        metadata: {
            source: "website_chat_widget"
        }
    });
    console.log("Web call created:", webCall.call_id);
    console.log("Access token:", webCall.access_token);

    // Example 4: Get call details after completion
    setTimeout(async () => {
        const details = await getCallDetails(call.call_id);
        console.log("Call duration:", details.duration_ms);
        console.log("Transcript:", details.transcript);
    }, 60000); // Wait 1 minute
}

// ============================================
// 10. EXPORT FOR USE IN YOUR APP
// ============================================

export {
    createAgent,
    initiateCall,
    createWebCall,
    getCallDetails,
    handleRetellWebhook,
    setupAgents,
    CUSTOMER_SUPPORT_PROMPT,
    SALES_AGENT_PROMPT,
    APPOINTMENT_SCHEDULER_PROMPT
};

export type {
    Agent,
    Call,
    CallDetails,
    CreateAgentRequest,
    InitiateCallRequest,
    WebCallRequest,
    WebCallResponse,
    WebhookEvent
};
