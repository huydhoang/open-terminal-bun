import { useCases } from "@server/composition-root";
import { isRangeKey } from "@server/domain/market/ranges";
import { apiHandler } from "@server/http/apiHandler";
import { optionalString, requireParam } from "@server/http/validation";
import { getQuery } from "nitro/h3";

export default apiHandler("market", (event) => {
  const symbol = requireParam(event, "symbol").toUpperCase();
  const requested = optionalString(getQuery(event).range) ?? "6M";
  const range = isRangeKey(requested) ? requested : "6M";
  return useCases.market.getHistory.execute(symbol, range);
});
