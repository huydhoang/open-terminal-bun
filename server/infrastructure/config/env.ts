export type AppEnv = {
  dataDir: string;
  anthropicApiKey: string | undefined;
  anthropicBaseUrl: string | undefined;
  anthropicModel: string;
};

/** Read runtime configuration lazily so tests can adjust process.env first. */
export function readEnv(): AppEnv {
  return {
    dataDir: process.env.DATA_DIR ?? `${process.cwd()}/data`,
    anthropicApiKey: process.env.ANTHROPIC_API_KEY?.trim() || undefined,
    anthropicBaseUrl: process.env.ANTHROPIC_BASE_URL?.trim() || undefined,
    anthropicModel: process.env.ANTHROPIC_MODEL?.trim() || "claude-opus-4-8",
  };
}
