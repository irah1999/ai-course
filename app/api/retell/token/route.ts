import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
    try {
        const { agentId, pdfContext } = await req.json();

        console.log('🔑 Token API called');
        console.log('Agent ID:', agentId);
        console.log('PDF Context length:', pdfContext?.length || 0);

        const apiKey = process.env.NEXT_PUBLIC_RETELL_API_KEY;

        if (!apiKey) {
            console.error('❌ RETELL_API_KEY not found in environment');
            return NextResponse.json(
                { error: 'RETELL_API_KEY is not configured' },
                { status: 500 }
            );
        }

        console.log('✅ API Key found:', apiKey.substring(0, 10) + '...');

        // Prepare the payload for Retell API
        // We are creating a web call and passing the PDF context as a variable for the LLM
        const payload = {
            agent_id: agentId,
            retell_llm_dynamic_variables: {
                course_content: pdfContext, // The prompt in Retell should reference {{course_content}}
            },
            metadata: {
                source: 'ai_course_app',
            }
        };

        console.log('📤 Calling Retell API...');
        console.log('Endpoint: https://api.retellai.com/v2/create-web-call');

        const response = await fetch('https://api.retellai.com/v2/create-web-call', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload),
        });

        console.log('📥 Retell API Response Status:', response.status);

        if (!response.ok) {
            const errorData = await response.json();
            console.error('❌ Retell API Error:', errorData);
            return NextResponse.json(
                { error: 'Failed to create web call', details: errorData },
                { status: response.status }
            );
        }

        const data = await response.json();
        console.log('✅ Web call created successfully');
        console.log('Access token received:', data.access_token ? 'Yes' : 'No');

        // Return the access token to the client
        return NextResponse.json({
            accessToken: data.access_token
        });

    } catch (error) {
        console.error('❌ Error creating web call:', error);
        return NextResponse.json(
            { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
            { status: 500 }
        );
    }
}
