type ChatRole = "user" | "assistant";

export type ChatMessage = {
  role: ChatRole;
  content: string;
};

/** Application-facing port for the optional AI assistant. */
export interface AiChat {
  readonly available: boolean;
  chat(messages: ChatMessage[], context: unknown): Promise<string>;
}
