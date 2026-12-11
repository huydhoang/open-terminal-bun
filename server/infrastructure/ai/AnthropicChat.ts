import Anthropic from "@anthropic-ai/sdk";
import { ServiceUnavailableError, UpstreamUnavailableError } from "../../domain/errors";
import type { AiChat, ChatMessage } from "../../application/ports/AiChat";

const SYSTEM = `You are the AI assistant inside OpenTerminal, a Bloomberg-style financial terminal.
You help the user interpret market data, charts, news, options chains and macro indicators.
Answer concisely and professionally, in the language the user writes in.
When market data is provided in the conversation as JSON context, ground your answer in it.
You are not a licensed financial advisor: never give personalized investment advice or tell the user what to buy or sell.`;

export type AnthropicConfig = {
  apiKey: string | undefined;
  baseURL: string | undefined;
  model: string;
};

export class AnthropicChat implements AiChat {
  readonly available: boolean;
  private client: Anthropic | null = null;

  constructor(private readonly config: AnthropicConfig) {
    this.available = Boolean(config.apiKey);
  }

  private getClient(): Anthropic {
    if (!this.client) {
      this.client = new Anthropic({
        ...(this.config.apiKey ? { apiKey: this.config.apiKey } : {}),
        ...(this.config.baseURL ? { baseURL: this.config.baseURL } : {}),
      });
    }
    return this.client;
  }

  async chat(messages: ChatMessage[], context: unknown): Promise<string> {
    try {
      const contextBlock = context
        ? [{ role: "user" as const, content: `Current terminal context (JSON):\n${JSON.stringify(context)}` }]
        : [];
      const response = await this.getClient().messages.create({
        model: this.config.model,
        max_tokens: 16000,
        thinking: { type: "adaptive" },
        system: SYSTEM,
        messages: [...contextBlock, ...messages],
      });
      if (response.stop_reason === "refusal") {
        return "The assistant declined to answer this request.";
      }
      return response.content
        .filter((block) => block.type === "text")
        .map((block) => ("text" in block ? block.text : ""))
        .join("");
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      if (message.includes("api_key") || message.includes("authentication")) {
        throw new ServiceUnavailableError(
          "AI assistant unavailable: set ANTHROPIC_API_KEY on the server."
        );
      }
      throw new UpstreamUnavailableError(message);
    }
  }
}
