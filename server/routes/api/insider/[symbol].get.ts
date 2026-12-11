import { useCases } from "@server/composition-root";
import { apiHandler } from "@server/http/apiHandler";
import { requireParam } from "@server/http/validation";

export default apiHandler("market", (event) => {
  const symbol = requireParam(event, "symbol").toUpperCase();
  return useCases.market.getInsiderTransactions.execute(symbol);
});
