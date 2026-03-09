import OpenAI from "openai";
import {
  HOOK_GENERATION_SYSTEM_PROMPT,
  buildHookGenerationPrompt,
} from "@/config/prompts";
import type { GeneratedHook } from "@/types/database";

// Lazy singleton — only instantiated on first call, never at module-import time.
// This prevents Next.js from throwing during build-time page-data collection
// when OPENAI_API_KEY is absent from the build environment.
let _openai: OpenAI | null = null;

function getOpenAI(): OpenAI {
  if (!_openai) {
    if (!process.env.OPENAI_API_KEY) {
      throw new Error("Missing OPENAI_API_KEY environment variable.");
    }
    _openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return _openai;
}

const MAX_RETRIES = 2;

/**
 * Calls the OpenAI API and returns a validated array of GeneratedHook objects.
 * Retries up to MAX_RETRIES times if JSON parsing fails.
 */
export async function generateHooks(params: {
  productName: string;
  productUrl?: string | null;
  niche: string;
  platform: string;
  tone: string;
  quantity: number;
}): Promise<GeneratedHook[]> {
  const userPrompt = buildHookGenerationPrompt(params);

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    const completion = await getOpenAI().chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: HOOK_GENERATION_SYSTEM_PROMPT },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.9,
      max_tokens: 2000,
      response_format: { type: "json_object" },
    });

    const raw = completion.choices[0]?.message?.content ?? "";

    const hooks = parseHooksFromResponse(raw, params.quantity);
    if (hooks) return hooks;

    if (attempt === MAX_RETRIES) {
      throw new Error(
        "OpenAI returned malformed JSON after multiple attempts. Please try again."
      );
    }
  }

  // TypeScript flow-safety — unreachable
  throw new Error("Hook generation failed.");
}

// ─── JSON parsing with guardrails ─────────────────────────────────────────────

function parseHooksFromResponse(
  raw: string,
  expectedCount: number
): GeneratedHook[] | null {
  try {
    // The model returns a JSON object because we used response_format: json_object
    // It might wrap the array: { "hooks": [...] } or return the array directly
    const parsed = JSON.parse(raw) as unknown;

    let arr: unknown[];

    if (Array.isArray(parsed)) {
      arr = parsed;
    } else if (
      parsed &&
      typeof parsed === "object" &&
      "hooks" in parsed &&
      Array.isArray((parsed as Record<string, unknown>).hooks)
    ) {
      arr = (parsed as Record<string, unknown>).hooks as unknown[];
    } else {
      // Try to find an array anywhere in the object
      const values = Object.values(parsed as Record<string, unknown>);
      const arrayValue = values.find((v) => Array.isArray(v));
      if (arrayValue) {
        arr = arrayValue as unknown[];
      } else {
        return null;
      }
    }

    const hooks: GeneratedHook[] = arr
      .filter(isValidHookShape)
      .map((h) => {
        const hook = h as Record<string, unknown>;
        return {
          hook: String(hook.hook),
          type: String(hook.type),
          platform: String(hook.platform) as GeneratedHook["platform"],
          word_count:
            typeof hook.word_count === "number"
              ? hook.word_count
              : String(hook.hook).split(/\s+/).length,
        };
      });

    if (hooks.length === 0) return null;

    // Trim to expected count if model over-generated
    return hooks.slice(0, expectedCount);
  } catch {
    return null;
  }
}

function isValidHookShape(item: unknown): boolean {
  return (
    item !== null &&
    typeof item === "object" &&
    "hook" in (item as object) &&
    typeof (item as Record<string, unknown>).hook === "string"
  );
}
