import { useCases } from "@server/composition-root";
import { apiHandler } from "@server/http/apiHandler";
import { intParam } from "@server/http/validation";

export default apiHandler("portfolio", (event) =>
  useCases.portfolio.getPositions.execute(intParam(event, "id"))
);
