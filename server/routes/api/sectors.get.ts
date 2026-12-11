import { useCases } from "@server/composition-root";
import { apiHandler } from "@server/http/apiHandler";
import { marketRegion } from "@server/http/validation";
import { getQuery } from "nitro/h3";

export default apiHandler("market", (event) => {
  const region = marketRegion(getQuery(event).market);
  return useCases.market.getSectors.execute(region);
});
