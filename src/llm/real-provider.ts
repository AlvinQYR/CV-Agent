import { env } from "../config/env.js";
import { AppError } from "../config/errors.js";
import type { GenerateBlocksInput, LLMProvider } from "./types.js";

function buildPrompt(input: GenerateBlocksInput): string {
  return JSON.stringify(
    {
      instruction:
        "Return valid JSON only matching the resume blocks schema. Do not output markdown or natural language.",
      templateJson: input.templateJson,
      tier: input.tier,
      tags: input.tags,
      analysisPayload: input.analysisPayload,
      answers: input.answers
    },
    null,
    2
  );
}

function parseJsonOrThrow(content: string): unknown {
  try {
    return JSON.parse(content);
  } catch {
    throw new AppError(502, "LLM_INVALID_JSON", "LLM returned invalid JSON");
  }
}

async function callOpenAI(prompt: string): Promise<string> {
  if (!env.OPENAI_API_KEY) {
    throw new AppError(500, "OPENAI_KEY_MISSING", "OPENAI_API_KEY is missing for real LLM provider");
  }

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.OPENAI_API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: env.OPENAI_MODEL,
      temperature: 0,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content:
            "You are a resume block generator. Return JSON only. Never return markdown. Never include commentary."
        },
        {
          role: "user",
          content: prompt
        }
      ]
    })
  });

  if (!response.ok) {
    throw new AppError(502, "LLM_UPSTREAM_ERROR", `LLM request failed with status ${response.status}`);
  }

  const payload = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };

  const content = payload.choices?.[0]?.message?.content;
  if (!content) {
    throw new AppError(502, "LLM_EMPTY_RESPONSE", "LLM response content is empty");
  }

  return content;
}

export class RealLLMProvider implements LLMProvider {
  async generateBlocks(input: GenerateBlocksInput): Promise<unknown> {
    const prompt = buildPrompt(input);

    let firstError: unknown;
    for (let attempt = 1; attempt <= 2; attempt += 1) {
      try {
        const content = await callOpenAI(prompt);
        return parseJsonOrThrow(content);
      } catch (error) {
        firstError = firstError ?? error;
      }
    }

    if (firstError instanceof AppError) {
      throw firstError;
    }
    throw new AppError(502, "LLM_INVALID_RESPONSE", "LLM failed after one retry");
  }
}
