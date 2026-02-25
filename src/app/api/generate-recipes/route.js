import { GoogleGenerativeAI } from '@google/generative-ai';
import { NextResponse } from 'next/server';

export async function POST(request) {
    try {
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            return NextResponse.json(
                { error: 'Gemini API key not configured' },
                { status: 500 }
            );
        }

        const { ingredients } = await request.json();

        if (!ingredients || ingredients.length === 0) {
            return NextResponse.json(
                { error: 'Add some ingredients to your pantry first!' },
                { status: 400 }
            );
        }

        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

        const prompt = `You are Digital Chef, an AI kitchen assistant. Based on these available ingredients: ${ingredients.join(', ')}, suggest exactly 6 recipes. For each recipe, provide:
- A fun emoji
- Recipe name
- Cook time
- Approximate calories
- Difficulty (Easy/Medium/Hard)
- A health badge (Healthy/Quick/Popular)

Return ONLY valid JSON in this exact format, no other text:
[
  {
    "emoji": "🥗",
    "name": "Recipe Name",
    "cookTime": "15 min",
    "calories": 320,
    "difficulty": "Easy",
    "badge": "Healthy"
  }
]`;

        const result = await model.generateContent(prompt);
        const text = result.response.text();

        let recipes;
        try {
            const jsonMatch = text.match(/\[[\s\S]*\]/);
            recipes = jsonMatch ? JSON.parse(jsonMatch[0]) : [];
        } catch {
            recipes = [];
        }

        return NextResponse.json({ recipes });
    } catch (error) {
        console.error('Gemini API error:', error);

        if (error.message?.includes('429') || error.message?.includes('quota')) {
            return NextResponse.json(
                { error: 'AI is temporarily rate-limited. Wait a minute and try again.' },
                { status: 429 }
            );
        }

        return NextResponse.json(
            { error: error.message || 'Failed to generate recipes' },
            { status: 500 }
        );
    }
}
