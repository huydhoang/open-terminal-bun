import { useCases } from "@server/composition-root";
import { UpstreamUnavailableError, ValidationError } from "@server/domain/errors";
import { apiHandler } from "@server/http/apiHandler";
import { symbolList } from "@server/http/validation";
import { getQuery } from "nitro/h3";

export default apiHandler("market", async (event) => {
  const symbols = symbolList(getQuery(event).symbols, 150);
  if (symbols.length === 0) throw new ValidationError("symbols required");
  const quotes = await useCases.market.getQuotes.execute(symbols);
  if (quotes.length === 0) throw new UpstreamUnavailableError("no quotes from any provider");
  return quotes;
});
