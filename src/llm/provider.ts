import { env } from "../config/env.js";
import type { LLMProvider } from "./types.js";
import { RealLLMProvider } from "./real-provider.js";
import { StubLLMProvider } from "./stub-provider.js";

export function createLLMProvider(): LLMProvider {
  if (env.LLM_PROVIDER === "real") {
    return new RealLLMProvider();
  }
  return new StubLLMProvider();
}
