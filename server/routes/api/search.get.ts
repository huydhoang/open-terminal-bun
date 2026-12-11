import { useCases } from "@server/composition-root";
import { apiHandler } from "@server/http/apiHandler";
import { optionalString } from "@server/http/validation";
import { getQuery } from "nitro/h3";

export default apiHandler("market", (event) => {
  const query = optionalString(getQuery(event).q) ?? "";
  return useCases.market.searchSymbols.execute(query);
});
