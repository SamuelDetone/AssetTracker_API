import { Request, Response } from 'express';

import { AddHoldingToPortfolioUseCase } from '../../../application/use-cases/AddHoldingToPortfolioUseCase.js';
import { CreateInvestorUseCase } from '../../../application/use-cases/CreateInvestorUseCase.js';
import { ListInvestorPortfolioUseCase } from '../../../application/use-cases/ListInvestorPortfolioUseCase.js';
import { RemoveHoldingFromPortfolioUseCase } from '../../../application/use-cases/RemoveHoldingFromPortfolioUseCase.js';
import { UpdateInvestorRoleUseCase } from '../../../application/use-cases/UpdateInvestorRoleUseCase.js';
import { AppError } from '../../../domain/errors/AppError.js';

export class InvestorController {
  constructor(
    private readonly createInvestorUseCase: CreateInvestorUseCase,
    private readonly addHoldingToPortfolioUseCase: AddHoldingToPortfolioUseCase,
    private readonly listInvestorPortfolioUseCase: ListInvestorPortfolioUseCase,
    private readonly removeHoldingFromPortfolioUseCase: RemoveHoldingFromPortfolioUseCase,
    private readonly updateInvestorRoleUseCase: UpdateInvestorRoleUseCase,
  ) {}

  create = async (request: Request, response: Response): Promise<Response> => {
    const investor = await this.createInvestorUseCase.execute(request.body);

    return response.status(201).json(investor);
  };

  addHolding = async (request: Request, response: Response): Promise<Response> => {
    const investorId = this.getInvestorIdFromParams(request);
    this.assertCanAccessInvestor(request, investorId);
    const holding = await this.addHoldingToPortfolioUseCase.execute({
      investorId,
      ticker: request.body.ticker,
      quantity: request.body.quantity,
    });

    return response.status(201).json(holding);
  };

  listPortfolio = async (request: Request, response: Response): Promise<Response> => {
    const investorId = this.getInvestorIdFromParams(request);
    this.assertCanAccessInvestor(request, investorId);
    const portfolio = await this.listInvestorPortfolioUseCase.execute(investorId);

    return response.json(portfolio);
  };

  removeHolding = async (request: Request, response: Response): Promise<Response> => {
    const investorId = this.getInvestorIdFromParams(request);
    const holdingId = this.getHoldingIdFromParams(request);
    this.assertCanAccessInvestor(request, investorId);

    await this.removeHoldingFromPortfolioUseCase.execute({ investorId, holdingId });

    return response.status(204).send();
  };

  updateRole = async (request: Request, response: Response): Promise<Response> => {
    const investorId = this.getInvestorIdFromParams(request);
    const investor = await this.updateInvestorRoleUseCase.execute(investorId, request.body.role);

    return response.json(investor);
  };

  private getInvestorIdFromParams(request: Request): string {
    const investorId = request.params.investorId;

    if (!investorId || Array.isArray(investorId)) {
      throw new AppError('Invalid investor id.', 400);
    }

    return investorId;
  }

  private getHoldingIdFromParams(request: Request): string {
    const holdingId = request.params.holdingId;

    if (!holdingId || Array.isArray(holdingId)) {
      throw new AppError('Invalid holding id.', 400);
    }

    return holdingId;
  }

  private assertCanAccessInvestor(request: Request, investorId: string): void {
    if (!request.user) {
      throw new AppError('Usuario nao autenticado.', 401);
    }

    if (request.user.role === 'USER' && request.user.id !== investorId) {
      throw new AppError(
        'Voce nao tem permissao para alterar a carteira de outro investidor.',
        403,
      );
    }
  }
}
