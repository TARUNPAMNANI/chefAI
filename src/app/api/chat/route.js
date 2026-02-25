import { GoogleGenerativeAI } from '@google/generative-ai';
import { NextResponse } from 'next/server';

export async function POST(request) {
    try {
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            return NextResponse.json(
                { error: 'Gemini API key not configured. Add GEMINI_API_KEY to .env.local' },
                { status: 500 }
            );
        }

        const { message, ingredients, history } = await request.json();

        if (!message) {
            return NextResponse.json({ error: 'Message is required' }, { status: 400 });
        }

        const genAI = new GoogleGenerativeAI(apiKey);

        const systemPrompt = `You are Digital Chef, a friendly and knowledgeable AI kitchen assistant. ${ingredients && ingredients.length > 0
                ? `The user's available ingredients are: ${ingredients.join(', ')}.`
                : "The user hasn't added any ingredients to their pantry yet."
            } Help them figure out what to cook, suggest healthy recipes, give calorie and nutrition info, and provide diet advice. Be concise, warm, and practical. Use emojis occasionally to keep it fun. Format recipes with clear steps. Keep responses under 300 words.`;

        const model = genAI.getGenerativeModel({
            model: 'gemini-2.5-flash',
            systemInstruction: { parts: [{ text: systemPrompt }] },
        });

        // Build conversation history for Gemini (must start with 'user')
        const allHistory = (history || []).map(msg => ({
            role: msg.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: msg.content }],
        }));

        // Gemini requires first message to be 'user' — drop leading 'model' messages
        const firstUserIdx = allHistory.findIndex(m => m.role === 'user');
        const chatHistory = firstUserIdx >= 0 ? allHistory.slice(firstUserIdx) : [];

        const chat = model.startChat({
            history: chatHistory,
        });

        const result = await chat.sendMessage(message);
        const response = result.response.text();

        return NextResponse.json({ response });
    } catch (error) {
        console.error('Gemini API error:', error);

        if (error.message?.includes('429') || error.message?.includes('quota')) {
            return NextResponse.json(
                { error: 'The AI is temporarily unavailable due to API rate limits. Please wait a minute and try again.' },
                { status: 429 }
            );
        }

        return NextResponse.json(
            { error: error.message || 'Failed to get AI response' },
            { status: 500 }
        );
    }
}
