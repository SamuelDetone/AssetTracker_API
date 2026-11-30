import { randomUUID } from 'node:crypto';

import { CreateHoldingInput, Holding } from '@domain/entities/Holding.js';
import { IHoldingRepository } from '@domain/repositories/IHoldingRepository.js';
import { IHoldingRemovalRepository } from '@domain/repositories/IHoldingRemovalRepository.js';

export class InMemoryHoldingRepository implements IHoldingRepository, IHoldingRemovalRepository {
  public readonly holdings: Holding[] = [];

  async create(data: CreateHoldingInput): Promise<Holding> {
    const holding: Holding = {
      id: randomUUID(),
      investorId: data.investorId,
      assetTicker: data.assetTicker,
      quantity: data.quantity,
      active: true,
    };

    this.holdings.push(holding);

    return holding;
  }

  async countActiveByInvestorId(investorId: string): Promise<number> {
    return this.holdings.filter((holding) => holding.investorId === investorId && holding.active)
      .length;
  }

  async listActiveByInvestorId(investorId: string): Promise<Holding[]> {
    return this.holdings.filter((holding) => holding.investorId === investorId && holding.active);
  }

  async findById(id: string): Promise<Holding | null> {
    return this.holdings.find((holding) => holding.id === id) ?? null;
  }

  async deactivateById(id: string): Promise<boolean> {
    const holding = await this.findById(id);

    if (!holding || !holding.active) {
      return false;
    }

    holding.active = false;

    return true;
  }
}
