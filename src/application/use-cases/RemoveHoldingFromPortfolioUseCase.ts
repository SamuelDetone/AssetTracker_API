import { AppError } from '../../domain/errors/AppError.js';
import { IHoldingRemovalRepository } from '../../domain/repositories/IHoldingRemovalRepository.js';
import { IInvestorRepository } from '../../domain/repositories/IInvestorRepository.js';

type RemoveHoldingFromPortfolioInput = {
  investorId: string;
  holdingId: string;
};

export class RemoveHoldingFromPortfolioUseCase {
  constructor(
    private readonly investorRepository: IInvestorRepository,
    private readonly holdingRemovalRepository: IHoldingRemovalRepository,
  ) {}

  async execute(data: RemoveHoldingFromPortfolioInput): Promise<void> {
    const investor = await this.investorRepository.findById(data.investorId);

    if (!investor) {
      throw new AppError('Investor not found.', 404);
    }

    const holding = await this.holdingRemovalRepository.findById(data.holdingId);

    if (!holding || !holding.active || holding.investorId !== data.investorId) {
      throw new AppError('Holding not found in investor portfolio.', 404);
    }

    const wasDeactivated = await this.holdingRemovalRepository.deactivateById(data.holdingId);

    if (!wasDeactivated) {
      throw new AppError('Holding not found in investor portfolio.', 404);
    }
  }
}
