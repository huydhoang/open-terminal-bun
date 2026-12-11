import { useCases } from "@server/composition-root";
import { apiHandler } from "@server/http/apiHandler";
import { optionalString, requireParam } from "@server/http/validation";
import { getQuery } from "nitro/h3";

export default apiHandler("market", (event) => {
  const symbol = requireParam(event, "symbol").toUpperCase();
  const expiry = optionalString(getQuery(event).expiry);
  return useCases.market.getOptionChain.execute(symbol, expiry);
});
