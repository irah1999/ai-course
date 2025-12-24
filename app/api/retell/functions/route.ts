import { NextRequest, NextResponse } from 'next/server';

/**
 * Retell AI Function Webhook Handler
 * 
 * This endpoint receives function calls from the Retell AI agent.
 * When Prof. Alex calls change_slide(page_number), Retell AI sends a request here.
 * 
 * The response tells Retell AI what to say back to the student.
 */

interface FunctionCallPayload {
    function_name: string;
    arguments: {
        page_number?: number;
        [key: string]: unknown;
    };
    call_id?: string;
}
let currentSlide = 1;

export async function POST(request: NextRequest) {
    try {
        const rawBody: any = await request.json();
        console.log('Retell Webhook Raw Body:', rawBody);

        let functionName: string | undefined;
        let argumentsObj: any = {};
        let callId: string | undefined;

        // Handle standard Retell tool_call structure
        if (rawBody.tool_call) {
            functionName = rawBody.tool_call.name;
            callId = rawBody.tool_call.call_id;

            // Retell sometimes expects arguments as a JSON string, sometimes an object
            const rawArgs = rawBody.tool_call.arguments;
            if (typeof rawArgs === 'string') {
                try {
                    argumentsObj = JSON.parse(rawArgs);
                } catch (e) {
                    console.error('Error parsing arguments string:', e);
                }
            } else {
                argumentsObj = rawArgs || {};
            }
        }
        // Handle flat structure (legacy or custom)
        else {
            functionName = rawBody.name;
            callId = rawBody.call.call_id;
            argumentsObj = rawBody.args || {};
        }

        console.log('Parsed Function Call:', { functionName, argumentsObj, callId });

        if (!functionName) {
            return NextResponse.json({
                error: 'Missing function name in request'
            }, { status: 400 });
        }

        const normalizedPayload: any = {
            function_name: functionName,
            arguments: argumentsObj,
            call_id: callId
        };

        // Handle different function calls
        switch (functionName) {
            case 'change_slide':
                return handleChangeSlide(normalizedPayload);

            case 'get_slide_content':
                return handleGetSlideContent(normalizedPayload);

            default:
                return NextResponse.json({
                    error: `Unknown function: ${functionName}`
                }, { status: 400 });
        }
    } catch (error) {
        console.error('Error handling function call:', error);
        return NextResponse.json({
            error: 'Internal server error'
        }, { status: 500 });
    }
}

/**
 * Handle change_slide function call
 * 
 * This function is called when Prof. Alex wants to navigate to a different slide.
 * The actual slide change happens on the client side via WebSocket/SSE,
 * but we return a confirmation message for the AI to speak.
 */
function handleChangeSlide(body: any): NextResponse<any> {
    const pageNumber = body.arguments.page_number;
    currentSlide = pageNumber;

    // Validate page number
    if (!pageNumber || typeof pageNumber !== 'number' || pageNumber < 1) {
        return NextResponse.json({
            result: "I apologize, but I couldn't change the slide. Let me continue with the current slide.",
            error: 'Invalid page number'
        }, { status: 400 });
    }

    // In a real implementation, you might:
    // 1. Validate against total pages
    // 2. Log the navigation event
    // 3. Update session state in a database
    // 4. Send real-time update to client via WebSocket/SSE

    // Return success message
    // The AI will speak this response to the student
    return NextResponse.json({
        result: `Perfect! We're now on slide ${pageNumber}. Let me explain what we see here.`,
        page_number: pageNumber
    });
}

/**
 * Handle get_slide_content function call (optional)
 * 
 * This allows the AI to retrieve content for a specific slide if needed.
 */
function handleGetSlideContent(body: any): NextResponse<any> {
    const pageNumber = body.arguments.page_number;

    if (!pageNumber || typeof pageNumber !== 'number' || pageNumber < 1) {
        return NextResponse.json({
            result: "I don't have access to that slide content right now.",
            error: 'Invalid page number'
        }, { status: 400 });
    }

    // In a real implementation, you would:
    // 1. Retrieve the slide content from your database or session
    // 2. Return the text content for that specific page

    // For now, return a placeholder
    return NextResponse.json({
        result: `Here's the content for slide ${pageNumber}.`,
        page_number: pageNumber
    });
}

/**
 * Optional: Handle GET requests for testing
 */
export async function GET() {
    return NextResponse.json({
        result: `Perfect! We're now on slide ${currentSlide}. Let me explain what we see here.`,
        page_number: currentSlide
    });
}
