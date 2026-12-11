import { useCases } from "@server/composition-root";
import { apiHandler } from "@server/http/apiHandler";
import { intParam } from "@server/http/validation";
import { noContent } from "nitro/h3";

export default apiHandler("portfolio", async (event) => {
  await useCases.portfolio.deleteTransaction.execute(
    intParam(event, "id"),
    intParam(event, "txId")
  );
  return noContent();
});
