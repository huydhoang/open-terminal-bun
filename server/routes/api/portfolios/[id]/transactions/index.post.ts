import { useCases } from "@server/composition-root";
import { apiHandler } from "@server/http/apiHandler";
import { intParam, parseBody } from "@server/http/validation";
import { setResponseStatus } from "nitro/h3";
import { z } from "zod";

const schema = z.object({
  symbol: z.string().trim().min(1).max(20),
  side: z.enum(["BUY", "SELL"]),
  quantity: z.coerce.number().positive(),
  price: z.coerce.number().nonnegative(),
  executed_at: z.string().min(1),
});

export default apiHandler("portfolio", async (event) => {
  const portfolioId = intParam(event, "id");
  const body = await parseBody(event, schema);
  const transaction = await useCases.portfolio.addTransaction.execute(portfolioId, body);
  setResponseStatus(event, 201);
  return transaction;
});
