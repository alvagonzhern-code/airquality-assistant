import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const ASSISTANT_ID = process.env.OPENAI_ASSISTANT_ID!;

export async function POST(req: NextRequest) {
  try {
    const { message, threadId } = await req.json();

    // Crear thread nuevo o usar existente
    let currentThreadId: string;
    if (threadId) {
      currentThreadId = threadId;
    } else {
      const thread = await openai.beta.threads.create();
      currentThreadId = thread.id;
    }

    // Añadir mensaje del usuario
    await openai.beta.threads.messages.create(currentThreadId, {
      role: 'user',
      content: message,
    });

    // Ejecutar el assistant
    const run = await openai.beta.threads.runs.createAndPoll(currentThreadId, {
      assistant_id: ASSISTANT_ID,
    });

    if (run.status !== 'completed') {
      throw new Error(`Run status: ${run.status}`);
    }

    // Obtener respuesta
    const messages = await openai.beta.threads.messages.list(currentThreadId);
    const lastMessage = messages.data[0];
    
    let responseText = '';
    if (lastMessage.content[0].type === 'text') {
      responseText = lastMessage.content[0].text.value;
    }

    return NextResponse.json({
      response: responseText,
      threadId: currentThreadId,
    });

  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json(
      { error: 'Error al procesar la consulta' },
      { status: 500 }
    );
  }
}
