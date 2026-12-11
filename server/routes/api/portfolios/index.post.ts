import { useCases } from "@server/composition-root";
import { apiHandler } from "@server/http/apiHandler";
import { parseBody } from "@server/http/validation";
import { setResponseStatus } from "nitro/h3";
import { z } from "zod";

const schema = z.object({
  name: z.string().trim().min(1).max(64),
});

export default apiHandler("portfolio", async (event) => {
  const body = await parseBody(event, schema);
  const portfolio = await useCases.portfolio.createPortfolio.execute(body.name);
  setResponseStatus(event, 201);
  return portfolio;
});
