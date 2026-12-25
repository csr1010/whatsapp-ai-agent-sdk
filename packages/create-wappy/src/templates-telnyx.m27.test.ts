import { describe, expect, test } from "vitest";
import { DEFAULT_ANSWERS } from "./interview.js";
import { resolveNonInteractiveAnswers } from "./non-interactive.js";
import { renderProject, type PartVersions } from "./templates.js";

const VERSIONS: PartVersions = { core: "0.1.0", harness: "0.1.0", whatsapp: "0.1.0", productivity: "0.1.0", connectorGoogle: "0.1.0", connectorCognee: "0.1.0", createWappy: "0.1.0" };

describe("Telnyx model provider", () => {
  const files = new Map(
    renderProject({ answers: { ...DEFAULT_ANSWERS, model: { provider: "telnyx" } }, versions: VERSIONS }).map((f) => [f.path, f.content]),
  );

  test("--model telnyx is accepted", () => {
    const result = resolveNonInteractiveAnswers({ yes: true, model: "telnyx" });
    expect(result.ok && result.answers.model).toEqual({ provider: "telnyx" });
  });

  test("index.ts builds an OpenAI-compatible model on the Telnyx base URL, with structured outputs on", () => {
    const index = files.get("index.ts")!;
    expect(index).toContain('import { createOpenAICompatible } from "@ai-sdk/openai-compatible";');
    expect(index).toContain('baseURL: "https://api.telnyx.com/v2/ai/openai"');
    expect(index).toContain("apiKey: process.env.TELNYX_API_KEY");
    expect(index).toContain("supportsStructuredOutputs: true");
    expect(index).toContain('process.env.TELNYX_MODEL ?? "deepseek-ai/DeepSeek-V4.1-Flash-1214"');
  });

  test("TELNYX_API_KEY is required in .env.sample and the adapter package is a dependency", () => {
    expect(files.get(".env.sample")).toContain("\nTELNYX_API_KEY=\n");
    expect(files.get("README.md")).toContain("TELNYX_API_KEY");
    expect(JSON.parse(files.get("package.json")!).dependencies["@ai-sdk/openai-compatible"]).toBe("3.0.53");
  });
});
