import { useCases } from "@server/composition-root";
import { apiHandler } from "@server/http/apiHandler";
import { optionalSymbol } from "@server/http/validation";
import { getQuery } from "nitro/h3";

export default apiHandler("market", (event) => {
  const symbol = optionalSymbol(getQuery(event).symbol);
  return useCases.market.getNews.execute(symbol);
});
