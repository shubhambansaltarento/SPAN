import { NextRequest, NextResponse } from 'next/server';

const AI_WRAPPER_URL = process.env.AI_WRAPPER_URL || 'http://localhost:4000';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        const response = await fetch(`${AI_WRAPPER_URL}/api/generate-schema`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(body),
        });

        const data = await response.json();

        return NextResponse.json(data, { status: response.status });
    } catch (error) {
        console.error('Generate Schema API error:', error);
        return NextResponse.json(
            {
                success: false,
                error: 'Failed to connect to AI service',
                message: error instanceof Error ? error.message : 'Unknown error'
            },
            { status: 500 }
        );
    }
}
