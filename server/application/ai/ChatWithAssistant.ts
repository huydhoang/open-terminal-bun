import { ServiceUnavailableError, ValidationError } from "../../domain/errors";
import type { AiChat, ChatMessage } from "../ports/AiChat";

export class ChatWithAssistant {
  constructor(private readonly ai: AiChat) {}

  async execute(messages: ChatMessage[], context: unknown): Promise<{ text: string }> {
    if (!Array.isArray(messages) || messages.length === 0) {
      throw new ValidationError("messages array required");
    }
    if (!this.ai.available) {
      throw new ServiceUnavailableError("AI assistant unavailable: set ANTHROPIC_API_KEY on the server.");
    }
    return { text: await this.ai.chat(messages, context) };
  }
}
