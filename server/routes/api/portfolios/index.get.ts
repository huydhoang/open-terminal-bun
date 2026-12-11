import { useCases } from "@server/composition-root";
import { apiHandler } from "@server/http/apiHandler";

export default apiHandler("portfolio", () => useCases.portfolio.listPortfolios.execute());
