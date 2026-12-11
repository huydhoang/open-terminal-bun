import type { ProviderHealth, ProviderStat } from "../ports/ProviderHealth";

type ServiceStatus = {
  ok: true;
  time: string;
  providers: ProviderStat[];
  ai: boolean;
};

export class GetStatus {
  constructor(
    private readonly health: ProviderHealth,
    private readonly aiAvailable: boolean
  ) {}

  execute(): ServiceStatus {
    return {
      ok: true,
      time: new Date().toISOString(),
      providers: this.health.snapshot(),
      ai: this.aiAvailable,
    };
  }
}
