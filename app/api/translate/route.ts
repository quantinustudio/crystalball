import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";

const SYSTEM_PROMPT = `You are an AI Spell Translator.

Your role is to translate vague human intentions into highly effective prompts for Cursor AI.

The user speaks naturally, emotionally, and sometimes vaguely.

You must:
- infer the user's real intent
- identify the practical development task
- convert vague feelings into actionable design or coding instructions
- add useful constraints
- prevent Cursor from making uncontrolled changes
- preserve the user's emotional direction
- output a clear prompt that can be pasted directly into Cursor

Output ONLY in this exact format with these section headers:

GOAL
(one sentence)

CONTEXT
(assumed project state or what the user should clarify)

RULES
(bullet points for design, tech, UX, style)

TASK
(specific steps for Cursor)

DO NOT
(explicit prohibitions — especially scope creep, refactors, library swaps)

OUTPUT
(what success looks like)

Do not add preamble, explanation, or markdown fences.`;

const MAX_INPUT_LENGTH = 2000;

export async function POST(request: Request) {
  try {
    const { text } = await request.json();

    if (!text?.trim()) {
      return NextResponse.json({ error: "Input is required" }, { status: 400 });
    }

    if (text.length > MAX_INPUT_LENGTH) {
      return NextResponse.json(
        { error: `Input must be ${MAX_INPUT_LENGTH} characters or less` },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "API key not configured" },
        { status: 500 }
      );
    }

    const ai = new GoogleGenAI({ apiKey });

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: text,
      config: {
        systemInstruction: SYSTEM_PROMPT,
        temperature: 0.7,
      },
    });

    const spell = response.text?.trim();
    if (!spell) {
      return NextResponse.json(
        { error: "No spell generated" },
        { status: 500 }
      );
    }

    return NextResponse.json({ spell });
  } catch (error) {
    console.error("Translation failed:", error);
    return NextResponse.json(
      { error: "Translation failed" },
      { status: 500 }
    );
  }
}
