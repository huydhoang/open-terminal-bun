import { ValidationError } from "../../domain/errors";
import type { NewTransaction, Portfolio, Position, Transaction } from "../../domain/portfolio/models";
import { computePositions } from "../../domain/portfolio/computePositions";
import type { PortfolioRepository } from "../../domain/portfolio/PortfolioRepository";
import { normalizeSymbol } from "../../domain/market/symbols";

export class ListPortfolios {
  constructor(private readonly repository: PortfolioRepository) {}
  execute(): Promise<Portfolio[]> {
    return this.repository.listPortfolios();
  }
}

export class CreatePortfolio {
  constructor(private readonly repository: PortfolioRepository) {}
  execute(name: string): Promise<Portfolio> {
    const trimmed = name.trim();
    if (!trimmed) throw new ValidationError("name is required");
    return this.repository.createPortfolio(trimmed);
  }
}

export class DeletePortfolio {
  constructor(private readonly repository: PortfolioRepository) {}
  execute(id: number): Promise<void> {
    return this.repository.deletePortfolio(id);
  }
}

export class ListTransactions {
  constructor(private readonly repository: PortfolioRepository) {}
  execute(portfolioId: number): Promise<Transaction[]> {
    return this.repository.listTransactions(portfolioId);
  }
}

export class AddTransaction {
  constructor(private readonly repository: PortfolioRepository) {}
  execute(portfolioId: number, input: NewTransaction): Promise<Transaction> {
    const symbol = normalizeSymbol(input.symbol);
    if (!symbol) throw new ValidationError("invalid symbol");
    return this.repository.addTransaction(portfolioId, { ...input, symbol });
  }
}

export class DeleteTransaction {
  constructor(private readonly repository: PortfolioRepository) {}
  execute(portfolioId: number, transactionId: number): Promise<void> {
    return this.repository.deleteTransaction(portfolioId, transactionId);
  }
}

export class GetPositions {
  constructor(private readonly repository: PortfolioRepository) {}
  async execute(portfolioId: number): Promise<Position[]> {
    return computePositions(await this.repository.listTransactions(portfolioId));
  }
}
