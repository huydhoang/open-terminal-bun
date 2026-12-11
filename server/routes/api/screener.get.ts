import { useCases } from "@server/composition-root";
import type { MarketRow } from "@server/domain/market/market-scan";
import { apiHandler } from "@server/http/apiHandler";
import {
  marketRegion,
  optionalNumber,
  optionalString,
} from "@server/http/validation";
import { getQuery } from "nitro/h3";

export default apiHandler("market", (event) => {
  const query = getQuery(event);
  const region = marketRegion(query.market);
  const filters = {
    sector: optionalString(query.sector),
    marketCapMin: optionalNumber(query.marketCapMin),
    changeMin: optionalNumber(query.changeMin),
    changeMax: optionalNumber(query.changeMax),
    volumeMin: optionalNumber(query.volumeMin),
  };
  const sort = {
    key: (optionalString(query.sort) ?? "marketCap") as keyof MarketRow,
    dir: query.dir === "asc" ? ("asc" as const) : ("desc" as const),
  };
  return useCases.market.getScreener.execute(region, filters, sort);
});
