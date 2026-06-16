import { NextResponse } from 'next/server';
import OpenAI from 'openai';
import { buildAssessmentPrompt } from '@/lib/prompt';
import { fallbackContent } from '@/lib/fallback';
import { BuilderForm } from '@/types/builder';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  const form = (await req.json()) as BuilderForm;
  const prompt = buildAssessmentPrompt(form);

  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json({ content: fallbackContent(form), prompt, source: 'fallback' });
  }

  try {
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const completion = await client.chat.completions.create({
      model: 'gpt-4o-mini',
      temperature: 0.4,
      messages: [
        { role: 'system', content: '你是醫學教育與CBME教案設計專家，請輸出繁體中文。' },
        { role: 'user', content: prompt }
      ]
    });
    return NextResponse.json({ content: completion.choices[0]?.message?.content || fallbackContent(form), prompt, source: 'ai' });
  } catch (error) {
    return NextResponse.json({ content: fallbackContent(form), prompt, source: 'fallback' });
  }
}
