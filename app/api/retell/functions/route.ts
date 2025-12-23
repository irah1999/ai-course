import { NextRequest, NextResponse } from 'next/server';

/**
 * Retell AI Function Webhook Handler
 * 
 * This endpoint receives function calls from the Retell AI agent.
 * When Prof. Alex calls change_slide(page_number), Retell AI sends a request here.
 * 
 * The response tells Retell AI what to say back to the student.
 */

interface FunctionCallRequest {
    call_id: string;
    function_name: string;
    arguments: {
        page_number?: number;
        [key: string]: unknown;
    };
    call_context?: {
        current_page?: number;
        total_pages?: number;
        [key: string]: unknown;
    };
}

interface FunctionCallResponse {
    result: string;
    error?: string;
}

export async function POST(request: NextRequest) {
    try {
        const body: FunctionCallRequest = await request.json();

        console.log('Retell Function Call Received:', {
            function: body.function_name,
            arguments: body.arguments,
            call_id: body.call_id
        });

        // Handle different function calls
        switch (body.function_name) {
            case 'change_slide':
                return handleChangeSlide(body);

            case 'get_slide_content':
                return handleGetSlideContent(body);

            default:
                return NextResponse.json({
                    error: `Unknown function: ${body.function_name}`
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
function handleChangeSlide(body: FunctionCallRequest): NextResponse<FunctionCallResponse> {
    const pageNumber = body.arguments.page_number;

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
        result: `Perfect! We're now on slide ${pageNumber}. Let me explain what we see here.`
    });
}

/**
 * Handle get_slide_content function call (optional)
 * 
 * This allows the AI to retrieve content for a specific slide if needed.
 */
function handleGetSlideContent(body: FunctionCallRequest): NextResponse<FunctionCallResponse> {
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
        result: `Here's the content for slide ${pageNumber}.`
    });
}

/**
 * Optional: Handle GET requests for testing
 */
export async function GET() {
    return NextResponse.json({
        message: 'Retell AI Function Webhook Endpoint',
        status: 'active',
        supported_functions: ['change_slide', 'get_slide_content'],
        usage: 'POST function call data to this endpoint'
    });
}
