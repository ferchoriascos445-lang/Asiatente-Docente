import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
    try {
        const { prompt } = await request.json();

        const apiKey = process.env.GROQ_API_KEY;

        if (!apiKey) {
            return NextResponse.json(
                { error: 'API key no configurada' },
                { status: 500 }
            );
        }

        console.log('📤 Enviando request a Groq...');

        const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: 'llama-3.3-70b-versatile',
                messages: [
                    { role: 'system', content: 'Eres un pedagogo experto en didáctica universitaria. Responde de manera clara, precisa y fundamentada.' },
                    { role: 'user', content: prompt }
                ],
                temperature: 0.7,
                max_tokens: 8000
            })
        });

        console.log('📥 Status:', response.status);

        if (!response.ok) {
            const errorData = await response.json();
            console.error('❌ Error:', errorData);
            return NextResponse.json(
                { error: `Error: ${errorData.error?.message || 'desconocido'}` },
                { status: 500 }
            );
        }

        const data = await response.json();
        const content = data.choices[0].message.content;

        console.log('✅ Contenido generado');

        return NextResponse.json({ content });
    } catch (error) {
        console.error('💥 Error:', error);
        return NextResponse.json(
            { error: `Error: ${error}` },
            { status: 500 }
        );
    }
}