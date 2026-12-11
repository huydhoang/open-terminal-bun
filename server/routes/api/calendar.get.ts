import { useCases } from "@server/composition-root";
import { ValidationError } from "@server/domain/errors";
import { apiHandler } from "@server/http/apiHandler";
import { symbolList } from "@server/http/validation";
import { getQuery } from "nitro/h3";

export default apiHandler("market", (event) => {
  const symbols = symbolList(getQuery(event).symbols, 30);
  if (symbols.length === 0) throw new ValidationError("symbols required");
  return useCases.market.getEarningsCalendar.execute(symbols);
});
