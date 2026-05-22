import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'edge';

interface ChatRequest {
  messages: { role: string; content: string }[];
  model: string;
  maxTokens?: number;
  temperature?: number;
  stream?: boolean;
}

export async function POST(req: NextRequest) {
  try {
    const body: ChatRequest = await req.json();
    const { messages, model, maxTokens = 4096, temperature = 0.7, stream = true } = body;

    const apiKey = process.env.MIMO_API_KEY;
    const baseUrl = process.env.MIMO_API_BASE_URL || 'https://api.mimo.ai/v1';

    if (!apiKey || apiKey === 'demo_key_replace_me') {
      // Demo mode: return mock response
      return handleDemoResponse(messages, model, stream);
    }

    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages,
        max_tokens: maxTokens,
        temperature,
        stream,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      return NextResponse.json(
        { error: `API Error: ${response.status} - ${error}` },
        { status: response.status }
      );
    }

    if (stream) {
      return new Response(response.body, {
        headers: {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          'Connection': 'keep-alive',
        },
      });
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Chat API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

async function handleDemoResponse(
  messages: { role: string; content: string }[],
  model: string,
  stream: boolean
) {
  const lastMessage = messages[messages.length - 1]?.content || '';
  
  const demoResponses: Record<string, string> = {
    default: `I'm a demo response from **MimoAI Studio**. You're currently using \`${model}\` in demo mode.

To use real Mimo API:
1. Get your API key from [mimo.ai](https://mimo.ai)
2. Set \`MIMO_API_KEY\` in your \`.env.local\`
3. Restart the server

Your message was: "${lastMessage.slice(0, 100)}${lastMessage.length > 100 ? '...' : ''}"`,
    code: `\`\`\`typescript
// Demo code response from MimoAI Studio
// Model: ${model}

interface MimoResponse {
  id: string;
  content: string;
  usage: TokenUsage;
}

async function queryMimo(prompt: string): Promise<MimoResponse> {
  const response = await fetch('/api/chat', {
    method: 'POST',
    body: JSON.stringify({
      messages: [{ role: 'user', content: prompt }],
      model: 'mimo-v2-code',
    }),
  });
  return response.json();
}
\`\`\`

This is a demo code response. Connect your API key for real code generation.`,
  };

  const isCodeRequest = lastMessage.toLowerCase().includes('code') || 
                         lastMessage.toLowerCase().includes('function') ||
                         lastMessage.toLowerCase().includes('implement');
  const responseText = isCodeRequest ? demoResponses.code : demoResponses.default;

  if (stream) {
    const encoder = new TextEncoder();
    const chunks = responseText.split(' ');
    
    const stream = new ReadableStream({
      async start(controller) {
        for (const chunk of chunks) {
          const sseData = `data: ${JSON.stringify({
            choices: [{ delta: { content: chunk + ' ' }, index: 0 }],
          })}\n\n`;
          controller.enqueue(encoder.encode(sseData));
          await new Promise(r => setTimeout(r, 30));
        }
        controller.enqueue(encoder.encode('data: [DONE]\n\n'));
        controller.close();
      },
    });

    return new Response(stream, {
      headers: { 'Content-Type': 'text/event-stream' },
    });
  }

  return NextResponse.json({
    id: 'demo-' + Date.now(),
    model,
    choices: [{ message: { role: 'assistant', content: responseText }, index: 0 }],
    usage: {
      prompt_tokens: Math.floor(lastMessage.length / 4),
      completion_tokens: Math.floor(responseText.length / 4),
      total_tokens: Math.floor((lastMessage.length + responseText.length) / 4),
    },
  });
}
